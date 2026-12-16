/** 가상 나이스 문항정보표 행 생성기(실제 시험 자료 아님). */
export type Row = (string | number | null)[];

export interface VItem {
  no: number | string | null;
  std: string;
  diff: 'hard' | 'medium' | 'easy' | null | ('hard' | 'medium' | 'easy')[];
  pts: number | string | null;
  answer?: string | number;
}

export interface VOptions {
  subject?: string;
  objective?: VItem[];
  subjective?: VItem[];
  /** 지정한 행 직후에 쪽번호 행을 넣는다(데이터 행 인덱스 기준, 0-based 전체 순번) */
  pageBreakAfter?: number[];
  /** 쪽번호 직후 이어지는 성취기준 텍스트(키: pageBreakAfter 값) */
  continuation?: Record<number, string>;
  totals?: boolean;
  header?: boolean;
}

const COLS = 12;
const blank = (): Row => Array.from({ length: COLS }, () => null);

function itemRow(it: VItem): Row {
  const r = blank();
  r[0] = it.no;
  r[1] = '가상 내용영역';
  r[2] = it.std;
  const ds = Array.isArray(it.diff) ? it.diff : it.diff ? [it.diff] : [];
  for (const d of ds) r[d === 'hard' ? 3 : d === 'medium' ? 4 : 5] = '○';
  r[6] = it.pts;
  r[7] = it.answer ?? 9;
  return r;
}

export function buildNeis(o: VOptions): Row[] {
  const rows: Row[] = [];
  const put = (cells: Record<number, string | number>) => {
    const r = blank();
    for (const [k, v] of Object.entries(cells)) r[Number(k)] = v;
    rows.push(r);
  };
  put({ 0: `( ${o.subject ?? '가상과목'} ) 과목` });
  put({ 8: '계', 9: '부 장', 10: '교 감', 11: '교 장' });
  put({ 0: ' 문  항  정  보  표', 3: '(과목 코드 : 99)' });
  put({ 0: '2026년도 1학기 1차 시험', 1: ' 1학년 ' });
  put({ 0: '고사일시 2026년 4월 1일 1교시', 2: '공동출제자', 3: '가상출제자 (인)' });
  let seq = 0;
  let page = 1;
  const emitSection = (label: string, items: VItem[] | undefined, withHeader: boolean) => {
    if (!items) return;
    put({ 0: label });
    if (withHeader) {
      put({ 0: '문항번호', 1: '내용영역', 2: '성취기준', 3: '난이도', 6: '배점', 7: '정답' });
      put({ 3: '어려움', 4: '보통', 5: '쉬움' });
    }
    for (const it of items) {
      rows.push(itemRow(it));
      if (o.pageBreakAfter?.includes(seq)) {
        put({ 5: page++, 6: '/', 7: 9, 8: '가상고등학교' });
        const cont = o.continuation?.[seq];
        if (cont !== undefined) put({ 2: cont });
      }
      seq++;
    }
  };
  if (o.header !== false && !o.objective) {
    put({ 0: '문항번호', 1: '내용영역', 2: '성취기준', 3: '난이도', 6: '배점', 7: '정답' });
    put({ 3: '어려움', 4: '보통', 5: '쉬움' });
    emitSection('서답형 문항', o.subjective, false);
  } else {
    if (o.objective) emitSection('선택형 문항', o.objective, o.header !== false);
    emitSection('서답형 문항', o.subjective, false);
  }
  if (o.totals) {
    const all = [...(o.objective ?? []), ...(o.subjective ?? [])];
    const count = (d: string) => all.filter((i) => i.diff === d).length;
    const pts = all.reduce((s, i) => s + (typeof i.pts === 'number' ? i.pts : 0), 0);
    put({ 0: '총합계', 3: count('hard'), 4: count('medium'), 5: count('easy'), 6: pts, 7: '-' });
    put({ 0: '비율(%)', 6: 100, 7: '-' });
  }
  return rows;
}
