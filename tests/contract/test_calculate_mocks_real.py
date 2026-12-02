"""計算の API のモックを、本物の計算の結果と比べる（`--update-calculate-mocks` を付けると書き直す）。

`*.request.json` をサーバーを起動せずに `create_app` の `/calculate` に送り、返った結果と `*.response.json` を比べる。
差は、ファイルの中の場所と、モックと本物の値で示す。
"""

from calculate_mocks import calculate, differences, read_mock, scenarios, write_response
import pytest


# 今わかっている差。モックは結果の画面の表示を確かめるために手で決めた金額で、本物の計算の結果ではない。
# strict のため、差がなくなると失敗して知らせる。モックを作り直したら（make calculate-mocks）ここから消す。
KNOWN = {
    "benefit-only": "児童扶養手当の最小・最大を、表示を確かめるため 1 万円・4.5 万円にしている",
    "both": "児童扶養手当の最小・最大と、生活支援費・緊急小口資金を、表示を確かめるために決めた金額にしている",
    "loan-only": "緊急小口資金を、表示を確かめるため 20 万円にしている",
    }


@pytest.mark.parametrize("scenario", scenarios())
def test_mock_response_matches_real_calculation(scenario, client, request, record_details):
    """モックの `*.response.json` が、同じ組の `*.request.json` を本物の /calculate に送った結果と同じである。"""
    result = calculate(client, read_mock(f"{scenario}.request.json"))
    if request.config.getoption("--update-calculate-mocks"):
        write_response(scenario, result)
        return
    if scenario in KNOWN:
        request.applymarker(pytest.mark.xfail(strict=True, reason=KNOWN[scenario]))
    found = differences(read_mock(f"{scenario}.response.json"), result)
    record_details(found)
    if found:
        pytest.fail(f"{scenario}.response.json が本物と違う（{len(found)} か所）: " + " / ".join(found))


def test_known_differences_are_still_listed():
    """既知の差は、今あるモックの組だけを挙げる。"""
    assert set(KNOWN) <= set(scenarios())
