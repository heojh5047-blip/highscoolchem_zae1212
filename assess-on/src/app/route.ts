import { useEffect, useState } from 'react';

export type RouteName = 'home' | 'written' | 'semester' | 'join' | 'curriculum' | 'mine' | 'guide' | 'account' | 'admin' | 'slot';
export const ROUTES: readonly RouteName[] = ['home', 'written', 'semester', 'join', 'curriculum', 'mine', 'guide', 'account', 'admin', 'slot'];

export interface Route {
  name: RouteName;
  /** 경로 뒤쪽 조각: '#/written/abc' → ['abc'] */
  params: string[];
  query: Record<string, string>;
}

/** '#/written/abc?x=1' → { name: 'written', params: ['abc'], query: { x: '1' } }. 모르는 주소는 홈. */
export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [path = '', qs = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  const first = parts[0] ?? '';
  const name = (ROUTES as readonly string[]).includes(first) ? (first as RouteName) : 'home';
  const query: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(qs)) query[k] = v;
  return { name, params: name === 'home' ? [] : parts.slice(1), query };
}

export function hrefOf(r: RouteName, ...params: string[]): string {
  if (r === 'home') return '#/';
  return `#/${[r, ...params.map(encodeURIComponent)].join('/')}`;
}

export function go(href: string): void {
  window.location.hash = href.replace(/^#/, '');
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
