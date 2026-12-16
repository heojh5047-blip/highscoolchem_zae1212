// 빌드 산출물에 개발용 참고 자료(원본 XLSX/PDF/HWP, 테스트 fixture)가 섞이지 않았는지 검사한다.
import { readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const FORBIDDEN_EXT = new Set(['.xlsx', '.xls', '.pdf', '.hwp', '.hwpx', '.zip', '.webp']);
const FORBIDDEN_NAME = /(reference|fixture|문항정보표|consulting|컨설팅)/i;
const bad = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (FORBIDDEN_EXT.has(extname(name).toLowerCase()) || FORBIDDEN_NAME.test(p)) bad.push(p);
  }
}
walk('dist');
if (bad.length) {
  console.error('dist에 포함되면 안 되는 파일:', bad);
  process.exit(1);
}
console.log('check-dist: OK (금지 파일 없음)');
