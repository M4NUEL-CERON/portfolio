import { useId } from "react";

// Deterministic night skyline: same seed, same city, on server and every visit.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1440;
const H = 640;
const RAIL = H - 96; // the elevated line that crosses the city between the far towers and the near ones

type Tower = { x: number; w: number; h: number; crown?: { w: number; h: number }; mast?: number };
type Win = { x: number; y: number; sodium: boolean };

function build() {
  const r = rng(2408);
  const towers: Tower[] = [];
  for (let x = -10; x < W; ) {
    const w = 38 + r() * 70;
    // low blocks under the copy on the left, towers climbing the right side of the hero
    const rise = Math.max(0, (x - W * 0.48) / (W * 0.52)) ** 0.7;
    const h = 25 + r() * 55 + rise * (280 + r() * 300);
    towers.push({ x, w, h });
    x += w + 2 + r() * 6;
  }
  // one eastern facade turns silver before dawn
  const silver = towers.reduce((a, b) => (b.h > a.h && b.x > W * 0.6 && b.x + b.w < W * 0.9 ? b : a));

  const windows: Win[] = [];
  for (const t of towers) {
    if (t === silver) continue;
    for (let y = H - t.h + 14; y < H - 10; y += 14) {
      for (let x = t.x + 7; x < t.x + t.w - 9; x += 11) {
        const v = r();
        if (v < 0.2) windows.push({ x, y, sodium: v < 0.15 });
      }
    }
  }

  // Rooftops and the far city come from their own seed, so the near city above never changes.
  const d = rng(5150);
  for (const t of towers) {
    if (t === silver || t.h < 140) continue;
    if (d() < 0.45) t.crown = { w: t.w * (0.45 + d() * 0.3), h: 8 + d() * 18 };
    if (d() < 0.35) t.mast = 18 + d() * 46;
  }
  const far: Tower[] = [];
  const farWindows: Win[] = [];
  for (let x = -20; x < W; ) {
    const w = 30 + d() * 60;
    const h = 150 + d() * 120 + Math.max(0, (x - W * 0.3) / (W * 0.7)) * (120 + d() * 160);
    far.push({ x, w, h });
    for (let y = H - h + 10; y < RAIL; y += 10) {
      for (let wx = x + 5; wx < x + w - 6; wx += 8) if (d() < 0.08) farWindows.push({ x: wx, y, sodium: d() < 0.4 });
    }
    x += w + 1 + d() * 4;
  }
  return { towers, windows, silver, far, farWindows };
}

const city = build();

// Separate seed so the motion never changes the city. At dusk the lights come on as a wave from the left,
// a little out of order; a few apartments switch off and on again while you watch.
const lights = (() => {
  const r = rng(77);
  return city.windows.map((w) => ({
    on: (0.15 + (w.x / W) * 1.1 + r() * 0.35).toFixed(2),
    flick: r() < 0.03 ? { at: (r() * 12).toFixed(1), every: (9 + r() * 8).toFixed(1) } : null,
  }));
})();

// the city renders twice (hero and close), so gradient/mask ids must be unique per instance
const useSvgId = () => useId().replace(/[^\w-]/g, "");

// Six lit cars on the elevated line; the motion is CSS (.metro), so the train also runs where JS never loads.
function Metro() {
  return (
    <g className="metro">
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${i * 30} 0)`}>
          <rect y={-9} width={28} height={9} rx={2} fill="#1a2438" />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={3 + k * 6.4} y={-7} width={4} height={3.5} fill="#ffb627" />
          ))}
        </g>
      ))}
    </g>
  );
}

export function Skyline({ dusk = false }: { dusk?: boolean }) {
  const { towers, windows, silver, far, farWindows } = city;
  const id = useSvgId();
  const lit = (sodium: boolean) => (sodium ? "#ffb627" : "#7ba4ff");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`silver${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8f97a6" />
          <stop offset="0.55" stopColor="#d4d7de" />
          <stop offset="1" stopColor="#6c7484" />
        </linearGradient>
        {/* the city's own light on the low sky, and the fog that sits between the far towers and the near ones */}
        <radialGradient id={`glow${id}`} cx="0.68" cy="1" r="0.7">
          <stop offset="0" stopColor="#ffb627" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#7ba4ff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#7ba4ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fog${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13213d" stopOpacity="0" />
          <stop offset="1" stopColor="#13213d" stopOpacity="0.85" />
        </linearGradient>
        <filter id={`bloom${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>

      <rect width={W} height={H} fill={`url(#glow${id})`} />

      <g className="far">
        {far.map((t, i) => (
          <rect key={i} x={t.x} y={H - t.h} width={t.w} height={t.h} fill={i % 2 ? "#14233f" : "#111e37"} />
        ))}
        {farWindows.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width={3} height={4} fill={lit(w.sodium)} fillOpacity={w.sodium ? 0.6 : 0.4} />
        ))}
        <rect y={H * 0.45} width={W} height={H * 0.55} fill={`url(#fog${id})`} />
      </g>

      <g className="rail">
        <rect y={RAIL} width={W} height={4} fill="#1d2a44" />
        <rect y={RAIL} width={W} height={1} fill="#ffb627" opacity={0.25} />
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={40 + i * 115} y={RAIL + 4} width={5} height={H - RAIL} fill="#18233a" />
        ))}
        <g transform={`translate(0 ${RAIL})`}>
          <g filter={`url(#bloom${id})`} opacity={0.8}>
            <Metro />
          </g>
          <Metro />
        </g>
      </g>

      <g className="near">
        {towers.map((t, i) => {
          const fill = i % 3 ? "#070a10" : "#0a0f19";
          const top = H - t.h - (t.crown?.h ?? 0);
          return (
            <g key={i}>
              <rect x={t.x} y={H - t.h} width={t.w} height={t.h} fill={fill} />
              {t.crown && <rect x={t.x + (t.w - t.crown.w) / 2} y={top} width={t.crown.w} height={t.crown.h} fill={fill} />}
              {t.mast && (
                <>
                  <rect x={t.x + t.w / 2 - 1} y={top - t.mast} width={2} height={t.mast} fill={fill} />
                  <circle className="beacon" cx={t.x + t.w / 2} cy={top - t.mast} r={2.2} fill="#ffb627" style={{ animationDelay: `${(i % 7) * 0.37}s` }} />
                </>
              )}
            </g>
          );
        })}
        <rect x={silver.x} y={H - silver.h} width={silver.w} height={silver.h} fill={`url(#silver${id})`} />
        {Array.from({ length: Math.floor(silver.h / 9) }, (_, i) => (
          <rect key={i} x={silver.x} y={H - silver.h + i * 9} width={silver.w} height={1} fill="#0b0f16" opacity={0.35} />
        ))}
        {/* the sodium windows bleed into the wet air: a blurred copy under the sharp ones */}
        <g className="bloom" filter={`url(#bloom${id})`}>
          {windows.map((w, i) => w.sodium && <rect key={i} x={w.x - 1} y={w.y - 1} width={7} height={9} fill="#ffb627" fillOpacity={0.55} />)}
        </g>
        {/* base brightness lives in fillOpacity so the animations can run plain opacity 0 → 1 on top of it */}
        <g className={dusk ? "windows dusk" : "windows"}>
          {windows.map((w, i) => {
            const l = lights[i];
            const style = { "--on": `${l.on}s`, ...(l.flick && { "--at": `${l.flick.at}s`, "--every": `${l.flick.every}s` }) } as React.CSSProperties;
            return (
              <rect key={i} x={w.x} y={w.y} width={5} height={7} fill={lit(w.sodium)} fillOpacity={w.sodium ? 0.85 : 0.38}
                className={l.flick ? "flick" : undefined} style={style} />
            );
          })}
        </g>
      </g>
    </svg>
  );
}

// Low clouds lit from below by the city, drifting slowly behind the towers (hero only).
// The outer div takes GSAP's parallax, the inner one the endless CSS drift, so the two transforms never fight.
const puffs = (() => {
  const r = rng(404);
  return Array.from({ length: 9 }, () => ({ cx: r() * W, cy: 60 + r() * 220, rx: 160 + r() * 260, ry: 18 + r() * 30, o: 0.1 + r() * 0.16 }));
})();

export function Clouds() {
  const id = useSvgId();
  return (
    <div className="clouds" aria-hidden="true">
      <div className="drift">
        {[0, 1].map((k) => (
          <svg key={k} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice">
            <defs>
              <filter id={`soft${id}${k}`} x="-20%" y="-100%" width="140%" height="300%">
                <feGaussianBlur stdDeviation="30" />
              </filter>
            </defs>
            <g filter={`url(#soft${id}${k})`}>
              {puffs.map((p, i) => (
                <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill="#2c4373" opacity={p.o} />
              ))}
            </g>
          </svg>
        ))}
      </div>
    </div>
  );
}

const RH = 160;

// Wet street: each lit window and the silver facade throw a long vertical streak under the bridge,
// broken up by a slow ripple (SMIL; RideOnScroll pauses it off screen and for reduced motion).
export function Reflection() {
  const { windows, silver } = city;
  const id = useSvgId();
  return (
    <svg viewBox={`0 0 ${W} ${RH}`} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`wet${id}`}>
          <rect width={W} height={RH} fill={`url(#fade${id})`} />
        </mask>
        <filter id={`rain${id}`} x="-50%" y="0" width="200%" height="100%">
          <feGaussianBlur stdDeviation="1.2 6" result="streaks" />
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.035" numOctaves="1" seed="3">
            <animate attributeName="baseFrequency" dur="12s" values="0.01 0.035;0.013 0.045;0.01 0.035" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="streaks" scale="6" xChannelSelector="R" yChannelSelector="B" />
        </filter>
      </defs>
      <g mask={`url(#wet${id})`} filter={`url(#rain${id})`}>
        <rect x={silver.x + 6} y={0} width={silver.w - 12} height={RH * 0.9} fill="#d4d7de" opacity={0.45} />
        {windows.map((w, i) => {
          const depth = (H - w.y) / H; // windows high up reflect further down the street
          return (
            <rect key={i} x={w.x} y={depth * RH * 0.4} width={4} height={18 + depth * 70}
              fill={w.sodium ? "#ffb627" : "#7ba4ff"} opacity={w.sodium ? 0.7 : 0.35} />
          );
        })}
      </g>
    </svg>
  );
}
