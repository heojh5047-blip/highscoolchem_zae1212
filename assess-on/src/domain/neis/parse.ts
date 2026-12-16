import { Dec, sum } from '../decimal';
import type { Cell, SheetGrid } from '../xlsx/reader';
import type { Difficulty, Issue, ItemType } from '../types';
import { DIFFICULTY_LABEL, ITEM_TYPE_LABEL } from '../types';
import { extractCodes } from './codes';

/**
 * 나이스 문항정보표 파서.
 * 수집: 문항 유형·번호·성취기준(코드+원문)·난이도·배점, 화면 확인용 기본 정보(과목·학년도·학기·차수·학년).
 * 수집 금지: 내용영역, 정답(채점기준), 공동출제자, 학교·결재 정보. 해당 열은 읽지 않는다.
 * 시트명·행 번호·문항 수·과목을 고정하지 않고 헤더를 찾아 열을 결정한다.
 */

export interface ParsedItem {
  /** 고유키: 유형+번호 */
  key: string;
  type: ItemType;
  /** 문항번호 표기(보통 정수 문자열) */
  no: string;
  /** 성취기준 원문(페이지 구분으로 나뉜 경우 이어 붙임) */
  standardsText: string;
  codes: string[];
  difficulty: Difficulty | null;
  /** 표시된 난이도 전부(0개/복수 검출용) */
  marks: Difficulty[];
  /** 배점(정규화된 십진 문자열). 누락/비수치면 null */
  points: string | null;
  /** 배점 원문(오류 표시용) */
  pointsRaw: string | null;
  /** 유형 구분 행 없이 추정한 경우 true(교사 확인 필요) */
  typeAssumed?: boolean;
  /** 원본 시트 행(오류 안내용) */
  rows: number[];
}

export interface ParsedMeta {
  subject?: string;
  year?: number;
  semester?: number;
  examRound?: number;
  grade?: number;
  declaredItemCount?: number;
  declaredTotal?: string;
  declaredObjective?: string;
  declaredSubjective?: string;
  /** 총합계 행의 난이도별 문항 수와 배점 합계 */
  summary?: { hard?: number; medium?: number; easy?: number; points?: string };
}

export interface ParseStats {
  sheetName: string;
  pageBreakRows: number[];
  /** 이전 문항 성취기준에 이어 붙인 행 */
  continuationRows: number[];
  /** 무시한 정답 열 값 개수(저장하지 않음) */
  ignoredAnswerCells: number;
  /** 번호만 있고 성취기준·난이도·배점이 모두 빈 행(빈 양식 행) */
  emptyNumberedRows: number[];
}

export interface ParseResult {
  items: ParsedItem[];
  meta: ParsedMeta;
  issues: Issue[];
  stats: ParseStats;
}

const MARKS = new Set(['○', '◯', 'O', 'o', '●', '◎', '✓', '✔', 'V', 'v', '√']);

function norm(s: string | undefined): string {
  return (s ?? '').replace(/\s+/g, '');
}

interface Columns {
  no: number;
  std: number;
  pts: number;
  ans?: number;
  area?: number;
  hard: number;
  medium: number;
  easy: number;
  headerRow: number;
  subHeaderRow: number;
}

function rowCells(g: SheetGrid, r: number): { col: number; cell: Cell }[] {
  const out: { col: number; cell: Cell }[] = [];
  for (let c = 1; c <= g.maxCol; c++) {
    const cell = g.get(r, c);
    if (cell && cell.text.trim() !== '') out.push({ col: c, cell });
  }
  return out;
}

function findHeader(g: SheetGrid, fromRow = 1): Columns | null {
  for (let r = fromRow; r <= g.maxRow; r++) {
    const cells = rowCells(g, r);
    const find = (t: string) => cells.find((x) => norm(x.cell.text) === t)?.col;
    const no = find('문항번호');
    const pts = find('배점');
    const std = find('성취기준');
    if (no === undefined || pts === undefined || std === undefined) continue;
    let hard: number | undefined;
    let medium: number | undefined;
    let easy: number | undefined;
    let subHeaderRow = r;
    for (let rr = r; rr <= Math.min(r + 2, g.maxRow); rr++) {
      for (const x of rowCells(g, rr)) {
        const t = norm(x.cell.text);
        if (t === '어려움' || t === '상') hard = x.col;
        else if (t === '보통' || t === '중') medium = x.col;
        else if (t === '쉬움' || t === '하') easy = x.col;
        else continue;
        subHeaderRow = Math.max(subHeaderRow, rr);
      }
    }
    if (hard === undefined || medium === undefined || easy === undefined) continue;
    return {
      no,
      pts,
      std,
      ans: find('정답'),
      area: find('내용영역'),
      hard,
      medium,
      easy,
      headerRow: r,
      subHeaderRow,
    };
  }
  return null;
}

function sectionOf(cells: { col: number; cell: Cell }[]): ItemType | null {
  if (cells.length !== 1) return null;
  const t = norm(cells[0]!.cell.text);
  if (/^(선택형|객관식|선다형)(문항)?$/.test(t)) return 'objective';
  if (/^(서답형|서술형|논술형|서술·논술형|서술논술형)(문항)?$/.test(t)) return 'subjective';
  return null;
}

function isPageFooter(g: SheetGrid, r: number, cells: { col: number; cell: Cell }[]): boolean {
  for (const x of cells) {
    const t = norm(x.cell.text);
    if (/^\d+\/\d+$/.test(t) || /^-\d+-$/.test(t)) return true;
    if (t === '/') {
      const left = g.get(r, x.col - 1);
      const right = g.get(r, x.col + 1);
      if (left?.num !== undefined && right?.num !== undefined) return true;
    }
  }
  return false;
}

function isHeaderRepeat(cells: { col: number; cell: Cell }[]): boolean {
  const ts = new Set(cells.map((x) => norm(x.cell.text)));
  return (
    (ts.has('문항번호') && ts.has('배점')) ||
    (ts.has('어려움') && ts.has('보통') && ts.has('쉬움')) ||
    ts.has('문항정보표')
  );
}

function parseItemNo(cell: Cell | undefined): string | null {
  if (!cell) return null;
  if (cell.num !== undefined) {
    const d = new Dec(cell.num);
    return d.isInteger() && d.gt(0) ? d.toFixed(0) : null;
  }
  const t = cell.text.trim().replace(/번$/, '');
  if (/^\d{1,3}$/.test(t)) return String(parseInt(t, 10));
  if (/^\d{1,3}\s*[-(]\s*\d{1,2}\)?$/.test(t)) return t.replace(/\s+/g, '');
  return null;
}

function normalizePoints(cell: Cell | undefined): { points: string | null; raw: string | null } {
  if (!cell) return { points: null, raw: null };
  const raw = cell.text.trim();
  let src: string | undefined = cell.num;
  if (src === undefined) {
    const m = /^([+-]?\d+(?:\.\d+)?)\s*점?$/.exec(raw);
    src = m?.[1];
  }
  if (src === undefined) return { points: null, raw };
  // 엑셀 부동소수 잡음(2.7000000000000002) 제거: 소수 넷째 자리까지 유지
  const d = new Dec(src).toDecimalPlaces(4);
  return { points: d.toFixed(), raw };
}

function extractMeta(g: SheetGrid, untilRow: number, meta: ParsedMeta): void {
  for (let r = 1; r < untilRow; r++) {
    const cells = rowCells(g, r);
    for (const { cell } of cells) {
      const t = cell.text;
      // 공동출제자·고사일시·결재·학교 정보는 읽지 않는다.
      if (/공동\s*출제자|고사\s*일시|교\s*장|교\s*감|부\s*장/.test(t)) continue;
      const subj = /\(\s*([^()]*(?:\([^()]*\))?[^()]*?)\s*\)\s*과목/.exec(t);
      if (subj && subj[1]!.trim()) meta.subject = subj[1]!.trim();
      const y = /(\d{4})\s*년도/.exec(t);
      if (y) meta.year = parseInt(y[1]!, 10);
      const s = /\(?\s*(\d)\s*\)?\s*학기/.exec(t);
      if (s) meta.semester = parseInt(s[1]!, 10);
      const e = /\(?\s*(\d)\s*\)?\s*차\s*시험/.exec(t);
      if (e) meta.examRound = parseInt(e[1]!, 10);
      const gr = /\(?\s*(\d)\s*\)?\s*학년/.exec(t);
      if (gr) meta.grade = parseInt(gr[1]!, 10);
      const cnt = /총\s*문항\s*수\s*\(?\s*(\d+)\s*\)?\s*문항/.exec(t);
      if (cnt) meta.declaredItemCount = parseInt(cnt[1]!, 10);
      const tot = /총점\s*\(?\s*(\d+(?:\.\d+)?)\s*\)?\s*점/.exec(t);
      if (tot) meta.declaredTotal = new Dec(tot[1]!).toFixed();
      const ob = /선택형\s*\(?\s*(\d+(?:\.\d+)?)\s*\)?\s*점/.exec(t);
      if (ob) meta.declaredObjective = new Dec(ob[1]!).toFixed();
      const sb = /서답형\s*\(?\s*(\d+(?:\.\d+)?)\s*\)?\s*점/.exec(t);
      if (sb) meta.declaredSubjective = new Dec(sb[1]!).toFixed();
    }
  }
}

/** 한 시트를 파싱한다. 헤더가 없으면 null. */
function parseSheet(g: SheetGrid, state: { type: ItemType | null }, out: ParseResult): boolean {
  const cols = findHeader(g);
  if (!cols) return false;
  out.stats.sheetName = out.stats.sheetName ? `${out.stats.sheetName}, ${g.name}` : g.name;
  extractMeta(g, cols.headerRow, out.meta);

  // 헤더 이전의 유형 구분 행(예: '선택형 문항')
  for (let r = 1; r < cols.headerRow; r++) {
    const sec = sectionOf(rowCells(g, r));
    if (sec) state.type = sec;
  }

  const dataCols = new Set([cols.no, cols.std, cols.pts, cols.hard, cols.medium, cols.easy]);
  let last: ParsedItem | null = null;

  for (let r = cols.subHeaderRow + 1; r <= g.maxRow; r++) {
    const cells = rowCells(g, r);
    if (cells.length === 0) continue;

    const sec = sectionOf(cells);
    if (sec) {
      state.type = sec;
      last = null;
      continue;
    }
    if (isHeaderRepeat(cells)) continue;

    const noCell = g.get(r, cols.no);
    const noText = norm(noCell?.text);
    if (/^(총합계|합계|총계)/.test(noText)) {
      const p = normalizePoints(g.get(r, cols.pts)).points;
      const n = (c: number) => {
        const v = g.get(r, c);
        return v?.num !== undefined ? Number(v.num) : undefined;
      };
      out.meta.summary = { hard: n(cols.hard), medium: n(cols.medium), easy: n(cols.easy), points: p ?? undefined };
      last = null;
      continue;
    }
    if (/^(비율|백분율)/.test(noText)) {
      last = null;
      continue;
    }

    const itemNo = parseItemNo(noCell);
    if (itemNo === null) {
      if (isPageFooter(g, r, cells)) {
        out.stats.pageBreakRows.push(r);
        continue; // 페이지 구분 행은 문항 연결을 끊지 않는다
      }
      const stdCell = g.get(r, cols.std);
      const hasMark = [cols.hard, cols.medium, cols.easy].some((c) => !!g.get(r, c));
      const hasPts = !!g.get(r, cols.pts);
      const onlyAnswer = cells.every((x) => x.col === cols.ans || x.col === cols.area);
      if (onlyAnswer) {
        if (cols.ans !== undefined && g.get(r, cols.ans)) out.stats.ignoredAnswerCells++;
        continue;
      }
      if (stdCell && !hasMark && !hasPts && noCell === undefined) {
        if (last) {
          // 페이지 구분으로 나뉜 성취기준: 공백을 넣지 않고 원문 그대로 이어 붙인다.
          last.standardsText += stdCell.text;
          last.codes = extractCodes(last.standardsText);
          last.rows.push(r);
          out.stats.continuationRows.push(r);
          if (cols.ans !== undefined && g.get(r, cols.ans)) out.stats.ignoredAnswerCells++;
        } else {
          out.issues.push({
            level: 'warning',
            code: 'ORPHAN_TEXT',
            message: `${r}행의 성취기준 텍스트를 연결할 이전 문항이 없어 무시했습니다.`,
            at: `row:${r}`,
          });
        }
        continue;
      }
      if (hasMark || hasPts || noCell) {
        out.issues.push({
          level: 'error',
          code: 'ORPHAN_DATA',
          message: `${r}행에 문항번호가 없거나 인식할 수 없는데 난이도/배점 값이 있습니다. 원본을 확인해 문항을 추가하거나 수정해 주세요.`,
          at: `row:${r}`,
        });
        continue;
      }
      // 데이터 열 밖의 값만 있는 행(학교 표시 등)은 무시
      if (cells.every((x) => !dataCols.has(x.col))) continue;
      continue;
    }

    const stdText = g.get(r, cols.std)?.text ?? '';
    if (
      stdText.trim() === '' &&
      !g.get(r, cols.pts) &&
      ![cols.hard, cols.medium, cols.easy].some((c) => !!g.get(r, c))
    ) {
      out.stats.emptyNumberedRows.push(r);
      last = null;
      continue;
    }

    const marks: Difficulty[] = [];
    for (const [d, c] of [
      ['hard', cols.hard],
      ['medium', cols.medium],
      ['easy', cols.easy],
    ] as const) {
      const v = g.get(r, c);
      if (!v) continue;
      if (MARKS.has(v.text.trim())) marks.push(d);
      else
        out.issues.push({
          level: 'warning',
          code: 'UNKNOWN_MARK',
          message: `${r}행 ${DIFFICULTY_LABEL[d]} 칸의 표시(${v.text.trim().slice(0, 10)})를 난이도 표시로 인식하지 못했습니다.`,
          at: `row:${r}`,
        });
    }
    const { points, raw } = normalizePoints(g.get(r, cols.pts));
    const type: ItemType = state.type ?? 'objective';
    const item: ParsedItem = {
      key: `${type}-${itemNo}`,
      type,
      no: itemNo,
      standardsText: stdText,
      codes: extractCodes(stdText),
      difficulty: marks.length === 1 ? marks[0]! : null,
      marks,
      points,
      pointsRaw: raw,
      rows: [r],
    };
    if (!state.type) item.typeAssumed = true;
    if (cols.ans !== undefined && g.get(r, cols.ans)) out.stats.ignoredAnswerCells++;
    out.items.push(item);
    last = item;
  }
  return true;
}

export function parseNeisSheets(sheets: SheetGrid[]): ParseResult {
  const out: ParseResult = {
    items: [],
    meta: {},
    issues: [],
    stats: { sheetName: '', pageBreakRows: [], continuationRows: [], ignoredAnswerCells: 0, emptyNumberedRows: [] },
  };
  const state: { type: ItemType | null } = { type: null };
  let found = false;
  for (const g of sheets) if (parseSheet(g, state, out)) found = true;
  if (!found) {
    out.issues.push({
      level: 'error',
      code: 'NO_HEADER',
      message:
        '문항정보표 머리글(문항번호·성취기준·난이도[어려움/보통/쉬움]·배점)을 찾지 못했습니다. 나이스 문항정보표 파일인지 확인해 주세요.',
    });
    return out;
  }
  if (out.items.length > 0 && out.stats.emptyNumberedRows.length > 0)
    out.issues.push({
      level: 'error',
      code: 'EMPTY_ITEM_ROW',
      message: `문항번호만 있고 성취기준·난이도·배점이 비어 있는 행이 있습니다(${out.stats.emptyNumberedRows.join(', ')}행). 원본을 확인해 문항을 입력하거나 삭제해 주세요.`,
    });
  out.issues.push(...validateItems(out.items, out.meta));
  return out;
}

/** 교사 검토·수정 후에도 다시 호출하는 문항 검증. */
export function validateItems(items: ParsedItem[], meta: ParsedMeta = {}): Issue[] {
  const issues: Issue[] = [];
  if (items.length === 0) {
    issues.push({
      level: 'error',
      code: 'NO_ITEMS',
      message: '문항이 한 개도 없습니다. 빈 양식이 아닌 작성 완료된 문항정보표를 올려 주세요.',
    });
    return issues;
  }

  for (const t of ['objective', 'subjective'] as const) {
    const list = items.filter((i) => i.type === t);
    const seen = new Map<string, number>();
    for (const it of list) seen.set(it.no, (seen.get(it.no) ?? 0) + 1);
    for (const [no, n] of seen)
      if (n > 1)
        issues.push({
          level: 'error',
          code: 'DUP_NO',
          message: `${ITEM_TYPE_LABEL[t]} ${no}번이 ${n}번 중복되었습니다.`,
          at: `${t}-${no}`,
        });
    const ints = list.map((i) => Number(i.no)).filter((n) => Number.isInteger(n));
    if (ints.length === list.length && ints.length > 0) {
      const max = Math.max(...ints);
      for (let k = 1; k <= max; k++)
        if (!seen.has(String(k)))
          issues.push({
            level: 'error',
            code: 'MISSING_NO',
            message: `${ITEM_TYPE_LABEL[t]} ${k}번이 없습니다(번호 누락).`,
            at: `${t}-${k}`,
          });
    } else if (list.length > 0) {
      issues.push({
        level: 'warning',
        code: 'NONSTANDARD_NO',
        message: `${ITEM_TYPE_LABEL[t]}에 정수가 아닌 문항번호가 있습니다. 번호 체계를 확인해 주세요.`,
      });
    }
  }

  for (const it of items) {
    const label = `${ITEM_TYPE_LABEL[it.type]} ${it.no}번`;
    const at = it.key;
    if (it.typeAssumed)
      issues.push({
        level: 'error',
        code: 'TYPE_UNKNOWN',
        message: `${label}: 선택형/서답형 구분 행을 찾지 못했습니다. 유형을 확인해 주세요.`,
        at,
      });
    if (it.points === null) {
      issues.push({
        level: 'error',
        code: it.pointsRaw ? 'POINTS_NAN' : 'NO_POINTS',
        message: it.pointsRaw
          ? `${label}: 배점 '${it.pointsRaw.slice(0, 20)}'이(가) 숫자가 아닙니다.`
          : `${label}: 배점이 없습니다.`,
        at,
      });
    } else {
      const p = new Dec(it.points);
      if (p.isNeg()) issues.push({ level: 'error', code: 'POINTS_NEG', message: `${label}: 배점이 음수입니다.`, at });
      else if (p.isZero())
        issues.push({ level: 'warning', code: 'POINTS_ZERO', message: `${label}: 배점이 0점입니다.`, at });
    }
    if (it.marks.length === 0 && it.difficulty === null)
      issues.push({ level: 'error', code: 'NO_DIFFICULTY', message: `${label}: 난이도 표시가 없습니다.`, at });
    else if (it.difficulty === null)
      issues.push({
        level: 'error',
        code: 'MULTI_DIFFICULTY',
        message: `${label}: 난이도가 ${it.marks.length}개 표시되었습니다. 하나만 선택해 주세요.`,
        at,
      });
    if (it.standardsText.trim() === '')
      issues.push({ level: 'error', code: 'NO_STANDARD', message: `${label}: 성취기준이 비어 있습니다.`, at });
    else if (it.codes.length === 0)
      issues.push({
        level: 'warning',
        code: 'NO_CODE',
        message: `${label}: 성취기준 코드([12화학01-01] 형식)를 찾지 못했습니다. 수동 타겟팅은 가능합니다.`,
        at,
      });
  }

  const pts = (list: ParsedItem[]) =>
    sum(list.filter((i) => i.points !== null).map((i) => new Dec(i.points!)));
  const total = pts(items);
  if (items.every((i) => i.points !== null) && !total.eq(100))
    issues.push({
      level: 'error',
      code: 'TOTAL_NOT_100',
      message: `배점 합계가 ${total.toFixed()}점입니다. 현재는 100점 만점 지필평가만 지원하며 임의로 환산하지 않습니다.`,
    });
  if (meta.declaredItemCount !== undefined && meta.declaredItemCount !== items.length)
    issues.push({
      level: 'error',
      code: 'DECLARED_COUNT_MISMATCH',
      message: `파일에 표시된 총 문항수(${meta.declaredItemCount})와 추출 문항수(${items.length})가 다릅니다.`,
    });
  const obj = pts(items.filter((i) => i.type === 'objective'));
  const sub = pts(items.filter((i) => i.type === 'subjective'));
  if (meta.declaredObjective !== undefined && !obj.eq(meta.declaredObjective))
    issues.push({
      level: 'error',
      code: 'DECLARED_TYPE_POINTS_MISMATCH',
      message: `파일에 표시된 선택형 배점(${meta.declaredObjective})과 추출 합계(${obj.toFixed()})가 다릅니다.`,
    });
  if (meta.declaredSubjective !== undefined && !sub.eq(meta.declaredSubjective))
    issues.push({
      level: 'error',
      code: 'DECLARED_TYPE_POINTS_MISMATCH',
      message: `파일에 표시된 서답형 배점(${meta.declaredSubjective})과 추출 합계(${sub.toFixed()})가 다릅니다.`,
    });
  const s = meta.summary;
  if (s) {
    if (s.points !== undefined && !total.eq(s.points))
      issues.push({
        level: 'error',
        code: 'SUMMARY_POINTS_MISMATCH',
        message: `총합계 행의 배점(${s.points})과 추출 합계(${total.toFixed()})가 다릅니다.`,
      });
    for (const d of ['hard', 'medium', 'easy'] as const) {
      const declared = s[d];
      if (declared === undefined) continue;
      const n = items.filter((i) => i.difficulty === d).length;
      if (declared !== n)
        issues.push({
          level: 'error',
          code: 'SUMMARY_DIFFICULTY_MISMATCH',
          message: `총합계 행의 ${DIFFICULTY_LABEL[d]} 문항 수(${declared})와 추출 결과(${n})가 다릅니다.`,
        });
    }
  }
  return issues;
}
