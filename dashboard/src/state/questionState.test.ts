import { test, expect } from 'vitest';
import { Actor, createActor } from 'xstate';
import { questionStateMachine } from './questionState';
import { QuestionKey } from './questionDefinition';

// 決まった回答経路で、質問ごとの次の質問（行き先）を確かめる。
// 答えた値の保存と、次へ進んでから戻る動きは questionState.model.test.ts がすべての状態で確かめる。

// stateの準備をするためのヘルパー関数
// 特定のstateまでの遷移を毎回定義すると冗長なので、この関数で共通化
const skipUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: 'くわしく見積もり',
          },
        });
      },
    },
    {
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '東京都',
            municipality: '渋谷区',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '仕事',
      f: () => {
        actor.send({
          type: '仕事',
          value: { type: 'Selection', selection: '会社員' },
        });
      },
    },
    {
      key: '6か月以内に新しい仕事を始めましたか？',
      f: () => {
        actor.send({
          type: '6か月以内に新しい仕事を始めましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中ですか？',
      f: () => {
        actor.send({
          type: '休職中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中に給与の支払いがない状態ですか？',
      f: () => {
        actor.send({
          type: '休職中に給与の支払いがない状態ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: ['病気がある', '障害がある'],
          },
        });
      },
    },
    {
      key: '業務によって病気やけがをしましたか？',
      f: () => {
        actor.send({
          type: '業務によって病気やけがをしましたか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '病気やけがによって連続3日以上休業していますか？',
      f: () => {
        actor.send({
          type: '病気やけがによって連続3日以上休業していますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '入院中ですか？',
      f: () => {
        actor.send({
          type: '入院中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
      f: () => {
        actor.send({
          type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '感染症にかかっていますか？',
      f: () => {
        actor.send({
          type: '感染症にかかっていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'HIVに感染していますか？',
      f: () => {
        actor.send({
          type: 'HIVに感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'エイズを発症していますか？',
      f: () => {
        actor.send({
          type: 'エイズを発症していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家族に血液製剤によってHIVに感染した方はいますか？',
      f: () => {
        actor.send({
          type: '家族に血液製剤によってHIVに感染した方はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '血液製剤の投与によってHIVに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってHIVに感染しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: 'C型肝炎に感染していますか？',
      f: () => {
        actor.send({
          type: 'C型肝炎に感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
      f: () => {
        actor.send({
          type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '腎不全ですか？',
      f: () => {
        actor.send({
          type: '腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '慢性腎不全ですか？',
      f: () => {
        actor.send({
          type: '慢性腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '人工透析を行っていますか？',
      f: () => {
        actor.send({
          type: '人工透析を行っていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '先天性の血液凝固因子異常症（血友病等）ですか？',
      f: () => {
        actor.send({
          type: '先天性の血液凝固因子異常症（血友病等）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
      f: () => {
        actor.send({
          type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '身体障害者手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '身体障害者手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '精神障害者保健福祉手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '精神障害者保健福祉手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '療育手帳、または愛の手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '療育手帳、または愛の手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '放射線障害がありますか？',
      f: () => {
        actor.send({
          type: '放射線障害がありますか？',
          value: { type: 'Selection', selection: 'いいえ' },
        });
      },
    },
    {
      key: '内部障害（内臓などのからだの内部の障害）がありますか？',
      f: () => {
        actor.send({
          type: '内部障害（内臓などのからだの内部の障害）がありますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '脳性まひ、または進行性筋萎縮症ですか？',
      f: () => {
        actor.send({
          type: '脳性まひ、または進行性筋萎縮症ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家を借りたいですか？',
      f: () => {
        actor.send({
          type: '家を借りたいですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '妊娠中、または産後6ヵ月以内ですか？',
      f: () => {
        actor.send({
          type: '妊娠中、または産後6ヵ月以内ですか？',
          value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
        });
      },
    },
    {
      key: '困りごとはありますか？',
      f: () => {
        actor.send({
          type: '困りごとはありますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '親の人数',
      f: () => {
        actor.send({
          type: '親の人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
  ];

  for (const sendFunc of sendFuncs) {
    if (sendFunc.key === until) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
  }
};

const skipSpouseUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: 'くわしく見積もり',
          },
        });
      },
    },
    {
      // あなたについて
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '東京都',
            municipality: '渋谷区',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: [],
          },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家を借りたいですか？',
      f: () => {
        actor.send({
          type: '家を借りたいですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '妊娠中、または産後6ヵ月以内ですか？',
      f: () => {
        actor.send({
          type: '妊娠中、または産後6ヵ月以内ですか？',
          value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
        });
      },
    },
    {
      key: '困りごとはありますか？',
      f: () => {
        actor.send({
          type: '困りごとはありますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },

    // 配偶者について
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '仕事',
      f: () => {
        actor.send({
          type: '仕事',
          value: { type: 'Selection', selection: '会社員' },
        });
      },
    },
    {
      key: '6か月以内に新しい仕事を始めましたか？',
      f: () => {
        actor.send({
          type: '6か月以内に新しい仕事を始めましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中ですか？',
      f: () => {
        actor.send({
          type: '休職中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中に給与の支払いがない状態ですか？',
      f: () => {
        actor.send({
          type: '休職中に給与の支払いがない状態ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: ['病気がある', '障害がある'],
          },
        });
      },
    },
    {
      key: '業務によって病気やけがをしましたか？',
      f: () => {
        actor.send({
          type: '業務によって病気やけがをしましたか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '病気やけがによって連続3日以上休業していますか？',
      f: () => {
        actor.send({
          type: '病気やけがによって連続3日以上休業していますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '入院中ですか？',
      f: () => {
        actor.send({
          type: '入院中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
      f: () => {
        actor.send({
          type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '感染症にかかっていますか？',
      f: () => {
        actor.send({
          type: '感染症にかかっていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'HIVに感染していますか？',
      f: () => {
        actor.send({
          type: 'HIVに感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'エイズを発症していますか？',
      f: () => {
        actor.send({
          type: 'エイズを発症していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家族に血液製剤によってHIVに感染した方はいますか？',
      f: () => {
        actor.send({
          type: '家族に血液製剤によってHIVに感染した方はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '血液製剤の投与によってHIVに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってHIVに感染しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: 'C型肝炎に感染していますか？',
      f: () => {
        actor.send({
          type: 'C型肝炎に感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
      f: () => {
        actor.send({
          type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '腎不全ですか？',
      f: () => {
        actor.send({
          type: '腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '慢性腎不全ですか？',
      f: () => {
        actor.send({
          type: '慢性腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '人工透析を行っていますか？',
      f: () => {
        actor.send({
          type: '人工透析を行っていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '先天性の血液凝固因子異常症（血友病等）ですか？',
      f: () => {
        actor.send({
          type: '先天性の血液凝固因子異常症（血友病等）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
      f: () => {
        actor.send({
          type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '身体障害者手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '身体障害者手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '精神障害者保健福祉手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '精神障害者保健福祉手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '療育手帳、または愛の手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '療育手帳、または愛の手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '放射線障害がありますか？',
      f: () => {
        actor.send({
          type: '放射線障害がありますか？',
          value: { type: 'Selection', selection: 'いいえ' },
        });
      },
    },
    {
      key: '内部障害（内臓などのからだの内部の障害）がありますか？',
      f: () => {
        actor.send({
          type: '内部障害（内臓などのからだの内部の障害）がありますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '脳性まひ、または進行性筋萎縮症ですか？',
      f: () => {
        actor.send({
          type: '脳性まひ、または進行性筋萎縮症ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '妊娠中、または産後6ヵ月以内ですか？',
      f: () => {
        actor.send({
          type: '妊娠中、または産後6ヵ月以内ですか？',
          value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
        });
      },
    },
    {
      key: '以下のいずれかに当てはまりますか？',
      f: () => {
        actor.send({
          type: '以下のいずれかに当てはまりますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
  ];

  // あなたと配偶者で同じキーが存在するため、配偶者セクションに入った後のみ停止する
  const duplicateKeys: QuestionKey[] = [
    '年齢',
    '年収',
    '預貯金',
    '現在仕事をしていますか？',
    '病気やけが、障害はありますか？',
    '介護施設に入所していますか？',
    '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    '妊娠中、または産後6ヵ月以内ですか？',
  ];
  let inSpouseSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inSpouseSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '配偶者はいますか？') {
      inSpouseSection = true;
    }
  }
};

const skipChildUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey,
  numOfChildren: number = 1
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: 'くわしく見積もり',
          },
        });
      },
    },
    {
      // あなたについて
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '東京都',
            municipality: '渋谷区',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: [],
          },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家を借りたいですか？',
      f: () => {
        actor.send({
          type: '家を借りたいですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '妊娠中、または産後6ヵ月以内ですか？',
      f: () => {
        actor.send({
          type: '妊娠中、または産後6ヵ月以内ですか？',
          value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
        });
      },
    },
    {
      key: '困りごとはありますか？',
      f: () => {
        actor.send({
          type: '困りごとはありますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: numOfChildren },
        });
      },
    },

    // 子どもについて
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '高校に通っていますか？',
      f: () => {
        actor.send({
          type: '高校に通っていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '通っている高校の種類を選んでください（1）',
      f: () => {
        actor.send({
          type: '通っている高校の種類を選んでください（1）',
          value: { type: 'Selection', selection: '全日制課程' },
        });
      },
    },
    {
      key: '通っている高校の種類を選んでください（2）',
      f: () => {
        actor.send({
          type: '通っている高校の種類を選んでください（2）',
          value: { type: 'Selection', selection: '公立' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 10, unit: '万円' },
        });
      },
    },
    {
      key: '仕事',
      f: () => {
        actor.send({
          type: '仕事',
          value: { type: 'Selection', selection: '会社員' },
        });
      },
    },
    {
      key: '6か月以内に新しい仕事を始めましたか？',
      f: () => {
        actor.send({
          type: '6か月以内に新しい仕事を始めましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中ですか？',
      f: () => {
        actor.send({
          type: '休職中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中に給与の支払いがない状態ですか？',
      f: () => {
        actor.send({
          type: '休職中に給与の支払いがない状態ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: ['病気がある', '障害がある'],
          },
        });
      },
    },
    {
      key: '業務によって病気やけがをしましたか？',
      f: () => {
        actor.send({
          type: '業務によって病気やけがをしましたか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '病気やけがによって連続3日以上休業していますか？',
      f: () => {
        actor.send({
          type: '病気やけがによって連続3日以上休業していますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '入院中ですか？',
      f: () => {
        actor.send({
          type: '入院中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
      f: () => {
        actor.send({
          type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '感染症にかかっていますか？',
      f: () => {
        actor.send({
          type: '感染症にかかっていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'HIVに感染していますか？',
      f: () => {
        actor.send({
          type: 'HIVに感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'エイズを発症していますか？',
      f: () => {
        actor.send({
          type: 'エイズを発症していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家族に血液製剤によってHIVに感染した方はいますか？',
      f: () => {
        actor.send({
          type: '家族に血液製剤によってHIVに感染した方はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '血液製剤の投与によってHIVに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってHIVに感染しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: 'C型肝炎に感染していますか？',
      f: () => {
        actor.send({
          type: 'C型肝炎に感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
      f: () => {
        actor.send({
          type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '腎不全ですか？',
      f: () => {
        actor.send({
          type: '腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '慢性腎不全ですか？',
      f: () => {
        actor.send({
          type: '慢性腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '人工透析を行っていますか？',
      f: () => {
        actor.send({
          type: '人工透析を行っていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '先天性の血液凝固因子異常症（血友病等）ですか？',
      f: () => {
        actor.send({
          type: '先天性の血液凝固因子異常症（血友病等）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
      f: () => {
        actor.send({
          type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '身体障害者手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '身体障害者手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '精神障害者保健福祉手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '精神障害者保健福祉手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '療育手帳、または愛の手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '療育手帳、または愛の手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '放射線障害がありますか？',
      f: () => {
        actor.send({
          type: '放射線障害がありますか？',
          value: { type: 'Selection', selection: 'いいえ' },
        });
      },
    },
    {
      key: '内部障害（内臓などのからだの内部の障害）がありますか？',
      f: () => {
        actor.send({
          type: '内部障害（内臓などのからだの内部の障害）がありますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '脳性まひ、または進行性筋萎縮症ですか？',
      f: () => {
        actor.send({
          type: '脳性まひ、または進行性筋萎縮症ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
  ];

  // あなたと子どもで同じキーが存在するため、配偶者セクションを抜けた後のみ停止する
  const duplicateKeys: QuestionKey[] = [
    '年齢',
    '現在仕事をしていますか？',
    '病気やけが、障害はありますか？',
    '介護施設に入所していますか？',
  ];
  let inSpouseSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inSpouseSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '配偶者はいますか？') {
      inSpouseSection = true;
    }
  }
};

const skipParentUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey,
  numOfParents: number = 1
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: 'くわしく見積もり',
          },
        });
      },
    },
    {
      // あなたについて
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '東京都',
            municipality: '渋谷区',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: [],
          },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家を借りたいですか？',
      f: () => {
        actor.send({
          type: '家を借りたいですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '妊娠中、または産後6ヵ月以内ですか？',
      f: () => {
        actor.send({
          type: '妊娠中、または産後6ヵ月以内ですか？',
          value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
        });
      },
    },
    {
      key: '困りごとはありますか？',
      f: () => {
        actor.send({
          type: '困りごとはありますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '親の人数',
      f: () => {
        actor.send({
          type: '親の人数',
          value: { type: 'PersonNum', selection: numOfParents },
        });
      },
    },

    // 親について
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 60 },
        });
      },
    },
    {
      key: '年収',
      f: () => {
        actor.send({
          type: '年収',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '預貯金',
      f: () => {
        actor.send({
          type: '預貯金',
          value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
        });
      },
    },
    {
      key: '現在仕事をしていますか？',
      f: () => {
        actor.send({
          type: '現在仕事をしていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '仕事',
      f: () => {
        actor.send({
          type: '仕事',
          value: { type: 'Selection', selection: '会社員' },
        });
      },
    },
    {
      key: '6か月以内に新しい仕事を始めましたか？',
      f: () => {
        actor.send({
          type: '6か月以内に新しい仕事を始めましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中ですか？',
      f: () => {
        actor.send({
          type: '休職中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '休職中に給与の支払いがない状態ですか？',
      f: () => {
        actor.send({
          type: '休職中に給与の支払いがない状態ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '病気やけが、障害はありますか？',
      f: () => {
        actor.send({
          type: '病気やけが、障害はありますか？',
          value: {
            type: 'MultipleSelection',
            selection: ['病気がある', '障害がある'],
          },
        });
      },
    },
    {
      key: '業務によって病気やけがをしましたか？',
      f: () => {
        actor.send({
          type: '業務によって病気やけがをしましたか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '病気やけがによって連続3日以上休業していますか？',
      f: () => {
        actor.send({
          type: '病気やけがによって連続3日以上休業していますか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '入院中ですか？',
      f: () => {
        actor.send({
          type: '入院中ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
      f: () => {
        actor.send({
          type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '感染症にかかっていますか？',
      f: () => {
        actor.send({
          type: '感染症にかかっていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'HIVに感染していますか？',
      f: () => {
        actor.send({
          type: 'HIVに感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: 'エイズを発症していますか？',
      f: () => {
        actor.send({
          type: 'エイズを発症していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '家族に血液製剤によってHIVに感染した方はいますか？',
      f: () => {
        actor.send({
          type: '家族に血液製剤によってHIVに感染した方はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '血液製剤の投与によってHIVに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってHIVに感染しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: 'C型肝炎に感染していますか？',
      f: () => {
        actor.send({
          type: 'C型肝炎に感染していますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
      f: () => {
        actor.send({
          type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
      f: () => {
        actor.send({
          type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '腎不全ですか？',
      f: () => {
        actor.send({
          type: '腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '慢性腎不全ですか？',
      f: () => {
        actor.send({
          type: '慢性腎不全ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '人工透析を行っていますか？',
      f: () => {
        actor.send({
          type: '人工透析を行っていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '先天性の血液凝固因子異常症（血友病等）ですか？',
      f: () => {
        actor.send({
          type: '先天性の血液凝固因子異常症（血友病等）ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
      f: () => {
        actor.send({
          type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
          value: { type: 'MultipleSelection', selection: [] },
        });
      },
    },
    {
      key: '身体障害者手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '身体障害者手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '精神障害者保健福祉手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '精神障害者保健福祉手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '療育手帳、または愛の手帳を持っていますか？',
      f: () => {
        actor.send({
          type: '療育手帳、または愛の手帳を持っていますか？',
          value: { type: 'Selection', selection: '上記以外／持っていない' },
        });
      },
    },
    {
      key: '放射線障害がありますか？',
      f: () => {
        actor.send({
          type: '放射線障害がありますか？',
          value: { type: 'Selection', selection: 'いいえ' },
        });
      },
    },
    {
      key: '内部障害（内臓などのからだの内部の障害）がありますか？',
      f: () => {
        actor.send({
          type: '内部障害（内臓などのからだの内部の障害）がありますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '脳性まひ、または進行性筋萎縮症ですか？',
      f: () => {
        actor.send({
          type: '脳性まひ、または進行性筋萎縮症ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '介護施設に入所していますか？',
      f: () => {
        actor.send({
          type: '介護施設に入所していますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
      f: () => {
        actor.send({
          type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
  ];

  // あなたと親で同じキーが存在するため、親の人数セクションを抜けた後のみ停止する
  const duplicateKeys: QuestionKey[] = [
    '年齢',
    '年収',
    '預貯金',
    '現在仕事をしていますか？',
    '仕事',
    '6か月以内に新しい仕事を始めましたか？',
    '休職中ですか？',
    '休職中に給与の支払いがない状態ですか？',
    '病気やけが、障害はありますか？',
    '業務によって病気やけがをしましたか？',
    '病気やけがによって連続3日以上休業していますか？',
    '入院中ですか？',
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    '感染症にかかっていますか？',
    'HIVに感染していますか？',
    'エイズを発症していますか？',
    '家族に血液製剤によってHIVに感染した方はいますか？',
    '血液製剤の投与によってHIVに感染しましたか？',
    'C型肝炎に感染していますか？',
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
    '腎不全ですか？',
    '慢性腎不全ですか？',
    '人工透析を行っていますか？',
    '先天性の血液凝固因子異常症（血友病等）ですか？',
    '血液凝固因子異常症のうち、当てはまるものはどれですか？',
    '身体障害者手帳を持っていますか？',
    '精神障害者保健福祉手帳を持っていますか？',
    '療育手帳、または愛の手帳を持っていますか？',
    '放射線障害がありますか？',
    '内部障害（内臓などのからだの内部の障害）がありますか？',
    '脳性まひ、または進行性筋萎縮症ですか？',
    '介護施設に入所していますか？',
    '高校、大学、専門学校、職業訓練学校等の学生ですか？',
  ];
  let inParentSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inParentSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '親の人数') {
      inParentSection = true;
    }
  }
};

// 地震被災者支援制度見積もりモード用のskipヘルパー（あなた）
const skipDisasterUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: '地震被災者支援制度見積もり',
          },
        });
      },
    },
    {
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '石川県',
            municipality: '輪島市',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 40 },
        });
      },
    },
    {
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
        });
      },
    },
    {
      key: '住宅が被害を受けていますか？',
      f: () => {
        actor.send({
          type: '住宅が被害を受けていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
      f: () => {
        actor.send({
          type: '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
          value: { type: 'Selection', selection: '全壊（損害割合50%以上）' },
        });
      },
    },
    {
      key: '住宅再建方法',
      f: () => {
        actor.send({
          type: '住宅再建方法',
          value: { type: 'Selection', selection: '建設または購入' },
        });
      },
    },
    {
      key: '家財の３分の１以上の損害が発生しましたか？',
      f: () => {
        actor.send({
          type: '家財の３分の１以上の損害が発生しましたか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家族に災害で亡くなった方はいますか？',
      f: () => {
        actor.send({
          type: '家族に災害で亡くなった方はいますか？',
          value: { type: 'PersonNum', selection: 1 },
        });
      },
    },
    {
      key: '災害で生計維持者が亡くなりましたか？',
      f: () => {
        actor.send({
          type: '災害で生計維持者が亡くなりましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '親の人数',
      f: () => {
        actor.send({
          type: '親の人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
  ];

  for (const sendFunc of sendFuncs) {
    if (sendFunc.key === until) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
  }
};

// 地震被災者支援制度見積もりモード用のskipヘルパー（配偶者）
const skipDisasterSpouseUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: '地震被災者支援制度見積もり',
          },
        });
      },
    },
    {
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '石川県',
            municipality: '輪島市',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 40 },
        });
      },
    },
    {
      // あなたの年収
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
        });
      },
    },
    {
      key: '住宅が被害を受けていますか？',
      f: () => {
        actor.send({
          type: '住宅が被害を受けていますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    {
      key: '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
      f: () => {
        actor.send({
          type: '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
          value: { type: 'Selection', selection: '全壊（損害割合50%以上）' },
        });
      },
    },
    {
      key: '住宅再建方法',
      f: () => {
        actor.send({
          type: '住宅再建方法',
          value: { type: 'Selection', selection: '建設または購入' },
        });
      },
    },
    {
      key: '家財の３分の１以上の損害が発生しましたか？',
      f: () => {
        actor.send({
          type: '家財の３分の１以上の損害が発生しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      // あなたの災害負傷
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      // あなたの災害障害
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家族に災害で亡くなった方はいますか？',
      f: () => {
        actor.send({
          type: '家族に災害で亡くなった方はいますか？',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: true },
        });
      },
    },
    // 配偶者セクション（changeToSpouse → 年収）
    {
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 200, unit: '万円' },
        });
      },
    },
    {
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
  ];

  // あなたと配偶者で重複するキー
  const duplicateKeys: QuestionKey[] = [
    '被災前の年収',
    '災害により負傷し、1ヶ月以上療養を続けていますか？',
    '災害によって、精神または身体に重い障害がありますか？',
  ];
  let inSpouseSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inSpouseSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '配偶者はいますか？') {
      inSpouseSection = true;
    }
  }
};

// 地震被災者支援制度見積もりモード用のskipヘルパー（子ども）
const skipDisasterChildUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey,
  numOfChildren: number = 1
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: '地震被災者支援制度見積もり',
          },
        });
      },
    },
    {
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '石川県',
            municipality: '輪島市',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 40 },
        });
      },
    },
    {
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
        });
      },
    },
    {
      key: '住宅が被害を受けていますか？',
      f: () => {
        actor.send({
          type: '住宅が被害を受けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家財の３分の１以上の損害が発生しましたか？',
      f: () => {
        actor.send({
          type: '家財の３分の１以上の損害が発生しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家族に災害で亡くなった方はいますか？',
      f: () => {
        actor.send({
          type: '家族に災害で亡くなった方はいますか？',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: numOfChildren },
        });
      },
    },
    // 子どもセクション（changeToChild → 年齢）
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 10 },
        });
      },
    },
    {
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
  ];

  // あなたと子どもで重複するキー
  const duplicateKeys: QuestionKey[] = [
    '年齢',
    '災害により負傷し、1ヶ月以上療養を続けていますか？',
    '災害によって、精神または身体に重い障害がありますか？',
  ];
  let inChildSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inChildSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '子どもの人数') {
      inChildSection = true;
    }
  }
};

// 地震被災者支援制度見積もりモード用のskipヘルパー（親）
const skipDisasterParentUntil = (
  actor: Actor<typeof questionStateMachine>,
  until: QuestionKey,
  numOfParents: number = 1
) => {
  const sendFuncs: {
    key: QuestionKey;
    f: () => void;
  }[] = [
    {
      key: '見積もりモード',
      f: () => {
        actor.send({
          type: '見積もりモード',
          value: {
            type: 'Selection',
            selection: '地震被災者支援制度見積もり',
          },
        });
      },
    },
    {
      key: '寝泊まりしている地域',
      f: () => {
        actor.send({
          type: '寝泊まりしている地域',
          value: {
            type: 'Address',
            prefecure: '石川県',
            municipality: '輪島市',
          },
        });
      },
    },
    {
      key: '年齢',
      f: () => {
        actor.send({
          type: '年齢',
          value: { type: 'Age', selection: 40 },
        });
      },
    },
    {
      // あなたの年収
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
        });
      },
    },
    {
      key: '住宅が被害を受けていますか？',
      f: () => {
        actor.send({
          type: '住宅が被害を受けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家財の３分の１以上の損害が発生しましたか？',
      f: () => {
        actor.send({
          type: '家財の３分の１以上の損害が発生しましたか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      // あなたの災害負傷
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      // あなたの災害障害
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '家族に災害で亡くなった方はいますか？',
      f: () => {
        actor.send({
          type: '家族に災害で亡くなった方はいますか？',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '配偶者はいますか？',
      f: () => {
        actor.send({
          type: '配偶者はいますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '子どもの人数',
      f: () => {
        actor.send({
          type: '子どもの人数',
          value: { type: 'PersonNum', selection: 0 },
        });
      },
    },
    {
      key: '親の人数',
      f: () => {
        actor.send({
          type: '親の人数',
          value: { type: 'PersonNum', selection: numOfParents },
        });
      },
    },
    // 親セクション（changeToParent → 年収）
    {
      key: '被災前の年収',
      f: () => {
        actor.send({
          type: '被災前の年収',
          value: { type: 'AmountOfMoney', selection: 100, unit: '万円' },
        });
      },
    },
    {
      key: '災害により負傷し、1ヶ月以上療養を続けていますか？',
      f: () => {
        actor.send({
          type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
    {
      key: '災害によって、精神または身体に重い障害がありますか？',
      f: () => {
        actor.send({
          type: '災害によって、精神または身体に重い障害がありますか？',
          value: { type: 'Boolean', selection: false },
        });
      },
    },
  ];

  // あなたと親で重複するキー
  const duplicateKeys: QuestionKey[] = [
    '被災前の年収',
    '災害により負傷し、1ヶ月以上療養を続けていますか？',
    '災害によって、精神または身体に重い障害がありますか？',
  ];
  let inParentSection = false;
  for (const sendFunc of sendFuncs) {
    const isDuplicate = duplicateKeys.includes(sendFunc.key);
    if (sendFunc.key === until && (!isDuplicate || inParentSection)) {
      return;
    }
    sendFunc.f();
    actor.send({ type: 'next' });
    if (sendFunc.key === '親の人数') {
      inParentSection = true;
    }
  }
};

// ============================================================
// 地震被災者支援制度見積もりモードのテスト
// ============================================================

// ---- あなた: 被災前の年収（災害モード） ----

test('あなた(災害モード): 被災前の年収: 次の質問が「住宅が被害を受けていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '被災前の年収');

  actor.send({
    type: '被災前の年収',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('住宅が被害を受けていますか？');
});

// ---- あなた: 住宅が被害を受けていますか？ ----

test('あなた(災害モード): 住宅が被害を受けていますか？: yes → 次の質問が「住宅被害の状況...」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '住宅が被害を受けていますか？');

  actor.send({
    type: '住宅が被害を受けていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）'
  );
});

test('あなた(災害モード): 住宅が被害を受けていますか？: no → 次の質問が「家財の３分の１以上の損害が発生しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '住宅が被害を受けていますか？');

  actor.send({
    type: '住宅が被害を受けていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家財の３分の１以上の損害が発生しましたか？'
  );
});

// ---- あなた: 住宅被害の状況 ----

test('あなた(災害モード): 住宅被害の状況（当てはまるもののうち最も上のものを選んでください）: 次の質問が「住宅再建方法」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(
    actor,
    '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）'
  );

  actor.send({
    type: '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）',
    value: { type: 'Selection', selection: '全壊（損害割合50%以上）' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('住宅再建方法');
});

// ---- あなた: 住宅再建方法 ----

test('あなた(災害モード): 住宅再建方法: 次の質問が「家財の３分の１以上の損害が発生しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '住宅再建方法');

  actor.send({
    type: '住宅再建方法',
    value: { type: 'Selection', selection: '補修' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家財の３分の１以上の損害が発生しましたか？'
  );
});

// ---- あなた: 家財の３分の１以上の損害が発生しましたか？ ----

test('あなた(災害モード): 家財の３分の１以上の損害が発生しましたか？: 次の質問が「災害により負傷し、1ヶ月以上療養を続けていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '家財の３分の１以上の損害が発生しましたか？');

  actor.send({
    type: '家財の３分の１以上の損害が発生しましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );
});

// ---- あなた: 災害により負傷し、1ヶ月以上療養を続けていますか？ ----

test('あなた(災害モード): 災害により負傷し、1ヶ月以上療養を続けていますか？: 次の質問が「災害によって、精神または身体に重い障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '災害により負傷し、1ヶ月以上療養を続けていますか？');

  actor.send({
    type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害によって、精神または身体に重い障害がありますか？'
  );
});

// ---- あなた: 災害によって、精神または身体に重い障害がありますか？ ----

test('あなた(災害モード): 災害によって、精神または身体に重い障害がありますか？: 次の質問が「家族に災害で亡くなった方はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？'
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家族に災害で亡くなった方はいますか？'
  );
});

// ---- あなた: 家族に災害で亡くなった方はいますか？ ----

test('あなた(災害モード): 家族に災害で亡くなった方はいますか？: 0人 → 次の質問が「配偶者はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '家族に災害で亡くなった方はいますか？');

  actor.send({
    type: '家族に災害で亡くなった方はいますか？',
    value: { type: 'PersonNum', selection: 0 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('配偶者はいますか？');
});

test('あなた(災害モード): 家族に災害で亡くなった方はいますか？: 1人以上 → 次の質問が「災害で生計維持者が亡くなりましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '家族に災害で亡くなった方はいますか？');

  actor.send({
    type: '家族に災害で亡くなった方はいますか？',
    value: { type: 'PersonNum', selection: 1 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害で生計維持者が亡くなりましたか？'
  );
});

// ---- あなた: 災害で生計維持者が亡くなりましたか？ ----

test('あなた(災害モード): 災害で生計維持者が亡くなりましたか？: 次の質問が「配偶者はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '災害で生計維持者が亡くなりましたか？');

  actor.send({
    type: '災害で生計維持者が亡くなりましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('配偶者はいますか？');
});

// ============================================================
// 配偶者（災害モード）
// ============================================================

test('配偶者(災害モード): 配偶者はいますか？: yes → 次の質問が「年齢」ではなく「年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterUntil(actor, '配偶者はいますか？');

  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().value).toBe('被災前の年収');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });
});

test('配偶者(災害モード): 被災前の年収: 次の質問が「災害により負傷し、1ヶ月以上療養を続けていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterSpouseUntil(actor, '被災前の年収');

  actor.send({
    type: '被災前の年収',
    value: { type: 'AmountOfMoney', selection: 200, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });
});

test('配偶者(災害モード): 災害により負傷し、1ヶ月以上療養を続けていますか？: 次の質問が「災害によって、精神または身体に重い障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterSpouseUntil(
    actor,
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );

  actor.send({
    type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害によって、精神または身体に重い障害がありますか？'
  );
});

test('配偶者(災害モード): 災害によって、精神または身体に重い障害がありますか？: 次の質問が「子どもの人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterSpouseUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？'
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('子どもの人数');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });
});

// ============================================================
// 子ども（災害モード）
// ============================================================

test('子ども(災害モード): 年齢: 次の質問が「高校に通っていますか？」ではなく「災害により負傷し、1ヶ月以上療養を続けていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterChildUntil(actor, '年齢');

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 10 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 0,
  });
});

test('子ども(災害モード): 災害により負傷し、1ヶ月以上療養を続けていますか？: 次の質問が「災害によって、精神または身体に重い障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterChildUntil(
    actor,
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );

  actor.send({
    type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害によって、精神または身体に重い障害がありますか？'
  );
});

test('子ども(災害モード): 災害によって、精神または身体に重い障害がありますか？: 1人のみ → 次の質問が「親の人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterChildUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？',
    1
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('親の人数');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });
});

test('子ども(災害モード): 災害によって、精神または身体に重い障害がありますか？: 複数いる場合 → 次の子どもの年齢へ', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterChildUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？',
    2
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年齢');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 1,
  });
});

// ============================================================
// 親（災害モード）
// ============================================================

test('親(災害モード): 親の人数: 1人以上 → 次の質問が「年齢」ではなく「被災前の年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterParentUntil(actor, '親の人数');

  actor.send({
    type: '親の人数',
    value: { type: 'PersonNum', selection: 1 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('被災前の年収');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 0,
  });
});

test('親(災害モード): 被災前の年収: 次の質問が「災害により負傷し、1ヶ月以上療養を続けていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterParentUntil(actor, '被災前の年収');

  actor.send({
    type: '被災前の年収',
    value: { type: 'AmountOfMoney', selection: 100, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 0,
  });
});

test('親(災害モード): 災害により負傷し、1ヶ月以上療養を続けていますか？: 次の質問が「災害によって、精神または身体に重い障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterParentUntil(
    actor,
    '災害により負傷し、1ヶ月以上療養を続けていますか？'
  );

  actor.send({
    type: '災害により負傷し、1ヶ月以上療養を続けていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '災害によって、精神または身体に重い障害がありますか？'
  );
});

test('親(災害モード): 災害によって、精神または身体に重い障害がありますか？: 1人のみ → 結果へ', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterParentUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？',
    1
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('result');
});

test('親(災害モード): 災害によって、精神または身体に重い障害がありますか？: 複数いる場合 → 次の親の年収へ', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipDisasterParentUntil(
    actor,
    '災害によって、精神または身体に重い障害がありますか？',
    2
  );

  actor.send({
    type: '災害によって、精神または身体に重い障害がありますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('被災前の年収');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 1,
  });
});

// ============================================================
// くわしく見積もりモードのテスト
// ============================================================

test('あなた: 寝泊まりしている地域: 次の質問が「年齢」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '寝泊まりしている地域');

  actor.send({
    type: '寝泊まりしている地域',
    value: { type: 'Address', prefecure: '東京都', municipality: '渋谷区' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年齢');
});

test('あなた: 年齢: 次の質問が「年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '年齢');

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 20 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年収');
});

test('あなた: 年収: 次の質問が「預貯金」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '年収');

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('預貯金');
});

test('あなた: 預貯金: 次の質問が「現在仕事をしていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '預貯金');

  actor.send({
    type: '預貯金',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('現在仕事をしていますか？');
});

test('あなた: 現在仕事をしていますか？: 次の質問が「仕事」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('仕事');
});

test('あなた: 現在仕事をしていますか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('あなた: 仕事: 次の質問が「6か月以内に新しい仕事を始めましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '仕事');

  actor.send({
    type: '仕事',
    value: { type: 'Selection', selection: '会社員' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '6か月以内に新しい仕事を始めましたか？'
  );
});

test('あなた: 6か月以内に新しい仕事を始めましたか？: 次の質問が「休職中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '6か月以内に新しい仕事を始めましたか？');

  actor.send({
    type: '6か月以内に新しい仕事を始めましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('休職中ですか？');
});

test('あなた: 休職中ですか？: 次の質問が「休職中に給与の支払いがない状態ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '休職中に給与の支払いがない状態ですか？'
  );
});

test('あなた: 休職中ですか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('あなた: 休職中に給与の支払いがない状態ですか？: 次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '休職中に給与の支払いがない状態ですか？');

  actor.send({
    type: '休職中に給与の支払いがない状態ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('あなた: 病気やけが、障害はありますか？: 次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある', 'けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('あなた: 病気やけが、障害はありますか？: 1つも選ばれていない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: [],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('あなた: 病気やけが、障害はありますか？: 「障害がある」のみ選ばれている場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('あなた: 病気やけが、障害はありますか？: 「病気がある」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('あなた: 病気やけが、障害はありますか？: 「けがをしている」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('あなた: 業務によって病気やけがをしましたか？: 次の質問が「病気やけがによって連続3日以上休業していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '業務によって病気やけがをしましたか？');

  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '病気やけがによって連続3日以上休業していますか？'
  );
});

test('あなた: 病気やけがによって連続3日以上休業していますか？: 次の質問が「入院中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけがによって連続3日以上休業していますか？');

  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('入院中ですか？');
});

test('あなた: 入院中ですか？: 次の質問が「在宅療養中（結核、または治療に3か月以上かかるもの）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '入院中ですか？');

  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );
});

test('あなた: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 次の質問が「感染症にかかっていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(
    actor,
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('感染症にかかっていますか？');
});

test('あなた: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」を選択せず「障害がある」を選択した場合次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('あなた: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」も「障害がある」も選択しなかったた場合次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('あなた: 感染症にかかっていますか？: 次の質問が「HIVに感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('HIVに感染していますか？');
});

test('あなた: 感染症にかかっていますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('あなた: HIVに感染していますか？: 次の質問が「エイズを発症していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('エイズを発症していますか？');
});

test('あなた: HIVに感染していますか？: falseの場合次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('あなた: エイズを発症していますか？: 次の質問が「家族に血液製剤によってHIVに感染した方はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, 'エイズを発症していますか？');

  actor.send({
    type: 'エイズを発症していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家族に血液製剤によってHIVに感染した方はいますか？'
  );
});

test('あなた: 家族に血液製剤によってHIVに感染した方はいますか？: 次の質問が「血液製剤の投与によってHIVに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '家族に血液製剤によってHIVに感染した方はいますか？');

  actor.send({
    type: '家族に血液製剤によってHIVに感染した方はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってHIVに感染しましたか？'
  );
});

test('あなた: 血液製剤の投与によってHIVに感染しましたか？: 次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '血液製剤の投与によってHIVに感染しましたか？');

  actor.send({
    type: '血液製剤の投与によってHIVに感染しましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('あなた: C型肝炎に感染していますか？: 次の質問が「血液製剤の投与によってC型肝炎ウイルスに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );
});

test('あなた: C型肝炎に感染していますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('あなた: 血液製剤の投与によってC型肝炎ウイルスに感染しましたか？: 次の質問が「肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？');

  actor.send({
    type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );
});

test('あなた: 肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？: 次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(
    actor,
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );

  actor.send({
    type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('あなた: 腎不全ですか？: 次の質問が「慢性腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('慢性腎不全ですか？');
});

test('あなた: 腎不全ですか？: falseの場合次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('あなた: 慢性腎不全ですか？: 次の質問が「人工透析を行っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '慢性腎不全ですか？');

  actor.send({
    type: '慢性腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('人工透析を行っていますか？');
});

test('あなた: 人工透析を行っていますか？: 次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '人工透析を行っていますか？');

  actor.send({
    type: '人工透析を行っていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('あなた: 先天性の血液凝固因子異常症（血友病等）ですか？: 次の質問が「血液凝固因子異常症のうち、当てはまるものはどれですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );
});

test('あなた: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択している場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('あなた: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択していない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('あなた: 血液凝固因子異常症のうち、当てはまるものはどれですか？: 次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '血液凝固因子異常症のうち、当てはまるものはどれですか？');

  actor.send({
    type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('あなた: 身体障害者手帳を持っていますか？: 次の質問が「精神障害者保健福祉手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '身体障害者手帳を持っていますか？');

  actor.send({
    type: '身体障害者手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '精神障害者保健福祉手帳を持っていますか？'
  );
});

test('あなた: 精神障害者保健福祉手帳を持っていますか？: 次の質問が「療育手帳、または愛の手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '精神障害者保健福祉手帳を持っていますか？');

  actor.send({
    type: '精神障害者保健福祉手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '療育手帳、または愛の手帳を持っていますか？'
  );
});

test('あなた: 療育手帳、または愛の手帳を持っていますか？: 次の質問が「放射線障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '療育手帳、または愛の手帳を持っていますか？');

  actor.send({
    type: '療育手帳、または愛の手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('放射線障害がありますか？');
});

test('あなた: 放射線障害がありますか？: 次の質問が「内部障害（内臓などのからだの内部の障害）がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '放射線障害がありますか？');

  actor.send({
    type: '放射線障害がありますか？',
    value: { type: 'Selection', selection: '現罹患者' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );
});

test('あなた: 内部障害（内臓などのからだの内部の障害）がありますか？: 次の質問が「脳性まひ、または進行性筋萎縮症ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '内部障害（内臓などのからだの内部の障害）がありますか？');

  actor.send({
    type: '内部障害（内臓などのからだの内部の障害）がありますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '脳性まひ、または進行性筋萎縮症ですか？'
  );
});

test('あなた: 脳性まひ、または進行性筋萎縮症ですか？: 次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '脳性まひ、または進行性筋萎縮症ですか？');

  actor.send({
    type: '脳性まひ、または進行性筋萎縮症ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('あなた: 介護施設に入所していますか？: 次の質問が「高校、大学、専門学校、職業訓練学校等の学生ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '介護施設に入所していますか？');

  actor.send({
    type: '介護施設に入所していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '高校、大学、専門学校、職業訓練学校等の学生ですか？'
  );
});

test('あなた: 高校、大学、専門学校、職業訓練学校等の学生ですか？: 次の質問が「家を借りたいですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '高校、大学、専門学校、職業訓練学校等の学生ですか？');

  actor.send({
    type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('家を借りたいですか？');
});

test('あなた: 家を借りたいですか？: 次の質問が「妊娠中、または産後6ヵ月以内ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '家を借りたいですか？');

  actor.send({
    type: '家を借りたいですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('妊娠中、または産後6ヵ月以内ですか？');
});

test('あなた: 妊娠中、または産後6ヵ月以内ですか？: 次の質問が「困りごとはありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '妊娠中、または産後6ヵ月以内ですか？');

  actor.send({
    type: '妊娠中、または産後6ヵ月以内ですか？',
    value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('困りごとはありますか？');
});

test('あなた: 困りごとはありますか？: 次の質問が「配偶者はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '困りごとはありますか？');

  actor.send({
    type: '困りごとはありますか？',
    value: { type: 'MultipleSelection', selection: ['仕事について'] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('配偶者はいますか？');
});

test('あなた: 配偶者はいますか？: 次の質問が「子どもの人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '配偶者はいますか？');

  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('子どもの人数');
});

test('あなた: 配偶者はいますか？: 「はい」の場合次の質問が配偶者の「年齢」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '配偶者はいますか？');

  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: true },
  });

  // 移動前のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });

  actor.send({ type: 'next' });

  // 移動後のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });
  expect(actor.getSnapshot().value).toBe('年齢');
});

test('あなた: 子どもの人数: 次の質問が「親の人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '子どもの人数');

  actor.send({
    type: '子どもの人数',
    value: { type: 'PersonNum', selection: 0 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('親の人数');
});

test('あなた: 子どもの人数: 子どもがいる場合、次の質問が子供の「年齢」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '子どもの人数');

  actor.send({
    type: '子どもの人数',
    value: { type: 'PersonNum', selection: 1 },
  });

  // 移動前のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });

  actor.send({ type: 'next' });

  // 移動後のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 0,
  });

  expect(actor.getSnapshot().value).toBe('年齢');
});

test('あなた: 親の人数: この質問で終了', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '親の人数');

  actor.send({
    type: '親の人数',
    value: { type: 'PersonNum', selection: 0 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('result');
});

test('あなた: 親の人数: 親がいる場合、次の質問が親の「年齢」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipUntil(actor, '親の人数');

  actor.send({
    type: '親の人数',
    value: { type: 'PersonNum', selection: 1 },
  });

  // 移動前のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });

  actor.send({ type: 'next' });

  // 移動後のcurrentMember
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 0,
  });

  expect(actor.getSnapshot().value).toBe('年齢');
});

// 配偶者について

test('配偶者: 年齢: 次の質問が「年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '年齢');

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 30 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年収');
});

test('配偶者: 年収: 次の質問が「預貯金」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '年収');

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('預貯金');
});

test('配偶者: 預貯金: 次の質問が「現在仕事をしていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '預貯金');

  actor.send({
    type: '預貯金',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('現在仕事をしていますか？');
});

test('配偶者: 現在仕事をしていますか？: 次の質問が「仕事」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('仕事');
});

test('配偶者: 現在仕事をしていますか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('配偶者: 仕事: 次の質問が「6か月以内に新しい仕事を始めましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '仕事');

  actor.send({
    type: '仕事',
    value: { type: 'Selection', selection: '会社員' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '6か月以内に新しい仕事を始めましたか？'
  );
});

test('配偶者: 6か月以内に新しい仕事を始めましたか？: 次の質問が「休職中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '6か月以内に新しい仕事を始めましたか？');

  actor.send({
    type: '6か月以内に新しい仕事を始めましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('休職中ですか？');
});

test('配偶者: 休職中ですか？: 次の質問が「休職中に給与の支払いがない状態ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '休職中に給与の支払いがない状態ですか？'
  );
});

test('配偶者: 休職中ですか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('配偶者: 休職中に給与の支払いがない状態ですか？: 次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '休職中に給与の支払いがない状態ですか？');

  actor.send({
    type: '休職中に給与の支払いがない状態ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('配偶者: 病気やけが、障害はありますか？: 次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある', 'けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('配偶者: 病気やけが、障害はありますか？: 1つも選ばれていない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: [],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('配偶者: 病気やけが、障害はありますか？: 「障害がある」のみ選ばれている場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('配偶者: 病気やけが、障害はありますか？: 「病気がある」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('配偶者: 病気やけが、障害はありますか？: 「けがをしている」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('配偶者: 業務によって病気やけがをしましたか？: 次の質問が「病気やけがによって連続3日以上休業していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '業務によって病気やけがをしましたか？');

  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '病気やけがによって連続3日以上休業していますか？'
  );
});

test('配偶者: 病気やけがによって連続3日以上休業していますか？: 次の質問が「入院中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけがによって連続3日以上休業していますか？');

  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('入院中ですか？');
});

test('配偶者: 入院中ですか？: 次の質問が「在宅療養中（結核、または治療に3か月以上かかるもの）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '入院中ですか？');

  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );
});

test('配偶者: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 次の質問が「感染症にかかっていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(
    actor,
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('感染症にかかっていますか？');
});

test('配偶者: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」を選択せず「障害がある」を選択した場合次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('配偶者: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」も「障害がある」も選択しなかった場合次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('配偶者: 感染症にかかっていますか？: 次の質問が「HIVに感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('HIVに感染していますか？');
});

test('配偶者: 感染症にかかっていますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('配偶者: HIVに感染していますか？: 次の質問が「エイズを発症していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('エイズを発症していますか？');
});

test('配偶者: HIVに感染していますか？: falseの場合次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('配偶者: エイズを発症していますか？: 次の質問が「家族に血液製剤によってHIVに感染した方はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, 'エイズを発症していますか？');

  actor.send({
    type: 'エイズを発症していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家族に血液製剤によってHIVに感染した方はいますか？'
  );
});

test('配偶者: 家族に血液製剤によってHIVに感染した方はいますか？: 次の質問が「血液製剤の投与によってHIVに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '家族に血液製剤によってHIVに感染した方はいますか？');

  actor.send({
    type: '家族に血液製剤によってHIVに感染した方はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってHIVに感染しましたか？'
  );
});

test('配偶者: 血液製剤の投与によってHIVに感染しましたか？: 次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '血液製剤の投与によってHIVに感染しましたか？');

  actor.send({
    type: '血液製剤の投与によってHIVに感染しましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('配偶者: C型肝炎に感染していますか？: 次の質問が「血液製剤の投与によってC型肝炎ウイルスに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );
});

test('配偶者: C型肝炎に感染していますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('配偶者: 血液製剤の投与によってC型肝炎ウイルスに感染しましたか？: 次の質問が「肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(
    actor,
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );

  actor.send({
    type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );
});

test('配偶者: 肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？: 次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(
    actor,
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );

  actor.send({
    type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('配偶者: 腎不全ですか？: 次の質問が「慢性腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('慢性腎不全ですか？');
});

test('配偶者: 腎不全ですか？: falseの場合次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('配偶者: 慢性腎不全ですか？: 次の質問が「人工透析を行っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '慢性腎不全ですか？');

  actor.send({
    type: '慢性腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('人工透析を行っていますか？');
});

test('配偶者: 人工透析を行っていますか？: 次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '人工透析を行っていますか？');

  actor.send({
    type: '人工透析を行っていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('配偶者: 先天性の血液凝固因子異常症（血友病等）ですか？: 次の質問が「血液凝固因子異常症のうち、当てはまるものはどれですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );
});

test('配偶者: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択している場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('配偶者: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択していない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('配偶者: 血液凝固因子異常症のうち、当てはまるものはどれですか？: 次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(
    actor,
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );

  actor.send({
    type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('配偶者: 身体障害者手帳を持っていますか？: 次の質問が「精神障害者保健福祉手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '身体障害者手帳を持っていますか？');

  actor.send({
    type: '身体障害者手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '精神障害者保健福祉手帳を持っていますか？'
  );
});

test('配偶者: 精神障害者保健福祉手帳を持っていますか？: 次の質問が「療育手帳、または愛の手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '精神障害者保健福祉手帳を持っていますか？');

  actor.send({
    type: '精神障害者保健福祉手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '療育手帳、または愛の手帳を持っていますか？'
  );
});

test('配偶者: 療育手帳、または愛の手帳を持っていますか？: 次の質問が「放射線障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '療育手帳、または愛の手帳を持っていますか？');

  actor.send({
    type: '療育手帳、または愛の手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('放射線障害がありますか？');
});

test('配偶者: 放射線障害がありますか？: 次の質問が「内部障害（内臓などのからだの内部の障害）がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '放射線障害がありますか？');

  actor.send({
    type: '放射線障害がありますか？',
    value: { type: 'Selection', selection: '現罹患者' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );
});

test('配偶者: 内部障害（内臓などのからだの内部の障害）がありますか？: 次の質問が「脳性まひ、または進行性筋萎縮症ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(
    actor,
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );

  actor.send({
    type: '内部障害（内臓などのからだの内部の障害）がありますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '脳性まひ、または進行性筋萎縮症ですか？'
  );
});

test('配偶者: 脳性まひ、または進行性筋萎縮症ですか？: 次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '脳性まひ、または進行性筋萎縮症ですか？');

  actor.send({
    type: '脳性まひ、または進行性筋萎縮症ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('配偶者: 介護施設に入所していますか？: 次の質問が「高校、大学、専門学校、職業訓練学校等の学生ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '介護施設に入所していますか？');

  actor.send({
    type: '介護施設に入所していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '高校、大学、専門学校、職業訓練学校等の学生ですか？'
  );
});

test('配偶者: 高校、大学、専門学校、職業訓練学校等の学生ですか？: 次の質問が「妊娠中、または産後6ヵ月以内ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '高校、大学、専門学校、職業訓練学校等の学生ですか？');

  actor.send({
    type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('妊娠中、または産後6ヵ月以内ですか？');
});

test('配偶者: 妊娠中、または産後6ヵ月以内ですか？: 次の質問が「以下のいずれかに当てはまりますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '妊娠中、または産後6ヵ月以内ですか？');

  actor.send({
    type: '妊娠中、または産後6ヵ月以内ですか？',
    value: { type: 'Selection', selection: '妊娠6ヵ月未満' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('以下のいずれかに当てはまりますか？');
});

test('配偶者: 以下のいずれかに当てはまりますか？: 次の質問が「子どもの人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipSpouseUntil(actor, '以下のいずれかに当てはまりますか？');

  actor.send({
    type: '以下のいずれかに当てはまりますか？',
    value: { type: 'Boolean', selection: true },
  });

  // 移動前
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });

  actor.send({ type: 'next' });

  // 移動後
  expect(actor.getSnapshot().value).toBe('子どもの人数');
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });
});

// 子どもの質問

test('子ども: 年齢: 次の質問が「高校に通っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '年齢');

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 16 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('高校に通っていますか？');
});

test('子ども: 高校に通っていますか？: YESなら次の質問が「通っている高校の種類を選んでください（1）」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '高校に通っていますか？');

  actor.send({
    type: '高校に通っていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '通っている高校の種類を選んでください（1）'
  );
});

test('子ども: 高校に通っていますか？: NOなら次の質問が「現在仕事をしていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '高校に通っていますか？');

  actor.send({
    type: '高校に通っていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('現在仕事をしていますか？');
});

test('子ども: 通っている高校の種類を選んでください（1）: 次の質問が「通っている高校の種類を選んでください（2）」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '通っている高校の種類を選んでください（1）');

  actor.send({
    type: '通っている高校の種類を選んでください（1）',
    value: { type: 'Selection', selection: '全日制課程' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '通っている高校の種類を選んでください（2）'
  );
});

test('子ども: 通っている高校の種類を選んでください（2）: 次の質問が「現在仕事をしていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '通っている高校の種類を選んでください（2）');

  actor.send({
    type: '通っている高校の種類を選んでください（2）',
    value: { type: 'Selection', selection: '公立' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('現在仕事をしていますか？');
});

test('子ども: 介護施設に入所していますか？: 次の質問が「親の人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '介護施設に入所していますか？');

  actor.send({
    type: '介護施設に入所していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('親の人数');
});

test('子ども: 介護施設に入所していますか？: 子どもが他にもいる場合次の質問が次の子どもの「親の人数」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '介護施設に入所していますか？', /*numOfChildren*/ 2);

  actor.send({
    type: '介護施設に入所していますか？',
    value: { type: 'Boolean', selection: false },
  });

  // 遷移前
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 0,
  });

  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 1,
  });
  expect(actor.getSnapshot().value).toBe('年齢');
});

test('子ども: 現在仕事をしていますか？: trueの場合次の質問が「年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年収');
});

test('子ども: 現在仕事をしていますか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('子ども: 年収: 次の質問が「仕事」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '現在仕事をしていますか？');
  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 100, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('仕事');
});

test('子ども: 仕事: 次の質問が「6か月以内に新しい仕事を始めましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '仕事');

  actor.send({
    type: '仕事',
    value: { type: 'Selection', selection: '会社員' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '6か月以内に新しい仕事を始めましたか？'
  );
});

test('子ども: 6か月以内に新しい仕事を始めましたか？: 次の質問が「休職中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '6か月以内に新しい仕事を始めましたか？');

  actor.send({
    type: '6か月以内に新しい仕事を始めましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('休職中ですか？');
});

test('子ども: 休職中ですか？: 次の質問が「休職中に給与の支払いがない状態ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '休職中に給与の支払いがない状態ですか？'
  );
});

test('子ども: 休職中ですか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('子ども: 休職中に給与の支払いがない状態ですか？: 次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '休職中に給与の支払いがない状態ですか？');

  actor.send({
    type: '休職中に給与の支払いがない状態ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('子ども: 病気やけが、障害はありますか？: 次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある', 'けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('子ども: 病気やけが、障害はありますか？: 1つも選ばれていない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: [],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('子ども: 病気やけが、障害はありますか？: 「障害がある」のみ選ばれている場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('子ども: 病気やけが、障害はありますか？: 「病気がある」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('子ども: 業務によって病気やけがをしましたか？: 次の質問が「病気やけがによって連続3日以上休業していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '業務によって病気やけがをしましたか？');

  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '病気やけがによって連続3日以上休業していますか？'
  );
});

test('子ども: 病気やけがによって連続3日以上休業していますか？: 次の質問が「入院中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけがによって連続3日以上休業していますか？');

  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('入院中ですか？');
});

test('子ども: 入院中ですか？: 次の質問が「在宅療養中（結核、または治療に3か月以上かかるもの）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '入院中ですか？');

  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );
});

test('子ども: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 次の質問が「感染症にかかっていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(
    actor,
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('感染症にかかっていますか？');
});

test('子ども: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」を選択せず「障害がある」を選択した場合次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('子ども: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」も「障害がある」も選択しなかった場合次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['けがをしている'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('子ども: 感染症にかかっていますか？: 次の質問が「HIVに感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('HIVに感染していますか？');
});

test('子ども: 感染症にかかっていますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('子ども: HIVに感染していますか？: 次の質問が「エイズを発症していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('エイズを発症していますか？');
});

test('子ども: HIVに感染していますか？: falseの場合次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('子ども: エイズを発症していますか？: 次の質問が「家族に血液製剤によってHIVに感染した方はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, 'エイズを発症していますか？');

  actor.send({
    type: 'エイズを発症していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家族に血液製剤によってHIVに感染した方はいますか？'
  );
});

test('子ども: 家族に血液製剤によってHIVに感染した方はいますか？: 次の質問が「血液製剤の投与によってHIVに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '家族に血液製剤によってHIVに感染した方はいますか？');

  actor.send({
    type: '家族に血液製剤によってHIVに感染した方はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってHIVに感染しましたか？'
  );
});

test('子ども: 血液製剤の投与によってHIVに感染しましたか？: 次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '血液製剤の投与によってHIVに感染しましたか？');

  actor.send({
    type: '血液製剤の投与によってHIVに感染しましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('子ども: C型肝炎に感染していますか？: 次の質問が「血液製剤の投与によってC型肝炎ウイルスに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );
});

test('子ども: C型肝炎に感染していますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('子ども: 血液製剤の投与によってC型肝炎ウイルスに感染しましたか？: 次の質問が「肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(
    actor,
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );

  actor.send({
    type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );
});

test('子ども: 肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？: 次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(
    actor,
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );

  actor.send({
    type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('子ども: 腎不全ですか？: 次の質問が「慢性腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('慢性腎不全ですか？');
});

test('子ども: 腎不全ですか？: falseの場合次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('子ども: 慢性腎不全ですか？: 次の質問が「人工透析を行っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '慢性腎不全ですか？');

  actor.send({
    type: '慢性腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('人工透析を行っていますか？');
});

test('子ども: 人工透析を行っていますか？: 次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '人工透析を行っていますか？');

  actor.send({
    type: '人工透析を行っていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('子ども: 先天性の血液凝固因子異常症（血友病等）ですか？: 次の質問が「血液凝固因子異常症のうち、当てはまるものはどれですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );
});

test('子ども: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択している場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('子ども: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択していない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('子ども: 血液凝固因子異常症のうち、当てはまるものはどれですか？: 次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(
    actor,
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );

  actor.send({
    type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('子ども: 身体障害者手帳を持っていますか？: 次の質問が「精神障害者保健福祉手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '身体障害者手帳を持っていますか？');

  actor.send({
    type: '身体障害者手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '精神障害者保健福祉手帳を持っていますか？'
  );
});

test('子ども: 精神障害者保健福祉手帳を持っていますか？: 次の質問が「療育手帳、または愛の手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '精神障害者保健福祉手帳を持っていますか？');

  actor.send({
    type: '精神障害者保健福祉手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '療育手帳、または愛の手帳を持っていますか？'
  );
});

test('子ども: 療育手帳、または愛の手帳を持っていますか？: 次の質問が「放射線障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '療育手帳、または愛の手帳を持っていますか？');

  actor.send({
    type: '療育手帳、または愛の手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('放射線障害がありますか？');
});

test('子ども: 放射線障害がありますか？: 次の質問が「内部障害（内臓などのからだの内部の障害）がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '放射線障害がありますか？');

  actor.send({
    type: '放射線障害がありますか？',
    value: { type: 'Selection', selection: 'いいえ' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );
});

test('子ども: 内部障害（内臓などのからだの内部の障害）がありますか？: 次の質問が「脳性まひ、または進行性筋萎縮症ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(
    actor,
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );

  actor.send({
    type: '内部障害（内臓などのからだの内部の障害）がありますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '脳性まひ、または進行性筋萎縮症ですか？'
  );
});

test('子ども: 脳性まひ、または進行性筋萎縮症ですか？: 次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipChildUntil(actor, '脳性まひ、または進行性筋萎縮症ですか？');

  actor.send({
    type: '脳性まひ、または進行性筋萎縮症ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

// 親の質問

test('親: 年齢: 次の質問が「年収」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '年齢');

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 60 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('年収');
});

test('親: 年収: 次の質問が「預貯金」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '年収');

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 300, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('預貯金');
});

test('親: 預貯金: 次の質問が「現在仕事をしていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '預貯金');

  actor.send({
    type: '預貯金',
    value: { type: 'AmountOfMoney', selection: 100, unit: '万円' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('現在仕事をしていますか？');
});

test('親: 現在仕事をしていますか？: trueの場合次の質問が「仕事」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('仕事');
});

test('親: 現在仕事をしていますか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '現在仕事をしていますか？');

  actor.send({
    type: '現在仕事をしていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('親: 仕事: 次の質問が「6か月以内に新しい仕事を始めましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '仕事');

  actor.send({
    type: '仕事',
    value: { type: 'Selection', selection: '会社員' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '6か月以内に新しい仕事を始めましたか？'
  );
});

test('親: 6か月以内に新しい仕事を始めましたか？: 次の質問が「休職中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '6か月以内に新しい仕事を始めましたか？');

  actor.send({
    type: '6か月以内に新しい仕事を始めましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('休職中ですか？');
});

test('親: 休職中ですか？: 次の質問が「休職中に給与の支払いがない状態ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '休職中に給与の支払いがない状態ですか？'
  );
});

test('親: 休職中ですか？: falseの場合次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '休職中ですか？');

  actor.send({
    type: '休職中ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('親: 休職中に給与の支払いがない状態ですか？: 次の質問が「病気やけが、障害はありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '休職中に給与の支払いがない状態ですか？');

  actor.send({
    type: '休職中に給与の支払いがない状態ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('病気やけが、障害はありますか？');
});

test('親: 病気やけが、障害はありますか？: 次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある', '障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('親: 病気やけが、障害はありますか？: 1つも選ばれていない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: [],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('親: 病気やけが、障害はありますか？: 「障害がある」のみ選ばれている場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['障害がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('親: 病気やけが、障害はありますか？: 「病気がある」が選ばれている場合、次の質問が「業務によって病気やけがをしましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '業務によって病気やけがをしましたか？'
  );
});

test('親: 業務によって病気やけがをしましたか？: 次の質問が「病気やけがによって連続3日以上休業していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '業務によって病気やけがをしましたか？');

  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '病気やけがによって連続3日以上休業していますか？'
  );
});

test('親: 病気やけがによって連続3日以上休業していますか？: 次の質問が「入院中ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけがによって連続3日以上休業していますか？');

  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('入院中ですか？');
});

test('親: 入院中ですか？: 次の質問が「在宅療養中（結核、または治療に3か月以上かかるもの）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '入院中ですか？');

  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );
});

test('親: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 次の質問が「感染症にかかっていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？'
  );

  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('感染症にかかっていますか？');
});

test('親: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」を選択せず「障害がある」を選択した場合次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  // 障害のみ選択
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: { type: 'MultipleSelection', selection: ['障害がある'] },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('親: 在宅療養中（結核、または治療に3か月以上かかるもの）ですか？: 「病気がある」も「障害がある」も選択しなかった場合次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('親: 感染症にかかっていますか？: 次の質問が「HIVに感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('HIVに感染していますか？');
});

test('親: 感染症にかかっていますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '感染症にかかっていますか？');

  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('親: HIVに感染していますか？: 次の質問が「エイズを発症していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('エイズを発症していますか？');
});

test('親: HIVに感染していますか？: falseの場合次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, 'HIVに感染していますか？');

  actor.send({
    type: 'HIVに感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('親: エイズを発症していますか？: 次の質問が「家族に血液製剤によってHIVに感染した方はいますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, 'エイズを発症していますか？');

  actor.send({
    type: 'エイズを発症していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '家族に血液製剤によってHIVに感染した方はいますか？'
  );
});

test('親: 家族に血液製剤によってHIVに感染した方はいますか？: 次の質問が「血液製剤の投与によってHIVに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '家族に血液製剤によってHIVに感染した方はいますか？');

  actor.send({
    type: '家族に血液製剤によってHIVに感染した方はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってHIVに感染しましたか？'
  );
});

test('親: 血液製剤の投与によってHIVに感染しましたか？: 次の質問が「C型肝炎に感染していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '血液製剤の投与によってHIVに感染しましたか？');

  actor.send({
    type: '血液製剤の投与によってHIVに感染しましたか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('C型肝炎に感染していますか？');
});

test('親: C型肝炎に感染していますか？: 次の質問が「血液製剤の投与によってC型肝炎ウイルスに感染しましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );
});

test('親: C型肝炎に感染していますか？: falseの場合次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, 'C型肝炎に感染していますか？');

  actor.send({
    type: 'C型肝炎に感染していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('親: 血液製剤の投与によってC型肝炎ウイルスに感染しましたか？: 次の質問が「肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'
  );

  actor.send({
    type: '血液製剤の投与によってC型肝炎ウイルスに感染しましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );
});

test('親: 肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？: 次の質問が「腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
  );

  actor.send({
    type: '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('腎不全ですか？');
});

test('親: 腎不全ですか？: 次の質問が「慢性腎不全ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('慢性腎不全ですか？');
});

test('親: 腎不全ですか？: falseの場合次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '腎不全ですか？');

  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('親: 慢性腎不全ですか？: 次の質問が「人工透析を行っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '慢性腎不全ですか？');

  actor.send({
    type: '慢性腎不全ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('人工透析を行っていますか？');
});

test('親: 人工透析を行っていますか？: 次の質問が「先天性の血液凝固因子異常症（血友病等）ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '人工透析を行っていますか？');

  actor.send({
    type: '人工透析を行っていますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '先天性の血液凝固因子異常症（血友病等）ですか？'
  );
});

test('親: 先天性の血液凝固因子異常症（血友病等）ですか？: 次の質問が「血液凝固因子異常症のうち、当てはまるものはどれですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '先天性の血液凝固因子異常症（血友病等）ですか？');

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );
});

test('親: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択している場合、次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');

  actor.send({
    type: '病気やけが、障害はありますか？',
    value: { type: 'MultipleSelection', selection: ['障害がある'] },
  });
  actor.send({ type: 'next' });
  // 障害のみの場合は直接身体障害者手帳へ。先天性血液凝固因子異常症はスキップ
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('親: 先天性の血液凝固因子異常症（血友病等）ですか？: falseかつ「障害がある」を選択していない場合、次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '病気やけが、障害はありますか？');
  actor.send({
    type: '病気やけが、障害はありますか？',
    value: {
      type: 'MultipleSelection',
      selection: ['病気がある'],
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '業務によって病気やけがをしましたか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '病気やけがによって連続3日以上休業していますか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '入院中ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '在宅療養中（結核、または治療に3か月以上かかるもの）ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '感染症にかかっていますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '腎不全ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '先天性の血液凝固因子異常症（血友病等）ですか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('親: 血液凝固因子異常症のうち、当てはまるものはどれですか？: 次の質問が「身体障害者手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  );

  actor.send({
    type: '血液凝固因子異常症のうち、当てはまるものはどれですか？',
    value: { type: 'MultipleSelection', selection: [] },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('身体障害者手帳を持っていますか？');
});

test('親: 身体障害者手帳を持っていますか？: 次の質問が「精神障害者保健福祉手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '身体障害者手帳を持っていますか？');

  actor.send({
    type: '身体障害者手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '精神障害者保健福祉手帳を持っていますか？'
  );
});

test('親: 精神障害者保健福祉手帳を持っていますか？: 次の質問が「療育手帳、または愛の手帳を持っていますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '精神障害者保健福祉手帳を持っていますか？');

  actor.send({
    type: '精神障害者保健福祉手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '療育手帳、または愛の手帳を持っていますか？'
  );
});

test('親: 療育手帳、または愛の手帳を持っていますか？: 次の質問が「放射線障害がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '療育手帳、または愛の手帳を持っていますか？');

  actor.send({
    type: '療育手帳、または愛の手帳を持っていますか？',
    value: { type: 'Selection', selection: '上記以外／持っていない' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('放射線障害がありますか？');
});

test('親: 放射線障害がありますか？: 次の質問が「内部障害（内臓などのからだの内部の障害）がありますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '放射線障害がありますか？');

  actor.send({
    type: '放射線障害がありますか？',
    value: { type: 'Selection', selection: 'いいえ' },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );
});

test('親: 内部障害（内臓などのからだの内部の障害）がありますか？: 次の質問が「脳性まひ、または進行性筋萎縮症ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '内部障害（内臓などのからだの内部の障害）がありますか？'
  );

  actor.send({
    type: '内部障害（内臓などのからだの内部の障害）がありますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '脳性まひ、または進行性筋萎縮症ですか？'
  );
});

test('親: 脳性まひ、または進行性筋萎縮症ですか？: 次の質問が「介護施設に入所していますか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '脳性まひ、または進行性筋萎縮症ですか？');

  actor.send({
    type: '脳性まひ、または進行性筋萎縮症ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('介護施設に入所していますか？');
});

test('親: 介護施設に入所していますか？: 次の質問が「高校、大学、専門学校、職業訓練学校等の学生ですか？」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '介護施設に入所していますか？');

  actor.send({
    type: '介護施設に入所していますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe(
    '高校、大学、専門学校、職業訓練学校等の学生ですか？'
  );
});

test('親: 高校、大学、専門学校、職業訓練学校等の学生ですか？: 次の質問が「result」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(actor, '高校、大学、専門学校、職業訓練学校等の学生ですか？');

  actor.send({
    type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('result');
});

test('親: 高校、大学、専門学校、職業訓練学校等の学生ですか？: 親が他にもいる場合次の質問が次の親の「年齢」', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  skipParentUntil(
    actor,
    '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    /*numOfParents*/ 2
  );

  actor.send({
    type: '高校、大学、専門学校、職業訓練学校等の学生ですか？',
    value: { type: 'Boolean', selection: true },
  });

  // 遷移前
  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 0,
  });

  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '親',
    index: 1,
  });
  expect(actor.getSnapshot().value).toBe('年齢');
});

// ============================================================
// かんたん見積もりモードのテスト
// ============================================================

// かんたん見積もり特有のstateは存在せず他のテストでnextや値設定の動作確認ができているため、ここでは

test('かんたん見積もりの質問遷移', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  actor.send({
    type: '見積もりモード',
    value: {
      type: 'Selection',
      selection: 'かんたん見積もり',
    },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '寝泊まりしている地域',
    value: {
      type: 'Address',
      prefecure: '東京都',
      municipality: '渋谷区',
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });

  actor.send({
    type: '子どもの人数',
    value: { type: 'PersonNum', selection: 2 },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 0,
  });

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 10 },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '子ども',
    index: 1,
  });

  actor.send({
    type: '年齢',
    value: { type: 'Age', selection: 10 },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().value).toBe('result');
});

test('かんたん見積もり: 子どもがいない場合すぐに終了', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  actor.send({
    type: '見積もりモード',
    value: {
      type: 'Selection',
      selection: 'かんたん見積もり',
    },
  });
  actor.send({ type: 'next' });

  actor.send({
    type: '寝泊まりしている地域',
    value: {
      type: 'Address',
      prefecure: '東京都',
      municipality: '渋谷区',
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: true },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: '配偶者',
    index: 0,
  });

  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().context.currentMember).toEqual({
    relationship: 'あなた',
    index: 0,
  });

  actor.send({
    type: '子どもの人数',
    value: { type: 'PersonNum', selection: 0 },
  });
  actor.send({ type: 'next' });

  expect(actor.getSnapshot().value).toBe('result');
});

// ============================================================
// 見積もりモードリセットのテスト
// ============================================================

test('最初の質問に戻り別の見積もりモードを設定できる', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  // くわしく見積もり
  skipSpouseUntil(actor, '年齢');

  actor.send({ type: 'reset' });

  expect(actor.getSnapshot().value).toBe('見積もりモード');
  expect(actor.getSnapshot().context.currentMember.relationship).toBe('あなた');
  expect(actor.getSnapshot().context.currentMember.index).toBe(0);

  actor.send({
    type: '見積もりモード',
    value: {
      type: 'Selection',
      selection: '地震被災者支援制度見積もり',
    },
  });
  expect(actor.getSnapshot().context.見積もりモード.あなた[0].selection).toBe(
    '地震被災者支援制度見積もり'
  );
});

test('結果のあとに最初の質問に戻り、履歴を空にして回答を残す', () => {
  const actor = createActor(questionStateMachine);
  actor.start();
  actor.send({
    type: '見積もりモード',
    value: {
      type: 'Selection',
      selection: 'かんたん見積もり',
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '寝泊まりしている地域',
    value: {
      type: 'Address',
      prefecure: '東京都',
      municipality: '渋谷区',
    },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '年収',
    value: { type: 'AmountOfMoney', selection: 0, unit: '万円' },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '配偶者はいますか？',
    value: { type: 'Boolean', selection: false },
  });
  actor.send({ type: 'next' });
  actor.send({
    type: '子どもの人数',
    value: { type: 'PersonNum', selection: 0 },
  });
  actor.send({ type: 'next' });
  expect(actor.getSnapshot().value).toBe('result');

  actor.send({ type: 'reset' });

  const { value, context } = actor.getSnapshot();
  expect(value).toBe('見積もりモード');
  expect(context.histories).toEqual([]);
  expect(context.currentMember).toEqual({ relationship: 'あなた', index: 0 });
  expect(context.見積もりモード.あなた[0].selection).toBe('かんたん見積もり');
  expect(context.寝泊まりしている地域.あなた[0]).toEqual({
    type: 'Address',
    prefecure: '東京都',
    municipality: '渋谷区',
  });
  expect(context.子どもの人数.あなた[0].selection).toBe(0);
});
