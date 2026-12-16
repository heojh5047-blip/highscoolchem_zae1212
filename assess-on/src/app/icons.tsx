/** ASSESS-ON 고유 아이콘·워드마크(외부 로고 미사용). */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="7" fill="#176FB8" />
      <path d="M7 19 L12 9 L17 19 M9 15.5 H15" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20.5" cy="9.5" r="2.6" fill="#7FD3DA" />
    </svg>
  );
}

const P = { stroke: 'currentColor', strokeWidth: 1.6, fill: 'none' } as const;
export const NavIcons = {
  home: <path d="M2.5 8 L9 2.5 L15.5 8 V15.5 H2.5 Z" {...P} strokeLinejoin="round" />,
  written: (
    <>
      <rect x="3" y="2" width="12" height="14" rx="2" {...P} />
      <path d="M6 6 H12 M6 9 H12 M6 12 H10" {...P} />
    </>
  ),
  semester: <path d="M3 15 V9 M7.5 15 V5 M12 15 V7.5 M15.5 15 H2" {...P} strokeLinecap="round" />,
  join: (
    <>
      <circle cx="7" cy="6.5" r="2.8" {...P} />
      <path d="M2 15 C2.5 11.5 11.5 11.5 12 15 M13 5 V10 M10.5 7.5 H15.5" {...P} />
    </>
  ),
  curriculum: (
    <>
      <circle cx="8" cy="8" r="5" {...P} />
      <path d="M12 12 L16 16" {...P} strokeLinecap="round" />
    </>
  ),
  mine: <path d="M3 3 H15 V15 H3 Z M3 7 H15" {...P} />,
  guide: (
    <>
      <circle cx="9" cy="9" r="7" {...P} />
      <path d="M9 8 V13 M9 5.2 V5.6" {...P} strokeWidth={1.8} strokeLinecap="round" />
    </>
  ),
};

export function NavIcon({ name }: { name: keyof typeof NavIcons }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      {NavIcons[name]}
    </svg>
  );
}
