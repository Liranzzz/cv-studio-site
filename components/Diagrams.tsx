/* Four 1.5px line sketches. Ink strokes, vermilion accents. viewBox 240 × 150. */

const VB = "0 0 240 150";

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox={VB} className="dgm block h-full w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

const d = (s: number) => ({ animationDelay: `${s}s` });

/* 01 - radar capturing signal nodes, feeding a cooldown ledger */
export function RadarDiagram() {
  const nodes: [number, number, number][] = [
    [104, 48, 1.1],
    [50, 42, 4.6],
    [96, 106, 2.4],
    [40, 98, 3.4],
  ];
  return (
    <Frame label="A radar sweep captures job signals and feeds a cooldown ledger.">
      <circle className="h" cx="75" cy="75" r="22" />
      <circle className="h" cx="75" cy="75" r="44" />
      <circle className="k" cx="75" cy="75" r="66" />
      <path className="h" d="M9 75 H141 M75 9 V141" />
      <g className="anim a-sweep" style={{ transformOrigin: "75px 75px" }}>
        <path className="s" d="M75 75 V9" />
        <path d="M75 75 V9 A66 66 0 0 1 108 17.8 Z" fill="var(--color-signal)" fillOpacity="0.08" />
      </g>
      {nodes.map(([x, y, t], i) => (
        <rect key={i} className={`kf anim a-blip ${i === 0 ? "hot" : ""}`} x={x - 3} y={y - 3} width="6" height="6" style={d(t)} />
      ))}
      <rect className="pf k" x="72" y="72" width="6" height="6" />
      <path className="h anim a-flow" d="M107 48 H150 V40 H160" />
      {[40, 62, 84, 106].map((y, i) => (
        <g key={y}>
          <rect className={i === 0 ? "sf" : "kf"} x="162" y={y - 2.5} width="5" height="5" />
          <path className="h" d={`M174 ${y} H230`} />
          <path className={i === 0 ? "s" : "k"} d={`M174 ${y} H${174 + [14, 34, 50, 56][i]}`} />
        </g>
      ))}
      <text x="162" y="128">180D COOLDOWN</text>
    </Frame>
  );
}

/* 02 - two documents linked by a verification gate */
export function GateDiagram() {
  return (
    <Frame label="A source document and a tailored document joined by a verification gate.">
      <path className="k" d="M18 22 H72 L84 34 V128 H18 Z M72 22 V34 H84" />
      {[48, 60, 72, 84, 96, 108].map((y, i) => (
        <path key={y} className="h" d={`M28 ${y} H${[70, 62, 74, 58, 68, 50][i]}`} />
      ))}
      <path className="k" d="M112 36 V118 M128 36 V118 M106 36 H134" />
      <path className="s anim a-gate" d="M114 76 L119 81 L127 70" />
      <path className="h anim a-flow" d="M84 60 H112 M128 60 H156" />
      <path className="h anim a-flow" d="M84 96 H112 M128 96 H156" style={d(0.4)} />
      <path className="s" d="M92 84 L100 92 M100 84 L92 92" />
      <path className="h" d="M84 88 H90" />
      <path className="k" d="M156 22 H210 L222 34 V128 H156 Z M210 22 V34 H222" />
      {[48, 60, 72, 84, 96, 108].map((y, i) => (
        <path key={y} className={i === 1 || i === 4 ? "k hot" : "h"} d={`M166 ${y} H${[208, 200, 212, 196, 206, 188][i]}`} />
      ))}
      <text x="18" y="142">SOURCE</text>
      <text x="120" y="142" textAnchor="middle">CVVALIDATE</text>
      <text x="156" y="142">TAILORED</text>
    </Frame>
  );
}

/* 04 - the shared screen vs. the screen only you see */
export function HudDiagram() {
  return (
    <Frame label="The shared screen shows no overlay; your own screen shows the hidden teleprompter HUD.">
      <defs>
        <clipPath id="dgm-hud-clip">
          <rect x="172" y="40" width="44" height="26" />
        </clipPath>
      </defs>
      {/* shared */}
      <rect className="k" x="12" y="24" width="98" height="72" />
      {[44, 54, 64, 74].map((y, i) => (
        <path key={y} className="h" d={`M22 ${y} H${[90, 76, 96, 68][i]}`} />
      ))}
      <rect className="h" x="54" y="40" width="44" height="26" strokeDasharray="2 3" />
      <path className="k" d="M61 96 V112 M44 112 H78" />
      {/* local */}
      <rect className="k" x="130" y="24" width="98" height="72" />
      <path className="k" d="M130 34 H228" />
      <rect className="sf" x="207" y="27" width="4" height="4" />
      {[44, 54, 64, 74].map((y, i) => (
        <path key={y} className="h" d={`M140 ${y} H${[208, 194, 214, 186][i]}`} />
      ))}
      <rect x="172" y="40" width="44" height="26" fill="var(--color-paper)" />
      <g clipPath="url(#dgm-hud-clip)">
        <g className="anim a-scroll">
          {[46, 52, 58, 64, 70, 76].map((y, i) => (
            <path key={y} className={i === 1 ? "s" : "h"} d={`M177 ${y} H${[206, 210, 200, 208, 198, 204][i]}`} />
          ))}
        </g>
      </g>
      <rect className="s" x="172" y="40" width="44" height="26" />
      <path className="s" d="M209 31 V40" />
      <path className="k" d="M179 96 V112 M162 112 H196" />
      <text x="12" y="132">SHARED</text>
      <text x="130" y="132">YOU</text>
      <text x="130" y="144">SHARINGTYPE = .NONE</text>
    </Frame>
  );
}

/* 05 - two separated waveforms feeding an analysis node */
export function StereoDiagram() {
  const wave = (y: number, amp: number[]) => {
    let s = `M-14 ${y}`;
    for (let x = -14, i = 0; x < 210; x += 6, i++) {
      const a = amp[i % amp.length];
      s += ` L${x + 3} ${y - a} L${x + 6} ${y + a}`;
    }
    return s;
  };
  return (
    <Frame label="Left channel system audio and right channel microphone run as separate waveforms into an analysis node.">
      <defs>
        <clipPath id="dgm-wave-clip">
          <rect x="34" y="20" width="104" height="110" />
        </clipPath>
      </defs>
      <path className="h" d="M34 50 H138 M34 100 H138" />
      <g clipPath="url(#dgm-wave-clip)">
        <path className="k anim a-wave" d={wave(50, [3, 9, 5, 12, 2, 7, 10, 4])} />
        <path className="s anim a-wave" d={wave(100, [6, 2, 11, 4, 8, 3, 9, 5])} style={d(0.3)} />
      </g>
      <text x="8" y="47">L</text>
      <text x="8" y="57">SYS</text>
      <text x="8" y="97" fill="var(--color-signal)">R</text>
      <text x="8" y="107">MIC</text>
      <path className="k" d="M138 50 H150 L174 75" />
      <path className="s" d="M138 100 H150 L174 75" />
      <circle className="pf k" cx="178" cy="75" r="6" />
      <circle className="kf hot" cx="178" cy="75" r="2" />
      <path className="h anim a-flow" d="M184 75 H200" />
      <rect className="k" x="200" y="60" width="30" height="30" />
      <path className="h" d="M206 68 H224 M206 75 H220 M206 82 H224" />
      <text x="34" y="144">127.0.0.1:48921</text>
    </Frame>
  );
}
