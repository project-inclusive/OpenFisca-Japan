"""計算の API のモック（`dashboard/src/mocks/calculate/`）を、OpenFisca の仕様と本物の計算で確かめる道具。

モックは `*.request.json`（送る世帯）と `*.response.json`（返す結果）の組で、story・Browser Mode の MSW の
handler（`src/mocks/handlers.ts`）と、E2E・見た目の比較の `page.route` が、どれもこのファイルを返す。

- 仕様: `create_app` の `/spec`（OpenAPI）の `SituationInput`・`SituationOutput` で、組の両方を確かめる
  （契約テストの世帯の JSON とその応答も、同じ `schema_problems` で確かめる）。
- 本物: `*.request.json` を `create_app` の `/calculate` に送り、返った結果と `*.response.json` を比べる。
"""

import copy
import json
from pathlib import Path


MOCKS = Path(__file__).resolve().parents[2] / "dashboard" / "src" / "mocks" / "calculate"
SCHEMAS = {"request": "SituationInput", "response": "SituationOutput"}


def mock_files():
    """モックのファイル名（`<組>.<request|response>.json`）を名前の順に返す。"""
    return sorted(path.name for path in MOCKS.glob("*.json"))


def scenarios():
    """`*.request.json` がある組の名前。"""
    return sorted(name.removesuffix(".request.json") for name in mock_files() if name.endswith(".request.json"))


def kind_of(name):
    """ファイル名から、送るもの（request）か返すもの（response）かを返す。どちらでもなければ None を返す。"""
    parts = name.split(".")
    return parts[-2] if len(parts) == 3 and parts[-2] in SCHEMAS else None


def read_mock(name):
    """モックの JSON を読む。"""
    return json.loads((MOCKS / name).read_text(encoding="utf-8"))


def entity_schemas(spec):
    """`SituationInput` の entity の集まり（`世帯員`・`世帯一覧`）が参照する entity のスキーマの名前。"""
    groups = spec["components"]["schemas"][SCHEMAS["request"]]["properties"].values()
    return [group["additionalProperties"]["$ref"].rsplit("/", 1)[1] for group in groups]


def allow_requested_values(spec):
    """計算を頼む変数の値（null）を許すように変えた仕様の写しを返す。

    OpenFisca は値を null にした変数を計算して返すが、`/spec` の entity のスキーマは変数の値に型だけを書き、
    null を許さない。送るもの（request）を確かめるときだけ、変数の値に null を足す。役割（`親一覧` など）の配列は変えない。
    """
    spec = copy.deepcopy(spec)
    schemas = spec["components"]["schemas"]
    for entity in entity_schemas(spec):
        for field in schemas[entity]["properties"].values():
            if "additionalProperties" in field:
                field["additionalProperties"] = {"anyOf": [field["additionalProperties"], {"type": "null"}]}
    return spec


def validator(spec, kind):
    """送るもの・返すもののスキーマで確かめる jsonschema の validator。`$ref` は仕様の `components` で解く。"""
    from jsonschema import Draft7Validator
    if kind == "request":
        spec = allow_requested_values(spec)
    return Draft7Validator({"$ref": f"#/components/schemas/{SCHEMAS[kind]}", "components": spec["components"]})


def location(path):
    """JSON の中の場所を `世帯一覧 > 世帯1 > 児童手当 > 2026-01-15` の形にする。"""
    return " > ".join(str(part) for part in path) or "（全体）"


def problem_of(error):
    """1 つの jsonschema のエラーを、場所つきの 1 文にする。null を足した anyOf は、元の型の側の理由を出す。"""
    from jsonschema.exceptions import best_match
    original = [each for each in error.context or [] if each.relative_schema_path[0] == 0]
    if error.validator == "anyOf" and original:
        error = best_match(original)
    return f"{location(error.absolute_path)}: {error.message}"


def schema_problems(spec, kind, data):
    """送るもの（request）・返すもの（response）の JSON が仕様に合わない点を、場所の順に返す。合えば空にする。

    契約テストの世帯の JSON とその応答も、この関数で確かめる。
    """
    errors = validator(spec, kind).iter_errors(data)
    return sorted(problem_of(error) for error in errors)


def spec_problems(spec, name, data):
    """モックのファイルが仕様に合わない点を、場所の順に返す。合えば空にする。"""
    kind = kind_of(name)
    if kind is None:
        return [f"{name}: ファイル名が `<組>.request.json`・`<組>.response.json` の形でない"]
    return schema_problems(spec, kind, data)


def plain(value):
    """値の比較と書き出しのため、小数部のない小数を整数にする（OpenFisca は金額を小数で返す）。"""
    if isinstance(value, float) and value.is_integer():
        return int(value)
    if isinstance(value, dict):
        return {key: plain(item) for key, item in value.items()}
    if isinstance(value, list):
        return [plain(item) for item in value]
    return value


def in_request_order(request, result):
    """返った結果を、送った世帯のキーの順に並べ直す（API は順を保たないため）。送っていないキーは後ろに足す。"""
    if not isinstance(request, dict) or not isinstance(result, dict):
        return result
    ordered = {key: in_request_order(request[key], result[key]) for key in request if key in result}
    ordered.update((key, value) for key, value in result.items() if key not in ordered)
    return ordered


def calculate(client, request):
    """送る世帯を /calculate に送り、送った順に並べた結果を返す。200 でなければ理由つきで例外にする。"""
    response = client.post("/calculate", json=request)
    if response.status_code != 200:
        raise ValueError(f"/calculate が {response.status_code} を返した: "
                         + response.get_data(as_text=True)[:500].replace("\n", " "))
    return in_request_order(request, plain(response.get_json()))


def differences(expected, actual, path=()):
    """今のモック（expected）と本物の結果（actual）の差を、場所の順に 1 行ずつ返す。"""
    if isinstance(expected, dict) and isinstance(actual, dict):
        lines = []
        for key in list(expected) + [key for key in actual if key not in expected]:
            here = (*path, key)
            if key not in actual:
                lines.append(f"{location(here)}: モックにだけある（{json.dumps(expected[key], ensure_ascii=False)}）")
            elif key not in expected:
                lines.append(f"{location(here)}: 本物にだけある（{json.dumps(actual[key], ensure_ascii=False)}）")
            else:
                lines += differences(expected[key], actual[key], here)
        return lines
    # true と 1 は Python では等しいため、真偽値かどうかも比べる。
    if plain(expected) == plain(actual) and isinstance(expected, bool) == isinstance(actual, bool):
        return []
    return [f"{location(path)}: モックは {json.dumps(expected, ensure_ascii=False)}、本物は {json.dumps(actual, ensure_ascii=False)}"]


def dumps(value, indent=0):
    """JSON を prettier と同じ形で書く。オブジェクトは 1 行に 1 つのキー、値だけの配列は 1 行にまとめる。"""
    pad = "  " * indent
    if isinstance(value, dict):
        if not value:
            return "{}"
        items = [f"{pad}  {json.dumps(key, ensure_ascii=False)}: {dumps(item, indent + 1)}" for key, item in value.items()]
        return "{\n" + ",\n".join(items) + "\n" + pad + "}"
    if isinstance(value, list) and not any(isinstance(item, (dict, list)) for item in value):
        return "[" + ", ".join(json.dumps(item, ensure_ascii=False) for item in value) + "]"
    if isinstance(value, list):
        return "[\n" + ",\n".join(f"{pad}  {dumps(item, indent + 1)}" for item in value) + "\n" + pad + "]"
    return json.dumps(value, ensure_ascii=False)


def write_response(scenario, result):
    """本物の結果で `<組>.response.json` を書き直す。"""
    (MOCKS / f"{scenario}.response.json").write_text(dumps(result) + "\n", encoding="utf-8")
