export type ItemType = 'objective' | 'subjective';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Level = 'A' | 'B' | 'C' | 'D' | 'E';

export const ITEM_TYPES: readonly ItemType[] = ['objective', 'subjective'];
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];
export const LEVELS: readonly Level[] = ['A', 'B', 'C', 'D', 'E'];

export const ITEM_TYPE_LABEL: Record<ItemType, string> = { objective: '선택형', subjective: '서답형' };
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: '쉬움', medium: '보통', hard: '어려움' };

/** 6개 유형·난이도 집단. 순서 고정. */
export type GroupKey =
  | 'objective-easy'
  | 'objective-medium'
  | 'objective-hard'
  | 'subjective-easy'
  | 'subjective-medium'
  | 'subjective-hard';

export const GROUP_KEYS: readonly GroupKey[] = [
  'objective-easy',
  'objective-medium',
  'objective-hard',
  'subjective-easy',
  'subjective-medium',
  'subjective-hard',
];

export function groupKeyOf(type: ItemType, difficulty: Difficulty): GroupKey {
  return `${type}-${difficulty}` as GroupKey;
}

export function groupLabel(g: GroupKey): string {
  const [t, d] = g.split('-') as [ItemType, Difficulty];
  return `${ITEM_TYPE_LABEL[t]} ${DIFFICULTY_LABEL[d]}`;
}

/**
 * 분할점수 경계. 'A'는 A/B 경계(A 최소능력자), …, 'E'는 E/미도달 경계(E 하한).
 */
export type Boundary = 'A' | 'B' | 'C' | 'D' | 'E';
export const BOUNDARIES_AD: readonly Boundary[] = ['A', 'B', 'C', 'D'];
export const BOUNDARIES_AE: readonly Boundary[] = ['A', 'B', 'C', 'D', 'E'];
export const BOUNDARY_LABEL: Record<Boundary, string> = {
  A: 'A/B',
  B: 'B/C',
  C: 'C/D',
  D: 'D/E',
  E: 'E/미도달',
};

export function boundariesFor(includeE: boolean): readonly Boundary[] {
  return includeE ? BOUNDARIES_AE : BOUNDARIES_AD;
}

/** 검증 메시지. error는 다음 단계 진입/산출을 차단, warning은 검토 안내. */
export interface Issue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  /** 관련 위치(예: 'objective-13', 'objective-easy.A', 'row:24') */
  at?: string;
}

export function hasErrors(issues: Issue[]): boolean {
  return issues.some((i) => i.level === 'error');
}
