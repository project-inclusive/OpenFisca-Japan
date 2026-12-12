// 契約テストで /calculate に送る世帯の JSON の作り方。契約テストの入力の全体の流れは次のとおり。
//
//   条件の表（conditions.ts）の行
//     → 質問への答えに読み替える（answerFor）
//     → 画面と同じく状態機械に答えを送り、結果の状態まで進める（runFlow）
//     → toOpenFiscaHousehold → 世帯の JSON（households/c01.json …）
//   その流れの答えを 1 つ、型ごとの代表の答え（representatives.ts）に差し替える（answerVariants）
//     → 同じく結果の状態まで進めて世帯の JSON（answers/a001.json …、一覧は answers.json）
//   質問の定義から変数の名前を集める（variableNames.ts）→ variable_names.json
//
// できたファイルは contract.test.ts が書き出し（make contract-households）、commit したものと比べる
// （make check-contract-households）。commit したファイルは、リポジトリのルートの tests/contract の pytest が読み、
// /calculate に送って /spec の仕様に照らす。
// 答えは実装（状態機械と質問の定義）から作り、正しさはバックエンドの側（/calculate・/spec・制度の変数の定義）で判定する。
// そのため状態機械そのものの誤りはここでは見つからず、フロントエンドの単体テストと状態機械のテストが受け持つ。
import { isDeepStrictEqual } from 'node:util';
import { createActor } from 'xstate';
import { calculationDate } from '../src/mocks/calculateFixtures';
import { toOpenFiscaHousehold } from '../src/state/convert';
import type { HouseholdMember } from '../src/state/household';
import {
  type QuestionKey,
  questionKeys,
} from '../src/state/questionDefinition';
import {
  type QuestionEvent,
  questionStateMachine,
  type QuestionStateContext,
} from '../src/state/questionState';
import type { Conditions, ContractCase } from './conditions';
import { representatives, residences } from './representatives';

export const currentDate = calculationDate;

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
// 状態機械の文脈へ値を直接入れないのは、質問の流れで起こりえない世帯を作らないためである。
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
