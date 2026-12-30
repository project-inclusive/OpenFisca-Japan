# docs は同名のディレクトリ docs/ が存在するため、宣言しないと
# 「更新済み」と判定されてレシピが実行されない
.PHONY: docs check-docs serve-docs stop-docs

all: clean build test

# Python の依存は uv で管理する（pyproject.toml / uv.lock）。
# 仮想環境はデフォルトでリポジトリ直下の .venv。Docker / devcontainer では
# 環境変数 UV_PROJECT_ENVIRONMENT で /opt/venv を指す。
# 各ターゲットのコマンドは `uv run --no-sync` で、その時点で仮想環境に入っているもの
# （make install なら editable、make build なら wheel）をそのまま使って実行する。
# （--no-sync を付けないと uv run が editable install に戻してしまい、make build の意味がなくなる）
# watchmedo などの子プロセスにも仮想環境の bin が PATH に入った状態で引き継がれる。
RUN := uv run --no-sync

uninstall:
	@# `uv venv` は UV_PROJECT_ENVIRONMENT を参照しないため、対象の仮想環境を明示的に渡す。
	uv venv --clear "$${UV_PROJECT_ENVIRONMENT:-.venv}"

clean:
	rm -rf build dist
	find . -name '*.pyc' -exec rm \{\} \;

install:
	@# Install OpenFisca-Japan for development.
	@# `make install` installs the editable version of OpenFisca-Japan (with the dev dependency group).
	@# This allows contributors to test as they code.
	uv sync --locked

build:
	@# Install OpenFisca-Japan for deployment and publishing.
	@# `make build` allows us to be be sure tests are run against the packaged version
	@# of OpenFisca-Japan, the same we put in the hands of users and reusers.
	@# 依存は uv.lock どおりに入れ、OpenFisca-Japan 本体は dist/ に作った wheel そのものを入れる。
	@# --clear: 古いバージョンの wheel が dist/ に残っていると、下の dist/*.whl が複数に当たって失敗するため先に消す。
	uv build --clear
	uv sync --locked --no-install-project
	uv pip install --reinstall --no-deps dist/*.whl

check-syntax-errors:
	$(RUN) python -m compileall -q .

format-style: encode-jananese-filename
	@# Do not analyse .gitignored files.
	@# `make` needs `$$` to output `$`. Ref: http://stackoverflow.com/questions/2382764.
	$(RUN) autopep8 `git ls-files | grep "\.py$$"`

check-style: encode-jananese-filename
	@# Do not analyse .gitignored files and simulation folder.
	@# `make` needs `$$` to output `$`. Ref: http://stackoverflow.com/questions/2382764.
	$(RUN) flake8 --exclude=simulation/sample.py `git ls-files | grep "\.py$$"`
	@# check variables meet openfisca coding style
	@# `grep` cannot be used here because it ignores Japanese file names.
	$(RUN) ruff check

lint: clean check-syntax-errors check-style

test:
	$(RUN) openfisca test --country-package openfisca_japan openfisca_japan/tests

docs:
	@# 制度(Variable)・パラメータ(Parameter)のメタデータを docs/_data/ に生成する。
	@# 生成物はコミットする(GitHub Pages のビルドではプラグインを追加できないため)。
	$(RUN) python tools/make_docs/make_docs.py

check-docs: docs
	@# 生成物がソースと乖離していないかを確認する(CI用)。
	git diff --exit-code -- docs/_data

serve-docs: docs
	@# docs/ の Jekyll サイトを http://localhost:4000 でプレビューする。
	@# 初回はイメージのビルドに数分かかる。docs/ を編集したら stop-docs → serve-docs で反映する
	@# (バインドマウント越しではファイル変更が検知されないため --watch は効かない)。
	docker compose --profile docs up -d --build docs
	@echo "http://localhost:4000/ で確認できます (停止: make stop-docs)"

stop-docs:
	docker compose --profile docs down docs

serve-local:
	$(RUN) openfisca serve --country-package openfisca_japan --bind 0.0.0.0:50000

serve-dev:
	@# 開発用のホットリロード付きサーバー。
	@# openfisca serve (gunicorn) 自体にはソース監視の仕組みが無いため、watchdog の
	@# watchmedo でプロセスごと監視・自動再起動する。parameters の YAML や assets の CSV も
	@# TaxBenefitSystem のロード時にしか読まれないため、.py と同様に監視対象に含める。
	@# 前提: `make install`（editable install）済みであること。`make build` 済みの環境では
	@# site-packages 側のコピーが import されるため、ソースを編集しても反映されない。
	@# --debug-force-polling: bind mount 上のファイルは inotify が届かない環境があるためポーリングを強制する。
	$(RUN) watchmedo auto-restart \
		--directory=openfisca_japan \
		--recursive \
		--patterns='*.py;*.yaml;*.yml;*.csv' \
		--ignore-patterns='*/tests/*;*/__pycache__/*' \
		--debug-force-polling \
		--debounce-interval=1 \
		--signal=SIGTERM \
		-- openfisca serve --country-package openfisca_japan --bind 0.0.0.0:50000

serve-public:
	$(RUN) openfisca serve --country-package openfisca_japan --bind 0.0.0.0:8080

calc:
	curl -s -X POST -H "Content-Type: application/json" -d @calculate_api_example.json http://localhost:50000/calculate | jq .

encode-jananese-filename:
	@# disable Japanese filename escape (by default Japanese characters are printed as `\346\211\200\345\276\227.py`)
	git config --local core.quotepath false

.PHONY: test-report
# Lists tests without running their bodies. Optional existing JSON results are read separately.
test-report:
	$(RUN) python tools/test_report/report.py $(TEST_REPORT_ARGS)

.PHONY: contract-households check-contract-households test-contract
contract-households:
	@# 契約テストの条件の表から、フロントエンドの状態機械と変換のコード（src/state/convert.ts）で
	@# 世帯の JSON・質問の答えを差し替えた世帯の JSON・変数の名前の一覧を作り直し、dashboard/contract/ に書く。生成物はコミットする。
	cd dashboard && npx vitest run --config vitest.contract.config.mts --update

check-contract-households:
	@# 作り直した結果が、コミットした dashboard/contract/ のファイルと同じかを確かめる（ないファイルも失敗にする）。
	cd dashboard && CI=true npx vitest run --config vitest.contract.config.mts

test-contract:
	@# dashboard/contract/ の世帯の JSON を、サーバーを起動せずに OpenFisca の /calculate に送り、
	@# 世帯の JSON とその応答を /spec の仕様に照らし、変数の名前を制度の定義と照合する。結果は make test-report の「契約」の節が読む。
	$(RUN) python -m pytest tests/contract --maxfail=0 --no-showlocals --contract-results tmp/test-report/contract.results.json

.PHONY: check-calculate-mocks-spec check-calculate-mocks calculate-mocks
check-calculate-mocks-spec:
	@# 計算の API のモック（dashboard/src/mocks/calculate/*.json）が、/spec の OpenAPI の仕様に合うかだけを確かめる。
	@# /calculate を呼ばないため速い。合わない点は、ファイルの中の場所つきで失敗にする。
	$(RUN) python -m pytest tests/contract/test_calculate_mocks_spec.py --no-showlocals

check-calculate-mocks: check-calculate-mocks-spec
	@# モックの *.request.json を、サーバーを起動せずに /calculate に送り、*.response.json との差を場所つきで出す（書き直さない）。
	$(RUN) python -m pytest tests/contract/test_calculate_mocks_real.py --no-showlocals -rxf

calculate-mocks:
	@# モックの *.response.json を、*.request.json を /calculate に送った結果で書き直す。
	@# 書き直したら、tests/contract/test_calculate_mocks_real.py の既知の差（KNOWN）から消し、
	@# dashboard で story・Browser Mode・E2E・見た目の比較の期待する金額を直す。
	$(RUN) python -m pytest tests/contract/test_calculate_mocks_real.py --no-showlocals --update-calculate-mocks
