/**
 * The product, assembling itself: a straight strand of onyx beads and gold
 * rondelles that coils into a bracelet, with the evil eye landing at the
 * bottom and a few sparkles catching the gold.
 *
 * Positions are computed once, here, so the server and the browser draw the
 * same thing and there is no hydration mismatch. Every bead carries its own
 * start and end point as CSS custom properties and they all share one
 * keyframe, which keeps this to a single animation rather than thirty-two.
 *
 * Plain SVG with radial gradients rather than a 3D library: a real renderer
 * would cost more to download than the whole rest of the page, and nobody
 * waiting two seconds for a shop is helped by that.
 */

const PAIRS = 16;          // one onyx bead and one gold rondelle each
const R = 128;             // radius of the finished bracelet
const CX = 200;
const CY = 198;
const ONYX = 15;
const GOLD = 7.5;

type Bead = { kind: 'onyx' | 'gold' | 'eye'; x0: number; y0: number; x1: number; y1: number; i: number };

function layout(): Bead[] {
  const beads: Bead[] = [];
  const count = PAIRS * 2;
  // the strand is laid out flat and wide, then the group scales down to fit
  const span = 760;
  const step = span / (count - 1);

  for (let i = 0; i < count; i++) {
    const isGold = i % 2 === 1;
    // start: a straight strand through the middle, with a slight natural sag
    const x0 = CX - span / 2 + i * step;
    const sag = Math.sin((i / (count - 1)) * Math.PI) * 9;
    const y0 = CY + sag;

    // end: evenly spaced around the bracelet, starting at the top
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const x1 = CX + Math.cos(a) * R;
    const y1 = CY + Math.sin(a) * R;

    // the evil eye sits at the bottom of the finished bracelet
    const atBottom = i === PAIRS;
    beads.push({ kind: isGold ? 'gold' : atBottom ? 'eye' : 'onyx', x0, y0, x1, y1, i });
  }
  return beads;
}

const SPARKS = [
  { x: 200, y: 70, d: 0.62, s: 1 },
  { x: 318, y: 150, d: 0.78, s: 0.72 },
  { x: 92, y: 232, d: 0.9, s: 0.85 },
  { x: 286, y: 288, d: 1.04, s: 0.6 },
  { x: 128, y: 104, d: 1.16, s: 0.7 },
];

export default function BeadStrand() {
  const beads = layout();

  return (
    <svg className="zc-strand" viewBox="0 0 400 400" role="img" aria-label="Zabhri Creations">
      <defs>
        <radialGradient id="zc-onyx" cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#6E6E76" />
          <stop offset="26%" stopColor="#2B2B31" />
          <stop offset="72%" stopColor="#0C0C0F" />
          <stop offset="100%" stopColor="#1A1A1F" />
        </radialGradient>
        <radialGradient id="zc-gold" cx="32%" cy="26%" r="80%">
          <stop offset="0%" stopColor="#FBEFC8" />
          <stop offset="34%" stopColor="#D9B45C" />
          <stop offset="76%" stopColor="#9C7729" />
          <stop offset="100%" stopColor="#CFA85E" />
        </radialGradient>
        <radialGradient id="zc-eye-blue" cx="38%" cy="30%" r="76%">
          <stop offset="0%" stopColor="#6FC2F2" />
          <stop offset="45%" stopColor="#1C73C4" />
          <stop offset="100%" stopColor="#0B3C76" />
        </radialGradient>
      </defs>

      <g className="zc-strand__g">
        {beads.map((b) => {
          const style = {
            ['--x0' as string]: `${b.x0}px`,
            ['--y0' as string]: `${b.y0}px`,
            ['--x1' as string]: `${b.x1}px`,
            ['--y1' as string]: `${b.y1}px`,
            // staggers the coil only; the fade-in is shared so the whole
            // strand is on screen, straight, before any of it moves
            ['--d' as string]: `${b.i * 9}ms`,
          } as React.CSSProperties;

          return (
            <g key={b.i} className="zc-bead" style={style}>
              {b.kind === 'gold' ? (
                <>
                  <circle r={GOLD} fill="url(#zc-gold)" />
                  <circle r={GOLD} fill="none" stroke="rgba(255,243,206,.5)" strokeWidth="0.7" />
                </>
              ) : b.kind === 'eye' ? (
                <>
                  <circle r={ONYX} fill="url(#zc-onyx)" />
                  <circle r={ONYX * 0.62} fill="#F2F6FA" />
                  <circle r={ONYX * 0.46} fill="url(#zc-eye-blue)" />
                  <circle r={ONYX * 0.2} fill="#0A0A0C" />
                  <circle cx={-ONYX * 0.2} cy={-ONYX * 0.26} r={ONYX * 0.12} fill="rgba(255,255,255,.85)" />
                </>
              ) : (
                <>
                  <circle r={ONYX} fill="url(#zc-onyx)" />
                  <ellipse
                    cx={-ONYX * 0.3}
                    cy={-ONYX * 0.36}
                    rx={ONYX * 0.3}
                    ry={ONYX * 0.2}
                    fill="rgba(255,255,255,.4)"
                    transform="rotate(-28)"
                  />
                </>
              )}
            </g>
          );
        })}

        {/* the translate stays on an outer <g>: a CSS transform on the path
            itself would replace it and every sparkle would stack at 0,0 */}
        {SPARKS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
            <path
              className="zc-spark"
              style={{ animationDelay: `${s.d}s` }}
              d="M0,-13 Q1.6,-1.6 13,0 Q1.6,1.6 0,13 Q-1.6,1.6 -13,0 Q-1.6,-1.6 0,-13 Z"
              fill="#FFF6DD"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
