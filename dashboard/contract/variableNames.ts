// 変数の名前の収集。フロントエンドが送りうる入力・計算を頼む変数・結果の画面が読む変数の名前を集め、
// contract.test.ts が variable_names.json に書き出す。tests/contract の pytest が、どの名前も OpenFisca の変数にあるかを確かめる。
// 世帯の JSON の作り方（householdFlow.ts）と違い、状態機械を通さず、文脈に答えを直接入れて変換する。
// 名前を漏れなく集めるのが目的なので、質問の流れで起こりえない世帯（全員がどの質問にも答えたもの）でもよいためである。
// 答えは型ごとの代表の答え（representatives.ts）で、起点はすべての質問に broadest を答えた文脈である。
import { createActor } from 'xstate';
import configData from '../src/config/app_config.json';
import {
  toFrontendHousehold,
  toOpenFiscaHousehold,
} from '../src/state/convert';
import {
  type QuestionKey,
  questionKeys,
  selectionQuestionDefinitions,
} from '../src/state/questionDefinition';
import {
  questionStateMachine,
  type QuestionStateContext,
} from '../src/state/questionState';
import { currentDate } from './householdFlow';
import { broadest, representatives } from './representatives';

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
