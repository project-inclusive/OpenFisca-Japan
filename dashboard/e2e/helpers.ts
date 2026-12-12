import { expect, Page, Request } from '@playwright/test';
import { calculationDate } from '../src/mocks/calculateFixtures';

// E2E_REAL_BACKEND=1 sends /calculate to the backend the build points at
// (http://localhost:50000 unless VITE_BRANCH is set) instead of a fixed response.
// Amounts are then not asserted; the result screen must show at least one programme.
export const realBackend = process.env.E2E_REAL_BACKEND === '1';
const realResultTimeout = 30_000;

export async function respondToCalculation(page: Page, response: object) {
  if (realBackend) return;
  await page.route('**/calculate', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    await route.fulfill({ json: response });
  });
}

// Runs the amount assertions for the fixed response, or the real-backend check.
export async function expectCalculationResult(
  page: Page,
  expectFixedResult: () => Promise<void>
) {
  if (!realBackend) return expectFixedResult();
  await expect(page).toHaveURL(/\/result$/, { timeout: realResultTimeout });
  await expect(page.getByText('見積もり結果', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /万円/ }).first()).toBeVisible({
    timeout: realResultTimeout,
  });
}

const modes = {
  simple: {
    entry: (page: Page) => page.getByTestId('calculate-simple-button'),
    path: /\/calculate-simple$/,
    label: 'かんたん見積もり',
  },
  detailed: {
    entry: (page: Page) => page.getByTestId('calculate-detail-button'),
    path: /\/calculate$/,
    label: 'くわしく見積もり',
  },
  // The disaster entry has no test id; its link name is the visible label.
  disaster: {
    entry: (page: Page) =>
      page.getByRole('link', {
        name: '地震被災者支援制度見積もり',
        exact: true,
      }),
    path: /\/calculate-disaster$/,
    label: '地震被災者支援見積もり',
  },
} as const;

export async function startCalculation(page: Page, mode: keyof typeof modes) {
  await page.clock.setFixedTime(new Date(`${calculationDate}T12:00:00+09:00`));
  await page.goto('/');
  await modes[mode].entry(page).click();
  await page.getByTestId('restrictions-checkbox').click();
  await page.getByTestId('terms-checkbox').click();
  await page.getByTestId('start-button').click();
  await expect(page).toHaveURL(modes[mode].path);
  await expect(page.getByText('あなたについて', { exact: true })).toBeVisible();
  await expect(
    page.getByText(modes[mode].label, { exact: true })
  ).toBeVisible();
}

export async function next(page: Page) {
  await page.getByRole('button', { name: '次へ', exact: true }).click();
}

export async function answerChoice(
  page: Page,
  question: string,
  answer: string
) {
  await expect(page.getByText(question, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: answer, exact: true }).click();
  await next(page);
}

export async function answerAmount(page: Page, question: string) {
  await expect(page.getByText(question, { exact: true })).toBeVisible();
  await page.getByTestId('amount-input').fill('0');
  await next(page);
}

export async function answerAddress(page: Page) {
  await page.getByTestId('select-prefecture').selectOption('東京都');
  await page.getByTestId('select-city').selectOption('渋谷区');
  await next(page);
}

export function waitForCalculation(page: Page) {
  return page.waitForRequest(
    (request) =>
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/calculate'
  );
}

export function expectCalculationInput(request: Request, children: string[]) {
  expect(request.headers()['content-type']).toBe('application/json');
  expect(request.postDataJSON()).toMatchObject({
    世帯員: { あなた: { 収入: { [calculationDate]: 0 } } },
    世帯一覧: {
      世帯1: {
        親一覧: ['あなた'],
        子一覧: children,
        居住都道府県: { [calculationDate]: '東京都' },
        居住市区町村: { [calculationDate]: '渋谷区' },
        生活支援費: { [calculationDate]: null },
        緊急小口資金: { [calculationDate]: null },
      },
    },
  });
}

// 生活支援費 differs by mock: 15 万円 in loan-only.response.json, 20 万円 in
// both.response.json (amounts floored to 0.1 万円).
export async function expectLoanResult(
  page: Page,
  livingSupport = '生活支援費 ~15 万円/月'
) {
  await expect(page).toHaveURL(/\/result$/);
  await expect(page.getByText('見積もり結果', { exact: true })).toBeVisible();
  await expect(
    page.getByText('借りられる可能性のあるお金', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: livingSupport, exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '緊急小口資金 ~10 万円', exact: true })
  ).toBeVisible();
}
