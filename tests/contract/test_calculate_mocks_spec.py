"""計算の API のモックが、OpenFisca の `/spec`（OpenAPI）の仕様に合うかを確かめる。

`*.request.json` は `SituationInput`、`*.response.json` は `SituationOutput` で確かめる（jsonschema）。
/calculate は呼ばないため、本物と比べる `test_calculate_mocks_real.py` より速い。
仕様に書かれていないこと（期間の書き方、値の範囲、役割に書いた世帯員がいるか）は確かめない。
"""

from calculate_mocks import kind_of, mock_files, read_mock, scenarios, spec_problems
import pytest


@pytest.mark.parametrize("mock_file", mock_files())
def test_mock_matches_openapi_spec(mock_file, spec, record_details):
    """知らない変数・entity・型の誤りなどがない。合わない点は、ファイルの中の場所つきで失敗にする。"""
    problems = spec_problems(spec, mock_file, read_mock(mock_file))
    record_details(problems)
    if problems:
        pytest.fail(f"{mock_file} が仕様に合わない（{len(problems)} か所）: " + " / ".join(problems))


def test_spec_check_reports_unknown_names_and_wrong_types_with_locations(spec):
    """壊したモックで、知らない変数・entity、型と選択肢の誤り、返すものの null を、場所つきで見つける。"""
    broken = read_mock(f"{scenarios()[0]}.request.json")
    person = next(iter(broken["世帯員"].values()))
    person["知らない変数"] = {"2026-01-15": 1}
    person["収入"] = {"2026-01-15": "0"}
    broken["世帯一覧"]["世帯1"]["住宅被害"] = {"2026-01-15": "大破"}
    broken["知らない entity"] = {}
    problems = "\n".join(spec_problems(spec, "broken.request.json", broken))
    for expected in ("（全体）: Additional properties are not allowed ('知らない entity' was unexpected)",
                     "'知らない変数' was unexpected", "> 収入 > 2026-01-15: '0' is not of type 'number'",
                     "世帯一覧 > 世帯1 > 住宅被害 > 2026-01-15: '大破' is not one of"):
        assert expected in problems
    requested = read_mock(f"{scenarios()[0]}.request.json")
    assert spec_problems(spec, "requested.request.json", requested) == []
    assert any("None is not of type" in line for line in spec_problems(spec, "requested.response.json", requested)), \
        "返すものに残った null（計算されなかった値）は仕様に合わない"


def test_every_request_has_a_response():
    """モックは送るもの（request）と返すもの（response）の組でそろう。"""
    pairs = {}
    for name in mock_files():
        pairs.setdefault(name.split(".")[0], set()).add(kind_of(name))
    assert pairs and all(kinds == {"request", "response"} for kinds in pairs.values()), pairs
