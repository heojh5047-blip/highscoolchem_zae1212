import { defineConfig } from 'vitest/config';

// 에뮬레이터 권한 테스트: npm run test:rules (firebase emulators:exec가 Database 에뮬레이터를 띄운 뒤 실행)
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20000,
    fileParallelism: false,
  },
});
