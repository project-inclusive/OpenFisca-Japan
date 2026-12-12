"""フロントエンドが使う変数の名前が、OpenFisca の制度の定義にあるかを確かめる。

名前の一覧は `dashboard/contract/variable_names.json` にあり、`src/state/convert.ts` の変換と
`src/config/app_config.json` の結果の画面の設定から作る。名前ごとに 1 件のテストにする。
"""

from contract_files import read_contract
import pytest


NAMES = read_contract("variable_names.json")
FRONTEND = set(NAMES["フロントエンドで計算する制度"])
REQUESTED = {entry["名前"] for entry in NAMES["照合する名前"] if entry["区分"] == "計算を頼む変数"}
# 世帯の JSON に書く名前は、置く場所（世帯員・世帯）と同じ entity の変数でなければならない。
ENTITIES = {"世帯員の入力": "人物", "世帯の入力": "世帯", "計算を頼む変数": "世帯"}
# 今わかっている食い違い。strict のため、直ると失敗して知らせる。直したらここから消す。
KNOWN = {
    ("結果の画面（貸付制度）", "住宅入居費"):
        "「家を借りたいですか？」の答え（true・false）をこの名前の値として送るため、OpenFisca の式で計算されず、送った値が返る",
    }


def lookups(entry):
    """結果の画面がその名前で読む変数の組。給付は名前そのものか、`_最大`・`_最小` の組を読む。"""
    name = entry["名前"]
    if entry["区分"] == "結果の画面（給付制度）":
        return [[name], [name + "_最大", name + "_最小"]]
    return [[name]]


def problem(entry, variables):
    """照合の食い違いを 1 文で返す。食い違いがなければ None を返す。"""
    kind, name = entry["区分"], entry["名前"]
    if kind in ENTITIES:
        if name not in variables:
            return "制度の定義にない"
        entity = variables[name].entity.key
        return None if entity == ENTITIES[kind] else f"{ENTITIES[kind]}ではなく{entity}の変数である"
    if kind == "結果の画面（該当制度）" and name in FRONTEND:
        return None
    defined = [names for names in lookups(entry) if all(each in variables for each in names)]
    if not defined:
        return "制度の定義にない" + ("（フロントエンドで計算する制度にもない）" if kind == "結果の画面（該当制度）" else "")
    if not any(all(each in REQUESTED for each in names) for names in defined):
        return "世帯の JSON で計算を頼んでいない（値を null にして送っていない）"
    return None


def param(index, entry):
    """名前ごとのテストの引数。id は番号にする（日本語の id はエスケープされて読みにくいため）。"""
    reason = KNOWN.get((entry["区分"], entry["名前"]))
    marks = [pytest.mark.xfail(strict=True, reason=reason)] if reason else []
    return pytest.param(entry, id=f"n{index:03d}", marks=marks)


@pytest.fixture(scope="module")
def variables(tax_benefit_system):
    """制度の定義の変数（名前から Variable）。"""
    return tax_benefit_system.variables


@pytest.mark.parametrize("entry", [param(index, entry) for index, entry in enumerate(NAMES["照合する名前"], 1)])
def test_variable_name_matches_definition(entry, variables):
    """世帯の JSON の入力・計算を頼む変数・結果の画面が読む変数が、制度の定義と食い違わない。"""
    found = problem(entry, variables)
    if found:
        kind, name = entry["区分"], entry["名前"]
        pytest.fail(f"{kind}の「{name}」: {found}")


def test_known_mismatches_are_still_listed():
    """既知の食い違いは、今の名前の一覧にある名前だけを挙げる。"""
    listed = {(entry["区分"], entry["名前"]) for entry in NAMES["照合する名前"]}
    assert set(KNOWN) <= listed
