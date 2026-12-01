---
name: frontend-test
description: dashboard（フロントエンド）のテストを足す・直すときの手順。確かめたいことに合うテストの種類と置き場所、観点のタグの付け方、テストのレポートの定義（viewpoints.yaml）の直し方、質問を足すときのテスト、書いたあとに流す検査を順に示す。
---

あなたは `dashboard` のテストを作るのを手伝います。
ユーザーのリクエスト: $ARGUMENTS

細かい規則の正本は次の 2 つです。この skill は順番と入口だけを示すので、書く前に該当の節を Read してください。

- `docs/dev_note.md` の「テストを足すときに、テストのレポートの定義で直すこと」（作業ごとに直すところと、直さないとどうなるか）
- `tools/test_report/README.md` の「`viewpoints.yaml` の構成」「タグと分類の正本」「対象と期待する条件の編集」「機能ごとの説明の文書」「状態機械の分岐と通過の記録」

機能ごとに何を保証しているかは `docs/frontend_test_note.md`、テストの種類ごとの流し方の詳細は `docs/dev_note.md` の「テスト、linter実行」「フロントエンドのテストの分担」「story の追加と検査」「画面の画像・ARIA スナップショットの比較」にあります。

---

## 1. テストの種類を選ぶ

確かめたいことに合う種類を 1 つ選び、同じ確認を二つの種類に重ねて書きません（例: 数値の正規化・境界値は jsdom、ネイティブの選択操作・フォーカスはブラウザー）。パスは `dashboard` から、コマンドは `dashboard` で流します。

| 確かめたいこと                                                                                   | 種類                                                 | 置き場所                                                     | 流し方                                               |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------- |
| 状態・世帯の変換・進捗・共有データなどのロジック                                                 | 単体（node）                                         | `src/**/*.test.ts`                                           | `npm run test:unit`                                  |
| 入力欄の正規化と境界、日付による学年、API の hook                                                | 単体（jsdom）                                        | `src/**/*.test.tsx`（先頭に `// @vitest-environment jsdom`） | `npm run test:unit`                                  |
| 質問ごとの次の質問（行き先）                                                                     | 状態の機械の行き先のテスト                           | `src/state/questionState.test.ts`                            | `npm run test:unit`                                  |
| どの回答の経路でも成り立つ性質（答えた値の保存、次へ進んでから戻る動き、モードごとに行ける質問） | 状態の機械の道すじのテスト                           | `src/state/questionState.model.test.ts`                      | `npm run test:unit`                                  |
| 選択操作と復元、結果とエラーの表示、自動 a11y                                                    | story                                                | コンポーネントの隣の `*.stories.tsx`                         | `npm run test:stories`                               |
| story にしない実ブラウザーの操作（実キーボード・フォーカス・画面幅・状態の機械への配線）         | Browser Mode のコンポーネント                        | `src/**/*.browser.test.tsx`                                  | `npm run test:browser`                               |
| 状態に触れず、画面の操作だけで同意から結果までの流れ                                             | 画面の操作だけで流れを確かめるテスト（Browser Mode） | `src/appFlow.browser.test.tsx`                               | `npm run test:browser`                               |
| ホームと見積もりの固定経路を 5 つのブラウザー・端末で通す                                        | E2E                                                  | `e2e/*.spec.ts`                                              | `npm run build` のあと `npm run test:e2e`            |
| 画面の画像と ARIA スナップショット                                                               | 見た目の比較                                         | `e2e/visual/screens.spec.ts`                                 | `bash e2e/visual/docker.sh compare`（Docker が要る） |

- 計算の API は本物につながず、単体・story・Browser Mode は `src/mocks/handlers.ts` の handler、E2E と見た目の比較は `page.route` で固定の JSON を返します。
- story の描画と固定データは `src/components/questions/template/questionTemplateTestUtils.tsx` と `src/mocks/resultTestUtils.tsx` を使います（`docs/dev_note.md` の「story の追加と検査」）。
- `appFlow.browser.test.tsx` は状態の名前を読まず書かず、画面の操作だけで進めます。状態の機械の中身を確かめたいときは、行き先のテストか道すじのテストに書きます。
- `createActor(questionStateMachine` で状態の機械を動かす unit のテストのファイルを新しく足したときは、`tools/test_report/trace_files.mjs` の `traceTestFiles` にも足します（`python -m pytest tools/test_report` が食い違いを見つけます）。

## 2. 観点のタグを選んで付ける

1. `tools/test_report/viewpoints.yaml` の `viewpoints` から、そのテストが確かめる観点と条件を選びます。タグは `観点:条件` の形（例: `input:empty`）です。条件の意味は観点の `description` にしか書いていません。迷ったら、既にその条件のタグを持つテスト（`grep -rn "'input:invalid'" src` など）にそろえ、ないときは利用者に確かめます。
2. 結び付く対象の期待する条件（`applicability`・`file_cells`）に合うタグを選びます。合わないタグは「未分類」に出ます。既にあるファイルでも、`bindings` が `name` の正規表現で対象を絞っているとき（`questionTemplates.test.tsx` の「年齢」「金額」など）は、テスト名にその語を入れます。入れないと「未分類」に出ます。
3. 宣言に文字列の配列リテラルで直接書きます。`describe` からの継承や変数のタグは読まれません。
   - Vitest: `test('…', { tags: ['input:empty'] }, () => { … })`
   - Playwright: `test('…', { tag: ['@compatibility:smoke'] }, async () => { … })`
   - story: story のオブジェクトに `name` と `tags`
4. `classification_rules` で分類しているファイル（`questionState.test.ts` など）は、規則に合う名前ならタグは要りません。新しい名前の型なら、規則を足すかタグを書きます。
5. 合う観点や条件がないときは `viewpoints` に足し、`python tools/test_report/report.py --write-tags` で `dashboard/testReportTags.ts` を作り直し、`dashboard` で `npx prettier --write testReportTags.ts` を流します。`testReportTags.ts` は生成物なので手で直しません。

## 3. 新しいテストのファイルを足すときに `viewpoints.yaml` に書くこと

| キー                   | 書くこと                                                                                                        | 書かないと                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `bindings`             | `file` と、確かめる対象の `targets`（複数の部品を扱うなら `name` の正規表現で絞る）                             | 対象に結び付かず、テストが「未分類」に出る                                              |
| `test_descriptions`    | `verifies`（確かめていること）と `does_not_verify`（確かめていないこと）                                        | 「説明のないファイル」に出る                                                            |
| `features`             | 説明を書いたファイルを、根拠としてどれかの機能の `files` に置く（品質の観点も確かめるなら `{file, qualities}`） | `test_descriptions` にあるのに機能に置いていないと `--write-test-note` がエラーで止まる |
| `classification_rules` | タグを書かないテストの、ファイルと名前の正規表現と足すタグ（任意）                                              | タグも規則もないテストは「未分類」に出る                                                |

`src/state/questionState.test.ts` のテストは、名前を `: ` で区切った 2 番目の部分が質問名の全文（例: `住宅被害の状況（当てはまるもののうち最も上のものを選んでください）`）と一致するときだけ、`bindings` に書かなくても `question:<質問名>` に結びます。質問名を省くとエラーにならず、レポートに「テストなし」と出るだけです。E2E の project の端末も、書かなくても結びます。ファイルの名前を変える・消すときは、これらのキーの古いパスも直します。

## 4. 質問を足すときのテスト

1. `src/state/questionState.test.ts` には行き先のテストだけを書きます。`skipUntil` に新しい質問のステップを足し、新しい質問の次の質問を確かめるテストを足し、遷移先が変わったテストを直します。
2. 答えた値の保存と、次へ進んでから戻る動きは、道すじのテストがすべての状態で確かめるため、質問ごとには書きません。
3. 新しい質問を、そのモードで行ける質問として次の 2 か所の両方に足します。片方だけだとエラーにならず、レポートに「テストなし」と出るだけなので、必ずそろえます。
   - `src/state/questionState.model.test.ts` の `reachable` の、そのモードの一覧
   - `tools/test_report/viewpoints.yaml` の `bindings` のうち、`file: src/state/questionState.model.test.ts` で `name` がそのモード（例: `'^くわしく見積もり > (次へ進んでから戻ると|答えた値が)'`）の `targets` に `question:<質問名>`
4. `src/state/convert.test.ts` の `defaultContext()` に初期値を足し、`src/state/progress.test.ts` の手で並べたステップに新しい質問のステップを足します。

## 5. 書いたあとに流すこと

1. テストの本体: 書いた種類の流し方（1 の表）と、`dashboard` で `npm run lint`・`npm run pretty:check`。
2. リポジトリのルートで `python tools/test_report/report.py --write-test-note`。`docs/frontend_test_note.md` の生成の区間が作り直されます。区間は手で直しません。
3. リポジトリのルートで `make test-report`。状態の機械のテスト（`tools/test_report/trace_files.mjs` の `traceTestFiles` のファイル）を変えたときは、先に `dashboard` で `npm run test -- --config ../tools/test_report/trace.config.mjs --reporter=json --outputFile=../tmp/test-report/unit.results.json` をファイルを絞らずに流し、遷移の通過の記録を取り直します（`tools/test_report/README.md` の「実行結果と網羅率の追加」）。取り直さないと、`transitions.csv` が「判定不能」になります。`tmp/test-report/frontend.md` で、未分類のテストと説明のないファイルが 0 件であることを確かめます。0 件でなければ 2・3 に戻ります。
4. 道具（`tools/test_report`・`tools/make_docs`）や `viewpoints.yaml` を変えたときは `python -m pytest tools/test_report tools/make_docs`。上流の CI はこれを流さないため、結果を pull request の本文に書きます。
