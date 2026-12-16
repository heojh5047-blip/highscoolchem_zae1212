import { useEffect, useState } from 'react';
import { fb } from '../../lib/fb';

export interface Notice {
  id: string;
  title: string;
  body: string;
  createdAt: number;
}

/** 공지(누구나 읽기). 최신순 */
export function useNotices(limit = 20): Notice[] | null {
  const [list, setList] = useState<Notice[] | null>(null);
  useEffect(() => {
    let off = () => {};
    let alive = true;
    void fb().then(async ({ db }) => {
      const { ref, onValue, query, orderByChild, limitToLast } = await import('firebase/database');
      if (!alive) return;
      off = onValue(
        query(ref(db, 'notices'), orderByChild('createdAt'), limitToLast(limit)),
        (s) => {
          const v = (s.val() ?? {}) as Record<string, Omit<Notice, 'id'>>;
          setList(
            Object.entries(v)
              .map(([id, n]) => ({ id, ...n }))
              .sort((a, b) => b.createdAt - a.createdAt),
          );
        },
        () => setList([]),
      );
    });
    return () => {
      alive = false;
      off();
    };
  }, [limit]);
  return list;
}
