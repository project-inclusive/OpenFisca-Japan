// 条件の表・世帯の JSON・答えを差し替えた世帯の JSON・変数の名前の一覧を作り、commit したファイルと同じかを確かめる。
// 作り直すときは `make contract-households`（vitest の --update）、確かめるときは `make check-contract-households`。
// できたファイルは、リポジトリのルートの tests/contract の pytest が OpenFisca に送る。
// 全体の流れは householdFlow.ts の冒頭にある。
import { existsSync, readdirSync } from 'node:fs';
import { format } from 'prettier';
import { describe, expect, test } from 'vitest';
import {
  type Conditions,
  constraints,
  coveredPairs,
  factors,
  type FactorName,
  lowerBound,
  pairwiseCases,
  requiredPairs,
} from './conditions';
import {
  answerVariants,
  askedSteps,
  householdFor,
  type Step,
} from './householdFlow';
import { variableNames } from './variableNames';

// prettier --check を通る形で書く
const asJson = (value: unknown) =>
  format(JSON.stringify(value), { parser: 'json' });

const cases = pairwiseCases();

// 一覧にない ID のファイル（一覧から消えたもの）
const leftovers = (path: string, listed: { id: string }[]) => {
  const directory = new URL(path, import.meta.url);
  const expected = new Set(listed.map(({ id }) => `${id}.json`));
  const files = existsSync(directory) ? readdirSync(directory) : [];
  return files.filter((file) => !expected.has(file));
};

// 条件の水準が、質問を聞くかどうかや聞く人数に表れるもの。収入の帯と居住地は、水準によらず同じ質問を聞くため対象にしない。
// expected は条件の表の行から決まる聞き方、actual は実際に聞かれた質問から数えた聞き方（はい/いいえか人数）。
const askedTo =
  (key: string, relationship = 'あなた') =>
  (steps: Step[]) =>
    steps.some(
      (step) => step.key === key && step.member.relationship === relationship
    );
const membersAsked = (relationship: string) => (steps: Step[]) =>
  new Set(
    steps
      .filter((step) => step.member.relationship === relationship)
      .map((step) => step.member.index)
  ).size;
const count = (row: Conditions) => (row.人数 === '2人' ? 2 : 1);

const flowChecks: {
  条件: FactorName;
  質問: string;
  expected: (row: Conditions) => boolean | number;
  actual: (steps: Step[]) => boolean | number;
}[] = [
  // モード: くわしく見積もりだけが預貯金を、地震被災者支援制度見積もりだけが被災前の年収を聞く
  {
    条件: 'モード',
    質問: '預貯金（あなた）',
    expected: (row) => row.モード === 'くわしく見積もり',
    actual: askedTo('預貯金'),
  },
  {
    条件: 'モード',
    質問: '被災前の年収（あなた）',
    expected: (row) => row.モード === '地震被災者支援制度見積もり',
    actual: askedTo('被災前の年収'),
  },
  {
    条件: '世帯の型',
    質問: '配偶者への質問',
    expected: (row) => ['夫婦', '夫婦と子ども'].includes(row.世帯の型),
    actual: (steps) => membersAsked('配偶者')(steps) > 0,
  },
  {
    条件: '人数',
    質問: '子どもへの質問（聞いた子どもの人数）',
    expected: (row) =>
      ['ひとり親', '夫婦と子ども'].includes(row.世帯の型) ? count(row) : 0,
    actual: membersAsked('子ども'),
  },
  {
    条件: '人数',
    質問: '親への質問（聞いた親の人数）',
    expected: (row) => (row.世帯の型 === '親と同居' ? count(row) : 0),
    actual: membersAsked('親'),
  },
  {
    条件: '年齢',
    質問: '年齢（あなた）',
    expected: (row) => row.年齢 !== '聞かない',
    actual: askedTo('年齢'),
  },
  {
    条件: '災害の状況',
    質問: '住宅が被害を受けていますか？（あなた）',
    expected: (row) => row.災害の状況 !== '聞かない',
    actual: askedTo('住宅が被害を受けていますか？'),
  },
  {
    条件: '災害の状況',
    質問: '住宅被害の状況（あなた）',
    expected: (row) => ['全壊', '中規模半壊'].includes(row.災害の状況),
    actual: askedTo(
      '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）'
    ),
  },
  {
    条件: '病気・障害',
    質問: '入院中ですか？（あなた）',
    expected: (row) => row['病気・障害'] === '病気で入院',
    actual: askedTo('入院中ですか？'),
  },
  {
    条件: '病気・障害',
    質問: '身体障害者手帳を持っていますか？（あなた）',
    expected: (row) => row['病気・障害'] === '身体障害者手帳1級',
    actual: askedTo('身体障害者手帳を持っていますか？'),
  },
];

const willAsk = (value: boolean | number) =>
  typeof value === 'number' ? `${value} 人に聞く` : value ? '聞く' : '聞かない';
const wasAsked = (value: boolean | number) =>
  typeof value === 'number'
    ? `${value} 人に聞かれた`
    : value
    ? '聞かれた'
    : '聞かれなかった';

describe('契約の条件の表', () => {
  test('2 つの条件の水準の組で起こりうるものは、どれも表のどこかの行に出る', () => {
    const required = requiredPairs();
    const covered = coveredPairs(cases.map((row) => row.条件));
    expect([...required].filter((pair) => !covered.has(pair))).toEqual([]);
    expect(cases.length).toBeGreaterThanOrEqual(lowerBound());
  });

  test('どの行も、質問の流れで起こりえない組み合わせを含まない', () => {
    for (const row of cases) {
      expect(
        constraints
          .filter((constraint) => !constraint.holds(row.条件))
          .map((constraint) => constraint.reason)
      ).toEqual([]);
    }
  });

  test.each(cases)('$id の条件の水準は、実際に聞かれた質問と合う', (row) => {
    const steps = askedSteps(row.条件);
    const mismatches = flowChecks.flatMap((check) => {
      const expected = check.expected(row.条件);
      const actual = check.actual(steps);
      if (expected === actual) return [];
      return [
        `${row.id}: ${check.条件}=${row.条件[check.条件]} では「${
          check.質問
        }」を` + `${willAsk(expected)}はずだが、実際は${wasAsked(actual)}`,
      ];
    });
    expect(
      mismatches,
      `条件の表の水準と質問の流れが合わない。\n${mismatches.join('\n')}\n` +
        'conditions.ts の constraints（起こりえない組み合わせ）と householdFlow.ts の answerFor（水準からの回答）を見直す'
    ).toEqual([]);
  });

  test('条件の表は commit したものと同じ', async () => {
    const table = {
      条件: factors.map((factor) => ({
        名前: factor.name,
        水準: factor.levels,
      })),
      起こりえない組み合わせ: constraints.map(
        (constraint) => constraint.reason
      ),
      起こりうる二つの条件の組: requiredPairs().size,
      行の数の下限: lowerBound(),
      組み合わせ: cases,
    };
    await expect(await asJson(table)).toMatchFileSnapshot('./cases.json');
  });
});

describe('世帯の JSON', () => {
  test.each(cases)(
    '$id の回答から作った世帯の JSON は commit したものと同じ',
    async (row) => {
      await expect(await asJson(householdFor(row.条件))).toMatchFileSnapshot(
        `./households/${row.id}.json`
      );
    }
  );

  // ない行のファイルは上のテストが見つける。ここでは表から消えた行のファイルの残りを見つける。
  test('households に表にない行の世帯の JSON が残っていない', () => {
    expect(leftovers('./households', cases)).toEqual([]);
  });
});

const { variants, unreached } = answerVariants(cases);

describe('答えを差し替えた世帯の JSON', () => {
  test('質問の定義にある質問は、どれも条件の表か答えの差し替えの流れで着く', () => {
    expect(
      unreached,
      `どの流れからも着かない質問がある: ${unreached.join('、')}。` +
        'docs/dev_note.md の「質問を足したとき」の節を見て、着く流れを条件の表に足す'
    ).toEqual([]);
  });

  test('差し替えの一覧は commit したものと同じ', async () => {
    const list = {
      件数: variants.length,
      着かない質問: unreached,
      世帯: variants.map(({ household: _, ...variant }) => variant),
    };
    await expect(await asJson(list)).toMatchFileSnapshot('./answers.json');
  });

  test.each(variants)(
    '$id の世帯の JSON は commit したものと同じ',
    async ({ id, household }) => {
      await expect(await asJson(household)).toMatchFileSnapshot(
        `./answers/${id}.json`
      );
    }
  );

  test('answers に一覧にない世帯の JSON が残っていない', () => {
    expect(leftovers('./answers', variants)).toEqual([]);
  });
});

test('変数の名前の一覧は commit したものと同じ', async () => {
  await expect(await asJson(variableNames())).toMatchFileSnapshot(
    './variable_names.json'
  );
});
