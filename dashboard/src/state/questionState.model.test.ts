import { describe, expect, test } from 'vitest';
import { createActor, type SnapshotFrom } from 'xstate';
import { getAdjacencyMap, getShortestPaths } from 'xstate/graph';
import { questionStateMachine, type QuestionEvent } from './questionState';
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
} from './questionDefinition';

// 状態の機械の定義から xstate/graph で道すじを作り、回答の経路によらず成り立つ性質を確かめる。
// 決まった回答経路で質問ごとの遷移先を確かめるテストは questionState.test.ts にある。

type Snapshot = SnapshotFrom<typeof questionStateMachine>;
type Mode =
  (typeof selectionQuestionDefinitions)['見積もりモード']['selections'][number];

const modes = selectionQuestionDefinitions['見積もりモード'].selections;

// 質問ごとに与える回答の代表。画面は未回答では次へ進ませないため、未回答は与えない。
const representatives = (key: QuestionKey): unknown[] => {
  if (isBooleanQuestion(key)) {
    return [true, false].map((selection) => ({ type: 'Boolean', selection }));
  }
  if (isPersonNumQuestion(key)) {
    // なし・1人・2人（2人で、次の世帯員へ移る分かれ道を通す）
    return [0, 1, 2].map((selection) => ({ type: 'PersonNum', selection }));
  }
  // 年齢と金額はガードが読まない。テストのレポートの代表回答（tools/test_report/machine_graph.cjs）にそろえる
  if (isAgeQuestion(key)) {
    return [0, 17, 18, 64, 65].map((selection) => ({ type: 'Age', selection }));
  }
  if (isAmountOfMoneyQuestion(key)) {
    return [0, 1].map((selection) => ({
      type: 'AmountOfMoney',
      selection,
      unit: '万円',
    }));
  }
  if (isSelectionQuestion(key)) {
    return selectionQuestionDefinitions[key].selections.map((selection) => ({
      type: 'Selection',
      selection,
    }));
  }
  if (isMultipleSelectionQuestion(key)) {
    const selections: readonly string[] =
      multipleSelectionQuestionDefinitions[key].selections;
    // 選択肢が 3 つまでならすべての組み合わせ（病気やけが、障害はガードが組み合わせを読む）。
    // それより多いと組み合わせが増えすぎるため、なし・1 つずつ・すべてにする。
    const combinations =
      selections.length <= 3
        ? selections.reduce<string[][]>(
            (subsets, value) => [
              ...subsets,
              ...subsets.map((subset) => [...subset, value]),
            ],
            [[]]
          )
        : [[], ...selections.map((value) => [value]), [...selections]];
    return combinations.map((selection) => ({
      type: 'MultipleSelection',
      selection,
    }));
  }
  if (isAddressQuestion(key)) {
    return [{ type: 'Address', prefecure: '東京都', municipality: '新宿区' }];
  }
  throw new Error(`回答の代表が決まっていない質問: ${key as string}`);
};

const isQuestion = (value: unknown): value is QuestionKey =>
  questionKeys.includes(value as QuestionKey);

const modeOf = (snapshot: Snapshot) =>
  snapshot.context['見積もりモード'].あなた[0].selection as Mode;

const answerOf = (snapshot: Snapshot): object | undefined => {
  const key = snapshot.value;
  if (!isQuestion(key)) return undefined;
  const { relationship, index } = snapshot.context.currentMember;
  return snapshot.context[key][relationship][index];
};

// 画面と同じく、回答した質問でだけ次へ進む
const isAnswered = (answer: object | undefined) =>
  answer !== undefined &&
  ('prefecure' in answer
    ? answer.prefecure !== ''
    : 'selection' in answer && answer.selection !== undefined);

const events = (snapshot: Snapshot): QuestionEvent[] => {
  const key = snapshot.value;
  if (!isQuestion(key)) return [];
  const answers = representatives(key).map(
    (value) => ({ type: key, value }) as QuestionEvent
  );
  return isAnswered(answerOf(snapshot))
    ? [...answers, { type: 'next' }]
    : answers;
};

// ガードが読む値だけで状態を区別する。履歴は戻る先だけを決め、次へ進む先に影響しないため含めない。
// - 見積もりモードと今の世帯員
// - 今の質問への今の世帯員の回答（その質問を出るガードが読む）
// - 今の世帯員の病気やけが、障害（後の質問のガードが読む）
// - 子どもの質問では子どもの人数、親の質問では親の人数
const serializeState = (snapshot: Snapshot) => {
  const { context } = snapshot;
  const { relationship, index } = context.currentMember;
  return JSON.stringify([
    snapshot.value,
    modeOf(snapshot),
    relationship,
    index,
    answerOf(snapshot),
    context['病気やけが、障害はありますか？'][relationship][index]?.selection,
    relationship === '子ども' ? context.子どもの人数.あなた[0].selection : null,
    relationship === '親' ? context.親の人数.あなた[0].selection : null,
  ]);
};

const traversal = {
  events,
  serializeState,
  serializeEvent: (event: QuestionEvent) => JSON.stringify(event),
};

type Edge = { event: QuestionEvent; state: Snapshot };
type Node = { state: Snapshot; transitions: Record<string, Edge> };

const build = () => {
  const adjacency = getAdjacencyMap(questionStateMachine, traversal) as Record<
    string,
    Node
  >;
  const paths = getShortestPaths(questionStateMachine, traversal);
  // 結果から逆にたどり、各状態から結果へ近づく最初の 1 歩を決める
  const incoming = new Map<
    string,
    { source: string; event: QuestionEvent }[]
  >();
  for (const [source, node] of Object.entries(adjacency)) {
    for (const { event, state } of Object.values(node.transitions)) {
      const target = serializeState(state);
      if (!incoming.has(target)) incoming.set(target, []);
      incoming.get(target)!.push({ source, event });
    }
  }
  const stepToResult = new Map<
    string,
    { event: QuestionEvent; target: string }
  >();
  const queue = Object.keys(adjacency).filter(
    (key) => adjacency[key].state.value === 'result'
  );
  const reached = new Set(queue);
  for (const key of queue) {
    for (const { source, event } of incoming.get(key) ?? []) {
      if (reached.has(source)) continue;
      reached.add(source);
      stepToResult.set(source, { event, target: key });
      queue.push(source);
    }
  }
  return { adjacency, paths, reached, stepToResult };
};
let cached: ReturnType<typeof build> | undefined;
const graph = () => (cached ??= build());

const nodesOf = (mode: Mode) =>
  Object.entries(graph().adjacency).filter(
    ([, node]) =>
      modeOf(node.state) === mode && node.state.value !== '見積もりモード'
  );

// 画面と同じく actor に event を送る（snapshot を渡すと、そこから再開する）
const run = (snapshot: Snapshot | undefined, sequence: QuestionEvent[]) => {
  const actor = createActor(questionStateMachine, { snapshot }).start();
  sequence.forEach((event) => actor.send(event));
  const next = actor.getSnapshot();
  actor.stop();
  return next;
};

// 結果までの最短の続き
const continuation = (key: string) => {
  const { stepToResult } = graph();
  const sequence: QuestionEvent[] = [];
  for (
    let step = stepToResult.get(key);
    step;
    step = stepToResult.get(step.target)
  ) {
    sequence.push(step.event);
  }
  return sequence;
};

// モードごとに行ける質問。ほかの質問はモードのガードで飛ばす
const reachable: Record<Mode, QuestionKey[]> = {
  かんたん見積もり: [
    '寝泊まりしている地域',
    '年齢',
    '年収',
    '配偶者はいますか？',
    '子どもの人数',
  ],
  くわしく見積もり: questionKeys.filter(
    (key) =>
      ![
        '見積もりモード',
        '被災前の年収',
        '住宅が被害を受けていますか？',
        '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
        '住宅再建方法',
        '家財の３分の１以上の損害が発生しましたか？',
        '災害により負傷し、1ヶ月以上療養を続けていますか？',
        '災害によって、精神または身体に重い障害がありますか？',
        '家族に災害で亡くなった方はいますか？',
        '災害で生計維持者が亡くなりましたか？',
      ].includes(key)
  ),
  地震被災者支援制度見積もり: [
    '寝泊まりしている地域',
    '年齢',
    '被災前の年収',
    '住宅が被害を受けていますか？',
    '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
    '住宅再建方法',
    '家財の３分の１以上の損害が発生しましたか？',
    '災害により負傷し、1ヶ月以上療養を続けていますか？',
    '災害によって、精神または身体に重い障害がありますか？',
    '家族に災害で亡くなった方はいますか？',
    '災害で生計維持者が亡くなりましたか？',
    '配偶者はいますか？',
    '子どもの人数',
    '親の人数',
  ],
};

// context は大きいため、文字列で比べて違うときだけ差分を出す
const expectSameContext = (actual: object, expected: object, key: string) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    expect(actual, key).toEqual(expected);
    expect(JSON.stringify(actual), key).toBe(JSON.stringify(expected));
  }
};

test(
  '3つのモードを合わせると、すべての質問に行ける',
  { tags: ['transition:forward'] },
  () => {
    const visited = new Set(
      graph().paths.map((path) => path.state.value as string)
    );
    expect(questionKeys.filter((key) => !visited.has(key))).toEqual([]);
  }
);

describe.each(modes)('%s', (mode) => {
  test(
    '作った道すじで、このモードのすべての質問に行ける',
    { tags: ['transition:forward'] },
    () => {
      const visited = new Set(
        graph()
          .paths.filter(
            (path) =>
              modeOf(path.state) === mode &&
              isQuestion(path.state.value) &&
              path.state.value !== '見積もりモード'
          )
          .map((path) => path.state.value)
      );
      expect([...visited].sort()).toEqual([...reachable[mode]].sort());
    }
  );

  test(
    'どの道すじも行き止まらず、続けると結果まで行ける',
    { tags: ['transition:forward'] },
    () => {
      const { paths, reached } = graph();
      const own = paths.filter((path) => modeOf(path.state) === mode);
      expect(own.some((path) => path.state.value === 'result')).toBe(true);
      // steps は xstate.init から始まり、各 step の state は event の後の状態
      // 最短の道すじは木になる。どの状態もいずれかの葉への道すじの途中にあるため、葉だけを流す
      const parents = new Set(
        own
          .filter((path) => path.steps.length > 1)
          .map((path) => serializeState(path.steps.at(-2)!.state))
      );
      let leaves = 0;
      for (const path of own) {
        const key = serializeState(path.state);
        expect(
          isQuestion(path.state.value) || path.state.value === 'result'
        ).toBe(true);
        expect(reached.has(key), key).toBe(true);
        if (parents.has(key)) continue;
        const sequence = [
          ...path.steps.slice(1).map((step) => step.event),
          ...continuation(key),
        ];
        const end = run(undefined, sequence);
        expect(end.value, key).toBe('result');
        leaves++;
      }
      expect(leaves).toBeGreaterThan(0);
    }
  );

  test(
    '次へ進んでから戻ると、元の質問と世帯員と回答に戻る',
    { tags: ['transition:back', 'transition:restore'] },
    () => {
      let checked = 0;
      for (const [key, node] of nodesOf(mode)) {
        if (!isQuestion(node.state.value)) continue;
        const edge = node.transitions[JSON.stringify({ type: 'next' })];
        if (edge === undefined) continue;
        const forward = run(node.state, [{ type: 'next' }]);
        expect(serializeState(forward), key).toBe(serializeState(edge.state));
        const back = run(forward, [{ type: 'back' }]);
        expect(back.value, key).toBe(node.state.value);
        expectSameContext(back.context, node.state.context, key);
        checked++;
      }
      expect(checked).toBeGreaterThan(0);
    }
  );

  test(
    '答えた値が、今の世帯員の回答として context にそのまま保存される',
    { tags: ['state:conversion'] },
    () => {
      // 直前の回答は保存先を変えないため、回答だけが違う状態のうち 1 つから代表をすべて答える
      const groups = new Set<string>();
      let checked = 0;
      for (const [key, node] of nodesOf(mode)) {
        const question = node.state.value;
        if (!isQuestion(question)) continue;
        const group = JSON.stringify(
          (JSON.parse(key) as unknown[]).filter((_, at) => at !== 4)
        );
        if (groups.has(group)) continue;
        groups.add(group);
        const { relationship, index } = node.state.context.currentMember;
        for (const edge of Object.values(node.transitions)) {
          if (edge.event.type !== question) continue;
          const answered = run(node.state, [edge.event]);
          const expected = structuredClone(node.state.context);
          const answers = expected[question][relationship] as unknown[];
          answers[index] = (edge.event as { value: unknown }).value;
          expect(answered.value, key).toBe(question);
          expectSameContext(answered.context, expected, key);
          checked++;
        }
      }
      expect(checked).toBeGreaterThan(0);
    }
  );
});
