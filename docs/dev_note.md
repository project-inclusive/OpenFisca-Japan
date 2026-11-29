# 開発ドキュメント

## 環境構築

1. Docker Desktopをインストールして起動する。
    - Windowsの場合：[WindowsでのDocker Desktop環境構築](https://chigusa-web.com/blog/windows%E3%81%ABdocker%E3%82%92%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB%E3%81%97%E3%81%A6python%E7%92%B0%E5%A2%83%E3%82%92%E6%A7%8B%E7%AF%89/)
    - Macの場合：[MacでのDocker Desktop環境構築](https://matsuand.github.io/docs.docker.jp.onthefly/desktop/mac/install/)

1. proj-inclusiveのOpenFisca-Japan Githubリポジトリをフォークし、ローカル環境（自分のPC）にクローン（ダウンロード）する。 **developブランチ** をチェックアウトする。  
  [フォーク・クローン・プルリクエストの流れ](https://techtechmedia.com/how-to-fork-github/)    
   リポジトリのクローンはGithub desktop, Source treeなどのツールを使うのが簡単です。
1. 自分のPC上にクローンしたOpenfisca-Japanのルートディレクトリで、WindowsならPowershell、MacならTerminalを開く。  
以下の手順でフロントエンド・バックエンドの環境構築・起動を行う。  
環境は同時に複数起動できない。  
そのため、環境を変える場合は元の環境を停止してから新しく起動する。

    - フロントエンド・バックエンドを一括で環境構築・起動  
      ```bash
      # docker環境を構築・起動
      docker-compose up --build
      # 「Ctrlキー＋c」でdocker環境を停止
      ```

    - バックエンドのみ環境構築・起動  
      ```bash
      # docker環境を構築
      docker build ./ -t openfisca_japan
      # docker環境を起動
      docker run -it --rm -p 50000:50000 -v "$(pwd):/app" -u user openfisca_japan
      # $(pwd)はDockerfileが存在するディレクトリの絶対パスで置き換える必要があるかもしれません。
      # docker環境を終了
      exit
      ```
  
    - バックエンド(swagger-ui&openfisca)を環境構築・起動
      ```bash
      # docker環境を構築・起動 (`docker build`で作成されたイメージは使われない)
      docker compose up -d --build openfisca
      docker compose up -d swagger-ui
      # ブラウザでSwagger-UIを表示する
      http://localhost:8080
      # docker環境を停止・破棄
      docker compose down -v
      ```
      
      Swagger-UIでopenfiscaの動作確認
      ![](./images/dev_note/swagger-ui-initial-display.png)
    　![](./images/dev_note/swagger-ui-test-before-calculate.png)
      ![](./images/dev_note/swagger-ui-test-after-calculate.png)

    - フロントエンドのみ環境構築・起動  
      ```bash
      # dashboardのディレクトリに移動
      cd dashboard
      # docker環境を構築
      docker build ./ -t openfisca_japan_dashboard
      # docker環境を起動
      docker run -it --rm -p 30000:30000 -v "$(pwd)/src:/app/src" openfisca_japan_dashboard
      # docker環境を終了
      exit
      # 元のディレクトリに戻る
      cd ..
      ```
    - フロントエンドを起動している場合は
      http://localhost:30000/ をブラウザに打ち込むとフォームが表示されます。

### Dockerを使わない環境構築方法（参考）
#### uv を使ってローカルで動かす方法
バックエンドの Python パッケージは [uv](https://docs.astral.sh/uv/) で管理している
（依存は `pyproject.toml`、固定したバージョンは `uv.lock`、Python のバージョンは `.python-version`）。

1. [uv をインストール](https://docs.astral.sh/uv/getting-started/installation/)する
1. リポジトリのルートで依存をインストールする（`.python-version` の Python が無ければ uv が自動で入れる）
    ```bash
    make install  # = uv sync --locked（リポジトリ直下の .venv に editable install）
    ```
1. `make` のターゲット（`make test` / `make serve-local` など）はそのまま使える。
   それ以外のコマンドは `uv run` を前に付けて実行する（または `source .venv/bin/activate` してから実行する）
    ```bash
    uv run openfisca test --country-package openfisca_japan openfisca_japan/tests/<テストファイル>
    ```
- Docker（`docker compose`）と Dev Container の中では仮想環境（`/opt/venv`）が `PATH` に入っているため、
  `uv run` を付けずにそのまま実行できる
- 依存を追加・変更する場合は `uv add <パッケージ>`（開発用は `uv add --dev <パッケージ>`）を使い、
  更新された `pyproject.toml` と `uv.lock` を両方コミットする（CI の `uv lock --check` で確認している）

#### GitHub Codespaceを使用する方法
Dockerを自分のPCにインストールする必要はありませんが、操作性はやや悪いです。

- このリポジトリ を自分の GitHub アカウントに Fork する or 既に Fork してる場合は Fetch upstream する（必須）
- → Fork した自分のアカウントの側のリポジトリをブラウザで開き、緑色の「Code」ボタンをクリック
- → 「Create codespace on main」をクリック
- → 「Open this codespace in VS Code Desktop」をクリック
- → ダイアログが数回表示されるので全部 OK っぽい方をクリック
- → VSCode と GitHub を連携させるために認証が求められるので承認する
- → VSCode で GitHub Codespaces に無事に接続できたら、動作確認のために、ターミナルで `make` を実行

これだけで全員同じ環境で開発できるようになるはず。料金は 2022-07-02 現在、無料です。

##### このリポジトリを GitHub であなたのアカウントへ Fork して、 `git clone` する

##### Fork したあなたのリポジトリで、GitHub Codespaces を起動して、Visual Studio Code で開く

[![Image from Gyazo](https://i.gyazo.com/a29c4cce16baca1b33978231849b2269.png)](https://gyazo.com/a29c4cce16baca1b33978231849b2269)
[![Image from Gyazo](https://i.gyazo.com/1351c39a5ac9a4f5a4a4ae9901ec12d6.png)](https://gyazo.com/1351c39a5ac9a4f5a4a4ae9901ec12d6)

##### GitHub Codespaces で動作確認する

```bash
make
```

##### GitHub Codespaces で API サーバーとして動かす

```bash
make serve-local
```

- GET http://localhost:50000/spec
- GET http://localhost:50000/entities
- GET http://localhost:50000/variables
- GET http://localhost:50000/parameters

##### API サーバーをホットリロード付きで動かす

```bash
make serve-dev
```

- `make serve-local` と同じ API サーバーを、ソース監視付きで起動する
- 以下のファイルを変更すると自動でサーバーが再起動し、変更が反映される（数秒かかる）
  - `openfisca_japan/**/*.py`（Variable の計算式など）
  - `openfisca_japan/parameters/**/*.yaml`（パラメータ）
  - `openfisca_japan/assets/**/*.csv`（制度計算に使うデータ）
- `openfisca_japan/tests/` 配下の変更は（サーバーの動作に影響しないため）再起動の対象外
- `docker compose up` で起動する `openfisca` サービスはこのターゲットを使うので、
  ホスト側でソースを編集すればそのままコンテナ内のサーバーに反映される
- 仕組み: `openfisca serve`（内部は gunicorn）は起動時に一度だけ `TaxBenefitSystem` を構築するため
  ソース変更を検知できない。そこで [watchdog](https://github.com/gorakhargosh/watchdog) の
  `watchmedo auto-restart` でプロセスごと監視・再起動している（詳細は `Makefile` の `serve-dev`）

## 開発方法

### ディレクトリ構成

主なディレクトリ

- `dashboard`: フロントエンド(React製)
  - `e2e`: Playwright による主要導線の E2E スモークテスト
  - `src`: アプリのソースコード
    - `assets`: 画像等のファイル
    - `components`: UIを構成するReactコンポーネント
    - `config`: 制度情報や自治体名等のデータ
    - `contexts`: アプリ全体で共有するデータを保持するためのReact context
    - `hooks`: 状態管理を行うためのReact hooks
- `oepnfisca_japan`: バックエンド(OpenFisca製、詳細は[OpenFiscaについて](./about_openfisca))
  - `assets`: 制度の計算に使用する金額等のデータ(csv)
  - `parameters`: 制度計算に使用する金額等のデータ(yaml)
  - `tests`: 制度のユニットテスト
  - `variables`: 制度の計算式を表すクラス(Python)

### バックエンド

#### 事前準備
- バックエンドのdocker環境に入る

#### テスト実行
- テストの数・CI で流れる段・残っていることは [テストの全体の状況と残っていること](./test_note.md#バックエンド制度の計算) にある
- 全てのテストを実行 (変更内容の影響範囲が大きい場合またはmainブランチマージ時は、デグレードを検知するため実行してください。)
  - `make test` 
- 一部のテストを実行
  - `openfisca test --country-package openfisca_japan openfisca_japan/tests/<実行したいテストファイル或いはディレクトリパス>`
    - 上記コマンド実行時にテストファイル（~.yaml）を読み込みます
    - そのため、テストファイルのみ修正する場合はそれ自身を修正してコマンド実行すれば良いです

#### 内部計算方法の修正
- openfisca_japan/variables/~.py等の計算方法を規定するファイルを修正する
- そのまま上述のテストを行えば修正が反映される
  - バックエンドは editable install（`make install` = `uv sync --locked`）されているため、
    ソースの修正がそのままテスト・APIサーバーに反映される
  - `make build`（wheel を作って仮想環境に入れ直す）を実行すると editable install が
    **ビルド時点のコードのコピーで上書きされ**、以降ソースを修正しても反映されなくなるので注意
    （`make build` は配布物と同じ wheel をテストするための CI 向けターゲット）
  - 誤って実行してしまった場合は `make install` を実行すれば editable install に戻る
- 通常は標準出力は表示されませんが、例外を発生させると標準出力が表示されデバッグが容易になります
- フロントエンドの制約上、見積もり結果に表示する制度のVariableは **`entity = 世帯` にする必要がある**
  - 個人に依存する条件は世帯員単位で計算し、最終的な制度の金額のみ世帯単位で集計すると実装しやすいです

#### 制度ドキュメントの生成

公開ドキュメントの[制度一覧（Variable）](./variables.md)・[パラメータ一覧（Parameter）](./parameters.md)は、
`openfisca_japan` のソースから自動生成している。

```bash
make docs
```

- `tools/make_docs/make_docs.py` が `CountryTaxBenefitSystem()` を構築し、
  各 Variable の `label` / `documentation` / `reference` 等と、各 Parameter の値・時系列を抽出して
  `docs/_data/variables.yml` / `docs/_data/parameters.yml` に書き出す
  - ソースを自前でパースするのではなく OpenFisca が読み込んだ結果を使うため、実装と乖離しない
- あわせて `openfisca_japan/variables/` 配下の `# TODO:` コメントを抽出し
  `docs/_data/todos.yml` に書き出す（[未実装・簡略化の一覧](./todos.md)のデータ）
  - `ast` でクラスの行範囲を取得し、TODO を囲む Variable に紐付けている。
    どの Variable にも属さない TODO はファイル単位として扱う
  - TODO 行の直後に続くコメント行は、その TODO の補足として本文に連結する
  - **制度の未実装・簡略化は `# TODO:` で書けば自動的に公開ドキュメントに載る。**
    逆に、利用者に伝える必要がない純粋な実装都合のメモは `# NOTE:` を使う
- 制度一覧は Variable を **制度 / 計算項目 / 入力項目** に分類し、制度ごとに関連する項目をまとめて表示する
  （`docs/_data/institutions.yml`）
  - 制度の最終結果とみなす Variable は、フロントエンドの見積もり結果の定義
    （`dashboard/src/config/app_config.json` の `給付制度` / `貸付制度` / `該当制度`）と、
    命名規則（制度名 = ファイル名、`{制度名}_最大` / `{制度名}_最小`、`{制度名}の対象者がいる`。
    いずれも `entity = 世帯`）から判定する。フロントエンド未対応の制度は「アプリ未掲載」と表示される
  - 制度の結果を含むファイルを1つの制度とみなし、同じファイル内の計算項目・入力項目をその制度に属するものとして扱う。
    どの制度にも属さない項目は「共通の計算項目」「共通の入力項目」に表示される
  - `app_config.json` を変更した場合も `make docs` の再実行が必要（CI の `make check-docs` で検知される）
- `docs/variables.md` / `docs/parameters.md` はこのデータファイルを Liquid で描画するテンプレート。
  ページの見せ方を変えたいときはこちらを編集する（データファイルは編集しない）
- **生成物はコミットする。** GitHub Pages のビルドでは独自プラグインを追加できず、
  ビルド時に生成できないため
- Variable を追加・修正したら `make docs` を実行して差分をコミットする。
  忘れた場合は CI の `make check-docs` が失敗して検知される

#### ドキュメントサイトをローカルで確認する

```bash
make serve-docs      # http://localhost:4000/ で開く（初回はイメージのビルドに数分かかる）
make stop-docs       # 停止
```

- `make docs`（データ生成）も併せて実行されるため、常に最新のソースの内容が表示される
- **`docs/` を編集したら `make stop-docs` → `make serve-docs` で入れ直す。**
  バインドマウント越しではファイル変更が検知されないため `--watch` は効かない（再ビルド自体は1秒程度）
- GitHub Pages はプラグイン・テーマ・既定値を暗黙に有効化しているため、プレビュー用イメージ
  （`Dockerfile_docs`）では GitHub Pages 本体が使う `github-pages` gem をそのまま入れて構成を揃えている
- `docs` サービスは `profiles: [docs]` を指定しているため、通常の `docker compose up` では起動しない

#### テスト条件・結果を記載したCSVファイルから、yamlのテストファイルを自動生成する方法

```bash
cd tools/make_tests
bash generate.sh
```

- 上記コマンドで openfisca_japan/tests/generated 以下にyamlのテストファイルが作成される
  - そのテストファイルを上述の方法でテストする
- 生成ファイルの形式を変えたい場合、新しい制度に対応する場合は `tools/make_tests/mylib/mymodule` 配下の生成スクリプトを修正する

#### Variableの依存関係を確認する方法

```bash
uv run --with graphviz python tools/dependency_graph/dependency.py
```

- 上記コマンドで `tools/dependency_graph/dependency_graph.png` にopenfisca_japan全体のVariableの依存関係図が作成される
  - `A -> B` はVariable `A` の計算式に Variable `B` を使用していることを表す
  - 他のVariableに依存していない場合青色で表示される
- 実行には事前に [Graphviz](https://graphviz.org/) のインストールが必要

```bash
# Ubuntuの場合（Python の graphviz パッケージは上記の `uv run --with graphviz` で入る）
sudo apt install graphviz
sudo apt install xdg-utils

# macOSの場合
brew install graphviz
```

### フロントエンド
- ルートディレクトリで以下コマンドを打ち、フロントエンドとバックエンドのDocker環境を一括で起動する
  - `docker compose up --build`
- `cd dashboard` でdashboardディレクトリにて開発する。
- http://localhost:30000/ をブラウザに打ち込み、ページを確認する。

#### 初回セットアップ（pre-commitフック）

コミット時に [Husky](https://typicode.github.io/husky/) により自動フォーマット（`npm run pretty`）が実行されるようになっています。
新たにクローンした場合、以下のコマンドを一度実行してください。

```bash
# dashboardディレクトリに移動
cd dashboard
npm install
```

- `npm install` 時に `prepare` スクリプトが実行され、Huskyのpre-commitフックが自動でセットアップされます
- このリポジトリは `.git` がルートディレクトリにあるモノレポ構成のため、`dashboard` ディレクトリ単体では `.git` を検出できません。そのため `prepare` スクリプト内で一度ルートディレクトリに移動してからフックを設定しています（詳細は `dashboard/package.json` の `prepare` スクリプト参照）

#### テスト、linter実行

テストの層ごとの役割と、アプリの機能ごとに保証していること・保証していないこと（テストが通っても本番で起こりうること）は [フロントエンドのテストで保証していること](./frontend_test_note.md) にまとめている。バックエンド・道具・契約テストを含む全体の状況と残っていることは [テストの全体の状況と残っていること](./test_note.md) にある。この節には流し方を書く。

```bash
# dashboardディレクトリに移動
cd dashboard

# linter
npm run lint
npm run pretty:check

# formatter (上記でエラーが出た場合に解消)
npm run pretty

# 単体テスト（node・jsdom）
npm run test

# E2E スモークテスト（build 後の preview を自動起動）
npm run build
npm run test:e2e
```

E2E は `dashboard/e2e/` と `dashboard/playwright.config.ts` で管理し、5 つの project（`chromium`・`firefox`・`webkit`・`mobile-safari`（iPhone 13）・`mobile-chromium`（Pixel 7））で実行する。
初回は `dashboard` で `npx playwright install --with-deps chromium firefox webkit` を実行してブラウザーと OS のライブラリを用意する。導入済みの開発コンテナでは再実行は不要。
preview のポート 30000 を空けてから実行する。`webServer` が既存サーバーを再利用せず build 済みの preview を起動・停止するため、開発サーバーの手動起動は不要。
トップの見出しと入口、かんたん・くわしく各 1 本の同意・入力・送信・具体的な結果表示を確認する。
計算 API は `page.route` で `src/mocks/calculate/` の JSON を返し、ブラウザーの日付を `2026-01-15` に固定するため、バックエンドの起動は不要。
戻る操作と API エラーの分岐は画面のテストで確認する。Playwright のコンポーネントテストは使わない。
E2E の安定性を確認するときは `npm run test:e2e` を続けて 2 回実行する。失敗時の trace は `tmp/playwright/test-results/`（リポジトリルートからの相対パス）に残る。

#### テストを足すときに、テストのレポートの定義で直すこと

テストのレポートの定義は `tools/test_report/viewpoints.yaml` にある。テストを足す・名前を変える・消すときは、次の表で直すところを確かめる。上流の CI はレポートも道具の pytest も流さないため、直し忘れても PR は止まらない。`viewpoints.yaml` の形（キー・必須の項目・型）は、`report.py` が読んだ直後に `jsonschema` で `viewpoints.schema.json` を当てて確かめ、誤りをキーの道すじつきで出して止まる（`make install` で入る）。

| する作業 | 直すところ | 直さないと |
| --- | --- | --- |
| 既にあるファイルにテストを足す | 宣言にタグを書く（Vitest は `{ tags: ['input:empty'] }`、Playwright は `{ tag: ['@input:empty'] }`、story は `tags`）。`classification_rules` で分類しているファイルは、規則に合う名前ならタグは要らない | タグも規則もないテスト、またはタグが対象の期待する条件に合わないテストは「未分類」に出る。エラーにはならない |
| 新しいテストのファイルを足す | `bindings` にファイルと対象を書く。`test_descriptions` は任意 | 対象に結び付かず、テストが「未分類」に出る（状態機械の質問と E2E の端末は書かなくても結ぶ）。説明がなければ「説明のないファイル」に出る。どちらもエラーにはならない |
| 新しい観点・条件を使う | `viewpoints` に足し、`--write-tags` で `dashboard/testReportTags.ts` を作り直す | 知らないタグ、または YAML と `testReportTags.ts` の食い違いとして `make test-report` がエラーで止まる |
| テストのファイルの名前を変える・消す | `bindings`・`classification_rules`・`test_descriptions`・`features` の古いパス | `bindings`・`classification_rules` が古いと `make test-report` が、`test_descriptions`・`features` が古いと `--write-test-note` がエラーで止まる |
| 機能ごとの文書（[フロントエンドのテストで保証していること](./frontend_test_note.md)）に載せる | `features` の `files` と `test_descriptions` を書き、`--write-test-note` で作り直す | 説明のない根拠のファイル、機能に置いていない説明はエラーで止まる。作り直さないと `python -m pytest tools/test_report` が失敗する |

直したら、リポジトリのルートで次を手で実行し、`tmp/test-report/frontend.md` の未分類のテストと説明のないファイルを確かめる。`python -m pytest tools/test_report` の結果は pull request の本文に書く。

```bash
python tools/test_report/report.py --write-tags       # 観点・条件を足したとき（続けて dashboard で npx prettier --write testReportTags.ts）
python tools/test_report/report.py --write-test-note  # features・test_descriptions を直したとき
make test-report
python -m pytest tools/test_report
```

書き方の詳細は `tools/test_report/README.md` の「タグと分類の正本」「対象と期待する条件の編集」「`viewpoints.yaml` の構成」の節にある。

テストの種類の選び方からタグ、この表の直し、質問を足すときのテスト、書いたあとの検査までの順は、skill の [`frontend-test`](../.agents/skills/frontend-test/SKILL.md)（`/frontend-test`）にまとめている。

#### テストの網羅率

`dashboard` で既存のテストスクリプトに `--coverage` を渡す。通常のテスト実行では網羅率を計測しない。
`@vitest/coverage-v8` は Vitest と同じ版を使い、ブラウザー側は Chromium で計測する。

```bash
# node・jsdom の単体テスト
npm run test:unit -- --coverage
# story と Browser Mode をまとめて計測
npm run test:ui -- --coverage
```

単体テストは `coverage/unit/`、story と Browser Mode の合算は `coverage/ui/` に出力する。
それぞれ端末のファイル別一覧、`index.html`（未実行行・分岐）、`coverage-summary.json`（ファイル別の Statements・Branches・Functions・Lines）を生成する。
`dashboard/.gitignore` の `/coverage` で生成物を除外している。各実行は自分の出力先を消して作り直すため、前回の結果と混ざらない。

両設定とも `src/**/*.{ts,tsx}` を対象とし、テストが一度も読み込まない実装も 0% として含める。
型宣言、`*.test.*`・`*.spec.*`・`*.stories.*`、`src/mocks/`、`src/testSetup.ts`、`*TestUtils.*` はテスト用のコードなので除外する。
設定データを含む実装の TypeScript は対象に残し、JSON・CSS・画像、`e2e/` や `.storybook/` の補助コードは対象に含めない。
unit と UI は同じ対象を別々に測った値であり、両者の百分率は足さない。E2E の網羅率はここには含まれない。

story と Browser Mode の寄与を分けて調べる場合は、出力先も分けて上書きを防ぐ。

```bash
npm run test:stories -- --coverage --coverage.reportsDirectory=coverage/stories
npm run test:browser -- --coverage --coverage.reportsDirectory=coverage/browser
```

数値はテスト追加先を探すために使う。網羅率の閾値や CI での強制は設定していない。
未実行行・分岐と既存テストの操作・期待値を照合し、表示しただけで検証していない操作や異常系も確認する。

#### 画面の画像・ARIA スナップショットの比較

`dashboard/playwright.visual.config.ts` は通常の E2E と独立している。
トップ、同意モーダル、かんたん見積もりの住所・年収・配偶者、くわしく見積もりの住所、結果4種（給付だけ・貸付だけ・両方・対象なし）、API 500、404、地震被災者支援の最初の質問の13画面を、PC（1280×800）とスマートフォン（390×844）で確認する。各ケースで全ページの画像を `toHaveScreenshot`、body の見出し・ボタン・ラベル・文字を `toMatchAriaSnapshot` で比較する。

撮影と比較には、ともに `mcr.microsoft.com/playwright:v1.64.1-noble` の Chromium と `@playwright/test` 1.64.1 を使う。Docker Desktop などを起動し、`dashboard` で次を実行する。ホストで直接実行する場合も、ホストの Docker を共有する devcontainer（docker-outside-of-docker）内で実行する場合も、同じコマンドを使える。実行する環境に Docker CLI・Git・tar が必要。

```bash
# 更新前 develop（6e5a6c6）のソースを build して、初回の期待値を撮影する
bash e2e/visual/docker.sh capture
# 現在のソースを build して、保存済みの期待値と比較する
bash e2e/visual/docker.sh compare
# ブラウザーを起動せず、13画面 × 2 = 26件を確認する
npx playwright test --config playwright.visual.config.ts --list
```

capture は指定した commit の `dashboard` を `git archive` で取り出し、コンテナの一時ディレクトリで、その commit の lockfile により `npm ci` と `npm run build` を行う。その古い build の出力だけを preview で配信し、現在のテストコードで撮影する。初回の期待値を更新後の build から作らないこと。ローカルの未commitのアプリ変更も撮影に混入しない。compare は現在の作業ツリーを build して配信する。commit 前の画面変更も確認できるよう、未commit・未追跡のファイルと保存済みの期待値も渡す。

スクリプトは bind mount を使わず、`node_modules`・`dist`・`tmp` を除いた現在の `dashboard` と、capture 時の指定 commit のアーカイブを `docker cp` で渡す。Linux 用の依存と build は使い捨てのコンテナ内に置き、ホストの `node_modules` や `dist` は使わず書き換えない。capture が成功すると、撮影した期待値と完全な commit 値を記録した `source.json` を `dashboard/e2e/visual/snapshots/` に戻す。初回のイメージ取得と依存のインストールにはネットワークが必要。

実行環境は `linux/amd64` に固定する。日時は `2026-01-15T12:00:00+09:00`、locale は `ja-JP`、timezone は `Asia/Tokyo`、`deviceScaleFactor` は1、`reducedMotion` は `reduce`。アニメーション・transition・caret を止め、通信の完了とフォントの準備後400ms待つ。Google Fonts・Analytics・Tag Manager は遮断する。計算 API は `src/mocks/calculate/*.response.json` の固定応答（エラーは HTTP 500）に置き換え、結果遷移後800ms待つ。

期待値は `dashboard/e2e/visual/snapshots/{desktop,mobile}/` の PNG と `.aria.yml`（計52ファイル）、出典は `snapshots/source.json` に保存する。OS・ブラウザー・フォントを Docker で固定するため、`snapshotPathTemplate` の名前に OS を含めない。画素差の許容は `threshold: 0`・`maxDiffPixels: 0`、ARIA の子要素は `deep-equal` で比較する。期待値のない compare は保存先と撮影コマンドを示して失敗し、自動で期待値を追加しない。

初回は `6e5a6c6` から撮った期待値と出典をレビューしてPRに含め、更新後のブランチで compare が通ることを確認する。意図した見た目の変更を含む次のPRでは、アプリ変更を commit した後、`bash e2e/visual/docker.sh capture <変更のcommit>` で期待値を撮り直す。撮影後に compare を実行し、PNG と ARIA の差分および `source.json` の出典をコード変更と一緒にレビューする。説明できない差に合わせて期待値を更新したり、許容値を引き上げたりしない。

失敗時の expected・actual・diff 画像、ARIA の差分と trace は、リポジトリルートの `tmp/playwright-visual/test-results/` と HTML report の `tmp/playwright-visual/report/` で確認する。スクリプトはテストが失敗した場合も結果を `docker cp` で回収し、その終了コードを返す。結果は実行のたびに置き換え、コンテナは成功・失敗にかかわらず削除する。回収したファイルの所有者は、スクリプトを実行したユーザーになる。

#### フロントエンドのテストの分担

| 層           | 確認する内容                                           | 方法                                           |
| ------------ | ------------------------------------------------------ | ---------------------------------------------- |
| ロジック     | 状態・変換・入力の検証など                             | Vitest の node 環境                            |
| 単体の画面   | 数値入力の境界値・日付による学年変換・API hook         | Vitest の jsdom 環境                           |
| story        | 質問の選択操作と復元・結果表示・エラーと戻る導線・a11y | Storybook と addon-vitest、Playwright Chromium |
| Browser Mode | story を必要としない実際のキーボードやフォーカスの検査 | vitest-browser-react、Playwright Chromium      |
| API          | API の応答による表示                                   | MSW 2 の共通 handler                           |
| 導線         | 主要な画面遷移と一連の操作                             | Playwright E2E のスモーク                      |

`dashboard` で以下を実行する。ブラウザーの検査には、Playwright と同じ版の Chromium と OS ライブラリが必要。初回は `npx playwright install --with-deps chromium` で用意する。

```bash
# node・jsdom の単体テスト。従来の npm run test も同じ対象
npx vitest run --project unit
# story の play 関数と a11y の検査
npx vitest run --config vitest.browser.config.mts --project storybook
# story にしない Browser Mode の検査
npx vitest run --config vitest.browser.config.mts --project browser
# story と Browser Mode をまとめて検査
npx vitest run --config vitest.browser.config.mts
# 対話的な Storybook（http://localhost:6006）
npx storybook dev -p 6006
# Storybook の静的ビルド（storybook-static/）
npx storybook build
```

既存の Vite 設定には `unit` project、`vitest.browser.config.mts` には `storybook` と `browser` projects を定義する。単体テストの node 用 MSW setup はブラウザーには読み込まない。`*.browser.test.tsx` は単体テストから除外する。

ブラウザー設定は `browser()` で project ごとに新しく生成する。Vitest はブラウザーの instance に名前を書き込むため、同じ設定オブジェクトを複数の project で共有すると、Chromium の project 名が重複して起動に失敗する。

#### story の追加と検査

コンポーネントの隣に `*.stories.tsx` を置き、CSF 3 の named export でケースを定義する。`questionTemplates.stories.tsx`、`result.stories.tsx`、`errors.stories.tsx` が実例である。

- 質問の描画には `src/components/questions/template/questionTemplateTestUtils.tsx` の `TestProviders` と固定データを使う。各 mount が ChakraProvider と新しい RecoilRoot を持つ。`QuestionValidity` で回答の有効性を観測する。
- `play` では `storybook/test` の `expect`・`userEvent`・`fn` を使い、`canvas` 内の要素を取得する。ボタンの選択色を調べる場合は hover を外し、実際の computed style を検査する。
- 結果には `src/mocks/resultTestUtils.tsx` の `ResultTestPage` を使う。固定日の Recoil 状態と複製したリクエストを設定し、MemoryRouter で遷移先を観測できる。エラー単体には `ErrorTestPage` を使う。
- API 応答は `parameters.msw.handlers` に `src/mocks/handlers.ts` の handler を指定する。`fetch` の直接置換や別の固定応答を追加しない。例: `parameters: { msw: { handlers: [calculateSuccessHandler('none')] } }`。
- `.storybook/preview.ts` が `msw-storybook-addon/csf3` の `mswLoader` を通じて worker を開始し、story ごとに handler をリセットする。未定義の `/calculate` はエラーにし、静的ファイルは通す。Service Worker は `.storybook/public/` だけから配信するため、通常のアプリの build には含まれない。MSW を更新した際は `node_modules/msw/lib/mockServiceWorker.js` を同じ場所へコピーし直す。
- story にする必要がないブラウザー操作は `*.browser.test.tsx` に置き、`vitest-browser-react` の `render` と `vitest/browser` の locator・実キーボードを使う。年齢入力の ArrowDown とフォーカスの検査を実例としている。

a11y addon は全 story で自動実行する。現在は違反を別途直すため `parameters.a11y.test: 'todo'` とし、警告として報告する。検査を無効化する `off` は使わない。Storybook の Accessibility パネルとテストレポートで、story 名・axe の rule ID・重大度・対象要素を確認し、修正を別途追跡する。エラーから移動する story とは別に、エラーを表示したままにする story も置き、a11y の対象が遷移後の画面だけにならないようにする。

画面の同じ確認を jsdom と story の両方に追加しない。数値の正規化・境界値や学年の暦依存は jsdom に残し、ネイティブの選択操作・computed style・フォーカスはブラウザーで確認する。story でのスクリーンショット比較と Chromatic は使わない。画面全体の比較は専用の Playwright 設定で行う。

#### 計算 API の固定データと再記録

結果・エラー画面は story と Chromium で確認し、`fetch` を直接置き換えず MSW 2 系で `/calculate` の HTTP 応答を差し替える。
共通の `dashboard/src/mocks/handlers.ts` は正常応答の `calculateSuccessHandler`（`benefit-only`・`loan-only`・`both`・`none`）と、HTTP 500・通信失敗の `calculateFailureHandlers` を提供する。Storybook でも同じ handlers を利用できる。
Vitest の `src/testSetup.ts` から node 用の `src/mocks/server.ts` を起動し、未定義の通信をエラーにして、テストごとに応答の上書きをリセットする。
描画には質問テンプレートと共通の `TestProviders` を使い、結果・エラー画面では `src/mocks/resultTestUtils.tsx` で Router と固定日の Recoil 状態を加える。API hook の単体テストだけは jsdom と node 用 MSW を使う。

`dashboard/src/mocks/calculate/` に、4 ケースそれぞれの POST 本文（`*.request.json`）と応答（`*.response.json`）を置く。
日付は `2026-01-15` に固定し、依頼する計算結果はリクエスト側で `null` にする。応答は、`*.request.json` を本物の `/calculate` に送った結果から `make calculate-mocks` で作ったデータである（2026 年 12 月 2 日の時点で、4 組とも本物と同じ）。制度の適格性・金額の正しさの根拠ではない（金額の正しさはバックエンドの YAML のテストが確かめる）。
給付は月額の確定値と最小〜最大、貸付は月額と一時金、対象なしはすべて 0 とし、世帯員・居住地などの入力を応答にも残している。

固定データは、リポジトリのルートの make の target で、サーバーを起動せずに OpenFisca の Web API（`create_app`）に照らす。どれも `make install` 済みの環境で流す。

```bash
# 仕様だけ: 8 つの JSON を /spec の SituationInput・SituationOutput と照らす（/calculate は呼ばない）
make check-calculate-mocks-spec
# 仕様と本物: そのうえで *.request.json を /calculate に送り、*.response.json との差を場所と値つきで出す（書き直さない）
make check-calculate-mocks
# 本物の結果で *.response.json を書き直す
make calculate-mocks
```

`make check-calculate-mocks` は本物との差を失敗にする。制度の変更などで本物の結果が変わったら `make calculate-mocks` で書き直し、`dashboard` で `npm run test`、`npm run test:ui`、`npm run build`、`npm run test:e2e`、`npm run lint`、`npm run pretty:check` を流して、金額を含むボタンの名前の期待値（E2E・story・Browser Mode）と、見た目の比較の期待値（`e2e/visual/docker.sh`）を直す。
ボタンの金額は、結果の画面と同じく円を 0.1 万円で切り捨てて求める（例: 46,680 円 → `4.6 万円/月`、最小と最大が違えば `1.1~4.6 万円/月`、貸付は `~10 万円` の形）。
書き直すと表示のケースが変わることがある。`both` の児童扶養手当は最小と最大が同じため幅のある表示が出ず、幅のある表示は結果の詳細の story が自前のデータで確かめる。
すぐに作り直せない差だけは、`tests/contract/test_calculate_mocks_real.py` の `KNOWN` に理由つきで記録する（差があっても失敗にせず、差がなくなると失敗して知らせる）。

#### 質問を足したとき

契約テスト（中身は [テストの全体の状況と残っていること](./test_note.md#契約テストフロントエンドとバックエンドの突き合わせ) の「契約テスト」の節）の側は、質問を足しても手で直すものはない。
`make contract-households` は、条件の表の 32 の組み合わせの流れから、質問ごとに答えを型ごとの代表の答えに 1 つずつ差し替え、状態機械で結果まで進めた世帯の JSON（`dashboard/contract/answers/`、一覧は `answers.json`）を作る。
新しい質問もこれに入り、`make test-contract` がその世帯の JSON をバックエンドが受け付けるかを確かめる。
条件の表の行からの答え（`dashboard/contract/householdFlow.ts` の `answerFor`）で決めていない質問には、代表の答え（`dashboard/contract/representatives.ts`）の先頭（はい/いいえは「いいえ」、複数選択は「選ばない」）を答える。

人が書き足すのは、要件から期待値を書くテストである。
契約テストは送る答えを実装（状態機械と質問の定義）から作るため、聞くべき質問を飛ばす、答えを別の変数に入れる、といった誤りは見つけない。

- フロントエンドの単体テスト（`dashboard/src/state/convert.test.ts`）に、新しい答えから作る世帯の JSON の期待値を書く
- 状態機械のテスト（`dashboard/src/state/questionState.test.ts`・`questionState.model.test.ts`）を直す（「一問一答の状態追加」の「質問を足すときのテスト」）

条件の表の条件と水準（`dashboard/contract/conditions.ts` の `factors`）と起こりえない組み合わせ（`constraints`）を見直すのは、制度の境目になる新しい条件（年齢・収入の境目など）をほかの条件と組み合わせて確かめたいときと、次のときである。
直したら `householdFlow.ts` の `answerFor` にその条件の答えを書く。

| きっかけ | 見直すもの | 気づき方 |
| --- | --- | --- |
| 地域を限った制度が足された | `factors` の居住地の水準 | 自動では気づかない。答えを差し替えた世帯も条件の表の行と同じ居住地を使うため、その地域の流れは水準を足さないとできない |
| 質問の流れが変わって、起こりえない組み合わせが変わった | `constraints` と `answerFor` | 条件の表の各行で水準と実際に聞かれた質問を比べるテスト（`contract.test.ts` の「条件の水準は、実際に聞かれた質問と合う」）が、行・条件・水準つきで失敗する |
| 見積もりのモードが増えた | `factors` のモードの水準と、`constraints` | 自動では気づかない。そのモードにしかない質問があれば、着かない質問として失敗する |
| 答えを 2 つ以上そろえないと着かない質問ができた | `factors`（その答えの組を表す水準）と `answerFor` | 着かない質問として、質問の名前つきで失敗する（下の段落） |

質問を足すだけのとき（ほかの答えを 1 つ差し替えれば着くとき）と、制度の金額や計算式が変わったときは、見直さなくてよい。
金額や計算式の正しさは、契約テストではなくバックエンドの YAML のテストが確かめる。

足したら、リポジトリのルートで次を流し、`dashboard/contract/` にできたものをコミットする。

```bash
# 世帯の JSON・答えを差し替えた世帯の JSON・変数の名前の一覧を作り直す
make contract-households
# 作り直した結果がコミットしたものと同じかを確かめる
make check-contract-households
# 世帯の JSON を /calculate に送り、/spec の仕様に照らす
make test-contract
```

新しい質問に、どの流れからも着かないとき（条件の表の行と、答えを 1 つ差し替えた流れのどれもその質問を聞かないとき）は、`make contract-households` と `make check-contract-households` が質問の名前つきで失敗する。
その質問に着く条件（モード・世帯の型など）の水準を `factors` に足し、`answerFor` にその水準の答えを書く。

#### 一問一答の状態追加

- [XState](https://xstate.js.org/)を使用して各質問間の遷移を定義している
- 追加手順は [フロントエンドへの質問追加](./add_frontend_question.md) 参照
- またはskills `/add-question` でLLMによる自動作成も可能
  - 例: `/add-question 年金の額を聞く質問を年収の後に追加してください。質問名「年金」`
- 質問を足すときのテスト
  - `dashboard/src/state/questionState.test.ts` には、行き先のテスト（名前が `<世帯員>: <質問>: 次の質問が「…」`、または世帯員の切り替えや結果へ移るもの）だけを書く。`skipUntil` 系のヘルパー関数に新しい質問のステップを足し、遷移先が変わったテストを直す
  - 答えた値の保存と、次へ進んでから戻る動きは、`dashboard/src/state/questionState.model.test.ts`（道すじのテスト）がすべての状態で確かめるため、質問ごとには書かない。新しい質問は、そのモードの `reachable` と、`tools/test_report/viewpoints.yaml` の道すじのテストの `bindings` に足す
  - 契約テストの入力は作り直してコミットする（[質問を足したとき](#質問を足したとき)）
- 設計
  - 各状態が各質問に対応
  - context中の状態と同じ名前のキーに、ユーザーがその質問へ回答した内容を保存
  - 質問形式（金額、yes/no、選択肢等）ごとに異なる型のcontextで表現
  - contextの各質問回答は世帯員ごとに構造化（`context[質問名][あなた | 配偶者 | 子ども | 親][i人目]` の形式）
  - contextの `currentMember` を切り替えることで、質問対象の世帯員を切り替え
    - 当該世帯員の最後の質問で `changeTo{世帯員}` というダミー状態に遷移し世帯員が切り替わる
      - 世帯員の順番は `あなた -> 配偶者 -> 子ども（1人目）-> ... -> 子ども（n人目） 親(1人目) -> ... -> 親（n人目）`
  - 前の質問に戻るための状態遷移を `history` というダミー状態で実現
    - 参考: [XStateで「前の状態に戻る」を実装したい](https://qiita.com/Syuparn/items/1606c5beeda5519cae62)

### 制度追加の流れ（バックエンド、フロントエンド開発の連携）

- 1. 制度に必要な世帯、世帯員情報の洗い出し
- 2. 制度情報の入力、出力の決定
  - ※フロントエンドの仕様上、`見積もり結果`に表示する制度は世帯単位で算出する必要がある（個人に支給される支援であっても）
  - 必要情報が多くフォームの入力負荷が高い場合、一部入力を省く代わりに幅のある結果（最大、最小）を返す選択肢もある
- 3. バックエンド側で制度に対応するVariableを実装
  - ※制度のVariableは`entity = 世帯`にする必要がある（フロントエンド側の制約）
  - 結果に幅がある場合、Variable名を`{制度名}_最大`, `{制度名}_最小`とする
  - 必要があれば依存する計算式を別Variableに実装（こちらは個人単位でもよい）
    - 別のVariableから計算できない場合、ユーザーから受け取る必要があるためフロントエンド側にフォーム追加が必要
- 4. フロントエンド側でフォームを実装
  - ※バックエンド側で制度に対応するVariableが未定義の場合APIがエラーを返す
    - フロントエンド側を先行開発したい場合はバックエンド側に空のVariableを実装しておく
  - フォームの入力情報を `household` に設定することでバックエンドへのリクエストに含める
    - リクエスト形式はバックエンド側のユニットテスト（yamlファイル）の`input.世帯`, `input.世帯員` の形式を参照
      - `./openfisca_japan/tests/`
    - 見積もり結果に制度を表示するには `dashboard/src/config/app_config.json` への追加が必要

## デプロイ方法

### 新バージョンのリリース

- 以下の内容を `develop` ブランチへマージ
  - `docs/change_log.md` の更新
  - バックエンド `OpenFisca-Japan` パッケージのバージョン表記の更新
    - `pyproject.toml` の `version`
    - `uv.lock`（`pyproject.toml` を変更後に `uv lock` を実行して更新する）
  - (必要であれば) `README.md` の概要に対応制度追加
- [開発版のページ](https://develop.openfisca-japan.pages.dev/)で見積もり結果が正常に表示されることを確認
- developブランチからmainブランチへのPR作成、マージ。それによりGithub Actionsにより自動でPyPIにパッケージがアップロードされる。
- [本番のページ](https://shien-yadokari.proj-inclusive.org/)で見積もり結果が正常に表示されることを確認
  - mainブランチマージ後1分程度切り替わりのためバックエンドの404エラーが発生する可能性あり
- TagとReleaseの作成
  - `Releases` -> `Draft a new release` を選択
  - `Choose a tag` へリリースしたいバージョンを入力し `Create a new tag`
  - タイトルにバージョン、本文にリリースの概要を記載し `Publish release`

### バックエンド（OpenFisca Python APIサーバー）

#### 自動build, deploy
以下より、バックエンド・フロントエンドともにmain, developブランチが独立した環境で自動ビルド・デプロイされる。
- Google CloudのCloud Buildにより、mainブランチ、developブランチにpull (push) されたとき、それぞれ`./cloudbuild.yaml`, `./cloudbuild-dev.yaml`をもとに`./Dockerfile_cloud`のイメージがビルドされ、Cloud Runにより異なるURLでdeployされる。
- Cloudflare Pagesの環境変数をmainブランチとdevelopブランチで変えることで、それぞれ上記の個別のバックエンドAPIにPOSTする。

#### ローカルでdockerイメージを作りcloud runにデプロイする（参考）
- `docker build -t gcr.io/openfisca-shibuya/openfisca-shibuya-deploy-test -f Dockerfile_cloud --platform amd64 .`
  - M1 Macの場合、`--platform amd64`が必要
- `docker push gcr.io/openfisca-shibuya/openfisca-shibuya-deploy-test:latest`
  - でGCPのcontainer registoryに保存される
- Cloud Runでアップしたdocker imageを選択してデプロイする
- Makefile内の環境変数は`$hoge`では認識されない。他の記載方法がある？

### フロントエンド
- Cloudflare Pagesでmainブランチ、developブランチにpull (push)時にbuild, deployされる。

- developブランチのデプロイURLは[https://develop.openfisca-japan.pages.dev/](https://develop.openfisca-japan.pages.dev/)

## TroubleShooting

### Frontend

- When `npm ci` in `dashboard/Dockerfile`, this error happened and docker image can't be made.

  ```
  npm verb cli /usr/local/bin/node /usr/local/bin/npm
  npm info using npm@9.6.7
  npm info using node@v18.17.0
  npm verb cache could not create cache: Error: ENOENT: no such file or directory, mkdir '/home/user/.npm'
  npm verb logfile could not create logs-dir: Error: ENOENT: no such file or directory, mkdir '/home/user/.npm'
  npm verb title npm ci
  npm verb argv "ci" "--loglevel" "verbose"
  npm verb logfile logs-max:10 dir:/home/user/.npm/_logs/2023-07-29T13_01_14_844Z-
  npm verb logfile could not be created: Error: ENOENT: no such file or directory, open '/home/user/.npm/_logs/2023-07-29T13_01_14_844Z-debug-0.log'
  npm verb logfile no logfile created
  npm verb stack Error: ENOENT: no such file or directory, mkdir '/app/node_modules'
  npm verb cwd /app
  npm verb Linux 5.10.104-linuxkit
  npm verb node v18.17.0
  npm verb npm  v9.6.7
  npm ERR! code ENOENT
  npm ERR! syscall mkdir
  npm ERR! path /app/node_modules
  npm ERR! errno -2
  npm ERR! enoent ENOENT: no such file or directory, mkdir '/app/node_modules'
  npm ERR! enoent This is related to npm not being able to find a file.
  npm ERR! enoent 
  npm verb exit -2
  npm verb unfinished npm timer reify 1690635675079
  npm verb unfinished npm timer reify:createSparse 1690635675086
  npm verb code -2

  npm ERR! Log files were not written due to an error writing to the directory: /home/user/.npm/_logs
  npm ERR! You can rerun the command with `--loglevel=verbose` to see the logs in your terminal
  ```

  This error is resolved by add `npm cache clean --force` by root user in Dockerfile.

  The cause is not unknown.   
  It is also unknown whether this error occurs only on the one local PC or in any environment.  
  In Netlify depoloy environment, the error is probably not occured.  
  The error may have happened when the node:18-bullseye docker image went up from 18.16 to 18.17, but same error occured when reversion back to 16. 

### Backend

- (for Windows) 環境変数を利用して Python に UTF-8 を強制させる  
Unicode Decoding Error が起きるときもこちらの通りにしてください。
Powershell を起動し以下のコマンドを入力して下さい。

  ```powershell
  $env:PYTHONUTF8=1
  ```

- インストールされているPythonのバージョンが、OpenFiscaで使用しているものと異なる
Dockerコンテナは正常動作するのにエディタ上構文エラーが表示される場合、ローカルにインストールしているPythonがOpenFiscaが要求するバージョンと異なる可能性があります。
`make install`（`uv sync`）で作られる `.venv` には `.python-version` に記載されているバージョンの Python が使われるため、
エディタの Python インタープリターに `.venv/bin/python` を選択してください。

- `make build` 時に `ERROR: Failed building wheel for numpy` というエラーで失敗する
古いバージョンのPython、OpenFiscaでビルドした生成物が残っていてエラーが発生している可能性があります。以下を試してみてください。
  - (OpenFiscaコンテナ内で作業している場合) `docker compose down` して再度 `docker compose up -d --build`
  - `dist` ディレクトリの中身を削除して再度 `make build`
- PR作成時に、GitHub actionsの `make check-style` で失敗する
  - linterの指示に従ってソースコードを整形してください
  - `複数世帯の場合に正しく計算できないため...` というエラーが出た場合、[複数世帯に対応した実装方法](./about_openfisca.md#複数世帯に対応した実装方法) を参考に実装を修正してください
    - linterの誤検知への対処等で指摘を意図的に無視したい場合はコメント `# noqa: {ルール名}` を記載
