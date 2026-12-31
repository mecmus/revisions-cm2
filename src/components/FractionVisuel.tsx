import type { Visuel } from "@/lib/fractions";

/** Pizza, barre ou demi-droite graduée. `onPoint` rend les graduations touchables. */
export default function FractionVisuel({ v, onPoint, choisi }: { v: Visuel; onPoint?: (k: number) => void; choisi?: number }) {
  if (v.type === "pizza") {
    const xy = (i: number) => `${80 + 70 * Math.sin((2 * Math.PI * i) / v.den)} ${80 - 70 * Math.cos((2 * Math.PI * i) / v.den)}`;
    return (
      <svg viewBox="0 0 160 160" className="w-48" role="img" aria-label={`pizza de ${v.den} parts égales, dont ${v.num} coloriées`}>
        {Array.from({ length: v.den }, (_, i) => <path key={i} d={`M80 80 L${xy(i)} A70 70 0 0 1 ${xy(i + 1)} Z`} className={`${i < v.num ? "fill-orange-400" : "fill-amber-50"} stroke-amber-800`} strokeWidth="2" />)}
      </svg>
    );
  }
  if (v.type === "barre") {
    return (
      <svg viewBox="0 0 302 52" className="w-full max-w-md" role="img" aria-label={`barre de ${v.den} parts égales, dont ${v.num} coloriées`}>
        {Array.from({ length: v.den }, (_, i) => <rect key={i} x={1 + (i * 300) / v.den} y="1" width={300 / v.den} height="50" className={`${i < v.num ? "fill-amber-700" : "fill-amber-50"} stroke-amber-900`} strokeWidth="2" />)}
      </svg>
    );
  }
  const n = v.den * v.max, x = (k: number) => 20 + (k * 560) / n;
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 600 80" className="w-full min-w-[32rem]" role="group" aria-label={`demi-droite graduée, chaque unité partagée en ${v.den}${v.marque === undefined ? "" : `, grenouille à ${v.marque} sauts depuis 0`}`}>
        <line x1="20" y1="45" x2="590" y2="45" className="stroke-slate-700" strokeWidth="2" />
        <path d="M582 39 L594 45 L582 51" className="fill-none stroke-slate-700" strokeWidth="2" />
        {Array.from({ length: n + 1 }, (_, k) => (
          <g key={k}>
            <line x1={x(k)} x2={x(k)} y1={k % v.den ? 38 : 32} y2={k % v.den ? 52 : 58} className="stroke-slate-700" strokeWidth={k % v.den ? 1.5 : 3} />
            {k % v.den === 0 && <text x={x(k)} y="76" textAnchor="middle" className="fill-slate-800 text-[16px] font-bold">{k / v.den}</text>}
            {(v.marque === k || choisi === k) && <text x={x(k)} y="28" textAnchor="middle" className="text-[24px]">🐸</text>}
            {onPoint && <rect x={x(k) - 280 / n} y="5" width={560 / n} height="65" fill="transparent" className="cursor-pointer focus:stroke-sky-500" tabIndex={0} role="button" aria-label={`graduation ${k}`}
              onClick={() => onPoint(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPoint(k); } }} />}
          </g>
        ))}
      </svg>
    </div>
  );
}
