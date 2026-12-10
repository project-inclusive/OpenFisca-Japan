# テストの全体の状況と残っていること

リポジトリのテストを、バックエンド（制度の計算）・フロントエンド・道具・契約テストの 4 つの層に分け、層ごとに何があるか、どこまでか、どこで流れるか、残っていることをまとめる。
「残っていること」は、今のテストと設定から確かめられる空きであり、予定ではない。層ごとの詳しい中身と流し方は、各節の「詳しい文書」にある。

## 数の時点と数え方

数は **2026 年 11 月 22 日の時点**で、リポジトリのルートで各節のコマンドを流して手で書いた。自動では更新されないため、テスト・変数・設定を変えたら数え直す。

## バックエンド（制度の計算）

- **何があるか**: `openfisca_japan/tests/` の YAML（`*.yaml`・`*.yml`）の OpenFisca のテスト。1 つのケースが `period`・`input`・`output` を持ち、`input` の世帯で計算した変数の値が `output` の値と一致するかを確かめる。`generated/` の 3 ファイルは、`tools/make_tests` が CSV から作ったものである。
- **流し方と CI**: `make test`（`openfisca test --country-package openfisca_japan openfisca_japan/tests`）で `generated/` を含めて全部流れる。CI は `.github/workflows/test_backend.yml` で、push と pull request のたびに `build` ジョブの `make build` のあと、`test` ジョブで `make check-style`（flake8・ruff）・`make test`・`make test-contract`（契約テスト）・`make check-docs`（生成した制度ドキュメントとソースの差）の順に流れる。

どこまでか:

| 項目 | 数 |
| --- | ---: |
| テストの YAML のファイル | 95（うち `generated/` が 3） |
| テストのケース | 1,829（うち `generated/` が 319） |
| 変数の定義（`openfisca_japan/variables/` の `class …(Variable)`） | 301 |
| `output` で値を確かめている変数 | 151 |
| `input` に使うだけで、`output` で確かめていない変数 | 80 |
| どのテストにも名前が出てこない変数 | 70 |

下のコマンドは、テストの YAML を PyYAML（開発の依存に入っている）で読んで数える。ファイルは `generated/` を含む `*.yaml`・`*.yml`、ケースは各ファイルの一覧の要素（一覧でないファイルは 1 ケース）である。変数の定義は `openfisca_japan/variables/` の `class …(Variable)` の名前で、各ケースの `input`・`output` の値にあるキー（世帯・世帯員の下などの入れ子を含む）のうち、定義の名前と完全に一致するものを数える。世帯・世帯員の名前や期間のキーは一致しないため数えない。一つの変数が、あるケースでは `input`、別のケースでは `output` にあれば、`output` で確かめている変数に数える。`output` で確かめていることは値を比べたケースがあることだけを示し、制度の条件や境界をどこまで確かめたかは示さない。

```bash
python - <<'EOF'
import pathlib, re, yaml

root = pathlib.Path("openfisca_japan")
variables = set()
for path in (root / "variables").rglob("*.py"):
    text = path.read_text(encoding="utf-8")
    variables |= set(re.findall(r"^class (\w+)\(Variable\)", text, re.M))

def keys(value):
    if isinstance(value, dict):
        for key, child in value.items():
            yield str(key)
            yield from keys(child)
    elif isinstance(value, list):
        for child in value:
            yield from keys(child)

files = sorted(p for p in (root / "tests").rglob("*") if p.suffix in (".yaml", ".yml"))
counts = {"files": 0, "generated files": 0, "cases": 0, "generated cases": 0}
used = {"input": set(), "output": set()}
for path in files:
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    data = data if isinstance(data, list) else [data]
    generated = "generated" in path.parts
    counts["files"] += 1
    counts["cases"] += len(data)
    counts["generated files"] += generated
    counts["generated cases"] += len(data) if generated else 0
    for case in data:
        for part in used:
            used[part] |= set(keys(case.get(part))) & variables

for name, count in counts.items():
    print(name, count)
print("variables", len(variables))
print("output", len(used["output"]))
print("input only", len(used["input"] - used["output"]))
print("not in tests", len(variables - used["input"] - used["output"]))
EOF
```

残っていること:

- **何を保証しているかの記載がない。** 開発ドキュメントにあるのは流し方だけで、フロントエンドの [フロントエンドのテストで保証していること](./frontend_test_note.md) にあたる、制度ごとに確かめていること・確かめていないことの文書がない。
- **`output` で値を確かめていない変数が 150 ある。** 301 のうち、入力に使うだけが 80、どのテストにも出てこないのが 70 である。変数ごとの一覧を出す道具はなく、上のコマンドで数える。
- **網羅率を測っていない。** `Makefile` と CI に網羅率の測定はない。

詳しい文書: 流し方とテストのファイルの自動生成は [開発ドキュメントの「バックエンド」](./dev_note.md#バックエンド) にある。

## フロントエンド

- **何があるか**: `dashboard` の単体（Vitest の node・jsdom）、コンポーネント（Storybook の story と Browser Mode）、E2E（Playwright のモック応答の smoke）、見た目の比較（画像・ARIA スナップショット）。E2E を `E2E_REAL_BACKEND=1` で流したとき（「契約テスト」の節）のほかは、どの層も本物のバックエンドにはつながない。
- **どこまでか**: 1,273 件（単体 9 ファイル 1,100 件・コンポーネント 14 ファイル 143 件・E2E 4 ファイル 30 件（6 件 × 5 つの project））。見た目の比較は通常の E2E とは別の設定で 26 件（13 画面 × 2 幅）ある。テストのない確認ケース（不足の候補）は 120 か所である。
- **流し方と CI**: `.github/workflows/test_frontend.yml` の `test` ジョブで、push と pull request のたびに ESLint・Prettier・`npm run test`（単体）・`make check-contract-households`（契約テストの入力の作り直しの確かめ）・`npm run test:ui`（story と Browser Mode）・Storybook のビルド・ビルド・`npm run test:e2e` の順に流れる。見た目の比較は同じ workflow の `visual` ジョブで、固定した Docker のイメージの中で流れる。網羅率（`--coverage`）と `make test-report` は CI で流れない。

```bash
# 集計の節に、段階ごとのファイル数・件数と、テストのない確認ケースの数が出る（テストの本体は流さない）
make test-report
# 見た目の比較の件数
cd dashboard && npx playwright test --config playwright.visual.config.ts --list
```

残っていること: テストが通っても本番で起こりうること（金額と判定の誤り、本物の API との形の食い違い、地震被災者支援のモードの家族のいる世帯の通しの操作、実機の IME、a11y の違反、結果から戻って答え直せないこと）と、テストの作り方による制約は、[保証していないこと・既知の制約](./frontend_test_note.md#保証していないこと既知の制約) にある。テストのない確認ケースは、`make test-report` の `cases.csv` で確かめる。

詳しい文書: 機能ごとに保証していることは [フロントエンドのテストで保証していること](./frontend_test_note.md)、流し方は [開発ドキュメントの「フロントエンド」](./dev_note.md#フロントエンド)、レポートの出し方は [`tools/test_report/README.md`](https://github.com/project-inclusive/OpenFisca-Japan/blob/main/tools/test_report/README.md) にある。

## 道具

- **何があるか**: `tools/make_docs/test_make_docs.py`（制度ドキュメントの生成の、数の書式とパラメータの単位の警告）と、`tools/test_report/test_report.py`（フロントエンドのテストレポートの一覧・集計・契約の節・CSV と、[フロントエンドのテストで保証していること](./frontend_test_note.md) の生成した区間）の pytest。
- **どこまでか**: 72 件（`test_make_docs.py` 6 件・`test_report.py` 66 件。2026 年 12 月 2 日の時点）。`tools/make_tests`・`tools/dependency_graph`・`tools/municipalities_order` にテストはない。
- **流し方と CI**: 道具とそのテストを変えたときに、変えた人が `python -m pytest tools/make_docs tools/test_report` を手で流し、pull request の本文に結果を書く。この pytest は CI に入れないと決めている（CI の `make check-docs` は生成物とソースの差を確かめるもので、この pytest ではない）。`make install` で入る開発の依存（`jsonschema` など）が要る。

```bash
python -m pytest tools/make_docs tools/test_report --collect-only -q
```

残っていること:

- **テストのない道具がある。** `tools/make_tests`（バックエンドのテストの YAML の生成）・`tools/dependency_graph`・`tools/municipalities_order`。

詳しい文書: フロントエンドのテストレポートの道具は [`tools/test_report/README.md`](https://github.com/project-inclusive/OpenFisca-Japan/blob/main/tools/test_report/README.md) にある。

## 契約テスト（フロントエンドとバックエンドの突き合わせ）

契約は、フロントエンドのコードから作ってコミットした世帯の JSON と変数の名前の一覧と、バックエンドの `/spec`（OpenAPI）である。契約テストは、これを両側から確かめる。フロントエンドの側は、フロントエンドのコードから作り直して、コミットしたものと同じかを確かめる（フロントエンドのテストの CI）。バックエンドの側は、コミットした世帯の JSON を受け付けて計算し、`/spec` に合う応答を返すかを確かめる（バックエンドのテストの CI）。

前提として、バックエンドの `/calculate` は状態を持たず、1 回のリクエストに世帯と期間をすべて含めるため、やり取りの順序や状態の契約は確かめない。値を null にすると計算を頼み、値を入れると入力として扱われ計算されない、という取り決めはスキーマで表せないため、② の `/calculate` に送るテストが、計算を頼んだ変数が値つきで返ることで確かめる。

結合は、① 答え → 世帯の JSON（フロントエンドの単体テスト）、② 世帯の JSON → バックエンドが受け付けて計算する（`/calculate` に送るテスト）、③ 計算 → 金額が正しい（バックエンドの YAML のテスト）、④ 応答 → 結果の画面（story と Browser Mode）の 4 つの段に分けて確かめる。この節は ① の出力を契約に固定する確かめ、② と、フロントエンドが使う変数の名前の照合、④ が使う計算の API のモックと本物の突き合わせ、E2E を本物のバックエンドで流す切り替えを扱う。

| 段 | 側 | 確かめるテスト | 何と比べるか | 見つかるもの | 見つからないもの |
| --- | --- | --- | --- | --- | --- |
| ① 答え → 世帯の JSON | フロントエンド | フロントエンドの単体テスト（`dashboard/src/state/convert.test.ts`） | テストに書いた期待値 | 変換の分岐の誤り（年齢の換算、未回答の扱いなど） | 期待値そのものの誤り（バックエンドの型や名前の取り違え） |
| ① の出力を契約に固定 | フロントエンド | 契約の入力の作り直しの確かめ（`make check-contract-households`、フロントエンドの CI） | コミットした世帯の JSON と変数の名前の一覧 | フロントエンドの変更で送る JSON や名前が契約からずれたこと | ずれた先がバックエンドで計算できるか（② が担う） |
| ② 世帯の JSON → 計算 | バックエンド | `/calculate` に送るテスト（`tests/contract/test_calculate.py`） | 本物の `/calculate` の応答 | バックエンドがエラーにする JSON、計算されない変数 | 金額の誤り、黙って受け取られる型の誤り |
| ② 変数の名前 | バックエンド | 変数の名前の照合（`tests/contract/test_variable_names.py`） | 制度の定義の変数と entity | ない名前、置く場所の誤り、結果の画面が読むのに計算を頼んでいない変数 | 値の型 |
| ② 型と選択肢 | バックエンド | 世帯の JSON と応答の仕様での照合（`tests/contract/test_calculate.py`） | `/spec` の型と選択肢 | 型や選択肢の誤り（黙って受け取られるものを含む） | 期間の書き方、値の範囲 |
| ③ 計算 → 金額 | バックエンド | バックエンドの YAML のテスト（`openfisca_japan/tests/`） | 制度に照らして人が書いた金額 | 計算式の誤り | フロントエンドが送る JSON の形 |
| ④ 応答 → 結果の画面 | フロントエンド | story・Browser Mode・E2E（`dashboard/e2e/`）・見た目の比較（`dashboard/e2e/visual/screens.spec.ts`） | モックの応答から期待する表示 | 表示の誤り | 本物の応答との違い（④ のモックの照合と作り直しで補う） |
| ④ のモック | フロントエンド | モックの仕様での検査（`tests/contract/test_calculate_mocks_spec.py`）と本物との比べ（`tests/contract/test_calculate_mocks_real.py`） | `/spec` と本物の `/calculate` の応答 | 古いモック、仕様に合わないモック | 表示の誤り（④ の画面のテストが担う） |

たとえば `住宅入居費` の真偽値は、① の期待値が真偽値を正しいとしていたため ① では見つからず、② の変数の名前の照合と仕様での照合で見つかった（残っていることの 1）。

- **何があるか**:
  - **条件の表**: `dashboard/contract/cases.json`。モード・世帯の型・人数・年齢・収入の帯・居住地・災害の状況・病気・障害の 8 つの条件の水準の組み合わせで、2 つの条件の水準の組で起こりうるものがどれも一度は出るように選んだもの（ペアワイズ）である。質問の流れで起こりえない組み合わせ（かんたん見積もりで年齢を聞く、など）は、理由とともに表に書いて除く。選び方は `dashboard/contract/conditions.ts` にある。表の行ごとに、水準が質問を聞くかどうかや人数に表れる 6 つの条件（モード・世帯の型・人数・年齢・災害の状況・病気・障害）を、実際に聞かれた質問と比べる（たとえば「年齢: 聞かない」の行であなたの年齢を聞かれたら、「年齢: 25歳」の行で聞かれなければ失敗）。質問の流れが変わって除いた組み合わせが実際と合わなくなると、行・条件・水準つきで失敗する。収入の帯と居住地は、水準によらず同じ質問を聞くため比べない。
  - **世帯の JSON**: `dashboard/contract/households/<ID>.json`。表の 1 行ごとに、画面と同じく質問の状態機械に回答を送り、結果の状態で `src/state/convert.ts` の `toOpenFiscaHousehold` を通して作る（手で書かない）。表の条件で決めていない質問には、型ごとの代表の答え（`dashboard/contract/representatives.ts`）の先頭（はい/いいえは「いいえ」、複数選択は「選ばない」）を答える。作り方は `dashboard/contract/householdFlow.ts` にあり、冒頭に契約テストの入力の全体の流れを書いている。
  - **答えを差し替えた世帯の JSON**: `dashboard/contract/answers/<ID>.json`（`a001` から。何をどう差し替えたかの一覧は `dashboard/contract/answers.json`）。質問ごとに、表の行の流れのうちその質問に着く最初の行（`c01` から順に見る）を起点にし、その流れでその質問に最初に聞かれた世帯員の答えだけを、型ごとの代表の答え（変数の名前の照合と同じもの。起点で答えたものと同じ答えは除く）に差し替えて、残りは表の回答で結果の状態まで状態機械を進め、`toOpenFiscaHousehold` で作る。状態機械の文脈に値を直接入れないため、質問の流れで起こりえない世帯は作らない。差し替えで初めて着く質問（感染症の種類、血液凝固因子異常症の種類など）は、その差し替えた流れを起点に同じことを繰り返す。起点の選び方と作る順は決まっているため、同じコードからは同じファイルができる（`householdFlow.ts` の `answerVariants`）。質問の定義にある質問のうち、どの流れからも着かないものがあれば、作り直しの確かめ（`make check-contract-households`）が質問の名前つきで失敗する。答えは実装（状態機械と質問の定義）から作るため、質問を足しても条件の表を直さずに、送りうる JSON をバックエンドが受け付けるかを確かめられる。
  - **変数の名前の一覧**: `dashboard/contract/variable_names.json`。`convert.ts` が世帯の JSON に書く名前（世帯員の入力・世帯の入力・計算を頼む変数）と、結果の画面が `src/config/app_config.json` の設定で読む名前（給付制度・貸付制度・該当制度）である。名前は、回答の代表をひとつずつ変えた変換から集めるため、表の組み合わせでは通らない分岐の名前も入る（`dashboard/contract/variableNames.ts`）。
  - **`/calculate` に送るテスト**: `tests/contract/test_calculate.py`。各世帯の JSON（組み合わせと答えの差し替えの両方）を、サーバーを起動せずに `openfisca_web_api.app.create_app` の `/calculate` に送り、エラーにならないこと、同じ世帯員が返ること、値を null にして計算を頼んだ変数（結果の画面はこの中から読む）がすべて値つきで返ることを確かめる。金額の正しさは確かめない（③ が担う）。
  - **世帯の JSON と応答の仕様での照合**: 同じ `tests/contract/test_calculate.py`。組み合わせと答えの差し替えの世帯ごとに、送る世帯の JSON を `/spec` の `SituationInput`（計算を頼む null の値は許す）に、その応答を `SituationOutput` に jsonschema で照らし、知らない変数・entity、型や選択肢の誤りを、JSON の中の場所つきで失敗にする。照らす道具はモックの仕様での検査と同じ `tests/contract/calculate_mocks.py` の `schema_problems` である。いまわかっている変数の型の食い違いは、変数の名前ごとに理由をつけて、その変数を送る組み合わせを `xfail`（strict）にする。その変数のほかに合わない場所があれば、既知の組み合わせでも失敗にする。
  - **変数の名前の照合**: `tests/contract/test_variable_names.py`。一覧の名前ごとに、制度の定義にあるか、置く場所（世帯員・世帯）と entity が合うか、結果の画面が読む変数を世帯の JSON で計算を頼んでいるか（該当制度は、フロントエンドで計算する制度でもよい）を確かめ、食い違えば失敗にする。いまわかっている食い違いは、理由をつけて `xfail`（strict）で記録する。
  - **モックの仕様での検査**: `tests/contract/test_calculate_mocks_spec.py`。`dashboard/src/mocks/calculate/*.json`（MSW の handler と、E2E・見た目の比較の `page.route` が返す JSON はどれもここから読む）を、`create_app` の `/spec`（OpenAPI）の `SituationInput`（`*.request.json`）・`SituationOutput`（`*.response.json`）に jsonschema で照らし、知らない変数・entity、型や選択肢の誤りを、ファイルの中の場所つきで失敗にする。/calculate を呼ばない速い検査で、`make check-calculate-mocks-spec` だけでも流せる。
  - **モックを本物から作り直す道具**: `tests/contract/test_calculate_mocks_real.py`。`*.request.json` を `create_app` の `/calculate` に送り、返った結果と `*.response.json` の差を、場所とモック・本物の値で出し、差があれば失敗にする。すぐに作り直せない差だけを、理由をつけて `xfail`（strict）で記録する。`make calculate-mocks` は、同じ結果で `*.response.json` を書き直す。
  - **smoke を本物のバックエンドで流す切り替え**: `dashboard/e2e/helpers.ts`。`E2E_REAL_BACKEND=1` を付けると、E2E は `/calculate` を横取りせず、組み立てたアプリの送り先（`VITE_BRANCH` を指定しないビルドでは `http://localhost:50000`）へ送り、金額は確かめずに、結果の画面が出て制度が 1 つ以上表示されることを確かめる。付けないときの動きは変わらない。
- **どこまでか**（この節の数は **2026 年 12 月 10 日の時点**。本物のバックエンドで流す E2E の件数は 12 月 2 日の時点）: 条件の表は 32 の組み合わせで、起こりうる 2 つの条件の水準の組は 305 ある。2 つの条件の組で水準の組がもっとも多いもの（世帯の型 × 災害の状況の 20）より行を少なくはできない。答えを差し替えた世帯の JSON は 112（質問の定義の 55 の質問のどれも差し替え、差し替えで初めて着く質問をさらに差し替えたものを含む。どの流れからも着かない質問は 0）。照合する名前は 171（世帯員の入力 46・世帯の入力 12・計算を頼む変数 43・結果の画面の給付制度 19・貸付制度 10・該当制度 41）。モックは 4 組 8 ファイル（`benefit-only`・`both`・`loan-only`・`none`）。pytest は 479 件（組み合わせ 32・組み合わせの世帯の JSON と応答の仕様 32・答えの差し替え 112・答えの差し替えの世帯の JSON と応答の仕様 112・名前 171・表とファイルの対応 1・答えの差し替えの一覧とファイルの対応 1・名前の既知の食い違いの一覧 1・仕様の既知の食い違いの一覧 1・モックの仕様 8・仕様の検査そのものの確かめ 2（モック 1・世帯の JSON 1）・モックの組の対応 1・モックと本物 4・既知の差の一覧 1）で、378 件が通り、101 件が既知の食い違い（`xfail`、残っていることの 1）である。世帯の JSON と応答の仕様では、32 の組み合わせのうち 21 が合い 11 が、答えの差し替えの 112 のうち 23 が合い 89 が、既知の食い違いである。答えの差し替えの 112 はどれも `/calculate` が受け付けて、計算を頼んだ変数をすべて返す。モックの 8 ファイルはどれも仕様に合い、4 組の応答はどれも本物と同じである（既知の差は 0）。条件の表・世帯の JSON・答えの差し替え・名前の一覧を作り直して比べ、表の行の水準を実際に聞かれた質問と比べる Vitest は 184 件ある（水準と質問の流れ 32・世帯の JSON 32・答えの差し替えの世帯の JSON 112・そのほか 8）。本物のバックエンドで流す E2E は、モックで流すときと同じ 30 件である（数え方: `python -m pytest tests/contract --collect-only -q`、`cd dashboard && E2E_REAL_BACKEND=1 npx playwright test --list`）。
- **流し方と CI**: push と pull request のたびに、`.github/workflows/test_frontend.yml` の `test` ジョブが `make check-contract-households` を、`.github/workflows/test_backend.yml` の `test` ジョブが `make test-contract`（世帯の JSON・応答とモックの仕様の検査と、モックと本物との比べを含む）を流す。E2E を本物のバックエンドで流す切り替えは CI では使わない。手で流すときは、リポジトリのルートで次を流す。契約テストの結果は `make test-report` の「契約」の節に、通した組み合わせ、世帯の JSON・応答が仕様に合わない組み合わせ、答えを差し替えた世帯の JSON の数と計算できた数・仕様に合わない数・着かない質問の数、名前の食い違い、仕様に合わないモック、モックと本物の差として出る（`contract.csv`・`contract_answers.csv`・`variable_names.csv`・`calculate_mocks.csv`）。質問を足したときの手順は [開発ドキュメントの「質問を足したとき」](./dev_note.md#質問を足したとき) にある。

```bash
# 条件の表・convert.ts・質問の状態機械と定義・結果の画面の設定を変えたら、作り直してコミットする
make contract-households
# 作り直した結果がコミットしたものと同じかを確かめる（違えば失敗する）
make check-contract-households
# 世帯の JSON を /calculate に送り、世帯の JSON・応答を仕様に照らし、変数の名前を照合する（結果は tmp/test-report/contract.results.json）
make test-contract
# モックが /spec の仕様に合うかだけを確かめる（速い）
make check-calculate-mocks-spec
# そのうえで、モックと本物の /calculate の結果の差を場所と値つきで出す（書き直さない）
make check-calculate-mocks
# モックの *.response.json を本物の結果で書き直す（期待する表示を確かめてから）
make calculate-mocks
# 件数
python -m pytest tests/contract --collect-only -q
# E2E を本物のバックエンドで流す（別の端末で make serve-local を起動しておく）
cd dashboard && npm run build && E2E_REAL_BACKEND=1 npm run test:e2e
```

残っていること:

1. **既知の食い違いが 1 つある。** 貸付制度の `住宅入居費` は、「家を借りたいですか？」の答え（true・false）をこの名前の値として送るため、OpenFisca の式で計算されず、送った値がそのまま返る。結果の画面はこの値を金額として読む。この 1 つが、変数の名前の照合で 1 件、仕様での照合でこの変数を送る 11 の組み合わせと 89 の答えの差し替え（金額の変数に真偽値を送り、応答も真偽値のまま返るため、送るもの・応答とも `number` でない）の、あわせて 101 件の `xfail` になる。直すと `xfail` が外れて失敗するため、そのとき両方のテストの既知の一覧から消す。
2. **3 つ以上の条件の組と、答えの組み合わせは送っていない。** 条件の表は 2 つの条件の組までを網羅する。答えの差し替えは、質問ごとに 1 つの起点の流れで、最初に聞かれた世帯員（112 のうち 105 はあなた、6 は 1 人目の子ども、1 は配偶者）の答えだけを、型ごとの代表の答えに 1 つずつ差し替える。ほかの世帯員の答え、代表にない値（金額・年齢・人数のほかの値、ほかの居住地）、2 つ以上の質問の答えを同時に変えた世帯（差し替えで初めて着く質問を除く）は送っていない。
3. **状態機械そのものの誤りは、契約テストでは見つからない。** 答えの差し替えの答えは実装（状態機械と質問の定義）から作り、正しさはバックエンドの側（`/calculate`・`/spec`・制度の変数の定義）で判定する。このため、聞くべき質問を飛ばす、答えを別の変数に入れる、といった状態機械と変換の誤りは、送る JSON がバックエンドに受け付けられる限り見つからない。これは、フロントエンドの単体テスト（`src/state/convert.test.ts`）と状態機械のテスト（`src/state/questionState.test.ts`・`questionState.model.test.ts`）に要件から書いた期待値が受け持つ。
4. **モックの金額は、作った時点の本物の計算の結果である。** 4 組の応答は `make calculate-mocks` で本物から作ったもので、制度の変更で本物の結果が変わると `make test-contract` が差を失敗にする。作り直すと、金額を含むボタンの名前を見る E2E・story・Browser Mode と見た目の比較の期待値も変わる。また `both` の児童扶養手当は最小と最大が同じため、幅のある金額（`1.1~4.6 万円/月` の形）は、結果の story が `benefit-only` で、結果の詳細の story が自前のデータで確かめ、E2E は確かめない。作り直し方は [開発ドキュメントの「計算 API の固定データと再記録」](./dev_note.md#計算-api-の固定データと再記録) にある。
5. **仕様で確かめられないことがある。** 世帯の JSON・応答とモックを照らす `/spec` の entity のスキーマは変数の値の型と選択肢だけを書くため、期間の書き方（`ETERNITY`・日付・月）が変数の定義の期間と合うか、値の範囲、役割（`親一覧` など）に書いた世帯員がいるかは確かめない。また、計算を頼む null の値を仕様は許さないため、送るもの（世帯の JSON と `*.request.json`）を確かめるときだけ、変数の値に null を足して照らす。照らすのは条件の表の 32 の組み合わせと 112 の答えの差し替えの世帯の JSON とその応答だけで、送っていない答えで書かれる値の型は確かめていない（残っていることの 2）。
6. **E2E を本物のバックエンドで流すのは手だけである。** CI はバックエンドを起動せず、`E2E_REAL_BACKEND=1` の E2E を流さない。本物で流すときも、金額と、どの制度が出るかは確かめない。
7. **デプロイされた版のずれは確かめない。** フロントエンドは Cloudflare Pages、バックエンドは Cloud Run に、main と develop のブランチごとに別々にデプロイされる（[開発ドキュメントの「デプロイ方法」](./dev_note.md#デプロイ方法)）。契約テストは同じ commit のフロントエンドとバックエンドだけを突き合わせるため、デプロイされた片方だけが新しい・古いときのずれは見つからない。

詳しい文書: フロントエンドから見た影響は [保証していないこと・既知の制約](./frontend_test_note.md#保証していないこと既知の制約) の「API の形」にあり、レポートの「契約」の節と CSV の読み方は [`tools/test_report/README.md`](https://github.com/project-inclusive/OpenFisca-Japan/blob/main/tools/test_report/README.md) にある。
