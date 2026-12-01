import { test, expect } from '@playwright/test';
import loanResponse from '../src/mocks/calculate/loan-only.response.json';
import { calculationDate } from '../src/mocks/calculateFixtures';
import {
  answerAddress,
  answerAmount,
  answerChoice,
  expectCalculationInput,
  expectLoanResult,
  next,
  startCalculation,
  waitForCalculation,
} from './helpers';

test(
  '地震被災者支援見積もりで同意・被害の入力・送信から貸付結果まで進む',
  {
    tag: [
      '@compatibility:smoke',
      '@display:present',
      '@transition:forward',
      '@communication:success',
    ],
  },
  async ({ page }) => {
    // The response only feeds the result screen; disaster amounts are not asserted.
    await page.route('**/calculate', async (route) => {
      if (route.request().method() !== 'POST') return route.continue();
      await route.fulfill({ json: loanResponse });
    });
    await startCalculation(page, 'disaster');
    await answerAddress(page);
    await page.getByLabel('年齢', { exact: true }).fill('36');
    await next(page);
    await answerAmount(page, '被災前の年収');
    await answerChoice(page, '住宅が被害を受けていますか？', 'はい');
    await answerChoice(
      page,
      '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
      '全壊（損害割合50%以上）'
    );
    await answerChoice(page, '住宅再建方法', '建設または購入');
    await answerChoice(
      page,
      '家財の３分の１以上の損害が発生しましたか？',
      'はい'
    );
    await answerChoice(
      page,
      '災害により負傷し、1ヶ月以上療養を続けていますか？',
      'いいえ'
    );
    await answerChoice(
      page,
      '災害によって、精神または身体に重い障害がありますか？',
      'いいえ'
    );
    await answerChoice(page, '家族に災害で亡くなった方はいますか？', 'いいえ');
    await answerChoice(page, '配偶者はいますか？', 'いいえ');
    await answerChoice(page, '子どもの人数', 'いいえ');

    const calculation = waitForCalculation(page);
    await answerChoice(page, '親の人数', 'いいえ');
    const request = await calculation;
    expectCalculationInput(request, []);
    expect(request.postDataJSON().世帯一覧.世帯1).toMatchObject({
      被災している: { [calculationDate]: true },
      住宅被害: { [calculationDate]: '全壊' },
      住宅再建方法: { [calculationDate]: '建設または購入' },
      家財の損害: { [calculationDate]: '三分の一以上' },
      災害で死亡した世帯員の人数: { [calculationDate]: 0 },
    });

    await expectLoanResult(page);
    await expect(
      page.getByText('地震被災者支援見積もり', { exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: '災害支援ナビゲーター' })
    ).toHaveAttribute('href', 'https://civictechsodegaura.org/noto/');
  }
);
