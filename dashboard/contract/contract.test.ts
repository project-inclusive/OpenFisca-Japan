// 条件の表・世帯の JSON・変数の名前の一覧を作り、commit したファイルと同じかを確かめる。
// 作り直すときは `make contract-households`（vitest の --update）、確かめるときは `make check-contract-households`。
// できたファイルは、リポジトリのルートの tests/contract の pytest が OpenFisca に送る。
import { existsSync, readdirSync } from 'node:fs';
import { format } from 'prettier';
import { describe, expect, test } from 'vitest';
import {
  constraints,
  coveredPairs,
  factors,
  householdFor,
  lowerBound,
  pairwiseCases,
  requiredPairs,
  variableNames,
} from './conditions';

// prettier --check を通る形で書く
const asJson = (value: unknown) =>
  format(JSON.stringify(value), { parser: 'json' });

const cases = pairwiseCases();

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
    const directory = new URL('./households', import.meta.url);
    const expected = new Set(cases.map((row) => `${row.id}.json`));
    const files = existsSync(directory) ? readdirSync(directory) : [];
    expect(files.filter((file) => !expected.has(file))).toEqual([]);
  });
});

test('変数の名前の一覧は commit したものと同じ', async () => {
  await expect(await asJson(variableNames())).toMatchFileSnapshot(
    './variable_names.json'
  );
});
