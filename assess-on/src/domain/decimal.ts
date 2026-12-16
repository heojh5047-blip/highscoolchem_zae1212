import DecimalBase from 'decimal.js';

/**
 * ASSESS-ON 전용 Decimal. 중간 계산은 반올림하지 않고(정밀도 40자리),
 * 화면 표시 때만 소수 둘째 자리 HALF_UP(77.525 → 77.53)으로 반올림한다.
 */
export const Dec = DecimalBase.clone({ precision: 40, rounding: DecimalBase.ROUND_HALF_UP });
export type Dec = InstanceType<typeof Dec>;

export const ZERO = new Dec(0);
export const HUNDRED = new Dec(100);

/** 표시용 소수 둘째 자리 문자열. 계산에 다시 쓰지 않는다. */
export function fmt2(x: Dec | null | undefined): string {
  if (x === null || x === undefined) return '';
  return x.toDecimalPlaces(2, Dec.ROUND_HALF_UP).toFixed(2);
}

/** 학기말 최종값 표시용 정수(소수 첫째 자리에서 HALF_UP). 반올림 전 원시값을 바로 반올림한다. */
export function fmt0(x: Dec | null | undefined): string {
  if (x === null || x === undefined) return '';
  return x.toDecimalPlaces(0, Dec.ROUND_HALF_UP).toFixed(0);
}

/** 사용자가 입력한 숫자 문자열/숫자를 Decimal로. 빈값은 null, 형식 오류는 undefined. */
export function parseDec(v: unknown): Dec | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? new Dec(v) : undefined;
  if (typeof v !== 'string') return undefined;
  const s = v.trim().replace(/,/g, '');
  if (s === '') return null;
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return undefined;
  return new Dec(s);
}

export function sum(xs: Dec[]): Dec {
  return xs.reduce((a, b) => a.plus(b), ZERO);
}
