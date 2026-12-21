import { FrontendHousehold } from '../state';
import { QuestionStateContext } from './questionState';

type OpenFiscaField<T> = {
  [K in string]: T;
};

type OpenFiscaMember = {
  [key: string]: OpenFiscaField<any>;
};

export type OpenFiscaHousehold = {
  世帯員: {
    [name: string]: OpenFiscaMember;
  };
  世帯一覧: {
    世帯1: {
      親一覧: string[];
      子一覧: string[];
      祖父母一覧: string[];
      居住都道府県: OpenFiscaField<string>;
      居住市区町村: OpenFiscaField<string>;

      // バックエンド側で計算されるVariable
      児童手当: OpenFiscaField<any>;
      児童扶養手当_最大: OpenFiscaField<any>;
      児童扶養手当_最小: OpenFiscaField<any>;
      特別児童扶養手当_最小: OpenFiscaField<any>;
      特別児童扶養手当_最大: OpenFiscaField<any>;
      生活保護: OpenFiscaField<any>;
      障害児福祉手当: OpenFiscaField<any>;
      高等学校奨学給付金_最小: OpenFiscaField<any>;
      高等学校奨学給付金_最大: OpenFiscaField<any>;
      生活支援費: OpenFiscaField<any>;
      一時生活再建費: OpenFiscaField<any>;
      福祉費: OpenFiscaField<any>;
      緊急小口資金: OpenFiscaField<any>;
      教育支援費: OpenFiscaField<any>;
      就学支度費: OpenFiscaField<any>;
      不動産担保型生活資金: OpenFiscaField<any>;
      災害弔慰金: OpenFiscaField<any>;
      災害障害見舞金_最大: OpenFiscaField<any>;
      災害障害見舞金_最小: OpenFiscaField<any>;
      被災者生活再建支援制度: OpenFiscaField<any>;
      災害援護資金: OpenFiscaField<any>;
      高等学校等就学支援金_最大: OpenFiscaField<any>;
      高等学校等就学支援金_最小: OpenFiscaField<any>;
      健康管理費用_最大: OpenFiscaField<any>;
      健康管理費用_最小: OpenFiscaField<any>;
      健康管理支援事業_最大: OpenFiscaField<any>;
      健康管理支援事業_最小: OpenFiscaField<any>;
      先天性の傷病治療によるC型肝炎患者に係るQOL向上等のための調査研究事業_最大: OpenFiscaField<any>;
      先天性の傷病治療によるC型肝炎患者に係るQOL向上等のための調査研究事業_最小: OpenFiscaField<any>;
      障害基礎年金_最大: OpenFiscaField<any>;
      障害基礎年金_最小: OpenFiscaField<any>;
      特別障害者手当_最大: OpenFiscaField<any>;
      特別障害者手当_最小: OpenFiscaField<any>;
      特定疾病療養の対象者がいる: OpenFiscaField<any>;
      先天性血液凝固因子障害等治療研究事業の対象者がいる: OpenFiscaField<any>;
      重度心身障害者医療費助成制度の対象者がいる: OpenFiscaField<any>;
      傷病手当金_最大: OpenFiscaField<any>;
      傷病手当金_最小: OpenFiscaField<any>;
      児童育成手当?: OpenFiscaField<any>;
      障害児童育成手当?: OpenFiscaField<any>;
      重度心身障害者手当_最小?: OpenFiscaField<any>;
      重度心身障害者手当_最大?: OpenFiscaField<any>;
      受験生チャレンジ支援貸付?: OpenFiscaField<any>;
      住宅入居費?: OpenFiscaField<any>;
      配偶者がいるがひとり親に該当?: OpenFiscaField<any>;
      // 地震被災者支援制度見積もり用
      被災している?: OpenFiscaField<any>;
      災害救助法の適用地域である?: OpenFiscaField<any>;
      被災者生活再建支援法の適用地域である?: OpenFiscaField<any>;
      住宅被害?: OpenFiscaField<any>;
      住宅再建方法?: OpenFiscaField<any>;
      家財の損害?: OpenFiscaField<any>;
      災害で死亡した世帯員の人数?: OpenFiscaField<any>;
      災害で生計維持者が死亡した?: OpenFiscaField<any>;
    };
  };
};

export const toOpenFiscaHousehold = ({
  context,
  currentDate,
}: {
  context: QuestionStateContext;
  currentDate: string;
}): OpenFiscaHousehold => {
  const isDisasterMode =
    context['見積もりモード'].あなた[0].selection ===
    '地震被災者支援制度見積もり';

  // あなた の世帯員情報を構築
  const selfMember: OpenFiscaMember = {};

  // 年齢 → 誕生年月日（生まれ年は currentDate の年から年齢を引いた値で近似）
  const selfAge = context.年齢.あなた[0].selection;
  if (selfAge != null) {
    const birthYear = parseInt(currentDate.substring(0, 4)) - selfAge;
    selfMember.誕生年月日 = { ETERNITY: `${birthYear}-01-01` };
  }

  // 年収・預貯金（万円 → 円）
  const unit = 10000;
  // HACK: 将来unitの種類が増えた際コンパイルエラーで気づけるようチェック
  const _: '万円' = context.年収.あなた[0].unit;

  const selfIncome = context.年収.あなた[0].selection;
  if (selfIncome != null) {
    selfMember.収入 = { [currentDate]: selfIncome * unit };
  }
  const selfDeposit = context['預貯金'].あなた[0].selection;
  if (selfDeposit != null) {
    selfMember.預貯金 = { [currentDate]: selfDeposit * unit };
  }

  // 仕事の種類
  const selfOccupation = context['仕事'].あなた[0].selection;
  if (selfOccupation != null) {
    selfMember.就労形態 = { [currentDate]: selfOccupation };
  }

  // 新しい仕事
  const selfNewJob =
    context['6か月以内に新しい仕事を始めましたか？'].あなた[0].selection;
  if (selfNewJob != null) {
    selfMember.六か月以内に新規就労 = { [currentDate]: selfNewJob };
  }

  // 休業中の給与の支払い
  const selfLeaveWithoutPay =
    context['休職中に給与の支払いがない状態ですか？'].あなた[0].selection;
  if (selfLeaveWithoutPay != null) {
    selfMember.休業中に給与の支払いがない = {
      [currentDate]: selfLeaveWithoutPay,
    };
  }

  // 業務による病気・けが（MultipleSelection → 各フィールドを true/false で設定）
  const selfIndustrialAccident =
    context['業務によって病気やけがをしましたか？'].あなた[0].selection;
  selfMember.業務によって病気になった = {
    [currentDate]: selfIndustrialAccident.includes('業務によって病気になった'),
  };
  selfMember.業務によってけがをした = {
    [currentDate]: selfIndustrialAccident.includes('業務によってけがをした'),
  };

  // 病気・けがによる3日以上休業
  const selfLeaveByAccident =
    context['病気やけがによって連続3日以上休業していますか？'].あなた[0]
      .selection;
  selfMember.病気によって連続三日以上休業している = {
    [currentDate]:
      selfLeaveByAccident.includes('病気によって連続三日以上休業している'),
  };
  selfMember.けがによって連続三日以上休業している = {
    [currentDate]:
      selfLeaveByAccident.includes('けがによって連続三日以上休業している'),
  };

  // 入院中・在宅療養中
  const selfHospitalized = context['入院中ですか？'].あなた[0].selection;
  if (selfHospitalized != null) {
    selfMember.入院中 = { [currentDate]: selfHospitalized };
  }
  const selfHomeRecuperation =
    context['在宅療養中（結核、または治療に3か月以上かかるもの）ですか？']
      .あなた[0].selection;
  if (selfHomeRecuperation != null) {
    selfMember.在宅療養中 = { [currentDate]: selfHomeRecuperation };
  }

  // HIV・エイズ関連（スキップされた場合もデフォルトfalseで設定）
  const selfHIV = context['HIVに感染していますか？'].あなた[0].selection;
  selfMember.HIV感染者である = { [currentDate]: selfHIV ?? false };
  const selfAIDS = context['エイズを発症していますか？'].あなた[0].selection;
  if (selfAIDS != null) {
    selfMember.エイズを発症している = { [currentDate]: selfAIDS };
  }
  const selfFamilyHIV =
    context['家族に血液製剤によってHIVに感染した方はいますか？'].あなた[0]
      .selection;
  if (selfFamilyHIV != null) {
    selfMember.家族に血液製剤によるHIV感染者がいる = {
      [currentDate]: selfFamilyHIV,
    };
  }
  const selfHIVByBlood =
    context['血液製剤の投与によってHIVに感染しましたか？'].あなた[0].selection;
  if (selfHIVByBlood != null) {
    selfMember.血液製剤の投与によってHIVに感染した = {
      [currentDate]: selfHIVByBlood,
    };
  }

  // C型肝炎関連
  const selfHepCByBlood =
    context['血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'].あなた[0]
      .selection;
  if (selfHepCByBlood != null) {
    selfMember.血液製剤の投与によってC型肝炎ウイルスに感染した = {
      [currentDate]: selfHepCByBlood,
    };
  }
  const selfCirrhosis =
    context[
      '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
    ].あなた[0].selection;
  if (selfCirrhosis != null) {
    selfMember.肝硬変や肝がんに罹患しているまたは肝移植をおこなった = {
      [currentDate]: selfCirrhosis,
    };
  }

  // 腎不全関連
  const selfChronicRenalFailure =
    context['慢性腎不全ですか？'].あなた[0].selection;
  if (selfChronicRenalFailure != null) {
    selfMember.慢性腎不全である = { [currentDate]: selfChronicRenalFailure };
  }
  const selfDialysis =
    context['人工透析を行っていますか？'].あなた[0].selection;
  if (selfDialysis != null) {
    selfMember.人工透析を行っている = { [currentDate]: selfDialysis };
  }

  // 血液凝固因子異常症（MultipleSelection → 各因子フィールド）
  const hemophiliaFieldMap: Record<string, string> = {
    '第I因子（フィブリノゲン）欠乏症': '血液凝固因子異常症_第I因子欠乏症',
    '第II因子（プロトロンビン）欠乏症': '血液凝固因子異常症_第II因子欠乏症',
    '第V因子（不安定因子）欠乏症': '血液凝固因子異常症_第V因子欠乏症',
    '第VII因子（安定因子）欠乏症': '血液凝固因子異常症_第VII因子欠乏症',
    '第VIII因子欠乏症（血友病A）': '血液凝固因子異常症_第VIII因子欠乏症',
    '第IX因子欠乏症（血友病B）': '血液凝固因子異常症_第IX因子欠乏症',
    '第X因子（スチュアートプラウア）欠乏症': '血液凝固因子異常症_第X因子欠乏症',
    '第XI因子（PTA）欠乏症': '血液凝固因子異常症_第XI因子欠乏症',
    '第XII因子（ヘイグマン因子）欠乏症': '血液凝固因子異常症_第XII因子欠乏症',
    '第XIII因子（フィブリン安定化因子）欠乏症':
      '血液凝固因子異常症_第XIII因子欠乏症',
    'Von Willebrand（フォン・ヴィルブランド）病':
      '血液凝固因子異常症_フォンヴィルブランド病',
    'わからない・その他': '血液凝固因子異常症_その他',
  };
  const selfHemophilia = context[
    '血液凝固因子異常症のうち、当てはまるものはどれですか？'
  ].あなた[0].selection as string[];
  Object.entries(hemophiliaFieldMap).forEach(([display, field]) => {
    selfMember[field] = { [currentDate]: selfHemophilia.includes(display) };
  });

  // 身体障害者手帳等級（display → API値）
  const physicalDisabilityGradeMap: Record<string, string> = {
    '1級': '一級',
    '2級': '二級',
    '3級': '三級',
    '上記以外／持っていない': '無',
  };
  const selfPhysicalDisability =
    context['身体障害者手帳を持っていますか？'].あなた[0].selection;
  if (selfPhysicalDisability != null) {
    selfMember.身体障害者手帳等級 = {
      [currentDate]: physicalDisabilityGradeMap[selfPhysicalDisability] ?? '無',
    };
  }

  // 精神障害者手帳等級
  const selfMentalDisability =
    context['精神障害者保健福祉手帳を持っていますか？'].あなた[0].selection;
  if (selfMentalDisability != null) {
    selfMember.精神障害者保健福祉手帳等級 = {
      [currentDate]: physicalDisabilityGradeMap[selfMentalDisability] ?? '無',
    };
  }

  // 療育手帳・愛の手帳
  const selfIntellectualDisability =
    context['療育手帳、または愛の手帳を持っていますか？'].あなた[0].selection;
  if (selfIntellectualDisability != null) {
    const intellectualMap: Record<string, { field: string; value: string }> = {
      '療育手帳 A': { field: '療育手帳等級', value: 'A' },
      '療育手帳 B': { field: '療育手帳等級', value: 'B' },
      '愛の手帳 1度': { field: '愛の手帳等級', value: '一度' },
      '愛の手帳 2度': { field: '愛の手帳等級', value: '二度' },
      '愛の手帳 3度': { field: '愛の手帳等級', value: '三度' },
      '愛の手帳 4度': { field: '愛の手帳等級', value: '四度' },
    };
    const mapped = intellectualMap[selfIntellectualDisability];
    if (mapped) {
      selfMember[mapped.field] = { [currentDate]: mapped.value };
    }
  }

  // 放射線障害（'いいえ' → '無'）
  const selfRadiation = context['放射線障害がありますか？'].あなた[0].selection;
  if (selfRadiation != null) {
    selfMember.放射線障害 = {
      [currentDate]: selfRadiation === 'いいえ' ? '無' : selfRadiation,
    };
  }

  // 内部障害・脳性まひ（bool → '有'/'無'）
  const selfInternalDisability =
    context['内部障害（内臓などのからだの内部の障害）がありますか？'].あなた[0]
      .selection;
  if (selfInternalDisability != null) {
    selfMember.内部障害 = {
      [currentDate]: selfInternalDisability ? '有' : '無',
    };
  }
  const selfCerebralParalysis =
    context['脳性まひ、または進行性筋萎縮症ですか？'].あなた[0].selection;
  if (selfCerebralParalysis != null) {
    selfMember.脳性まひ_進行性筋萎縮症 = {
      [currentDate]: selfCerebralParalysis ? '有' : '無',
    };
  }

  // 介護施設・学生
  const selfNursingHome =
    context['介護施設に入所していますか？'].あなた[0].selection;
  if (selfNursingHome != null) {
    selfMember.介護施設入所中 = { [currentDate]: selfNursingHome };
  }
  const selfStudent =
    context['高校、大学、専門学校、職業訓練学校等の学生ですか？'].あなた[0]
      .selection;
  if (selfStudent != null) {
    selfMember.学生 = { [currentDate]: selfStudent };
  }

  // 妊娠（'いいえ' → '無'）
  const selfPregnancy =
    context['妊娠中、または産後6ヵ月以内ですか？'].あなた[0].selection;
  if (selfPregnancy != null) {
    selfMember.妊産婦 = {
      [currentDate]: selfPregnancy === 'いいえ' ? '無' : selfPregnancy,
    };
  }

  // 災害による負傷・障害（あなた）
  if (isDisasterMode) {
    const selfPastIncome = context.被災前の年収.あなた[0]?.selection;
    if (selfPastIncome != null) {
      selfMember.収入 = { [currentDate]: selfPastIncome * unit };
    }

    const selfDisasterInjury =
      context['災害により負傷し、1ヶ月以上療養を続けていますか？'].あなた[0]
        .selection;
    if (selfDisasterInjury != null) {
      selfMember.災害による負傷の療養期間 = {
        [currentDate]: selfDisasterInjury ? '一か月以上' : '無',
      };
    }
    const selfDisasterDisability =
      context['災害によって、精神または身体に重い障害がありますか？'].あなた[0]
        .selection;
    if (selfDisasterDisability != null) {
      selfMember.災害による重い後遺障害がある = {
        [currentDate]: selfDisasterDisability,
      };
    }
  }

  // 配偶者の世帯員情報を構築
  const hasSpouse = context['配偶者はいますか？'].あなた[0].selection === true;
  const spouseMember: OpenFiscaMember = {};

  if (hasSpouse) {
    const spouseAge = context['年齢'].配偶者[0]?.selection;
    if (spouseAge != null) {
      const birthYear = parseInt(currentDate.substring(0, 4)) - spouseAge;
      spouseMember.誕生年月日 = { ETERNITY: `${birthYear}-01-01` };
    }

    // 年収・預貯金
    const spouseIncome = context['年収'].配偶者[0]?.selection;
    if (spouseIncome != null) {
      spouseMember.収入 = { [currentDate]: spouseIncome * unit };
    }
    const spouseDeposit = context['預貯金'].配偶者[0]?.selection;
    if (spouseDeposit != null) {
      spouseMember.預貯金 = { [currentDate]: spouseDeposit * unit };
    }

    // 仕事の種類
    const spouseOccupation = context['仕事'].配偶者[0]?.selection;
    if (spouseOccupation != null) {
      spouseMember.就労形態 = { [currentDate]: spouseOccupation };
    }

    // 新しい仕事
    const spouseNewJob =
      context['6か月以内に新しい仕事を始めましたか？'].配偶者[0]?.selection;
    if (spouseNewJob != null) {
      spouseMember.六か月以内に新規就労 = { [currentDate]: spouseNewJob };
    }

    // 休業中の給与の支払い
    const spouseLeaveWithoutPay =
      context['休職中に給与の支払いがない状態ですか？'].配偶者[0]?.selection;
    if (spouseLeaveWithoutPay != null) {
      spouseMember.休業中に給与の支払いがない = {
        [currentDate]: spouseLeaveWithoutPay,
      };
    }

    // 業務による病気・けが
    const spouseIndustrialAccident = (context[
      '業務によって病気やけがをしましたか？'
    ].配偶者[0]?.selection ?? []) as string[];
    spouseMember.業務によって病気になった = {
      [currentDate]:
        spouseIndustrialAccident.includes('業務によって病気になった'),
    };
    spouseMember.業務によってけがをした = {
      [currentDate]:
        spouseIndustrialAccident.includes('業務によってけがをした'),
    };

    // 病気・けがによる3日以上休業
    const spouseLeaveByAccident = (context[
      '病気やけがによって連続3日以上休業していますか？'
    ].配偶者[0]?.selection ?? []) as string[];
    spouseMember.病気によって連続三日以上休業している = {
      [currentDate]:
        spouseLeaveByAccident.includes('病気によって連続三日以上休業している'),
    };
    spouseMember.けがによって連続三日以上休業している = {
      [currentDate]:
        spouseLeaveByAccident.includes('けがによって連続三日以上休業している'),
    };

    // 入院中・在宅療養中
    const spouseHospitalized = context['入院中ですか？'].配偶者[0]?.selection;
    if (spouseHospitalized != null) {
      spouseMember.入院中 = { [currentDate]: spouseHospitalized };
    }
    const spouseHomeRecuperation =
      context['在宅療養中（結核、または治療に3か月以上かかるもの）ですか？']
        .配偶者[0]?.selection;
    if (spouseHomeRecuperation != null) {
      spouseMember.在宅療養中 = { [currentDate]: spouseHomeRecuperation };
    }

    // HIV・エイズ関連
    const spouseHIV = context['HIVに感染していますか？'].配偶者[0]?.selection;
    spouseMember.HIV感染者である = { [currentDate]: spouseHIV ?? false };
    const spouseAIDS =
      context['エイズを発症していますか？'].配偶者[0]?.selection;
    if (spouseAIDS != null) {
      spouseMember.エイズを発症している = { [currentDate]: spouseAIDS };
    }
    const spouseFamilyHIV =
      context['家族に血液製剤によってHIVに感染した方はいますか？'].配偶者[0]
        ?.selection;
    if (spouseFamilyHIV != null) {
      spouseMember.家族に血液製剤によるHIV感染者がいる = {
        [currentDate]: spouseFamilyHIV,
      };
    }
    const spouseHIVByBlood =
      context['血液製剤の投与によってHIVに感染しましたか？'].配偶者[0]
        ?.selection;
    if (spouseHIVByBlood != null) {
      spouseMember.血液製剤の投与によってHIVに感染した = {
        [currentDate]: spouseHIVByBlood,
      };
    }

    // C型肝炎関連
    const spouseHepCByBlood =
      context['血液製剤の投与によってC型肝炎ウイルスに感染しましたか？']
        .配偶者[0]?.selection;
    if (spouseHepCByBlood != null) {
      spouseMember.血液製剤の投与によってC型肝炎ウイルスに感染した = {
        [currentDate]: spouseHepCByBlood,
      };
    }
    const spouseCirrhosis =
      context[
        '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
      ].配偶者[0]?.selection;
    if (spouseCirrhosis != null) {
      spouseMember.肝硬変や肝がんに罹患しているまたは肝移植をおこなった = {
        [currentDate]: spouseCirrhosis,
      };
    }

    // 腎不全関連
    const spouseChronicRenalFailure =
      context['慢性腎不全ですか？'].配偶者[0]?.selection;
    if (spouseChronicRenalFailure != null) {
      spouseMember.慢性腎不全である = {
        [currentDate]: spouseChronicRenalFailure,
      };
    }
    const spouseDialysis =
      context['人工透析を行っていますか？'].配偶者[0]?.selection;
    if (spouseDialysis != null) {
      spouseMember.人工透析を行っている = { [currentDate]: spouseDialysis };
    }

    // 血液凝固因子異常症
    const spouseHemophilia = (context[
      '血液凝固因子異常症のうち、当てはまるものはどれですか？'
    ].配偶者[0]?.selection ?? []) as string[];
    Object.entries(hemophiliaFieldMap).forEach(([display, field]) => {
      spouseMember[field] = {
        [currentDate]: spouseHemophilia.includes(display),
      };
    });

    // 身体障害者手帳等級
    const spousePhysicalDisability =
      context['身体障害者手帳を持っていますか？'].配偶者[0]?.selection;
    if (spousePhysicalDisability != null) {
      spouseMember.身体障害者手帳等級 = {
        [currentDate]:
          physicalDisabilityGradeMap[spousePhysicalDisability] ?? '無',
      };
    }

    // 精神障害者手帳等級
    const spouseMentalDisability =
      context['精神障害者保健福祉手帳を持っていますか？'].配偶者[0]?.selection;
    if (spouseMentalDisability != null) {
      spouseMember.精神障害者保健福祉手帳等級 = {
        [currentDate]:
          physicalDisabilityGradeMap[spouseMentalDisability] ?? '無',
      };
    }

    // 療育手帳・愛の手帳
    const spouseIntellectualDisability =
      context['療育手帳、または愛の手帳を持っていますか？'].配偶者[0]
        ?.selection;
    if (spouseIntellectualDisability != null) {
      const spouseIntellectualMap: Record<
        string,
        { field: string; value: string }
      > = {
        '療育手帳 A': { field: '療育手帳等級', value: 'A' },
        '療育手帳 B': { field: '療育手帳等級', value: 'B' },
        '愛の手帳 1度': { field: '愛の手帳等級', value: '一度' },
        '愛の手帳 2度': { field: '愛の手帳等級', value: '二度' },
        '愛の手帳 3度': { field: '愛の手帳等級', value: '三度' },
        '愛の手帳 4度': { field: '愛の手帳等級', value: '四度' },
      };
      const mapped = spouseIntellectualMap[spouseIntellectualDisability];
      if (mapped) {
        spouseMember[mapped.field] = { [currentDate]: mapped.value };
      }
    }

    // 放射線障害
    const spouseRadiation =
      context['放射線障害がありますか？'].配偶者[0]?.selection;
    if (spouseRadiation != null) {
      spouseMember.放射線障害 = {
        [currentDate]: spouseRadiation === 'いいえ' ? '無' : spouseRadiation,
      };
    }

    // 内部障害・脳性まひ
    const spouseInternalDisability =
      context['内部障害（内臓などのからだの内部の障害）がありますか？']
        .配偶者[0]?.selection;
    if (spouseInternalDisability != null) {
      spouseMember.内部障害 = {
        [currentDate]: spouseInternalDisability ? '有' : '無',
      };
    }
    const spouseCerebralParalysis =
      context['脳性まひ、または進行性筋萎縮症ですか？'].配偶者[0]?.selection;
    if (spouseCerebralParalysis != null) {
      spouseMember.脳性まひ_進行性筋萎縮症 = {
        [currentDate]: spouseCerebralParalysis ? '有' : '無',
      };
    }

    // 介護施設・学生
    const spouseNursingHome =
      context['介護施設に入所していますか？'].配偶者[0]?.selection;
    if (spouseNursingHome != null) {
      spouseMember.介護施設入所中 = { [currentDate]: spouseNursingHome };
    }
    const spouseStudent =
      context['高校、大学、専門学校、職業訓練学校等の学生ですか？'].配偶者[0]
        ?.selection;
    if (spouseStudent != null) {
      spouseMember.学生 = { [currentDate]: spouseStudent };
    }

    // 妊娠
    const spousePregnancy =
      context['妊娠中、または産後6ヵ月以内ですか？'].配偶者[0]?.selection;
    if (spousePregnancy != null) {
      spouseMember.妊産婦 = {
        [currentDate]: spousePregnancy === 'いいえ' ? '無' : spousePregnancy,
      };
    }

    // 災害による負傷・障害（配偶者）
    if (isDisasterMode) {
      const spousePastIncome = context.被災前の年収.配偶者[0]?.selection;
      if (spousePastIncome != null) {
        spouseMember.収入 = { [currentDate]: spousePastIncome * unit };
      }

      const spouseDisasterInjury =
        context['災害により負傷し、1ヶ月以上療養を続けていますか？'].配偶者[0]
          ?.selection;
      if (spouseDisasterInjury != null) {
        spouseMember.災害による負傷の療養期間 = {
          [currentDate]: spouseDisasterInjury ? '一か月以上' : '無',
        };
      }
      const spouseDisasterDisability =
        context['災害によって、精神または身体に重い障害がありますか？']
          .配偶者[0]?.selection;
      if (spouseDisasterDisability != null) {
        spouseMember.災害による重い後遺障害がある = {
          [currentDate]: spouseDisasterDisability,
        };
      }
    }
  }

  // 子どもの世帯員情報を構築
  const childrenNum = context['子どもの人数'].あなた[0].selection;
  const childMembers: OpenFiscaMember[] = [];

  if (childrenNum != null) {
    for (let i = 0; i < childrenNum; i++) {
      const childMember: OpenFiscaMember = {};

      const childAgeQuestion = context['年齢'].子ども[i];

      if (childAgeQuestion?.birthDate) {
        childMember.誕生年月日 = {
          ETERNITY: childAgeQuestion.birthDate,
        };
      } else if (childAgeQuestion?.selection != null) {
        const birthYear =
          parseInt(currentDate.substring(0, 4)) - childAgeQuestion.selection;

        childMember.誕生年月日 = {
          ETERNITY: `${birthYear}-01-01`,
        };
      }
      // 年収・預貯金（万円 → 円）
      const childIncome = context['年収'].子ども[i]?.selection;
      if (childIncome != null) {
        childMember.収入 = { [currentDate]: childIncome * unit };
      } else {
        childMember.収入 = { [currentDate]: 0 };
      }
      const childDeposit = context['預貯金'].子ども[i]?.selection;
      if (childDeposit != null) {
        childMember.預貯金 = { [currentDate]: childDeposit * unit };
      }

      // 高校履修種別
      const childHighSchoolCourse =
        context['通っている高校の種類を選んでください（1）'].子ども[i]
          ?.selection;
      if (childHighSchoolCourse != null) {
        childMember.高校履修種別 = { [currentDate]: childHighSchoolCourse };
      }

      // 高校運営種別
      const childHighSchoolManagement =
        context['通っている高校の種類を選んでください（2）'].子ども[i]
          ?.selection;
      if (childHighSchoolManagement != null) {
        childMember.高校運営種別 = { [currentDate]: childHighSchoolManagement };
      }

      // 仕事の種類
      const childOccupation = context['仕事'].子ども[i]?.selection;
      if (childOccupation != null) {
        childMember.就労形態 = { [currentDate]: childOccupation };
      }

      // 新しい仕事
      const childNewJob =
        context['6か月以内に新しい仕事を始めましたか？'].子ども[i]?.selection;
      if (childNewJob != null) {
        childMember.六か月以内に新規就労 = { [currentDate]: childNewJob };
      }

      // 休業中の給与の支払い
      const childLeaveWithoutPay =
        context['休職中に給与の支払いがない状態ですか？'].子ども[i]?.selection;
      if (childLeaveWithoutPay != null) {
        childMember.休業中に給与の支払いがない = {
          [currentDate]: childLeaveWithoutPay,
        };
      }

      // 業務による病気・けが（MultipleSelection → 各フィールドを true/false で設定）
      const childIndustrialAccident = (context[
        '業務によって病気やけがをしましたか？'
      ].子ども[i]?.selection ?? []) as string[];
      childMember.業務によって病気になった = {
        [currentDate]:
          childIndustrialAccident.includes('業務によって病気になった'),
      };
      childMember.業務によってけがをした = {
        [currentDate]:
          childIndustrialAccident.includes('業務によってけがをした'),
      };

      // 病気・けがによる3日以上休業
      const childLeaveByAccident = (context[
        '病気やけがによって連続3日以上休業していますか？'
      ].子ども[i]?.selection ?? []) as string[];
      childMember.病気によって連続三日以上休業している = {
        [currentDate]:
          childLeaveByAccident.includes('病気によって連続三日以上休業している'),
      };
      childMember.けがによって連続三日以上休業している = {
        [currentDate]:
          childLeaveByAccident.includes('けがによって連続三日以上休業している'),
      };

      // 入院中・在宅療養中
      const childHospitalized = context['入院中ですか？'].子ども[i]?.selection;
      if (childHospitalized != null) {
        childMember.入院中 = { [currentDate]: childHospitalized };
      }
      const childHomeRecuperation =
        context['在宅療養中（結核、または治療に3か月以上かかるもの）ですか？']
          .子ども[i]?.selection;
      if (childHomeRecuperation != null) {
        childMember.在宅療養中 = { [currentDate]: childHomeRecuperation };
      }

      // HIV・エイズ関連（スキップされた場合もデフォルトfalseで設定）
      const childHIV = context['HIVに感染していますか？'].子ども[i]?.selection;
      childMember.HIV感染者である = { [currentDate]: childHIV ?? false };
      const childAIDS =
        context['エイズを発症していますか？'].子ども[i]?.selection;
      if (childAIDS != null) {
        childMember.エイズを発症している = { [currentDate]: childAIDS };
      }
      const childFamilyHIV =
        context['家族に血液製剤によってHIVに感染した方はいますか？'].子ども[i]
          ?.selection;
      if (childFamilyHIV != null) {
        childMember.家族に血液製剤によるHIV感染者がいる = {
          [currentDate]: childFamilyHIV,
        };
      }
      const childHIVByBlood =
        context['血液製剤の投与によってHIVに感染しましたか？'].子ども[i]
          ?.selection;
      if (childHIVByBlood != null) {
        childMember.血液製剤の投与によってHIVに感染した = {
          [currentDate]: childHIVByBlood,
        };
      }

      // C型肝炎関連
      const childHepCByBlood =
        context['血液製剤の投与によってC型肝炎ウイルスに感染しましたか？']
          .子ども[i]?.selection;
      if (childHepCByBlood != null) {
        childMember.血液製剤の投与によってC型肝炎ウイルスに感染した = {
          [currentDate]: childHepCByBlood,
        };
      }
      const childCirrhosis =
        context[
          '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
        ].子ども[i]?.selection;
      if (childCirrhosis != null) {
        childMember.肝硬変や肝がんに罹患しているまたは肝移植をおこなった = {
          [currentDate]: childCirrhosis,
        };
      }

      // 腎不全関連
      const childChronicRenalFailure =
        context['慢性腎不全ですか？'].子ども[i]?.selection;
      if (childChronicRenalFailure != null) {
        childMember.慢性腎不全である = {
          [currentDate]: childChronicRenalFailure,
        };
      }
      const childDialysis =
        context['人工透析を行っていますか？'].子ども[i]?.selection;
      if (childDialysis != null) {
        childMember.人工透析を行っている = { [currentDate]: childDialysis };
      }

      // 血液凝固因子異常症（MultipleSelection → 各因子フィールド）
      const childHemophilia = (context[
        '血液凝固因子異常症のうち、当てはまるものはどれですか？'
      ].子ども[i]?.selection ?? []) as string[];
      Object.entries(hemophiliaFieldMap).forEach(([display, field]) => {
        childMember[field] = {
          [currentDate]: childHemophilia.includes(display),
        };
      });

      // 身体障害者手帳等級
      const childPhysicalDisability =
        context['身体障害者手帳を持っていますか？'].子ども[i]?.selection;
      if (childPhysicalDisability != null) {
        childMember.身体障害者手帳等級 = {
          [currentDate]:
            physicalDisabilityGradeMap[childPhysicalDisability] ?? '無',
        };
      }

      // 精神障害者手帳等級
      const childMentalDisability =
        context['精神障害者保健福祉手帳を持っていますか？'].子ども[i]
          ?.selection;
      if (childMentalDisability != null) {
        childMember.精神障害者保健福祉手帳等級 = {
          [currentDate]:
            physicalDisabilityGradeMap[childMentalDisability] ?? '無',
        };
      }

      // 療育手帳・愛の手帳
      const childIntellectualDisability =
        context['療育手帳、または愛の手帳を持っていますか？'].子ども[i]
          ?.selection;
      if (childIntellectualDisability != null) {
        const childIntellectualMap: Record<
          string,
          { field: string; value: string }
        > = {
          '療育手帳 A': { field: '療育手帳等級', value: 'A' },
          '療育手帳 B': { field: '療育手帳等級', value: 'B' },
          '愛の手帳 1度': { field: '愛の手帳等級', value: '一度' },
          '愛の手帳 2度': { field: '愛の手帳等級', value: '二度' },
          '愛の手帳 3度': { field: '愛の手帳等級', value: '三度' },
          '愛の手帳 4度': { field: '愛の手帳等級', value: '四度' },
        };
        const mapped = childIntellectualMap[childIntellectualDisability];
        if (mapped) {
          childMember[mapped.field] = { [currentDate]: mapped.value };
        }
      }

      // 放射線障害（'いいえ' → '無'）
      const childRadiation =
        context['放射線障害がありますか？'].子ども[i]?.selection;
      if (childRadiation != null) {
        childMember.放射線障害 = {
          [currentDate]: childRadiation === 'いいえ' ? '無' : childRadiation,
        };
      }

      // 内部障害・脳性まひ（bool → '有'/'無'）
      const childInternalDisability =
        context['内部障害（内臓などのからだの内部の障害）がありますか？']
          .子ども[i]?.selection;
      if (childInternalDisability != null) {
        childMember.内部障害 = {
          [currentDate]: childInternalDisability ? '有' : '無',
        };
      }
      const childCerebralParalysis =
        context['脳性まひ、または進行性筋萎縮症ですか？'].子ども[i]?.selection;
      if (childCerebralParalysis != null) {
        childMember.脳性まひ_進行性筋萎縮症 = {
          [currentDate]: childCerebralParalysis ? '有' : '無',
        };
      }

      // 介護施設
      const childNursingHome =
        context['介護施設に入所していますか？'].子ども[i]?.selection;
      if (childNursingHome != null) {
        childMember.介護施設入所中 = { [currentDate]: childNursingHome };
      }

      // 災害による負傷・障害（子ども）
      if (isDisasterMode) {
        const childPastIncome = context.被災前の年収.子ども[i]?.selection;
        if (childPastIncome != null) {
          childMember.収入 = { [currentDate]: childPastIncome * unit };
        }

        const childDisasterInjury =
          context['災害により負傷し、1ヶ月以上療養を続けていますか？'].子ども[i]
            ?.selection;
        if (childDisasterInjury != null) {
          childMember.災害による負傷の療養期間 = {
            [currentDate]: childDisasterInjury ? '一か月以上' : '無',
          };
        }
        const childDisasterDisability =
          context['災害によって、精神または身体に重い障害がありますか？']
            .子ども[i]?.selection;
        if (childDisasterDisability != null) {
          childMember.災害による重い後遺障害がある = {
            [currentDate]: childDisasterDisability,
          };
        }
      }

      childMembers.push(childMember);
    }
  }

  // 親の世帯員情報を構築
  const parentNum = context['親の人数'].あなた[0].selection;
  const parentMembers: OpenFiscaMember[] = [];

  if (parentNum != null) {
    for (let i = 0; i < parentNum; i++) {
      const parentMember: OpenFiscaMember = {};

      // 年齢 → 誕生年月日
      const parentAge = context['年齢'].親[i]?.selection;
      if (parentAge != null) {
        const birthYear = parseInt(currentDate.substring(0, 4)) - parentAge;
        parentMember.誕生年月日 = { ETERNITY: `${birthYear}-01-01` };
      }

      // 年収・預貯金（万円 → 円）
      const parentIncome = context['年収'].親[i]?.selection;
      if (parentIncome != null) {
        parentMember.収入 = { [currentDate]: parentIncome * unit };
      } else {
        parentMember.収入 = { [currentDate]: 0 };
      }
      const parentDeposit = context['預貯金'].親[i]?.selection;
      if (parentDeposit != null) {
        parentMember.預貯金 = { [currentDate]: parentDeposit * unit };
      }

      // 仕事の種類
      const parentOccupation = context['仕事'].親[i]?.selection;
      if (parentOccupation != null) {
        parentMember.就労形態 = { [currentDate]: parentOccupation };
      }

      // 新しい仕事
      const parentNewJob =
        context['6か月以内に新しい仕事を始めましたか？'].親[i]?.selection;
      if (parentNewJob != null) {
        parentMember.六か月以内に新規就労 = { [currentDate]: parentNewJob };
      }

      // 休業中の給与の支払い
      const parentLeaveWithoutPay =
        context['休職中に給与の支払いがない状態ですか？'].親[i]?.selection;
      if (parentLeaveWithoutPay != null) {
        parentMember.休業中に給与の支払いがない = {
          [currentDate]: parentLeaveWithoutPay,
        };
      }

      // 業務による病気・けが（MultipleSelection → 各フィールドを true/false で設定）
      const parentIndustrialAccident = (context[
        '業務によって病気やけがをしましたか？'
      ].親[i]?.selection ?? []) as string[];
      parentMember.業務によって病気になった = {
        [currentDate]:
          parentIndustrialAccident.includes('業務によって病気になった'),
      };
      parentMember.業務によってけがをした = {
        [currentDate]:
          parentIndustrialAccident.includes('業務によってけがをした'),
      };

      // 病気・けがによる3日以上休業
      const parentLeaveByAccident = (context[
        '病気やけがによって連続3日以上休業していますか？'
      ].親[i]?.selection ?? []) as string[];
      parentMember.病気によって連続三日以上休業している = {
        [currentDate]:
          parentLeaveByAccident.includes(
            '病気によって連続三日以上休業している'
          ),
      };
      parentMember.けがによって連続三日以上休業している = {
        [currentDate]:
          parentLeaveByAccident.includes(
            'けがによって連続三日以上休業している'
          ),
      };

      // 入院中・在宅療養中
      const parentHospitalized = context['入院中ですか？'].親[i]?.selection;
      if (parentHospitalized != null) {
        parentMember.入院中 = { [currentDate]: parentHospitalized };
      }
      const parentHomeRecuperation =
        context['在宅療養中（結核、または治療に3か月以上かかるもの）ですか？']
          .親[i]?.selection;
      if (parentHomeRecuperation != null) {
        parentMember.在宅療養中 = { [currentDate]: parentHomeRecuperation };
      }

      // HIV・エイズ関連（スキップされた場合もデフォルトfalseで設定）
      const parentHIV = context['HIVに感染していますか？'].親[i]?.selection;
      parentMember.HIV感染者である = { [currentDate]: parentHIV ?? false };
      const parentAIDS = context['エイズを発症していますか？'].親[i]?.selection;
      if (parentAIDS != null) {
        parentMember.エイズを発症している = { [currentDate]: parentAIDS };
      }
      const parentFamilyHIV =
        context['家族に血液製剤によってHIVに感染した方はいますか？'].親[i]
          ?.selection;
      if (parentFamilyHIV != null) {
        parentMember.家族に血液製剤によるHIV感染者がいる = {
          [currentDate]: parentFamilyHIV,
        };
      }
      const parentHIVByBlood =
        context['血液製剤の投与によってHIVに感染しましたか？'].親[i]?.selection;
      if (parentHIVByBlood != null) {
        parentMember.血液製剤の投与によってHIVに感染した = {
          [currentDate]: parentHIVByBlood,
        };
      }

      // C型肝炎関連
      const parentHepCByBlood =
        context['血液製剤の投与によってC型肝炎ウイルスに感染しましたか？'].親[i]
          ?.selection;
      if (parentHepCByBlood != null) {
        parentMember.血液製剤の投与によってC型肝炎ウイルスに感染した = {
          [currentDate]: parentHepCByBlood,
        };
      }
      const parentCirrhosis =
        context[
          '肝硬変や肝がんにかかっていますか？または肝移植をおこないましたか？'
        ].親[i]?.selection;
      if (parentCirrhosis != null) {
        parentMember.肝硬変や肝がんに罹患しているまたは肝移植をおこなった = {
          [currentDate]: parentCirrhosis,
        };
      }

      // 腎不全関連
      const parentChronicRenalFailure =
        context['慢性腎不全ですか？'].親[i]?.selection;
      if (parentChronicRenalFailure != null) {
        parentMember.慢性腎不全である = {
          [currentDate]: parentChronicRenalFailure,
        };
      }
      const parentDialysis =
        context['人工透析を行っていますか？'].親[i]?.selection;
      if (parentDialysis != null) {
        parentMember.人工透析を行っている = { [currentDate]: parentDialysis };
      }

      // 血液凝固因子異常症（MultipleSelection → 各因子フィールド）
      const parentHemophilia = (context[
        '血液凝固因子異常症のうち、当てはまるものはどれですか？'
      ].親[i]?.selection ?? []) as string[];
      Object.entries(hemophiliaFieldMap).forEach(([display, field]) => {
        parentMember[field] = {
          [currentDate]: parentHemophilia.includes(display),
        };
      });

      // 身体障害者手帳等級
      const parentPhysicalDisability =
        context['身体障害者手帳を持っていますか？'].親[i]?.selection;
      if (parentPhysicalDisability != null) {
        parentMember.身体障害者手帳等級 = {
          [currentDate]:
            physicalDisabilityGradeMap[parentPhysicalDisability] ?? '無',
        };
      }

      // 精神障害者手帳等級
      const parentMentalDisability =
        context['精神障害者保健福祉手帳を持っていますか？'].親[i]?.selection;
      if (parentMentalDisability != null) {
        parentMember.精神障害者保健福祉手帳等級 = {
          [currentDate]:
            physicalDisabilityGradeMap[parentMentalDisability] ?? '無',
        };
      }

      // 療育手帳・愛の手帳
      const parentIntellectualDisability =
        context['療育手帳、または愛の手帳を持っていますか？'].親[i]?.selection;
      if (parentIntellectualDisability != null) {
        const parentIntellectualMap: Record<
          string,
          { field: string; value: string }
        > = {
          '療育手帳 A': { field: '療育手帳等級', value: 'A' },
          '療育手帳 B': { field: '療育手帳等級', value: 'B' },
          '愛の手帳 1度': { field: '愛の手帳等級', value: '一度' },
          '愛の手帳 2度': { field: '愛の手帳等級', value: '二度' },
          '愛の手帳 3度': { field: '愛の手帳等級', value: '三度' },
          '愛の手帳 4度': { field: '愛の手帳等級', value: '四度' },
        };
        const mapped = parentIntellectualMap[parentIntellectualDisability];
        if (mapped) {
          parentMember[mapped.field] = { [currentDate]: mapped.value };
        }
      }

      // 放射線障害（'いいえ' → '無'）
      const parentRadiation =
        context['放射線障害がありますか？'].親[i]?.selection;
      if (parentRadiation != null) {
        parentMember.放射線障害 = {
          [currentDate]: parentRadiation === 'いいえ' ? '無' : parentRadiation,
        };
      }

      // 内部障害・脳性まひ（bool → '有'/'無'）
      const parentInternalDisability =
        context['内部障害（内臓などのからだの内部の障害）がありますか？'].親[i]
          ?.selection;
      if (parentInternalDisability != null) {
        parentMember.内部障害 = {
          [currentDate]: parentInternalDisability ? '有' : '無',
        };
      }
      const parentCerebralParalysis =
        context['脳性まひ、または進行性筋萎縮症ですか？'].親[i]?.selection;
      if (parentCerebralParalysis != null) {
        parentMember.脳性まひ_進行性筋萎縮症 = {
          [currentDate]: parentCerebralParalysis ? '有' : '無',
        };
      }

      // 介護施設
      const parentNursingHome =
        context['介護施設に入所していますか？'].親[i]?.selection;
      if (parentNursingHome != null) {
        parentMember.介護施設入所中 = { [currentDate]: parentNursingHome };
      }

      // 学生
      const parentStudent =
        context['高校、大学、専門学校、職業訓練学校等の学生ですか？'].親[i]
          ?.selection;
      if (parentStudent != null) {
        parentMember.学生 = { [currentDate]: parentStudent };
      }

      // 災害による負傷・障害（親）
      if (isDisasterMode) {
        const parentPastIncome = context.被災前の年収.親[i]?.selection;
        if (parentPastIncome != null) {
          parentMember.収入 = { [currentDate]: parentPastIncome * unit };
        }

        const parentDisasterInjury =
          context['災害により負傷し、1ヶ月以上療養を続けていますか？'].親[i]
            ?.selection;
        if (parentDisasterInjury != null) {
          parentMember.災害による負傷の療養期間 = {
            [currentDate]: parentDisasterInjury ? '一か月以上' : '無',
          };
        }
        const parentDisasterDisability =
          context['災害によって、精神または身体に重い障害がありますか？'].親[i]
            ?.selection;
        if (parentDisasterDisability != null) {
          parentMember.災害による重い後遺障害がある = {
            [currentDate]: parentDisasterDisability,
          };
        }
      }

      parentMembers.push(parentMember);
    }
  }

  // 親一覧の構築（配偶者の有無に応じて追加）
  const 親一覧 = ['あなた'];
  if (hasSpouse) {
    親一覧.push('配偶者');
  }
  // 子一覧の構築
  const 子一覧 = childMembers.map((_, i) => `子ども${i + 1}`);
  // 祖父母一覧の構築
  const 祖父母一覧 = parentMembers.map((_, i) => `親${i + 1}`);

  const 世帯員: OpenFiscaHousehold['世帯員'] = {
    あなた: selfMember,
  };
  if (hasSpouse) {
    世帯員.配偶者 = spouseMember;
  }
  childMembers.forEach((childMember, i) => {
    世帯員[`子ども${i + 1}`] = childMember;
  });
  parentMembers.forEach((parentMember, i) => {
    世帯員[`親${i + 1}`] = parentMember;
  });

  const household: OpenFiscaHousehold = {
    世帯員: 世帯員,
    世帯一覧: {
      世帯1: {
        親一覧: 親一覧,
        子一覧: 子一覧,
        祖父母一覧: 祖父母一覧,
        居住都道府県: {
          [currentDate]: context['寝泊まりしている地域'].あなた[0].prefecure,
        },
        居住市区町村: {
          [currentDate]: context['寝泊まりしている地域'].あなた[0].municipality,
        },
        配偶者がいるがひとり親に該当: {
          [currentDate]:
            context['以下のいずれかに当てはまりますか？'].配偶者[0]?.selection,
        },

        // 以下はOpenFisca側から受け取りたいVariableを指定
        // 値は計算前のためすべてnullで指定
        児童手当: {
          [currentDate]: null,
        },
        児童扶養手当_最大: {
          [currentDate]: null,
        },
        児童扶養手当_最小: {
          [currentDate]: null,
        },
        特別児童扶養手当_最小: {
          [currentDate]: null,
        },
        特別児童扶養手当_最大: {
          [currentDate]: null,
        },
        生活保護: {
          [currentDate]: null,
        },
        障害児福祉手当: {
          [currentDate]: null,
        },
        高等学校奨学給付金_最小: {
          [currentDate]: null,
        },
        高等学校奨学給付金_最大: {
          [currentDate]: null,
        },
        生活支援費: {
          [currentDate]: null,
        },
        一時生活再建費: {
          [currentDate]: null,
        },
        福祉費: {
          [currentDate]: null,
        },
        緊急小口資金: {
          [currentDate]: null,
        },
        // Exclude Housing Entry Fees until checkbox is enabled
        // Housing Entry Fees
        // 住宅入居費: {
        //   [currentDate]: null,
        // },
        教育支援費: {
          [currentDate]: null,
        },
        就学支度費: {
          [currentDate]: null,
        },
        不動産担保型生活資金: {
          [currentDate]: null,
        },
        災害弔慰金: {
          [currentDate]: null,
        },
        災害障害見舞金_最大: {
          [currentDate]: null,
        },
        災害障害見舞金_最小: {
          [currentDate]: null,
        },
        被災者生活再建支援制度: {
          [currentDate]: null,
        },
        災害援護資金: {
          [currentDate]: null,
        },
        高等学校等就学支援金_最大: {
          [currentDate]: null,
        },
        高等学校等就学支援金_最小: {
          [currentDate]: null,
        },
        健康管理費用_最大: {
          [currentDate]: null,
        },
        健康管理費用_最小: {
          [currentDate]: null,
        },
        健康管理支援事業_最大: {
          [currentDate]: null,
        },
        健康管理支援事業_最小: {
          [currentDate]: null,
        },
        先天性の傷病治療によるC型肝炎患者に係るQOL向上等のための調査研究事業_最大:
          {
            [currentDate]: null,
          },
        先天性の傷病治療によるC型肝炎患者に係るQOL向上等のための調査研究事業_最小:
          {
            [currentDate]: null,
          },
        障害基礎年金_最大: {
          [currentDate]: null,
        },
        障害基礎年金_最小: {
          [currentDate]: null,
        },
        特別障害者手当_最大: {
          [currentDate]: null,
        },
        特別障害者手当_最小: {
          [currentDate]: null,
        },
        特定疾病療養の対象者がいる: {
          [currentDate]: null,
        },
        先天性血液凝固因子障害等治療研究事業の対象者がいる: {
          [currentDate]: null,
        },
        重度心身障害者医療費助成制度の対象者がいる: {
          [currentDate]: null,
        },
        傷病手当金_最大: {
          [currentDate]: null,
        },
        傷病手当金_最小: {
          [currentDate]: null,
        },
      },
    },
  };

  // 東京都独自の支援制度
  if (context['寝泊まりしている地域'].あなた[0].prefecure === '東京都') {
    household.世帯一覧.世帯1.児童育成手当 = {
      [currentDate]: null,
    };
    household.世帯一覧.世帯1.障害児童育成手当 = {
      [currentDate]: null,
    };
    household.世帯一覧.世帯1.重度心身障害者手当_最小 = {
      [currentDate]: null,
    };
    household.世帯一覧.世帯1.重度心身障害者手当_最大 = {
      [currentDate]: null,
    };
    household.世帯一覧.世帯1.受験生チャレンジ支援貸付 = {
      [currentDate]: null,
    };
  }

  // 「家を借りたいですか？」に「はい」と答えたときだけ、住宅入居費の計算を求める
  if (context['家を借りたいですか？'].あなた[0].selection === true) {
    household.世帯一覧.世帯1.住宅入居費 = {
      [currentDate]: null,
    };
  }

  // 地震被災者支援制度見積もり用の世帯フィールド
  // HACK: 震災発生時の適用地域情報の変化に追随することが難しいため、災害支援見積もりを使用した場合居住地によらず適用地域であるとする
  if (isDisasterMode) {
    household.世帯一覧.世帯1.被災している = { [currentDate]: true };
    household.世帯一覧.世帯1.災害救助法の適用地域である = {
      [currentDate]: true,
    };
    household.世帯一覧.世帯1.被災者生活再建支援法の適用地域である = {
      [currentDate]: true,
    };

    // 住宅被害（表示している値とOpenFiscaの値の形式が異なるものを変換）
    const housingDamageDisplayToApi: Record<string, string> = {
      '全壊（損害割合50%以上）': '全壊',
      '大規模半壊（損害割合40%台）': '大規模半壊',
      '中規模半壊（損害割合30%台）': '中規模半壊',
    };
    const housingDamage =
      context[
        '住宅被害の状況（当てはまるもののうち最も上のものを選んでください）'
      ].あなた[0]?.selection;
    if (housingDamage != null) {
      household.世帯一覧.世帯1.住宅被害 = {
        [currentDate]:
          housingDamageDisplayToApi[housingDamage] ?? housingDamage,
      };
    }

    // 住宅再建方法
    const housingReconstruction = context['住宅再建方法'].あなた[0]?.selection;
    if (housingReconstruction != null) {
      household.世帯一覧.世帯1.住宅再建方法 = {
        [currentDate]: housingReconstruction,
      };
    }

    // 家財の損害（bool → '三分の一以上' / '無'）
    const householdGoodsDamage =
      context['家財の３分の１以上の損害が発生しましたか？'].あなた[0]
        ?.selection;
    if (householdGoodsDamage != null) {
      household.世帯一覧.世帯1.家財の損害 = {
        [currentDate]: householdGoodsDamage ? '三分の一以上' : '無',
      };
    }

    // 災害で亡くなった世帯員の人数
    const deadMemberNum =
      context['家族に災害で亡くなった方はいますか？'].あなた[0]?.selection;
    if (deadMemberNum != null) {
      household.世帯一覧.世帯1.災害で死亡した世帯員の人数 = {
        [currentDate]: deadMemberNum,
      };
    }

    // 生計維持者が亡くなったかどうか
    const breadwinnerDied =
      context['災害で生計維持者が亡くなりましたか？'].あなた[0]?.selection;
    if (breadwinnerDied != null) {
      household.世帯一覧.世帯1.災害で生計維持者が死亡した = {
        [currentDate]: breadwinnerDied,
      };
    }
  }

  return household;
};

export const toFrontendHousehold = ({
  context,
}: {
  context: QuestionStateContext;
}): FrontendHousehold => {
  const prefecture = context.寝泊まりしている地域.あなた[0].prefecure;
  const municipality = context.寝泊まりしている地域.あなた[0].municipality;
  const calcuatedHouseHold: FrontendHousehold = {
    世帯員: {},
    世帯: {},
    困りごと: {},
    制度: {},
  };

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '仕事について'
    )
  ) {
    calcuatedHouseHold.制度['雇用保険（失業手当）'] = true;
    calcuatedHouseHold.制度['求職者支援制度（職業訓練・ハロートレーニング）'] =
      true;
    calcuatedHouseHold.制度['住宅支援（住居確保給付金）'] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民年金に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度['自立相談支援機関による相談支援'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '妊娠について'
    )
  ) {
    if (prefecture === '埼玉県' && municipality === '富士見市') {
      calcuatedHouseHold.制度['富士見市出産・子育て応援給付金'] = true;
    }

    calcuatedHouseHold.制度['妊婦健診の助成'] = true;
    calcuatedHouseHold.制度['産前産後休業（産休）'] = true;
    calcuatedHouseHold.制度['低所得世帯向けの入院助産制度'] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民年金に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（共済組合、協会けんぽまたは健康保険組合に加入している場合）'
    ] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '出産や子育てについて'
    )
  ) {
    if (prefecture === '埼玉県' && municipality === '富士見市') {
      calcuatedHouseHold.制度['富士見市産後ケア事業'] = true;
      calcuatedHouseHold.制度['富士見市こども医療費助成'] = true;
      calcuatedHouseHold.制度['富士見市出産・子育て応援給付金'] = true;
    }

    calcuatedHouseHold.制度[
      '出産育児一時金（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '出産育児一時金（共済組合、協会けんぽまたは健康保険組合に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度['出産手当金（会社員・公務員向け）'] = true;
    calcuatedHouseHold.制度['育児休業給付金'] = true;
    calcuatedHouseHold.制度[
      '高額療養費制度（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '高額療養費制度（共済組合、協会けんぽまたは健康保険組合に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（国民年金に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '健康保険・年金の減免制度（共済組合、協会けんぽまたは健康保険組合に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度['ひとり親家庭等医療費助成'] = true;
    calcuatedHouseHold.制度['未熟児養育医療費助成'] = true;
    calcuatedHouseHold.制度['小児慢性特定疾患医療費助成'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '進学について'
    )
  ) {
    if (prefecture === '埼玉県') {
      calcuatedHouseHold.制度['埼玉県母子寡婦福祉資金貸付金'] = true;
      calcuatedHouseHold.制度['埼玉県私立学校の父母負担軽減'] = true;
    }

    calcuatedHouseHold.制度['給付型奨学金'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '介護について'
    )
  ) {
    calcuatedHouseHold.制度['介護保険制度'] = true;
    calcuatedHouseHold.制度['介護休業制度'] = true;
    calcuatedHouseHold.制度['介護保険料の減免'] = true;
    calcuatedHouseHold.制度['老人介護手当'] = true;
    calcuatedHouseHold.制度['介護保険サービス利用者負担助成金'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '入院について'
    )
  ) {
    calcuatedHouseHold.制度[
      '高額療養費制度（国民健康保険に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度[
      '高額療養費制度（共済組合、協会けんぽまたは健康保険組合に加入している場合）'
    ] = true;
    calcuatedHouseHold.制度['医療費控除（確定申告）'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '病気や障害について'
    )
  ) {
    calcuatedHouseHold.制度[
      '身体障害者手帳・療育手帳・精神障害者保健福祉手帳'
    ] = true;
    calcuatedHouseHold.制度['自立支援医療'] = true;
    calcuatedHouseHold.制度['重度障害者医療費助成'] = true;
    calcuatedHouseHold.制度['指定難病医療給付制度'] = true;
    calcuatedHouseHold.制度['障がい者向けの就労支援'] = true;
  }

  if (
    context['困りごとはありますか？'].あなた[0].selection.includes(
      '離婚について'
    )
  ) {
    calcuatedHouseHold.制度['ひとり親家庭等医療費助成'] = true;
    calcuatedHouseHold.制度['養育費に関する公正証書等の作成費用補助'] = true;
    calcuatedHouseHold.制度['子どものための養育費相談'] = true;
  }

  return calcuatedHouseHold;
};
