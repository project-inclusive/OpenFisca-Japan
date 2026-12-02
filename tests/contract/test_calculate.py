"""フロントエンドが作った世帯の JSON を、OpenFisca の /calculate が受け付けて計算するかを確かめる。

世帯の JSON は `dashboard/contract/households/` にあり、条件の表の 1 行ごとに 1 つある。
金額の正しさは確かめない（`openfisca_japan/tests` の YAML のテストが確かめる）。
"""

from contract_files import CONTRACT, read_contract
import pytest


CASES = read_contract("cases.json")["組み合わせ"]
ROLES = ("親一覧", "子一覧", "祖父母一覧")


def requested(household):
    """世帯の JSON で値を null にして計算を頼んだ変数と期間。結果の画面はこの中から読む。"""
    return [(name, period) for name, field in household["世帯一覧"]["世帯1"].items() if name not in ROLES
            for period, value in field.items() if value is None]


@pytest.mark.parametrize("case_id", [case["id"] for case in CASES])
def test_calculate_accepts_household_and_returns_requested_variables(case_id, client):
    """エラーにならず、同じ世帯員の応答が返り、計算を頼んだ変数がすべて値つきで返る。"""
    household = read_contract(f"households/{case_id}.json")
    response = client.post("/calculate", json=household)
    if response.status_code != 200:
        pytest.fail(f"/calculate が {response.status_code} を返した: " + response.get_data(as_text=True)[:500].replace("\n", " "))
    result = response.get_json()
    assert sorted(result["世帯員"]) == sorted(household["世帯員"])
    returned = result["世帯一覧"]["世帯1"]
    missing = [f"{name}（{period}）" for name, period in requested(household) if returned.get(name, {}).get(period) is None]
    if missing:
        pytest.fail("値が返らない変数: " + "、".join(missing))


def test_every_case_has_a_household():
    """条件の表の行と世帯の JSON が 1 対 1 にある（作り直し忘れを見つける）。"""
    files = sorted(path.stem for path in (CONTRACT / "households").glob("*.json"))
    assert files == sorted(case["id"] for case in CASES)
