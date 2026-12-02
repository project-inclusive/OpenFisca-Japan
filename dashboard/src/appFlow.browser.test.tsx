import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, type Locator } from 'vitest/browser';
import { cleanup, render } from 'vitest-browser-react';
import App from './App';
import { TestProviders } from './components/questions/template/questionTemplateTestUtils';
import { calculateFixtures, calculationDate } from './mocks/calculateFixtures';

// These flows are driven only through the screen. Setup renders the whole App
// inside the shared providers without initial values, as a new page load does,
// and replaces only the calculation API. Nothing here names, reads or writes
// the app state, so the tests stay valid when the state container changes.

type SentHousehold = {
  世帯員: { あなた: { 収入?: Record<string, number> } };
  世帯一覧: {
    世帯1: {
      子一覧?: string[];
      居住都道府県: Record<string, string>;
      居住市区町村: Record<string, string>;
    };
  };
};

const originalUrl = window.location.href;
const originalHistoryState: unknown = window.history.state;
let requests: SentHousehold[];

beforeEach(() => {
  requests = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((input: unknown, init?: RequestInit) => {
      expect(String(input)).toMatch(/\/calculate$/);
      expect(init?.method).toBe('POST');
      const household = JSON.parse(init?.body as string) as SentHousehold;
      requests.push(household);
      // The API answers for the date it was asked about. Serve the fixture
      // amounts under that date rather than fixing the app's clock.
      const [date] = Object.keys(household.世帯一覧.世帯1.居住都道府県);
      const scenario = household.世帯一覧.世帯1.子一覧?.length
        ? 'both'
        : 'loan-only';
      const body = JSON.stringify(
        calculateFixtures[scenario].response
      ).replaceAll(`"${calculationDate}"`, JSON.stringify(date));
      return Promise.resolve(
        new Response(body, { headers: { 'Content-Type': 'application/json' } })
      );
    })
  );
});

afterEach(async () => {
  await cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(originalHistoryState, '', originalUrl);
});

const modes = [
  {
    name: 'かんたん見積もり',
    label: 'かんたん見積もり',
    path: '/calculate-simple',
  },
  { name: 'くわしく見積もり', label: 'くわしく見積もり', path: '/calculate' },
  {
    name: '地震被災者支援制度見積もり',
    label: '地震被災者支援見積もり',
    path: '/calculate-disaster',
  },
] as const;
type Mode = (typeof modes)[number];
const simple = modes[0];
// A whole flow takes many screens; allow more than a single-screen test.
const timeout = 20_000;

// TestProviders mirrors main.tsx's providers; it is given no initial values.
const openApp = async (path: string) => {
  window.history.replaceState(null, '', path);
  await render(
    <TestProviders>
      <App />
    </TestProviders>
  );
};
const link = (name: string) => page.getByRole('link', { name, exact: true });
const button = (name: string) =>
  page.getByRole('button', { name, exact: true });
const visible = (locator: Locator) =>
  expect.poll(() => locator.query()?.checkVisibility()).toBe(true);
const shown = (text: string) => visible(page.getByText(text, { exact: true }));
const href = (locator: Locator, path: string) =>
  expect.poll(() => locator.query()?.getAttribute('href')).toBe(path);
const pathname = (path: string) =>
  expect.poll(() => window.location.pathname).toBe(path);
const hasValue = (locator: Locator, expected: string) =>
  expect
    .poll(
      () =>
        (locator.query() as HTMLInputElement | HTMLSelectElement | null)?.value
    )
    .toBe(expected);
const sent = () => requests[requests.length - 1].世帯一覧.世帯1;

const next = () => button('次へ').click();
const back = () => button('前へ').click();
const textbox = () => page.getByRole('textbox');
const prefecture = () => page.getByRole('combobox').nth(0);
const city = () => page.getByRole('combobox').nth(1);
const choose = async (question: string, choice: string) => {
  await shown(question);
  await button(choice).click();
  await next();
};
const fill = async (question: string, value: string, field = textbox()) => {
  await shown(question);
  await field.fill(value);
  await next();
};

const consentAndStart = async (mode: Mode) => {
  await openApp('/');
  await link(mode.name).click();
  await visible(page.getByRole('dialog'));
  // Both checkboxes share a visible label, in restrictions/terms order.
  await page.getByText('了解しました', { exact: true }).nth(0).click();
  await page.getByText('了解しました', { exact: true }).nth(1).click();
  await href(link('利用開始する'), mode.path);
  await link('利用開始する').click();
  await pathname(mode.path);
  await shown(mode.label);
};
const answerAddress = async () => {
  await shown('寝泊まりしている地域');
  await prefecture().selectOptions('東京都');
  await city().selectOptions('渋谷区');
  await next();
};
// Each mode's shortest path: no spouse, children or parents.
const answerWithoutFamily = async (mode: Mode) => {
  await answerAddress();
  if (mode.path !== '/calculate-simple') {
    await fill('年齢', '36', page.getByRole('textbox', { name: '年齢' }));
  }
  if (mode.path === '/calculate-disaster') {
    await fill('被災前の年収', '0');
    for (const question of [
      '住宅が被害を受けていますか？',
      '家財の３分の１以上の損害が発生しましたか？',
      '災害により負傷し、1ヶ月以上療養を続けていますか？',
      '災害によって、精神または身体に重い障害がありますか？',
      '家族に災害で亡くなった方はいますか？',
    ]) {
      await choose(question, 'いいえ');
    }
  } else {
    await fill('年収', '0');
  }
  if (mode.path === '/calculate') {
    await fill('預貯金', '0');
    await choose('現在仕事をしていますか？', 'いいえ');
    await choose(
      '病気やけが、障害はありますか？（複数選択可）',
      'いずれでもない'
    );
    await choose('介護施設に入所していますか？', 'いいえ');
    await choose(
      '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      'いいえ'
    );
    await choose('家を借りたいですか？', 'いいえ');
    await choose('妊娠中、または産後6ヵ月以内ですか？', 'いいえ');
    await choose('困りごとはありますか？（複数選択可）', 'いずれでもない');
  }
  await choose('配偶者はいますか？', 'いいえ');
  await choose('子どもの人数', 'いいえ');
  if (mode.path !== '/calculate-simple') {
    await choose('親の人数', 'いいえ');
  }
};
// In the simple mode, the first child's age is the last question.
const answerOneChild = async () => {
  await shown('子どもの人数');
  await page.getByRole('textbox', { name: '人数', exact: true }).fill('1');
  await next();
  await fill(
    '子ども（1人目）について',
    '2',
    page.getByRole('textbox', { name: '年齢', exact: true })
  );
};

const loanResultShown = async () => {
  await shown('見積もり結果');
  await visible(button('生活支援費 ~15 万円/月'));
  await visible(button('緊急小口資金 ~10 万円'));
};
const childBenefitShown = async () => {
  await shown('見積もり結果');
  await visible(button('児童手当 1.5 万円/月'));
};

describe('answering from the top page to the result', () => {
  for (const mode of modes) {
    it(
      `shows the calculated result in ${mode.name}`,
      {
        timeout,
        tags: ['transition:consent', 'transition:forward', 'display:present'],
      },
      async () => {
        await consentAndStart(mode);
        await answerWithoutFamily(mode);
        await pathname('/result');
        await loanResultShown();
        await shown(mode.label);
        expect(button('児童手当 1.5 万円/月').query()).toBeNull();
        expect(Object.values(sent().居住都道府県)).toEqual(['東京都']);
        expect(Object.values(sent().居住市区町村)).toEqual(['渋谷区']);
        expect(sent().子一覧).toEqual([]);
      }
    );
  }
});

describe('going back and answering again', () => {
  it(
    'restores earlier answers when going back in the middle of the questions',
    { timeout, tags: ['transition:back', 'transition:restore'] },
    async () => {
      await consentAndStart(simple);
      await answerAddress();
      await fill('年収', '123');
      await choose('配偶者はいますか？', 'いいえ');
      await shown('子どもの人数');
      await back();
      await shown('配偶者はいますか？');
      await back();
      await shown('年収');
      await hasValue(textbox(), '123');
      await back();
      await shown('寝泊まりしている地域');
      await hasValue(prefecture(), '東京都');
      await hasValue(city(), '渋谷区');
      await next();
      await shown('年収');
      await hasValue(textbox(), '123');
      await next();
      await choose('配偶者はいますか？', 'いいえ');
      await choose('子どもの人数', 'いいえ');
      await loanResultShown();
      // The restored answers, not empty ones, are what the app sends.
      expect(
        Object.values(requests[requests.length - 1].世帯員.あなた.収入 ?? {})
      ).toEqual([1230000]);
      expect(Object.values(sent().居住市区町村)).toEqual(['渋谷区']);
    }
  );

  // Known defect: the question screen keeps its finished state and sends the
  // user straight back to the result, so the answer cannot be changed.
  it.fails(
    'changes an answer after going back from the result with the browser',
    { timeout, tags: ['transition:back', 'display:present'] },
    async () => {
      await consentAndStart(simple);
      await answerWithoutFamily(simple);
      await loanResultShown();
      window.history.back();
      await pathname(simple.path);
      await answerOneChild();
      await childBenefitShown();
      expect(sent().子一覧).toEqual(['子ども1']);
    }
  );

  // Known defect: after a result, choosing a mode again does not restart the
  // questions, so the new estimate shows the previous result again.
  it.fails(
    'starts a new estimate from the home button after a result',
    { timeout, tags: ['transition:forward', 'display:present'] },
    async () => {
      await consentAndStart(simple);
      await answerWithoutFamily(simple);
      await loanResultShown();
      await link('トップへ戻る').click();
      await pathname('/');
      // Consent given earlier in the same page load still applies.
      await href(link(simple.name), simple.path);
      await link(simple.name).click();
      await pathname(simple.path);
      await answerAddress();
      await fill('年収', '0');
      await choose('配偶者はいますか？', 'いいえ');
      await answerOneChild();
      await childBenefitShown();
      expect(sent().子一覧).toEqual(['子ども1']);
    }
  );
});

describe('sharing the result', () => {
  it(
    'reopens the copied result link in a new render with the same result and mode',
    { timeout, tags: ['sharing:roundtrip', 'sharing:copy'] },
    async () => {
      await consentAndStart(simple);
      await answerAddress();
      await fill('年収', '0');
      await choose('配偶者はいますか？', 'いいえ');
      await answerOneChild();
      await childBenefitShown();
      const answered = sent();
      const writeText = vi
        .spyOn(navigator.clipboard, 'writeText')
        .mockResolvedValue();
      await button('結果のリンクをコピー').click();
      await expect.poll(() => writeText.mock.calls.length).toBe(1);
      const shared = new URL(writeText.mock.calls[0][0]);
      expect(shared.pathname).toBe('/result');

      await cleanup();
      requests = [];
      await openApp(`${shared.pathname}${shared.search}`);
      await childBenefitShown();
      await visible(button('生活支援費 ~20 万円/月'));
      await shown(simple.label);
      expect(sent().子一覧).toEqual(['子ども1']);
      expect(sent().居住都道府県).toEqual(answered.居住都道府県);
      expect(sent().居住市区町村).toEqual(answered.居住市区町村);
      // A new render keeps nothing from before: consent is asked again.
      await link('トップへ戻る').click();
      await pathname('/');
      await href(link(simple.name), '/');
    }
  );
});
