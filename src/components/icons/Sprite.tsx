/**
 * Symbol library — authored in-house, rendered once per page.
 * Plain JSX (not dangerouslySetInnerHTML) so React validates it like any other markup.
 * Reference a symbol with <Ornament name="i-bead-eye" /> or <use href="#i-bead-eye" />.
 */

/** One nazar bead: blue rim, white, blue iris, black pupil. */
function Eye({ cx, cy, r, id }: { cx: number; cy: number; r: number; id?: string }) {
  return (
    <g key={id}>
      <circle cx={cx} cy={cy} r={r} fill="#1E5FA8" />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="#F4F7FB" />
      <circle cx={cx} cy={cy} r={r * 0.46} fill="#1E5FA8" />
      <circle cx={cx} cy={cy} r={r * 0.2} fill="#0E1A2E" />
    </g>
  );
}

/** Beads laid evenly round a circle. */
function Ring({
  count, radius, bead, fill, cx = 60, cy = 60, skip = [],
}: {
  count: number; radius: number; bead: number; fill: string | string[];
  cx?: number; cy?: number; skip?: number[];
}) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        if (skip.includes(i)) return null;
        const a = (Math.PI * 2 * i) / count - Math.PI / 2;
        const colour = Array.isArray(fill) ? fill[i % fill.length] : fill;
        return (
          <circle
            key={i}
            cx={+(cx + radius * Math.cos(a)).toFixed(2)}
            cy={+(cy + radius * Math.sin(a)).toFixed(2)}
            r={bead}
            fill={colour}
          />
        );
      })}
    </g>
  );
}

export default function Sprite() {
  return (
    <svg width={0} height={0} aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="gld" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0DCA4" />
          <stop offset="0.5" stopColor="#C7A24B" />
          <stop offset="1" stopColor="#8E6F27" />
        </linearGradient>
        <radialGradient id="onyx">
          <stop offset="0" stopColor="#4A5270" />
          <stop offset="0.55" stopColor="#1B2340" />
          <stop offset="1" stopColor="#0B1024" />
        </radialGradient>
      </defs>

      <symbol id="i-seal" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="29" fill="none" stroke="url(#gld)" strokeWidth="2" />
        <circle cx="32" cy="32" r="23.5" fill="none" stroke="url(#gld)" strokeWidth="1" strokeDasharray="2 3" />
        <circle cx="32" cy="32" r="15" fill="#1E5FA8" />
        <circle cx="32" cy="32" r="10.8" fill="#F4F7FB" />
        <circle cx="32" cy="32" r="6.9" fill="#1E5FA8" />
        <circle cx="32" cy="32" r="3" fill="#0E1A2E" />
      </symbol>

      <symbol id="i-eye" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="46" fill="#1E5FA8" />
        <circle cx="60" cy="60" r="33" fill="#F4F7FB" />
        <circle cx="60" cy="60" r="21" fill="#1E5FA8" />
        <circle cx="60" cy="60" r="9" fill="#0E1A2E" />
      </symbol>

      <symbol id="i-bead-eye" viewBox="0 0 120 120">
        <Ring count={16} radius={38} bead={8.5} fill="url(#onyx)" skip={[8]} />
        <Eye cx={60} cy={98} r={12} />
      </symbol>

      <symbol id="i-bead-gold" viewBox="0 0 120 120">
        <Ring count={20} radius={38} bead={7.5} fill={['url(#onyx)', 'url(#gld)']} skip={[10]} />
        <Eye cx={60} cy={98} r={12} />
      </symbol>

      <symbol id="i-bead-wood" viewBox="0 0 120 120">
        <Ring
          count={16}
          radius={38}
          bead={8.5}
          fill={['#D8574A', '#E8A33D', '#5FA85C', '#3E7FB0', '#C7508E', '#E8CE87']}
          skip={[8]}
        />
        <Eye cx={60} cy={98} r={12} />
      </symbol>

      <symbol id="i-bead-pair" viewBox="0 0 120 120">
        <Ring count={14} radius={28} bead={6.4} fill="url(#onyx)" cx={44} cy={54} skip={[7]} />
        <Eye cx={44} cy={82} r={8} />
        <Ring count={14} radius={28} bead={6.4} fill="url(#onyx)" cx={78} cy={66} skip={[7]} />
        <Eye cx={78} cy={94} r={8} />
      </symbol>

      <symbol id="i-mala-skull" viewBox="0 0 120 120">
        <path d="M30 22c0 40 14 58 30 58s30-18 30-58" fill="none" stroke="url(#onyx)" strokeWidth="5" strokeDasharray="1 9" strokeLinecap="round" />
        <path d="M38 18c0 36 11 52 22 52s22-16 22-52" fill="none" stroke="url(#onyx)" strokeWidth="5" strokeDasharray="1 9" strokeLinecap="round" />
        <path d="M48 74c0-9 5-15 12-15s12 6 12 15c0 6-3 10-6 12v5H54v-5c-3-2-6-6-6-12z" fill="url(#gld)" />
        <circle cx="55" cy="75" r="3.2" fill="#0E1A2E" />
        <circle cx="65" cy="75" r="3.2" fill="#0E1A2E" />
        <path d="M58 84h4v4h-4z" fill="#0E1A2E" />
        <path d="M54 96h12l5 18H49z" fill="#C8352B" />
        <path d="M57 98v16M60 98v17M63 98v16" stroke="#8E1F18" strokeWidth="1.1" opacity="0.6" />
      </symbol>

      <symbol id="i-basket" viewBox="0 0 24 24">
        <path d="M4 8h16l-1.6 11.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 8V5.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </symbol>
      <symbol id="i-menu" viewBox="0 0 24 24">
        <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" />
      </symbol>
      <symbol id="i-close" viewBox="0 0 24 24">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" />
      </symbol>
      <symbol id="i-search" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.7" />
      </symbol>
      <symbol id="i-wa" viewBox="0 0 24 24">
        <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="#fff" strokeWidth="1.7" />
        <path d="M8.8 8.6c0 3 2.4 5.6 5.4 6 .7.1 1.3-.4 1.4-1l.1-.8-2-.8-.8.9c-1-.5-1.8-1.3-2.3-2.3l.9-.8-.8-2-.8.1c-.6.1-1.1.6-1.1 1.3z" fill="#fff" />
      </symbol>
    </svg>
  );
}
