import type { Ref } from "react";
import { penPath } from "@/lib/pen";

/* Carbon throughout; one surgical vermilion passage where the stroke cuts the title.
   (The second vermilion accent is the arrowhead at the very end.) */
const STOPS: [number, string][] = [
  [0, "#111111"],
  [0.3, "#111111"],
  [0.36, "#FF3B1D"],
  [0.72, "#FF3B1D"],
  [0.78, "#111111"],
  [6, "#111111"],
];

export function PenGradient({ id, width, ref }: { id: string; width: number; ref?: Ref<SVGLinearGradientElement> }) {
  return (
    <linearGradient ref={ref} id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width} y2="0">
      {STOPS.map(([x, c], i) => (
        <stop key={i} offset={x / 6} stopColor={c} />
      ))}
    </linearGradient>
  );
}

/* Mobile: the opening knot and slash only, rendered statically inside panel 01. */
const MW = 400;
const MH = 760;
const MOBILE = penPath(MW, MH, 0);

export function MobilePen() {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${MW} ${MH}`}
      preserveAspectRatio="xMinYMid slice"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full md:hidden"
    >
      <defs>
        <PenGradient id="pen-ink-m" width={MW * 6} />
      </defs>
      <path d={MOBILE.body} fill="url(#pen-ink-m)" />
    </svg>
  );
}
