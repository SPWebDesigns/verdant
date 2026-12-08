import type { ProductArt as Art } from '@/db/schema';

/**
 * Product imagery drawn as SVG from a small recipe stored with each product.
 * Zero image requests, crisp at any size, and consistent art direction —
 * a stand-in for real photography that keeps the repo self-contained.
 */
export function ProductArt({ art, className, title }: { art: Art; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={title}>
      <rect width="400" height="400" fill={art.bg} />
      <ellipse cx="200" cy="352" rx="118" ry="14" fill="#000" opacity="0.06" />
      <Subject art={art} />
    </svg>
  );
}

function Pot({ color, wide = false }: { color: string; wide?: boolean }) {
  const w = wide ? 130 : 100;
  return (
    <g>
      <path d={`M${200 - w / 2} 262 L${200 + w / 2} 262 L${200 + w / 2 - 16} 350 L${200 - w / 2 + 16} 350 Z`} fill={color} />
      <rect x={200 - w / 2 - 8} y="250" width={w + 16} height="20" rx="4" fill={color} />
      <rect x={200 - w / 2 - 8} y="250" width={w + 16} height="20" rx="4" fill="#000" opacity="0.08" />
      <path d={`M${200 + w / 2 - 20} 270 L${200 + w / 2} 270 L${200 + w / 2 - 16} 350 L${200 + w / 2 - 34} 350 Z`} fill="#000" opacity="0.07" />
    </g>
  );
}

function Leaf({ d, fill, rotate = 0, x = 200, y = 250 }: { d: string; fill: string; rotate?: number; x?: number; y?: number }) {
  return <path d={d} fill={fill} transform={`rotate(${rotate} ${x} ${y})`} />;
}

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => Math.max(0, Math.min(255, ((n >> s) & 255) + amt));
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0')}`;
};

function Subject({ art }: { art: Art }) {
  const dark = shade(art.leaf, -28);
  const light = shade(art.leaf, 22);
  switch (art.kind) {
    case 'monstera': {
      // Stems fan out from the pot; a split leaf sits at the end of each one.
      const stems = [
        { ex: 128, ey: 150, a: -38 },
        { ex: 182, ey: 96, a: -10 },
        { ex: 246, ey: 104, a: 18 },
        { ex: 286, ey: 168, a: 44 },
        { ex: 150, ey: 210, a: -62 },
      ];
      const leaf =
        'M0 0 C -46 -8 -58 -62 -22 -86 C -8 -94 8 -94 22 -86 C 58 -62 46 -8 0 0 Z';
      return (
        <g>
          {stems.map((st, i) => (
            <g key={i}>
              <path d={`M200 256 Q ${(200 + st.ex) / 2} ${st.ey + 70} ${st.ex} ${st.ey}`} stroke={dark} strokeWidth="4" fill="none" />
              <g transform={`translate(${st.ex} ${st.ey + 10}) rotate(${st.a})`}>
                <path d={leaf} fill={i % 2 ? art.leaf : light} />
                <path d="M0 -4 L0 -84" stroke={dark} strokeWidth="2" opacity="0.5" />
                {[-1, 1].flatMap((side) =>
                  [22, 44, 64].map((y) => (
                    <path
                      key={`${side}-${y}`}
                      d={`M${side * 46} ${-y + 6} L${side * 16} ${-y - 2} L${side * 46} ${-y - 4} Z`}
                      fill={art.bg}
                    />
                  )),
                )}
              </g>
            </g>
          ))}
          <Pot color={art.pot} />
        </g>
      );
    }
    case 'snake':
    case 'zz':
      return (
        <g>
          {[-22, -10, 0, 12, 24].map((r, i) => (
            <Leaf
              key={r}
              rotate={r}
              d={art.kind === 'zz' ? `M200 255 Q 196 ${160 - i * 6} 200 ${90 + (i % 2) * 25} Q 204 ${160 - i * 6} 200 255` : `M188 255 C 180 180 190 ${110 - (i % 3) * 18} 200 ${70 + (i % 2) * 30} C 210 ${110 - (i % 3) * 18} 220 180 212 255 Z`}
              fill={i % 2 ? art.leaf : dark}
            />
          ))}
          {art.kind === 'zz' &&
            [-22, -10, 0, 12, 24].flatMap((r, i) =>
              [0, 1, 2, 3].map((j) => (
                <ellipse key={`${r}-${j}`} cx={200 + (j % 2 ? 9 : -9)} cy={225 - j * 32 - i * 3} rx="11" ry="6" fill={j % 2 ? light : art.leaf} transform={`rotate(${r} 200 250)`} />
              )),
            )}
          {art.kind === 'snake' && <path d="M195 200 L 205 196 M193 160 L 206 156 M196 120 L 204 118" stroke={light} strokeWidth="3" />}
          <Pot color={art.pot} />
        </g>
      );
    case 'fern':
    case 'palm':
      return (
        <g>
          {[-70, -45, -20, 0, 22, 46, 72].map((r, i) => (
            <g key={r} transform={`rotate(${r} 200 252)`}>
              <path d={`M200 252 Q 205 ${190 - (i % 2) * 15} 200 ${art.kind === 'palm' ? 80 : 120}`} stroke={dark} strokeWidth="3" fill="none" />
              {Array.from({ length: 9 }, (_, k) => {
                const y = 235 - k * (art.kind === 'palm' ? 18 : 14);
                const len = 30 - Math.abs(4 - k) * 3;
                return (
                  <g key={k}>
                    <ellipse cx={200 - len / 2} cy={y} rx={len / 2} ry="4" fill={k % 2 ? art.leaf : light} transform={`rotate(-25 200 ${y})`} />
                    <ellipse cx={200 + len / 2} cy={y} rx={len / 2} ry="4" fill={k % 2 ? light : art.leaf} transform={`rotate(25 200 ${y})`} />
                  </g>
                );
              })}
            </g>
          ))}
          <Pot color={art.pot} />
        </g>
      );
    case 'pothos':
      return (
        <g>
          {[-1, 1].map((side) => (
            <path key={side} d={`M200 255 C ${200 + side * 90} 250 ${200 + side * 120} 300 ${200 + side * 110} 360`} stroke={dark} strokeWidth="3" fill="none" />
          ))}
          {[
            [160, 200, -30], [240, 200, 30], [200, 170, 0], [175, 160, -15], [228, 158, 20],
            [290, 290, 60], [305, 335, 75], [110, 290, -60], [95, 335, -75], [270, 262, 45], [130, 262, -45],
          ].map(([x, y, r], i) => (
            <path key={i} d={`M${x} ${y + 22} C ${x - 26} ${y + 5} ${x - 18} ${y - 22} ${x} ${y - 20} C ${x + 18} ${y - 22} ${x + 26} ${y + 5} ${x} ${y + 22} Z`} fill={i % 3 ? art.leaf : light} transform={`rotate(${r} ${x} ${y})`} />
          ))}
          <Pot color={art.pot} />
        </g>
      );
    case 'fiddle':
      return (
        <g>
          <rect x="196" y="120" width="8" height="140" fill="#7a5a3a" />
          {[
            [170, 120, -35], [230, 110, 35], [200, 80, 0], [165, 175, -50], [235, 168, 45], [200, 140, 8],
          ].map(([x, y, r], i) => (
            <path key={i} d={`M${x} ${y + 40} C ${x - 40} ${y + 20} ${x - 34} ${y - 35} ${x} ${y - 38} C ${x + 34} ${y - 35} ${x + 40} ${y + 20} ${x} ${y + 40} Z`} fill={i % 2 ? art.leaf : light} transform={`rotate(${r} ${x} ${y})`} />
          ))}
          <Pot color={art.pot} />
        </g>
      );
    case 'cactus':
      return (
        <g>
          <ellipse cx="200" cy="200" rx="78" ry="70" fill={art.leaf} />
          {[-56, -28, 0, 28, 56].map((x) => (
            <path key={x} d={`M${200 + x} 140 Q ${200 + x * 1.15} 200 ${200 + x} 262`} stroke={dark} strokeWidth="3" fill="none" />
          ))}
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} cx={140 + (i % 6) * 24} cy={160 + Math.floor(i / 6) * 26} r="2.5" fill="#e9c46a" />
          ))}
          <circle cx="200" cy="132" r="9" fill="#f4a261" />
          <Pot color={art.pot} wide />
        </g>
      );
    case 'succulent':
      return (
        <g>
          {[[150, 228], [250, 228], [200, 214]].map(([cx, cy], k) => (
            <g key={k}>
              {Array.from({ length: 10 }, (_, i) => (
                <ellipse key={i} cx={cx} cy={cy - 20} rx="12" ry="26" fill={i % 2 ? art.leaf : light} transform={`rotate(${i * 36} ${cx} ${cy})`} />
              ))}
              <circle cx={cx} cy={cy} r="12" fill={shade(art.leaf, 35)} />
            </g>
          ))}
          <Pot color={art.pot} wide />
        </g>
      );
    case 'pot':
      return (
        <g>
          <path d="M120 170 L280 170 L258 340 L142 340 Z" fill={art.pot} />
          <rect x="110" y="152" width="180" height="28" rx="6" fill={art.pot} />
          <rect x="110" y="152" width="180" height="28" rx="6" fill="#000" opacity="0.07" />
          <path d="M250 180 L280 180 L258 340 L236 340 Z" fill="#000" opacity="0.06" />
          <path d="M140 200 L 150 320" stroke="#fff" strokeWidth="6" opacity="0.18" strokeLinecap="round" />
        </g>
      );
    case 'can':
      return (
        <g>
          <path d="M140 180 L260 180 L250 330 L150 330 Z" fill={art.pot} />
          <path d="M255 220 L340 140" stroke={art.pot} strokeWidth="12" strokeLinecap="round" />
          <circle cx="342" cy="138" r="10" fill={dark} />
          <path d="M170 180 C 170 120 230 120 230 180" stroke={dark} strokeWidth="10" fill="none" />
          <path d="M160 200 L 168 310" stroke="#fff" strokeWidth="6" opacity="0.25" strokeLinecap="round" />
        </g>
      );
    case 'mister':
      return (
        <g>
          <rect x="155" y="180" width="90" height="150" rx="22" fill={art.pot} opacity="0.85" />
          <rect x="185" y="140" width="30" height="44" rx="4" fill="#2f3437" />
          <path d="M215 148 L 250 148 L 250 160 L 215 162 Z" fill="#2f3437" />
          <rect x="170" y="200" width="10" height="110" rx="5" fill="#fff" opacity="0.3" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={268 + i * 14} cy={150 - i * 4} r={3 - i * 0.6} fill={art.pot} />
          ))}
        </g>
      );
  }
}
