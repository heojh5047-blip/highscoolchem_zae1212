import { useEffect, useState } from 'react';

export type RouteName = 'home' | 'written' | 'semester' | 'join' | 'curriculum' | 'mine' | 'guide';
export const ROUTES: readonly RouteName[] = ['home', 'written', 'semester', 'join', 'curriculum', 'mine', 'guide'];

/** '#/semester' → 'semester'. 모르는 주소는 홈. */
export function parseHash(hash: string): RouteName {
  const name = hash.replace(/^#\/?/, '').split(/[/?]/)[0] ?? '';
  return (ROUTES as readonly string[]).includes(name) ? (name as RouteName) : 'home';
}

export function hrefOf(r: RouteName): string {
  return r === 'home' ? '#/' : `#/${r}`;
}

export function useRoute(): RouteName {
  const [route, setRoute] = useState<RouteName>(() => parseHash(window.location.hash));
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
