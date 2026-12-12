// 質問の型ごとの代表の答え。2 か所で使い回し、同じ答えを別々に書かない。
// - householdFlow.ts: 答えを差し替えた世帯の候補にする。条件の表（answerFor）で答えを決めていない質問には、先頭を答える。
// - variableNames.ts: 変数の名前を集めるとき、答えを 1 つずつ代表に変える。起点の答えは broadest。
// 先頭が条件の表の既定の答えになるため、はい/いいえは「いいえ」、複数選択は「選ばない」を先頭に置く。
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
  selectionQuestionDefinitions,
} from '../src/state/questionDefinition';

// 条件の表（conditions.ts）の居住地の水準ごとの住所。住所の質問の代表の答えにも使う。
export const residences: Record<
  string,
  { prefecure: string; municipality: string }
> = {
  東京都渋谷区: { prefecure: '東京都', municipality: '渋谷区' },
  埼玉県富士見市: { prefecure: '埼玉県', municipality: '富士見市' },
  沖縄県那覇市: { prefecure: '沖縄県', municipality: '那覇市' },
};

// 型ごとの代表の答え。先頭は、条件の表で決めていない質問の回答にも使う。
// 変数の名前の照合には、回答の代表をひとつずつ変えた変換から名前を集める。
// 決まった世帯の型だけでは通らない分岐（手帳の種類・東京都だけの制度など）の名前も拾うためである。
export const representatives = (key: QuestionKey): unknown[] => {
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

// 名前を集める起点の答え。多くの分岐を通すよう、はい/いいえは「はい」、複数選択はすべて選ぶ。ほかの型は代表の先頭。
// 先頭（「いいえ」「選ばない」）を起点にすると、結果の画面の名前の一部（埼玉県・富士見市の制度など）が集まらない。
export const broadest = (key: QuestionKey) =>
  representatives(key)[
    isBooleanQuestion(key) || isMultipleSelectionQuestion(key) ? 1 : 0
  ];
