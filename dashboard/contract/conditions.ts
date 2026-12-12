// 契約テストの条件の表。条件と水準（factors）、質問の流れで起こりえない組み合わせ（constraints）、
// 2 つの条件の水準の組がどれも一度は出るように行を選ぶペアワイズ（pairwiseCases）を置く。
// 条件と水準は、制度の境目を狙って人が決めるもので、質問の定義からは作らない。
// 表の行を質問への答えに読み替えて世帯の JSON にするのは householdFlow.ts、表は contract.test.ts が cases.json に書き出す。

// 条件と水準。水準の並びは、組み合わせを選ぶときの優先の順でもある。
export const factors = [
  {
    name: 'モード',
    levels: [
      'かんたん見積もり',
      'くわしく見積もり',
      '地震被災者支援制度見積もり',
    ],
  },
  {
    name: '世帯の型',
    levels: ['単身', '夫婦', 'ひとり親', '夫婦と子ども', '親と同居'],
  },
  // 子どものいる型では子どもの人数、親と同居では親の人数
  { name: '人数', levels: ['なし', '1人', '2人'] },
  // あなたの年齢（配偶者も同じ年齢。子どもは 16 歳・3 歳の順、親はあなたの 30 歳上）
  { name: '年齢', levels: ['聞かない', '25歳', '45歳', '70歳'] },
  // あなたの年収（地震被災者支援では被災前の年収）
  { name: '収入の帯', levels: ['0円', '200万円', '800万円'] },
  // 住所は representatives.ts の residences
  {
    name: '居住地',
    levels: ['東京都渋谷区', '埼玉県富士見市', '沖縄県那覇市'],
  },
  {
    name: '災害の状況',
    levels: ['聞かない', '被害なし', '全壊', '中規模半壊'],
  },
  // あなたの病気・障害
  { name: '病気・障害', levels: ['なし', '病気で入院', '身体障害者手帳1級'] },
] as const;

export type FactorName = (typeof factors)[number]['name'];
export type Conditions = Record<FactorName, string>;
export type ContractCase = { id: string; 条件: Conditions };

// 質問の流れで起こりえない組み合わせ。理由は表に残す。
export const constraints: {
  reason: string;
  holds: (row: Conditions) => boolean;
}[] = [
  {
    reason: 'かんたん見積もりはあなたの年齢を聞かず、ほかのモードは聞く。',
    holds: (row) =>
      (row.モード === 'かんたん見積もり') === (row.年齢 === '聞かない'),
  },
  {
    reason:
      '災害の状況は地震被災者支援制度見積もりでだけ聞き、そのモードでは必ず聞く。',
    holds: (row) =>
      (row.モード === '地震被災者支援制度見積もり') ===
      (row.災害の状況 !== '聞かない'),
  },
  {
    reason: '病気・障害の質問は、くわしく見積もりでだけ聞く。',
    holds: (row) =>
      row['病気・障害'] === 'なし' || row.モード === 'くわしく見積もり',
  },
  {
    reason: 'かんたん見積もりは親の人数を聞かない。',
    holds: (row) =>
      row.モード !== 'かんたん見積もり' || row.世帯の型 !== '親と同居',
  },
  {
    reason:
      '単身と夫婦は子どもも親もいないため人数が「なし」で、ほかの型は 1 人以上。',
    holds: (row) =>
      ['単身', '夫婦'].includes(row.世帯の型) === (row.人数 === 'なし'),
  },
];

const toRow = (indexes: number[]): Conditions =>
  Object.fromEntries(
    factors.map((factor, i) => [factor.name, factor.levels[indexes[i]]])
  ) as Conditions;

const isValid = (row: Conditions) =>
  constraints.every((constraint) => constraint.holds(row));

// 条件の水準のすべての組み合わせのうち、起こりうるもの（定義の順）
const validCombinations = () => {
  const combinations: number[][] = [[]];
  for (const factor of factors) {
    const next: number[][] = [];
    for (const prefix of combinations) {
      for (let level = 0; level < factor.levels.length; level++) {
        next.push([...prefix, level]);
      }
    }
    combinations.splice(0, combinations.length, ...next);
  }
  return combinations.filter((indexes) => isValid(toRow(indexes)));
};

const pairsOf = (indexes: number[]) => {
  const keys: string[] = [];
  for (let i = 0; i < indexes.length; i++) {
    for (let j = i + 1; j < indexes.length; j++) {
      keys.push(`${i}:${indexes[i]}|${j}:${indexes[j]}`);
    }
  }
  return keys;
};

// 起こりうる組み合わせに一度でも出る、2 つの条件の水準の組
export const requiredPairs = () =>
  new Set(validCombinations().flatMap((indexes) => pairsOf(indexes)));

export const coveredPairs = (rows: Conditions[]) =>
  new Set(
    rows.flatMap((row) =>
      pairsOf(
        factors.map((factor) =>
          (factor.levels as readonly string[]).indexOf(row[factor.name])
        )
      )
    )
  );

// 2 つの条件の組で、起こりうる水準の組がもっとも多いものの数。行の数はこれより少なくできない。
export const lowerBound = () => {
  const counts = new Map<string, number>();
  for (const pair of requiredPairs()) {
    const [left, right] = pair.split('|');
    const key = `${left.split(':')[0]}|${right.split(':')[0]}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Math.max(...counts.values());
};

// ペアワイズ: まだ出ていない組をもっとも多く含む組み合わせを、定義の順で先のものから選ぶことを、
// すべての組が出るまで繰り返す。同じ定義からはいつも同じ表になる。
export const pairwiseCases = (): ContractCase[] => {
  const candidates = validCombinations().map((indexes) => ({
    indexes,
    pairs: pairsOf(indexes),
  }));
  const uncovered = new Set(candidates.flatMap(({ pairs }) => pairs));
  const rows: Conditions[] = [];
  while (uncovered.size > 0) {
    let best = candidates[0];
    let bestCount = -1;
    for (const candidate of candidates) {
      const count = candidate.pairs.filter((pair) =>
        uncovered.has(pair)
      ).length;
      if (count > bestCount) {
        best = candidate;
        bestCount = count;
      }
    }
    best.pairs.forEach((pair) => uncovered.delete(pair));
    rows.push(toRow(best.indexes));
  }
  return rows.map((row, i) => ({
    id: `c${String(i + 1).padStart(2, '0')}`,
    条件: row,
  }));
};
