"""フロントエンドが作った世帯の JSON を、OpenFisca の /calculate が受け付けて計算するかを確かめる。

世帯の JSON は `dashboard/contract/households/` にあり、条件の表の 1 行ごとに 1 つある。
世帯の JSON とその応答は、`/spec`（OpenAPI）の仕様にも照らす（照らし方はモックと同じ `calculate_mocks.py`）。
金額の正しさは確かめない（`openfisca_japan/tests` の YAML のテストが確かめる）。
"""

from calculate_mocks import schema_problems
from contract_files import CONTRACT, read_contract
import pytest


CASES = read_contract("cases.json")["組み合わせ"]
ROLES = ("親一覧", "子一覧", "祖父母一覧")
# 世帯の JSON・応答が仕様に合わない、今わかっている変数（名前 → 理由）。その変数を送る組み合わせを strict の xfail にする。
# 直ると失敗して知らせる。直したらここから消す。既知の組み合わせでも、ほかの場所が仕様に合わなければ失敗にする。
KNOWN_SPEC = {
    "住宅入居費":
        "「家を借りたいですか？」の答え（true・false）を金額の変数の値として送り、計算されずにそのまま返るため、"
        "送るもの・応答とも number でない",
    }


class KnownSpecMismatch(AssertionError):
    """既知の変数の場所だけが仕様に合わないときの失敗。xfail はこの失敗だけを既知の食い違いにする。"""


def requested(household):
    """世帯の JSON で値を null にして計算を頼んだ変数と期間。結果の画面はこの中から読む。"""
    return [(name, period) for name, field in household["世帯一覧"]["世帯1"].items() if name not in ROLES
            for period, value in field.items() if value is None]


def sends(household, name):
    """世帯の JSON が、その名前の変数を世帯員か世帯に書いているか。"""
    return any(name in entity for group in household.values() for entity in group.values())


def variable_of(problem):
    """`世帯一覧 > 世帯1 > 変数 > 期間: …` の行の変数の名前。変数の中の場所でなければ None を返す。"""
    parts = problem.split(": ", 1)[0].split(" > ")
    return parts[2] if len(parts) >= 3 else None


def only_known(problems, names):
    """仕様に合わない点が、どれも既知の変数の中の場所か。"""
    return bool(problems) and all(variable_of(problem) in names for problem in problems)


@pytest.fixture(scope="module")
def calculated(client):
    """組み合わせの ID から、世帯の JSON を /calculate に送った応答を返す関数。2 つのテストで 1 度だけ送る。"""
    responses = {}

    def calculate(case_id):
        if case_id not in responses:
            responses[case_id] = client.post("/calculate", json=read_contract(f"households/{case_id}.json"))
        return responses[case_id]
    return calculate


@pytest.mark.parametrize("case_id", [case["id"] for case in CASES])
def test_calculate_accepts_household_and_returns_requested_variables(case_id, calculated):
    """エラーにならず、同じ世帯員の応答が返り、計算を頼んだ変数がすべて値つきで返る。"""
    household = read_contract(f"households/{case_id}.json")
    response = calculated(case_id)
    if response.status_code != 200:
        pytest.fail(f"/calculate が {response.status_code} を返した: " + response.get_data(as_text=True)[:500].replace("\n", " "))
    result = response.get_json()
    assert sorted(result["世帯員"]) == sorted(household["世帯員"])
    returned = result["世帯一覧"]["世帯1"]
    missing = [f"{name}（{period}）" for name, period in requested(household) if returned.get(name, {}).get(period) is None]
    if missing:
        pytest.fail("値が返らない変数: " + "、".join(missing))


@pytest.mark.parametrize("spec_case_id", [case["id"] for case in CASES])
def test_household_and_response_match_openapi_spec(spec_case_id, spec, calculated, request, record_details):
    """世帯の JSON は `SituationInput`（計算を頼む null は許す）、応答は `SituationOutput` に合う。合わない点は場所つきで失敗にする。"""
    household = read_contract(f"households/{spec_case_id}.json")
    found = [("送るもの", problem) for problem in schema_problems(spec, "request", household)]
    response = calculated(spec_case_id)
    if response.status_code == 200:
        found += [("応答", problem) for problem in schema_problems(spec, "response", response.get_json())]
    else:
        found.append(("応答", f"/calculate が {response.status_code} を返したため、確かめていない"))
    lines = [f"{kind}: {problem}" for kind, problem in found]
    record_details(lines)
    known = [name for name in KNOWN_SPEC if sends(household, name)]
    if known:
        request.applymarker(pytest.mark.xfail(strict=True, raises=KnownSpecMismatch,
                                              reason=" / ".join(f"{name}: {KNOWN_SPEC[name]}" for name in known)))
    if not found:
        return
    message = f"{spec_case_id} の世帯の JSON・応答が仕様に合わない（{len(found)} か所）: " + " / ".join(lines)
    if only_known([problem for _, problem in found], known):
        raise KnownSpecMismatch(message)
    pytest.fail(message)


def test_spec_check_reports_wrong_types_and_unknown_names_in_household_with_locations(spec):
    """壊した世帯の JSON で、既知の変数以外の型の誤りと知らない変数を、場所つきで見つけ、既知の食い違いにしない。"""
    households = {case["id"]: read_contract(f"households/{case['id']}.json") for case in CASES}
    case_id = next(case_id for case_id, household in households.items() if not any(sends(household, name) for name in KNOWN_SPEC))
    broken = households[case_id]
    assert schema_problems(spec, "request", broken) == []
    person_id, person = next(iter(broken["世帯員"].items()))
    person["収入"] = {"2026-01-15": "0"}
    broken["世帯一覧"]["世帯1"]["知らない変数"] = {"2026-01-15": 1}
    problems = schema_problems(spec, "request", broken)
    text = "\n".join(problems)
    for expected in (f"世帯員 > {person_id} > 収入 > 2026-01-15: '0' is not of type 'number'",
                     "世帯一覧 > 世帯1: Additional properties are not allowed ('知らない変数' was unexpected)"):
        assert expected in text
    assert not only_known(problems, KNOWN_SPEC), "既知の変数以外の場所は、既知の食い違いにしない"


def test_known_spec_mismatches_are_still_sent():
    """仕様に合わない既知の変数は、今の世帯の JSON のどれかが送っている名前だけを挙げる。"""
    households = [read_contract(f"households/{case['id']}.json") for case in CASES]
    assert all(any(sends(household, name) for household in households) for name in KNOWN_SPEC)


def test_every_case_has_a_household():
    """条件の表の行と世帯の JSON が 1 対 1 にある（作り直し忘れを見つける）。"""
    files = sorted(path.stem for path in (CONTRACT / "households").glob("*.json"))
    assert files == sorted(case["id"] for case in CASES)
