import { unzipSync } from 'fflate';
import { tokenize } from './xml';

/**
 * 브라우저 내부 전용 XLSX 읽기.
 * - 셀에 저장된 값(캐시 결과)만 읽고 수식(<f>)은 해석·실행하지 않는다.
 * - 필요한 XML 파트만 압축 해제하고 크기 상한으로 zip bomb를 막는다.
 * - 원본 바이트는 호출자가 보관하지 않도록 반환 객체에 포함하지 않는다.
 */

export interface Cell {
  /** 화면/검사용 문자열 표현 */
  text: string;
  /** 숫자 셀이면 XML 원문 숫자 문자열(정밀도 보존용) */
  num?: string;
}

export interface SheetGrid {
  name: string;
  maxRow: number;
  maxCol: number;
  /** 1-based 행/열 */
  get(row: number, col: number): Cell | undefined;
  merges: { r1: number; c1: number; r2: number; c2: number }[];
}

export type XlsxErrorCode =
  | 'EMPTY'
  | 'TOO_LARGE'
  | 'XLS_OR_ENCRYPTED'
  | 'HTML_DISGUISED'
  | 'NOT_XLSX'
  | 'CORRUPT'
  | 'NO_SHEETS'
  | 'TOO_MANY_CELLS';

export class XlsxError extends Error {
  constructor(
    public code: XlsxErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'XlsxError';
  }
}

export const XLSX_LIMITS = {
  fileBytes: 10 * 1024 * 1024,
  partBytes: 40 * 1024 * 1024,
  totalBytes: 80 * 1024 * 1024,
  cells: 200_000,
  cellChars: 5_000,
};

const ERROR_MESSAGE: Record<XlsxErrorCode, string> = {
  EMPTY: '빈 파일입니다.',
  TOO_LARGE: '파일이 너무 큽니다(최대 10MB). 문항정보표 파일이 맞는지 확인해 주세요.',
  XLS_OR_ENCRYPTED:
    '구형 XLS(Excel 97-2003) 또는 암호가 걸린 파일입니다. Excel에서 열어 “Excel 통합 문서(*.xlsx)”로 다시 저장한 뒤 올려 주세요.',
  HTML_DISGUISED:
    '확장자는 엑셀이지만 실제로는 웹(HTML) 형식 파일입니다. Excel에서 열어 “Excel 통합 문서(*.xlsx)”로 다시 저장한 뒤 올려 주세요.',
  NOT_XLSX: 'XLSX 형식이 아닙니다. 나이스에서 내려받은 문항정보표 XLSX 파일을 올려 주세요.',
  CORRUPT: 'XLSX 파일을 읽을 수 없습니다(손상되었거나 지원하지 않는 구조).',
  NO_SHEETS: '파일에 시트가 없습니다.',
  TOO_MANY_CELLS: '셀이 너무 많아 처리할 수 없습니다. 문항정보표 파일이 맞는지 확인해 주세요.',
};

function fail(code: XlsxErrorCode): never {
  throw new XlsxError(code, ERROR_MESSAGE[code]);
}

function detectFormat(b: Uint8Array): void {
  if (b.length === 0) fail('EMPTY');
  if (b.length > XLSX_LIMITS.fileBytes) fail('TOO_LARGE');
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) return;
  if (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) fail('XLS_OR_ENCRYPTED');
  const head = new TextDecoder('utf-8', { fatal: false }).decode(b.subarray(0, 512)).trimStart().toLowerCase();
  if (head.startsWith('<') && /<(html|table|!doctype|meta|\?xml)/.test(head)) fail('HTML_DISGUISED');
  fail('NOT_XLSX');
}

const WANTED = /^(xl\/workbook\.xml|xl\/_rels\/workbook\.xml\.rels|xl\/sharedStrings\.xml|xl\/worksheets\/[^/]+\.xml)$/;

function unzipParts(b: Uint8Array): Record<string, string> {
  let total = 0;
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(b, {
      filter: (f) => {
        if (!WANTED.test(f.name)) return false;
        if (f.originalSize > XLSX_LIMITS.partBytes) fail('TOO_LARGE');
        total += f.originalSize;
        if (total > XLSX_LIMITS.totalBytes) fail('TOO_LARGE');
        return true;
      },
    });
  } catch (e) {
    if (e instanceof XlsxError) throw e;
    fail('CORRUPT');
  }
  const dec = new TextDecoder('utf-8');
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(files)) {
    if (v.length > XLSX_LIMITS.partBytes) fail('TOO_LARGE');
    out[k] = dec.decode(v);
  }
  return out;
}

function clampText(s: string): string {
  // 제어문자 제거, 셀당 길이 상한
  // eslint-disable-next-line no-control-regex -- XML/셀 텍스트의 제어문자를 의도적으로 제거
  const t = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return t.length > XLSX_LIMITS.cellChars ? t.slice(0, XLSX_LIMITS.cellChars) : t;
}

/** sharedStrings.xml: <si> 단위, 윗주(<rPh>) 텍스트는 제외 */
function parseSharedStrings(xml: string | undefined): string[] {
  if (!xml) return [];
  const out: string[] = [];
  let cur: string[] | null = null;
  let inT = false;
  let rphDepth = 0;
  for (const tok of tokenize(xml)) {
    if (tok.kind === 'open') {
      if (tok.name === 'si') {
        cur = [];
        if (tok.selfClose) {
          out.push('');
          cur = null;
        }
      } else if (tok.name === 'rPh' && !tok.selfClose) rphDepth++;
      else if (tok.name === 't' && !tok.selfClose) inT = true;
    } else if (tok.kind === 'close') {
      if (tok.name === 'si' && cur) {
        out.push(cur.join(''));
        cur = null;
      } else if (tok.name === 'rPh') rphDepth = Math.max(0, rphDepth - 1);
      else if (tok.name === 't') inT = false;
    } else if (inT && cur && rphDepth === 0) {
      cur.push(tok.text);
    }
  }
  return out;
}

function colIndex(letters: string): number {
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function parseRef(ref: string): { row: number; col: number } | null {
  const m = /^\$?([A-Z]{1,3})\$?(\d+)$/.exec(ref.toUpperCase());
  if (!m) return null;
  return { col: colIndex(m[1]!), row: parseInt(m[2]!, 10) };
}

function normalizeNumber(raw: string): string | undefined {
  const s = raw.trim();
  return /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s) ? s : undefined;
}

function parseSheet(name: string, xml: string, shared: string[], cellBudget: { left: number }): SheetGrid {
  const cells = new Map<number, Cell>();
  const merges: SheetGrid['merges'] = [];
  let maxRow = 0;
  let maxCol = 0;
  let curRow = 0;
  let curCol = 0;
  // 현재 셀 상태
  let inCell = false;
  let cType = 'n';
  let cRow = 0;
  let cCol = 0;
  let inV = false;
  let inF = false;
  let inIs = false;
  let inT = false;
  let rph = 0;
  let vBuf: string[] = [];
  let isBuf: string[] = [];

  const key = (r: number, c: number) => r * 20000 + c;

  const commit = () => {
    let cell: Cell | undefined;
    const v = vBuf.join('');
    if (cType === 's') {
      const idx = parseInt(v, 10);
      const s = Number.isInteger(idx) ? shared[idx] : undefined;
      if (s !== undefined && s !== '') cell = { text: clampText(s) };
    } else if (cType === 'inlineStr') {
      const s = isBuf.join('');
      if (s !== '') cell = { text: clampText(s) };
    } else if (cType === 'str') {
      if (v !== '') cell = { text: clampText(v) };
    } else if (cType === 'b') {
      if (v !== '') cell = { text: v === '1' ? 'TRUE' : 'FALSE' };
    } else if (cType === 'e') {
      // 오류 값(#REF! 등)은 데이터로 쓰지 않는다
      cell = undefined;
    } else {
      const num = normalizeNumber(v);
      if (num !== undefined) cell = { text: num, num };
      else if (v.trim() !== '') cell = { text: clampText(v) };
    }
    if (cell) {
      if (--cellBudget.left < 0) fail('TOO_MANY_CELLS');
      cells.set(key(cRow, cCol), cell);
      if (cRow > maxRow) maxRow = cRow;
      if (cCol > maxCol) maxCol = cCol;
    }
  };

  for (const tok of tokenize(xml)) {
    if (tok.kind === 'open') {
      switch (tok.name) {
        case 'row': {
          const r = parseInt(tok.attrs.r ?? '', 10);
          curRow = Number.isFinite(r) && r > 0 ? r : curRow + 1;
          curCol = 0;
          break;
        }
        case 'c': {
          const p = tok.attrs.r ? parseRef(tok.attrs.r) : null;
          cRow = p?.row ?? curRow;
          cCol = p?.col ?? curCol + 1;
          curCol = cCol;
          cType = tok.attrs.t ?? 'n';
          vBuf = [];
          isBuf = [];
          inCell = !tok.selfClose;
          break;
        }
        case 'v':
          if (inCell && !tok.selfClose) inV = true;
          break;
        case 'f':
          if (inCell && !tok.selfClose) inF = true;
          break;
        case 'is':
          if (inCell && !tok.selfClose) inIs = true;
          break;
        case 'rPh':
          if (!tok.selfClose) rph++;
          break;
        case 't':
          if (inIs && !tok.selfClose) inT = true;
          break;
        case 'mergeCell': {
          const [a, b] = (tok.attrs.ref ?? '').split(':');
          const p1 = a ? parseRef(a) : null;
          const p2 = b ? parseRef(b) : p1;
          if (p1 && p2) merges.push({ r1: p1.row, c1: p1.col, r2: p2.row, c2: p2.col });
          break;
        }
      }
    } else if (tok.kind === 'close') {
      switch (tok.name) {
        case 'c':
          if (inCell) commit();
          inCell = false;
          break;
        case 'v':
          inV = false;
          break;
        case 'f':
          inF = false;
          break;
        case 'is':
          inIs = false;
          break;
        case 'rPh':
          rph = Math.max(0, rph - 1);
          break;
        case 't':
          inT = false;
          break;
      }
    } else if (inCell) {
      if (inV && !inF) vBuf.push(tok.text);
      else if (inT && rph === 0) isBuf.push(tok.text);
    }
  }
  return {
    name,
    maxRow,
    maxCol,
    merges,
    get: (r, c) => cells.get(key(r, c)),
  };
}

function parseWorkbook(parts: Record<string, string>): { name: string; path: string }[] {
  const wb = parts['xl/workbook.xml'];
  const rels = parts['xl/_rels/workbook.xml.rels'];
  const relMap = new Map<string, string>();
  if (rels) {
    for (const tok of tokenize(rels)) {
      if (tok.kind === 'open' && tok.name === 'Relationship' && tok.attrs.Id && tok.attrs.Target) {
        let t = tok.attrs.Target.replace(/^\/+/, '');
        if (!t.startsWith('xl/')) t = 'xl/' + t;
        relMap.set(tok.attrs.Id, t.replace(/\/\.\//g, '/'));
      }
    }
  }
  const sheets: { name: string; path: string }[] = [];
  if (wb) {
    for (const tok of tokenize(wb)) {
      if (tok.kind === 'open' && tok.name === 'sheet') {
        const rid = tok.attrs.id;
        const path = rid ? relMap.get(rid) : undefined;
        if (path && parts[path] !== undefined) sheets.push({ name: tok.attrs.name ?? '', path });
      }
    }
  }
  if (sheets.length === 0) {
    // 관계 파일이 비정상이면 파일명 순으로 대체
    for (const k of Object.keys(parts).filter((k) => k.startsWith('xl/worksheets/')).sort()) {
      sheets.push({ name: k.split('/').pop()!.replace(/\.xml$/, ''), path: k });
    }
  }
  return sheets;
}

/** XLSX 바이트를 읽어 시트 격자 목록을 반환한다. */
export function readXlsx(input: ArrayBuffer | Uint8Array): SheetGrid[] {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  detectFormat(bytes);
  const parts = unzipParts(bytes);
  const shared = parseSharedStrings(parts['xl/sharedStrings.xml']);
  const list = parseWorkbook(parts);
  if (list.length === 0) fail('NO_SHEETS');
  const budget = { left: XLSX_LIMITS.cells };
  return list.map((s) => parseSheet(s.name, parts[s.path]!, shared, budget));
}

/** 테스트·가상 fixture용: 2차원 배열로 격자를 만든다(1-based 접근). */
export function gridFromRows(rows: (string | number | null | undefined)[][], name = 'sheet1'): SheetGrid {
  const maxCol = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return {
    name,
    maxRow: rows.length,
    maxCol,
    merges: [],
    get(r, c) {
      const v = rows[r - 1]?.[c - 1];
      if (v === null || v === undefined || v === '') return undefined;
      if (typeof v === 'number') return { text: String(v), num: String(v) };
      return { text: v };
    },
  };
}
