import { describe, expect, it, afterEach } from 'vitest';
import { strToU8, zipSync } from 'fflate';
import { readXlsx, XlsxError, XLSX_LIMITS } from '../../src/domain/xlsx/reader';
import { writeXlsx } from '../../src/domain/xlsx/writer';

function minimalXlsx(sheetXml: string, sharedXml?: string): Uint8Array {
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8('<Types/>'),
    'xl/workbook.xml': strToU8(
      '<workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="S1" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    ),
    'xl/worksheets/sheet1.xml': strToU8(sheetXml),
  };
  if (sharedXml) files['xl/sharedStrings.xml'] = strToU8(sharedXml);
  return zipSync(files);
}

const saved = { ...XLSX_LIMITS };
afterEach(() => Object.assign(XLSX_LIMITS, saved));

describe('XLSX writer → reader 왕복', () => {
  it('한글·숫자·특수문자를 보존하고 수식으로 해석하지 않는다', () => {
    const bytes = writeXlsx([
      {
        name: '근거/자료:1',
        rows: [
          [{ v: '구분', s: 'header' }, { v: '값', s: 'header' }],
          ['한글 텍스트', 77.525],
          ['=HYPERLINK("http://x")', '<script>alert(1)</script>'],
          ['제어\u0001문자', null],
        ],
        colWidths: [20, 10],
        merges: ['A1:B1'],
        freezeRows: 1,
      },
    ]);
    const [s] = readXlsx(bytes);
    expect(s!.name).toBe('근거 자료 1');
    expect(s!.get(2, 1)?.text).toBe('한글 텍스트');
    expect(s!.get(2, 2)?.num).toBe('77.525');
    expect(s!.get(3, 1)?.text).toBe('=HYPERLINK("http://x")');
    expect(s!.get(3, 2)?.text).toBe('<script>alert(1)</script>');
    expect(s!.get(4, 1)?.text).toBe('제어문자');
    expect(s!.merges).toEqual([{ r1: 1, c1: 1, r2: 1, c2: 2 }]);
  });
});

describe('XLSX reader 보안·형식', () => {
  it('수식 셀은 캐시된 값만 읽고 수식 문자열은 버린다', () => {
    const x = minimalXlsx(
      '<worksheet><sheetData><row r="1"><c r="A1"><f>SUM(1,2)</f><v>3</v></c><c r="B1" t="str"><f>CONCAT("a","b")</f><v>ab</v></c><c r="C1" t="e"><v>#REF!</v></c></row></sheetData></worksheet>',
    );
    const [s] = readXlsx(x);
    expect(s!.get(1, 1)).toEqual({ text: '3', num: '3' });
    expect(s!.get(1, 2)?.text).toBe('ab');
    expect(s!.get(1, 3)).toBeUndefined();
  });

  it('공유 문자열의 서식 런은 잇고 윗주(rPh)는 제외한다', () => {
    const x = minimalXlsx(
      '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row></sheetData></worksheet>',
      '<sst><si><r><t>이해하</t></r><r><t xml:space="preserve">고, </t></r><rPh><t>읽는법</t></rPh></si><si><t>A &amp; B &lt;x&gt;</t></si></sst>',
    );
    const [s] = readXlsx(x);
    expect(s!.get(1, 1)?.text).toBe('이해하고, ');
    expect(s!.get(1, 2)?.text).toBe('A & B <x>');
  });

  it('r 속성이 없는 셀도 순서대로 배치한다', () => {
    const x = minimalXlsx('<worksheet><sheetData><row r="3"><c><v>1</v></c><c t="inlineStr"><is><t>b</t></is></c></row></sheetData></worksheet>');
    const [s] = readXlsx(x);
    expect(s!.get(3, 1)?.num).toBe('1');
    expect(s!.get(3, 2)?.text).toBe('b');
  });

  it('구형 XLS(OLE) 시그니처를 안내 메시지와 함께 거부한다', () => {
    const b = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]);
    expect(() => readXlsx(b)).toThrowError(XlsxError);
    try {
      readXlsx(b);
    } catch (e) {
      expect((e as XlsxError).code).toBe('XLS_OR_ENCRYPTED');
    }
  });

  it('HTML을 xls로 위장한 파일을 거부한다', () => {
    const b = strToU8('<html><body><table><tr><td>1</td></tr></table></body></html>');
    expect(() => readXlsx(b)).toThrow(/웹\(HTML\)/);
  });

  it('빈 파일·임의 바이트·손상 zip을 거부한다', () => {
    expect(() => readXlsx(new Uint8Array())).toThrow(/빈 파일/);
    expect(() => readXlsx(strToU8('hello'))).toThrow(/XLSX 형식이 아닙니다/);
    const broken = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3, 4, 5]);
    expect(() => readXlsx(broken)).toThrow(XlsxError);
  });

  it('압축 해제 크기 상한을 넘으면 거부한다(zip bomb 방지)', () => {
    XLSX_LIMITS.partBytes = 1000;
    const big = '<worksheet><sheetData>' + '<row/>'.repeat(1000) + '</sheetData></worksheet>';
    expect(() => readXlsx(minimalXlsx(big))).toThrow(/너무 큽니다/);
  });

  it('파일 크기 상한을 넘으면 거부한다', () => {
    XLSX_LIMITS.fileBytes = 10;
    expect(() => readXlsx(minimalXlsx('<worksheet/>'))).toThrow(/너무 큽니다/);
  });

  it('셀 개수 상한을 넘으면 거부한다', () => {
    XLSX_LIMITS.cells = 3;
    const x = minimalXlsx('<worksheet><sheetData><row r="1"><c r="A1"><v>1</v></c><c r="B1"><v>1</v></c><c r="C1"><v>1</v></c><c r="D1"><v>1</v></c></row></sheetData></worksheet>');
    expect(() => readXlsx(x)).toThrow(/셀이 너무 많아/);
  });

  it('외부 엔티티(DTD)를 해석하지 않는다', () => {
    const x = minimalXlsx(
      '<?xml version="1.0"?><!DOCTYPE x [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>&xxe;</t></is></c></row></sheetData></worksheet>',
    );
    const [s] = readXlsx(x);
    expect(s!.get(1, 1)?.text).toBe('&xxe;');
  });
});
