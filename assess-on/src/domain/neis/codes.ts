/**
 * 성취기준 코드 추출.
 * - 2단 코드: [12화학02-03], [12대수01-01]
 * - 3단 코드(공통과목): [10통과1-01-01], [10공국1-01-01]
 * - 추출 원문/PDF 변환 과정의 공백([12 화학02-03 ])도 허용하고 정규화한다.
 */

const CODE_RE =
  /\[\s*(\d{1,2})\s*([가-힣A-Za-zⅠ-Ⅹ·]+(?:\s*(?:[0-9Ⅰ-Ⅹ]+|I{1,3})\s*-)?)\s*(\d{2})\s*-\s*(\d{2})\s*\]/g;

const LATIN_ROMAN: Record<string, string> = { I: 'Ⅰ', II: 'Ⅱ', III: 'Ⅲ' };

export interface StandardSegment {
  code: string;
  /** 코드 뒤에 이어지는 원문(다음 코드 직전까지) */
  text: string;
}

/**
 * - 공백 제거
 * - 한글 뒤 라틴 문자 I/II/III(로마 숫자 오기) → Ⅰ/Ⅱ/Ⅲ
 * - 로마 숫자 뒤 '-'(예: [12영Ⅱ-01-01], 고시문 오기) 제거 → [12영Ⅱ01-01]
 *   (3단 코드 [10통과1-01-01]은 숫자 뒤 '-'라서 그대로 둔다)
 */
export function normalizeCode(grade: string, subj: string, a: string, b: string): string {
  const s = subj
    .replace(/\s+/g, '')
    .replace(/(?<=[가-힣])(III|II|I)(?=-|$)/, (m) => LATIN_ROMAN[m]!)
    .replace(/([Ⅰ-Ⅹ])-$/, '$1');
  return `[${grade}${s}${a}-${b}]`;
}

/** 텍스트에서 코드와 코드별 원문 구간을 순서대로 추출(중복 코드는 첫 등장만 유지). */
export function extractStandards(text: string): { segments: StandardSegment[]; preamble: string } {
  const matches: { code: string; start: number; end: number }[] = [];
  CODE_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CODE_RE.exec(text))) {
    matches.push({ code: normalizeCode(m[1]!, m[2]!, m[3]!, m[4]!), start: m.index, end: m.index + m[0].length });
  }
  const seen = new Set<string>();
  const segments: StandardSegment[] = [];
  matches.forEach((x, i) => {
    const next = matches[i + 1];
    const body = text.slice(x.end, next ? next.start : text.length).trim();
    if (seen.has(x.code)) {
      const prev = segments.find((s) => s.code === x.code);
      if (prev && !prev.text && body) prev.text = body;
      return;
    }
    seen.add(x.code);
    segments.push({ code: x.code, text: body });
  });
  const preamble = (matches[0] ? text.slice(0, matches[0].start) : text).trim();
  return { segments, preamble };
}

export function extractCodes(text: string): string[] {
  return extractStandards(text).segments.map((s) => s.code);
}
