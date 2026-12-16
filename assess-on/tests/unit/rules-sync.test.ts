import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error 생성기는 JS 모듈
import { RULES_JSON } from '../../tools/rules/build-rules.mjs';

describe('database.rules.json', () => {
  it('생성기 결과와 같다(직접 수정 금지: npm run rules:build)', () => {
    expect(readFileSync(resolve(__dirname, '../../database.rules.json'), 'utf8')).toBe(RULES_JSON);
  });
  it('최상위는 기본 거부', () => {
    const r = JSON.parse(RULES_JSON).rules;
    expect(r['.read']).toBe(false);
    expect(r['.write']).toBe(false);
  });
});
