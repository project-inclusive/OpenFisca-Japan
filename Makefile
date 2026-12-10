# docs は同名のディレクトリ docs/ が存在するため、宣言しないと
# 「更新済み」と判定されてレシピが実行されない
.PHONY: docs check-docs serve-docs stop-docs

all: clean build test

uninstall:
	pip freeze | grep -v "^-e" | xargs pip uninstall -y

clean:
	rm -rf build dist
	find . -name '*.pyc' -exec rm \{\} \;

deps:
	@# pip install --upgrade pip build twine
	pip install build==0.10.0 twine==4.0.2

install: deps
	@# Install OpenFisca-Extension-Template for development.
	@# `make install` installs the editable version of OpenFisca-Japan.
	@# This allows contributors to test as they code.
	pip install -e '.[dev]' --upgrade --use-deprecated=legacy-resolver

build: deps
	@# Install OpenFisca-Extension-Template for deployment and publishing.
	@# `make build` allows us to be be sure tests are run against the packaged version
	@# of OpenFisca-Extension-Template, the same we put in the hands of users and reusers.
	python -m build
	find dist -name "*.whl" -exec pip install --force-reinstall {}[dev] \;

check-syntax-errors:
	python -m compileall -q .

format-style: encode-jananese-filename
	@# Do not analyse .gitignored files.
	@# `make` needs `$$` to output `$`. Ref: http://stackoverflow.com/questions/2382764.
	autopep8 `git ls-files | grep "\.py$$"`

check-style: encode-jananese-filename
	@# Do not analyse .gitignored files and simulation folder.
	@# `make` needs `$$` to output `$`. Ref: http://stackoverflow.com/questions/2382764.
	flake8 --exclude=simulation/sample.py `git ls-files | grep "\.py$$"`
	@# check variables meet openfisca coding style
	@# `grep` cannot be used here because it ignores Japanese file names.
	ruff check

lint: clean check-syntax-errors check-style

test:
	openfisca test --country-package openfisca_japan openfisca_japan/tests

docs:
	@# 制度(Variable)・パラメータ(Parameter)のメタデータを docs/_data/ に生成する。
	@# 生成物はコミットする(GitHub Pages のビルドではプラグインを追加できないため)。
	python tools/make_docs/make_docs.py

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
	openfisca serve --country-package openfisca_japan --bind 0.0.0.0:50000

serve-dev:
	@# 開発用のホットリロード付きサーバー。
	@# openfisca serve (gunicorn) 自体にはソース監視の仕組みが無いため、watchdog の
	@# watchmedo でプロセスごと監視・自動再起動する。parameters の YAML や assets の CSV も
	@# TaxBenefitSystem のロード時にしか読まれないため、.py と同様に監視対象に含める。
	@# 前提: `make install`（editable install）済みであること。`make build` 済みの環境では
	@# site-packages 側のコピーが import されるため、ソースを編集しても反映されない。
	@# --debug-force-polling: bind mount 上のファイルは inotify が届かない環境があるためポーリングを強制する。
	watchmedo auto-restart \
		--directory=openfisca_japan \
		--recursive \
		--patterns='*.py;*.yaml;*.yml;*.csv' \
		--ignore-patterns='*/tests/*;*/__pycache__/*' \
		--debug-force-polling \
		--debounce-interval=1 \
		--signal=SIGTERM \
		-- openfisca serve --country-package openfisca_japan --bind 0.0.0.0:50000

serve-public:
	openfisca serve --country-package openfisca_japan --bind 0.0.0.0:8080

calc:
	curl -s -X POST -H "Content-Type: application/json" -d @calculate_api_example.json http://localhost:50000/calculate | jq .

encode-jananese-filename:
	@# disable Japanese filename escape (by default Japanese characters are printed as `\346\211\200\345\276\227.py`)
	git config --local core.quotepath false

.PHONY: test-report
# Lists tests without running their bodies. Optional existing JSON results are read separately.
test-report:
	python tools/test_report/report.py $(TEST_REPORT_ARGS)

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
	python -m pytest tests/contract --maxfail=0 --no-showlocals --contract-results tmp/test-report/contract.results.json

.PHONY: check-calculate-mocks-spec check-calculate-mocks calculate-mocks
check-calculate-mocks-spec:
	@# 計算の API のモック（dashboard/src/mocks/calculate/*.json）が、/spec の OpenAPI の仕様に合うかだけを確かめる。
	@# /calculate を呼ばないため速い。合わない点は、ファイルの中の場所つきで失敗にする。
	python -m pytest tests/contract/test_calculate_mocks_spec.py --no-showlocals

check-calculate-mocks: check-calculate-mocks-spec
	@# モックの *.request.json を、サーバーを起動せずに /calculate に送り、*.response.json との差を場所つきで出す（書き直さない）。
	python -m pytest tests/contract/test_calculate_mocks_real.py --no-showlocals -rxf

calculate-mocks:
	@# モックの *.response.json を、*.request.json を /calculate に送った結果で書き直す。
	@# 書き直したら、tests/contract/test_calculate_mocks_real.py の既知の差（KNOWN）から消し、
	@# dashboard で story・Browser Mode・E2E・見た目の比較の期待する金額を直す。
	python -m pytest tests/contract/test_calculate_mocks_real.py --no-showlocals --update-calculate-mocks
