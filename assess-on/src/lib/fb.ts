/** Firebase 모듈을 처음 쓸 때만 불러온다. */
let p: Promise<typeof import('./firebase')> | null = null;
export function fb(): Promise<typeof import('./firebase')> {
  if (!p) p = import('./firebase');
  return p;
}
