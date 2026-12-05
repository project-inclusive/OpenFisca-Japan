import { defineConfig } from 'vitest/config';

// 契約テストの入力（条件の表・世帯の JSON・変数の名前の一覧）を作り、commit したものと比べる。
// 通常の npm run test には入れない。流し方はリポジトリのルートの Makefile の contract-households にある。
export default defineConfig({
  test: {
    name: 'contract',
    environment: 'node',
    include: ['contract/**/*.test.ts'],
  },
});
