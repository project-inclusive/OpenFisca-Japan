// 契約テストの条件の表と、表の 1 行から /calculate に送る世帯の JSON を作る仕組み。
// 世帯の JSON は、画面と同じく質問の状態機械に回答を送り、結果の状態で toOpenFiscaHousehold を通して作る。
import { isDeepStrictEqual } from 'node:util';
import { createActor } from 'xstate';
import configData from '../src/config/app_config.json';
import { calculationDate } from '../src/mocks/calculateFixtures';
import {
  toFrontendHousehold,
  toOpenFiscaHousehold,
} from '../src/state/convert';
import type { HouseholdMember } from '../src/state/household';
import {
  isAddressQuestion,
  isAgeQuestion,
  isAmountOfMoneyQuestion,
  isBooleanQuestion,
  isMultipleSelectionQuestion,
  isPersonNumQuestion,
  isSelectionQuestion,
  multipleSelectionQuestionDefinitions,
  type QuestionKey,
  questionKeys,
  selectionQuestionDefinitions,
} from '../src/state/questionDefinition';
import {
  type QuestionEvent,
  questionStateMachine,
  type QuestionStateContext,
} from '../src/state/questionState';

export const currentDate = calculationDate;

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

const ages: Record<string, number | undefined> = {
  聞かない: undefined,
  '25歳': 25,
  '45歳': 45,
  '70歳': 70,
};
const incomes: Record<string, number> = {
  '0円': 0,
  '200万円': 200,
  '800万円': 800,
};
const residences: Record<string, { prefecure: string; municipality: string }> =
  {
    東京都渋谷区: { prefecure: '東京都', municipality: '渋谷区' },
    埼玉県富士見市: { prefecure: '埼玉県', municipality: '富士見市' },
    沖縄県那覇市: { prefecure: '沖縄県', municipality: '那覇市' },
  };
const childAges = [16, 3];

const memberAge = (row: Conditions, member: HouseholdMember) => {
  const selfAge = ages[row.年齢];
  if (member.relationship === '子ども') return childAges[member.index];
  if (member.relationship === '親') return (selfAge ?? 40) + 30;
  return selfAge ?? 40;
};

const memberIncome = (row: Conditions, member: HouseholdMember) => {
  const selfIncome = incomes[row.収入の帯];
  if (member.relationship === 'あなた') return selfIncome;
  if (member.relationship === '配偶者') return selfIncome > 0 ? 100 : 0;
  return 0;
};

const hasSpouse = (row: Conditions) =>
  ['夫婦', '夫婦と子ども'].includes(row.世帯の型);
const memberCount = (row: Conditions) => (row.人数 === '2人' ? 2 : 1);
const damaged = (row: Conditions) =>
  ['全壊', '中規模半壊'].includes(row.災害の状況);

// 質問への回答。条件の表で決めていない質問は、型ごとの代表の答えの先頭
// （はい/いいえなら「いいえ」、複数選択なら「選ばない」）にする。
export const answerFor = (
  key: QuestionKey,
  member: HouseholdMember,
  row: Conditions
): unknown => {
  const self = member.relationship === 'あなた';
  const selection = (value: unknown) => ({
    type: 'Selection',
    selection: value,
  });
  const boolean = (value: boolean) => ({ type: 'Boolean', selection: value });
  const personNum = (value: number) => ({
    type: 'PersonNum',
    selection: value,
  });
  const money = (value: number) => ({
    type: 'AmountOfMoney',
    selection: value,
    unit: '万円',
  });
  switch (key) {
    case '見積もりモード':
      return selection(row.モード);
    case '寝泊まりしている地域':
      return { type: 'Address', ...residences[row.居住地] };
    case '年齢':
      return { type: 'Age', selection: memberAge(row, member) };
    case '年収':
    case '被災前の年収':
      return money(memberIncome(row, member));
    case '預貯金':
      return money(self ? 30 : 0);
    case '現在仕事をしていますか？':
      return boolean(memberIncome(row, member) > 0);
    case '仕事':
      return selection('会社員');
    case '病気やけが、障害はありますか？':
      return {
        type: 'MultipleSelection',
        selection: !self
          ? []
          : row['病気・障害'] === '病気で入院'
          ? ['病気がある']
          : row['病気・障害'] === '身体障害者手帳1級'
          ? ['障害がある']
          : [],
      };
    case '入院中ですか？':
      return boolean(self && row['病気・障害'] === '病気で入院');
    case '身体障害者手帳を持っていますか？':
      return selection(
        self && row['病気・障害'] === '身体障害者手帳1級'
          ? '1級'
          : '上記以外／持っていない'
      );
    case '精神障害者保健福祉手帳を持っていますか？':
    case '療育手帳、または愛の手帳を持っていますか？':
      return selection('上記以外／持っていない');
    case '放射線障害がありますか？':
    case '妊娠中、または産後6ヵ月以内ですか？':
      return selection('いいえ');
    case '配偶者はいますか？':
      return boolean(hasSpouse(row));
    case '子どもの人数':
      return personNum(
        ['ひとり親', '夫婦と子ども'].includes(row.世帯の型)
          ? memberCount(row)
          : 0
      );
    case '親の人数':
      return personNum(row.世帯の型 === '親と同居' ? memberCount(row) : 0);
    case '高校に通っていますか？': {
      const age = memberAge(row, member);
      return boolean(
        member.relationship === '子ども' && age >= 15 && age <= 18
      );
    }
    case '通っている高校の種類を選んでください（1）':
      return selection('全日制課程');
    case '通っている高校の種類を選んでください（2）':
      return selection('公立');
    case '家を借りたいですか？':
      return boolean(memberIncome(row, member) === 0);
    case '住宅が被害を受けていますか？':
      return boolean(damaged(row));
    case '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）':
      return selection(
        row.災害の状況 === '全壊'
          ? '全壊（損害割合50%以上）'
          : '中規模半壊（損害割合30%台）'
      );
    case '住宅再建方法':
      return selection(row.災害の状況 === '全壊' ? '建設または購入' : '補修');
    case '家財の３分の１以上の損害が発生しましたか？':
      return boolean(row.災害の状況 === '全壊');
    case '家族に災害で亡くなった方はいますか？':
      return personNum(row.災害の状況 === '全壊' ? 1 : 0);
  }
  return representatives(key)[0];
};

const isQuestion = (value: unknown): value is QuestionKey =>
  questionKeys.includes(value as QuestionKey);

// 回答の流れの中の 1 つの質問（何番目に聞かれたか・誰に聞かれたか・何と答えたか）
export type Step = {
  key: QuestionKey;
  member: HouseholdMember;
  answer: unknown;
};
// 流れの step 番目の質問だけ、条件の表の回答の代わりに value と答える
export type Override = { step: number; value: unknown };
type Flow = {
  row: Conditions;
  overrides: Override[];
  steps: Step[];
  context: QuestionStateContext;
};

// 画面と同じく、今の質問に回答して次へ進むことを、結果の状態まで繰り返す。
const runFlow = (row: Conditions, overrides: Override[] = []): Flow => {
  const actor = createActor(questionStateMachine).start();
  const steps: Step[] = [];
  for (let step = 0; actor.getSnapshot().value !== 'result'; step++) {
    const snapshot = actor.getSnapshot();
    const key = snapshot.value;
    if (!isQuestion(key) || step > 1000) {
      throw new Error(`結果の状態に着かない: ${String(key)}（${step} 回目）`);
    }
    const member = snapshot.context.currentMember;
    const override = overrides.find((each) => each.step === step);
    const answer = override ? override.value : answerFor(key, member, row);
    steps.push({ key, member, answer });
    actor.send({ type: key, value: answer } as QuestionEvent);
    actor.send({ type: 'next' });
  }
  const { context } = actor.getSnapshot();
  actor.stop();
  return { row, overrides, steps, context };
};

export const answeredContext = (row: Conditions): QuestionStateContext =>
  runFlow(row).context;

// 条件の表の回答で結果の状態まで進めたときに聞かれた質問（聞かれた順）
export const askedSteps = (row: Conditions): Step[] => runFlow(row).steps;

// /calculate に送る本文と同じもの（JSON.stringify で値が undefined の項目は落ちる）
const householdOf = (context: QuestionStateContext) =>
  JSON.parse(JSON.stringify(toOpenFiscaHousehold({ context, currentDate })));

export const householdFor = (row: Conditions) =>
  householdOf(answeredContext(row));

export type AnswerVariant = {
  id: string;
  起点: string;
  差し替え: {
    何番目: number;
    質問: QuestionKey;
    世帯員: string;
    答え: unknown;
  }[];
};

const memberName = ({ relationship, index }: HouseholdMember) =>
  relationship === 'あなた' || relationship === '配偶者'
    ? relationship
    : `${relationship}${index + 1}`;

// 質問の答えを 1 つずつ差し替えた世帯。条件の表の行の流れのうち、その質問に着く最初の行の流れを起点にし、
// その質問に最初に聞かれた世帯員の答えだけを代表の答えに差し替え、残りは条件の表の回答で結果の状態まで進める。
// 差し替えで初めて着く質問は、その差し替えた流れを起点に同じことを繰り返す。どの流れからも着かない質問は unreached に返す。
export const answerVariants = (cases: ContractCase[]) => {
  type Origin = { caseId: string; flow: Flow };
  const firstVisit = new Map<QuestionKey, { origin: Origin; step: number }>();
  const variants: (AnswerVariant & { household: unknown })[] = [];
  let frontier: Origin[] = cases.map((row) => ({
    caseId: row.id,
    flow: runFlow(row.条件),
  }));
  while (frontier.length > 0) {
    const reached: QuestionKey[] = [];
    for (const origin of frontier) {
      origin.flow.steps.forEach(({ key }, step) => {
        if (firstVisit.has(key)) return;
        firstVisit.set(key, { origin, step });
        reached.push(key);
      });
    }
    const next: Origin[] = [];
    for (const key of reached) {
      const { origin, step } = firstVisit.get(key)!;
      const given = origin.flow.steps[step].answer;
      for (const value of representatives(key)) {
        if (isDeepStrictEqual(value, given)) continue;
        const overrides = [...origin.flow.overrides, { step, value }];
        const flow = runFlow(origin.flow.row, overrides);
        variants.push({
          id: `a${String(variants.length + 1).padStart(3, '0')}`,
          起点: origin.caseId,
          差し替え: overrides.map((override) => ({
            何番目: override.step + 1,
            質問: flow.steps[override.step].key,
            世帯員: memberName(flow.steps[override.step].member),
            答え: override.value,
          })),
          household: householdOf(flow.context),
        });
        next.push({ caseId: origin.caseId, flow });
      }
    }
    frontier = next;
  }
  return {
    variants,
    unreached: questionKeys.filter((key) => !firstVisit.has(key)),
  };
};

// 型ごとの代表の答え。先頭は、条件の表で決めていない質問の回答にも使う。
// 変数の名前の照合には、回答の代表をひとつずつ変えた変換から名前を集める。
// 決まった世帯の型だけでは通らない分岐（手帳の種類・東京都だけの制度など）の名前も拾うためである。
const representatives = (key: QuestionKey): unknown[] => {
  if (isBooleanQuestion(key))
    return [false, true].map((selection) => ({ type: 'Boolean', selection }));
  if (isPersonNumQuestion(key))
    return [2, 0, 1].map((selection) => ({ type: 'PersonNum', selection }));
  if (isAgeQuestion(key))
    return [40, 16].map((selection) => ({ type: 'Age', selection }));
  if (isAmountOfMoneyQuestion(key))
    return [100, 0].map((selection) => ({
      type: 'AmountOfMoney',
      selection,
      unit: '万円',
    }));
  if (isSelectionQuestion(key))
    return selectionQuestionDefinitions[key].selections.map((selection) => ({
      type: 'Selection',
      selection,
    }));
  if (isMultipleSelectionQuestion(key)) {
    const selections: readonly string[] =
      multipleSelectionQuestionDefinitions[key].selections;
    return [[], [...selections], ...selections.map((value) => [value])].map(
      (selection) => ({ type: 'MultipleSelection', selection })
    );
  }
  if (isAddressQuestion(key))
    return Object.values(residences).map((residence) => ({
      type: 'Address',
      ...residence,
    }));
  throw new Error(`回答の代表が決まっていない質問: ${key as string}`);
};

const relationships = ['あなた', '配偶者', '子ども', '親'] as const;
const roles = ['親一覧', '子一覧', '祖父母一覧'];

const contextWith = (
  base: QuestionStateContext,
  key: QuestionKey,
  value: unknown
) => {
  const context = structuredClone(base) as any;
  for (const relationship of relationships) {
    context[key][relationship] = [value, value];
  }
  return context as QuestionStateContext;
};

// 名前を集める起点の答え。多くの分岐を通すよう、はい/いいえは「はい」、複数選択はすべて選ぶ。ほかの型は代表の先頭。
const broadest = (key: QuestionKey) =>
  representatives(key)[
    isBooleanQuestion(key) || isMultipleSelectionQuestion(key) ? 1 : 0
  ];

export const variableNames = () => {
  const initial = createActor(questionStateMachine).getSnapshot().context;
  const members = new Set<string>();
  const inputs = new Set<string>();
  const requested = new Set<string>();
  const frontend = new Set<string>();
  for (const mode of selectionQuestionDefinitions['見積もりモード']
    .selections) {
    let base = initial;
    for (const key of questionKeys) {
      base = contextWith(base, key, broadest(key));
    }
    base = contextWith(base, '見積もりモード', {
      type: 'Selection',
      selection: mode,
    });
    for (const key of questionKeys) {
      if (key === '見積もりモード') continue;
      for (const value of representatives(key)) {
        const context = contextWith(base, key, value);
        const household = JSON.parse(
          JSON.stringify(toOpenFiscaHousehold({ context, currentDate }))
        );
        for (const member of Object.values<object>(household.世帯員)) {
          Object.keys(member).forEach((name) => members.add(name));
        }
        for (const [name, field] of Object.entries<any>(
          household.世帯一覧.世帯1
        )) {
          if (roles.includes(name)) continue;
          (field[currentDate] === null ? requested : inputs).add(name);
        }
        Object.keys(toFrontendHousehold({ context }).制度).forEach((name) =>
          frontend.add(name)
        );
      }
    }
  }
  const result = configData.result;
  const loans = Object.values(result.貸付制度).flatMap((category) =>
    Object.keys(category.制度一覧)
  );
  const applicable = Object.values(result.該当制度.制度一覧).map(
    (info) => info.variableName
  );
  const entries = (kind: string, names: Iterable<string>) =>
    [...new Set(names)].sort().map((name) => ({ 区分: kind, 名前: name }));
  return {
    照合する名前: [
      ...entries('世帯員の入力', members),
      ...entries('世帯の入力', inputs),
      ...entries('計算を頼む変数', requested),
      ...entries(
        '結果の画面（給付制度）',
        Object.keys(result.給付制度.制度一覧)
      ),
      ...entries('結果の画面（貸付制度）', loans),
      ...entries('結果の画面（該当制度）', applicable),
    ],
    フロントエンドで計算する制度: [...frontend].sort(),
  };
};
