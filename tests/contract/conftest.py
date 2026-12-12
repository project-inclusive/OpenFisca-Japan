"""契約テストの準備と、結果を `make test-report` に渡す記録。

入力は `dashboard/contract/` の条件の表・世帯の JSON・答えを差し替えた世帯の JSON・変数の名前の一覧で、`make contract-households` が作る。
計算の API のモックは `dashboard/src/mocks/calculate/` にある（読み方と比べ方は `calculate_mocks.py`）。
`--contract-results` を付けると、組み合わせと答えの差し替え（/calculate と仕様）・名前・モックごとの結果を JSON に書く。
"""

import json
from pathlib import Path

import pytest


RESULTS = {"組み合わせ": {}, "組み合わせの仕様": {}, "答えの差し替え": {}, "答えの差し替えの仕様": {},
           "変数の名前": {}, "モックの仕様": {}, "モックと本物": {}}
# テストの引数の名前と、その結果を記録する種類。
RESULT_GROUPS = {"case_id": "組み合わせ", "spec_case_id": "組み合わせの仕様", "answer_id": "答えの差し替え",
                 "spec_answer_id": "答えの差し替えの仕様", "mock_file": "モックの仕様", "scenario": "モックと本物"}
# テストが `record_details` で残す、場所つきの行（世帯の JSON・応答・モックが仕様に合わない点、本物との差）。
DETAIL = "詳細"


def pytest_addoption(parser):
    """結果の書き出し先と、モックを本物の結果で書き直すかを受け取る。"""
    parser.addoption("--contract-results", default=None,
                     help="組み合わせ・変数の名前・モックごとの結果を書く JSON（make test-report が読む）")
    parser.addoption("--update-calculate-mocks", action="store_true",
                     help="dashboard/src/mocks/calculate/*.response.json を /calculate の結果で書き直す（make calculate-mocks）")


@pytest.fixture(scope="session")
def tax_benefit_system():
    """手元の openfisca_japan の制度。"""
    from openfisca_japan import CountryTaxBenefitSystem
    return CountryTaxBenefitSystem()


@pytest.fixture(scope="session")
def client(tax_benefit_system):
    """サーバーを起動せずに /calculate・/spec を呼ぶ、Web API のテスト用のクライアント。"""
    from openfisca_web_api.app import create_app
    return create_app(tax_benefit_system).test_client()


@pytest.fixture(scope="session")
def spec(client):
    """`/spec` が返す OpenAPI の仕様（制度の定義から作られる）。"""
    response = client.get("/spec")
    assert response.status_code == 200, f"/spec が {response.status_code} を返した"
    return response.get_json()


@pytest.fixture
def record_details(request):
    """場所つきの行を、結果の JSON の `詳細` に残す関数。"""
    return lambda lines: request.node.user_properties.append((DETAIL, list(lines)))


def result_key(item):
    """結果を記録するテストなら、記録の種類と鍵を返す。"""
    params = getattr(getattr(item, "callspec", None), "params", {})
    for param, group in RESULT_GROUPS.items():
        if param in params:
            return group, params[param]
    if "entry" in params:
        return "変数の名前", params["entry"]["区分"] + "/" + params["entry"]["名前"]
    return None


def outcome_of(report):
    """1 つの段階の報告を、成功・失敗・既知の失敗・スキップに分ける。"""
    if hasattr(report, "wasxfail"):
        return ("xfailed", report.wasxfail) if report.skipped else ("failed", "既知の食い違いが直った（xfail を外す）")
    if report.failed:
        crash = getattr(report.longrepr, "reprcrash", None)
        message = crash.message if crash else str(report.longrepr)
        return "failed", message.removeprefix("Failed: ").splitlines()[0]
    return ("skipped", "") if report.skipped else ("passed", "")


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """準備・本体・後始末のうち、最初に成功でなかった段階の結果を残す。テストが残した詳細の行も付ける。"""
    outcome = yield
    report = outcome.get_result()
    key = result_key(item)
    if key is None or (report.when != "call" and report.passed):
        return
    group, name = key
    previous = RESULTS[group].get(name)
    if previous is None or previous["結果"] == "passed":
        status, reason = outcome_of(report)
        RESULTS[group][name] = {"結果": status, "理由": reason}
        details = [line for prop, lines in item.user_properties if prop == DETAIL for line in lines]
        if details:
            RESULTS[group][name][DETAIL] = details


def pytest_terminal_summary(terminalreporter):
    """世帯の JSON・応答・モックが仕様に合わない点と本物との差を、既知の差も含めて場所つきで出す。"""
    for group in ("組み合わせの仕様", "答えの差し替えの仕様", "モックの仕様", "モックと本物"):
        found = {name: entry[DETAIL] for name, entry in sorted(RESULTS[group].items()) if entry.get(DETAIL)}
        if found:
            terminalreporter.section(group)
            for name, lines in found.items():
                terminalreporter.write_line(f"{name}（{RESULTS[group][name]['結果']}）")
                for line in lines:
                    terminalreporter.write_line(f"  {line}")


def pytest_sessionfinish(session):
    """`--contract-results` があれば、結果を JSON に書く。"""
    path = session.config.getoption("--contract-results")
    if path:
        path = Path(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(RESULTS, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
