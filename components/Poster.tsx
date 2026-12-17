"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { penPath, type PenEnd } from "@/lib/pen";
import { LogoMark } from "./Logo";
import { PenGradient } from "./Pen";
import { useStars } from "@/lib/hooks";
import { REPO_URL, STARS_API } from "@/lib/site";
import { Panels, NAMES, PANEL_COUNT } from "./Panels";
import { ScreenshotsModal } from "./ScreenshotsModal";

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Engine = {
  goTo: (i: number) => void;
  scrub: (ratio: number) => void;
  release: () => void;
};

export function Poster() {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pen = useRef<SVGPathElement>(null);
  const arrow = useRef<SVGPathElement>(null);
  const grad = useRef<SVGLinearGradientElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);

  const [desktop, setDesktop] = useState(false);
  const [active, setActive] = useState(0);
  const [reached, setReached] = useState(0);
  const [shots, setShots] = useState(false);
  const stars = useStars(STARS_API);

  /* breakpoint */
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* horizontal engine - desktop only */
  useEffect(() => {
    if (!desktop) return;
    const st = stage.current!;
    const tr = track.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const s = {
      w: st.clientWidth,
      h: st.clientHeight,
      target: 0,
      current: 0,
      last: 0,
      raf: 0,
      idle: 0 as number | ReturnType<typeof setTimeout>,
      gesture: null as number | null,
      drag: null as null | { x: number; start: number; moved: boolean; id: number },
      activeIdx: -1,
      reachedIdx: 0,
      lastPen: -1,
      end: undefined as PenEnd | undefined,
    };
    const max = () => (PANEL_COUNT - 1) * s.w;

    /* aim the arrowhead at the primary download button (layout position, ignoring entrance transforms) */
    const measure = () => {
      const el = tr.querySelector<HTMLElement>("[data-pen-target]");
      if (!el) {
        s.end = undefined;
        return;
      }
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== tr) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      s.end = { x: x - 12, y: y + el.offsetHeight / 2 };
    };

    const layout = () => {
      measure();
      svg.current?.setAttribute("viewBox", `0 0 ${s.w * PANEL_COUNT} ${s.h}`);
      grad.current?.setAttribute("x2", String(s.w * PANEL_COUNT));
      s.lastPen = -1;
    };

    const render = () => {
      const p = max() > 0 ? s.current / max() : 0;
      tr.style.transform = `translate3d(${-s.current}px,0,0)`;
      if (Math.abs(p - s.lastPen) > 0.0004) {
        const shape = penPath(s.w, s.h, p, s.end);
        pen.current?.setAttribute("d", shape.body);
        arrow.current?.setAttribute("d", shape.arrow);
        s.lastPen = p;
      }
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      if (knob.current) knob.current.style.left = `${p * 100}%`;
      const idx = Math.round(s.current / s.w);
      if (idx !== s.activeIdx) {
        s.activeIdx = idx;
        setActive(idx);
      }
      const r = Math.floor((s.current + s.w * 0.7) / s.w);
      if (r > s.reachedIdx) {
        s.reachedIdx = r;
        setReached(r);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - s.last);
      s.last = now;
      const k = reduce ? 1 : 1 - Math.exp(-dt / (s.drag?.moved ? 40 : 120));
      s.current += (s.target - s.current) * k;
      if (Math.abs(s.target - s.current) < 0.3) s.current = s.target;
      render();
      s.raf = s.current !== s.target || s.drag?.moved ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (s.raf) return;
      s.last = performance.now();
      s.raf = requestAnimationFrame(tick);
    };

    const goTo = (i: number) => {
      s.gesture = null;
      s.target = clamp(Math.round(i), 0, PANEL_COUNT - 1) * s.w;
      kick();
    };

    /* direction-aware snap: a deliberate nudge (> 6% of a panel) commits to the next panel */
    const settle = () => {
      const start = s.gesture ?? s.target;
      const dx = s.target - start;
      const pos = s.target / s.w;
      const idx =
        Math.abs(dx) > s.w * 0.06 ? (dx > 0 ? Math.ceil(pos - 0.001) : Math.floor(pos + 0.001)) : Math.round(start / s.w);
      goTo(idx);
    };

    /* the screenshots lightbox is a modal <dialog>: while it is open the poster stays put */
    const modal = () => !!document.querySelector("dialog[open]");

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || modal()) return; // pinch-zoom, or the lightbox is open
      const t = e.target as HTMLElement;
      if (t.closest?.("textarea") && t.closest("textarea")!.scrollHeight > t.closest("textarea")!.clientHeight) return;
      e.preventDefault();
      let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (e.deltaMode === 1) d *= 32;
      else if (e.deltaMode === 2) d *= s.w;
      if (s.gesture === null) s.gesture = s.target;
      s.target = clamp(s.target + d, 0, max());
      clearTimeout(s.idle);
      s.idle = setTimeout(settle, 170);
      kick();
    };

    const interactive = (el: EventTarget | null) =>
      (el as HTMLElement | null)?.closest?.("a, button, input, textarea, select, label, [data-no-drag]");

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || interactive(e.target) || modal()) return;
      if (e.pointerType === "mouse") e.preventDefault();
      s.drag = { x: e.clientX, start: s.target, moved: false, id: e.pointerId };
      s.gesture = s.target;
    };
    const onMove = (e: PointerEvent) => {
      const d = s.drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 5) {
        d.moved = true;
        st.setPointerCapture?.(d.id);
        st.classList.add("is-dragging");
      }
      if (d.moved) {
        s.target = clamp(d.start - dx * 1.15, 0, max());
        kick();
      }
    };
    const onUp = (e: PointerEvent) => {
      const d = s.drag;
      if (!d || e.pointerId !== d.id) return;
      s.drag = null;
      st.classList.remove("is-dragging");
      if (d.moved) {
        const kill = (ev: Event) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener("click", kill, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", kill, true), 0);
        settle();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (modal() || t.closest("input, textarea, select, [contenteditable='true'], [role=radiogroup], [role=tablist]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const cur = Math.round(s.target / s.w);
      const next: Record<string, number> = {
        ArrowRight: cur + 1,
        ArrowDown: cur + 1,
        PageDown: cur + 1,
        ArrowLeft: cur - 1,
        ArrowUp: cur - 1,
        PageUp: cur - 1,
        Home: 0,
        End: PANEL_COUNT - 1,
      };
      if (e.key === " " && !t.closest("button, a")) next[" "] = e.shiftKey ? cur - 1 : cur + 1;
      if (!(e.key in next)) return;
      e.preventDefault();
      goTo(next[e.key]);
    };

    /* keep keyboard focus and the visible panel in agreement */
    const onFocus = (e: FocusEvent) => {
      st.scrollLeft = 0;
      st.scrollTop = 0;
      const panel = (e.target as HTMLElement).closest?.("[data-panel]");
      if (!panel) return;
      const i = Number(panel.getAttribute("data-panel"));
      if (i !== Math.round(s.target / s.w)) goTo(i);
    };

    const onResize = () => {
      const i = Math.round(s.target / s.w);
      s.w = st.clientWidth;
      s.h = st.clientHeight;
      s.target = s.current = i * s.w;
      layout();
      render();
    };

    engine.current = {
      goTo,
      scrub: (ratio) => {
        s.gesture = null;
        s.target = clamp(ratio, 0, 1) * max();
        kick();
      },
      release: () => goTo(s.target / s.w),
    };

    layout();
    render();
    const relayout = () => {
      layout();
      render();
    };
    document.fonts?.ready.then(relayout).catch(() => {});
    const last = tr.querySelector("[data-panel='5']");
    const ro = typeof ResizeObserver !== "undefined" && last ? new ResizeObserver(relayout) : null;
    if (ro && last) ro.observe(last);
    window.addEventListener("wheel", onWheel, { passive: false });
    st.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    st.addEventListener("focusin", onFocus);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(s.raf);
      clearTimeout(s.idle);
      ro?.disconnect();
      window.removeEventListener("wheel", onWheel);
      st.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      st.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", onResize);
      tr.style.transform = "";
      engine.current = null;
    };
  }, [desktop]);

  /** Jump to a panel; on mobile, to a named block (falls back to the panel). */
  const jump = useCallback(
    (i: number, anchor?: string) => {
      if (desktop && engine.current) {
        engine.current.goTo(i);
        return;
      }
      const el = (anchor && document.getElementById(anchor)) || document.getElementById(`p${i + 1}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [desktop],
  );

  /* scrubber drag */
  const onRailDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rail.current;
    if (!r || !engine.current) return;
    r.setPointerCapture(e.pointerId);
    const at = (x: number) => {
      const b = r.getBoundingClientRect();
      engine.current?.scrub((x - b.left) / b.width);
    };
    at(e.clientX);
    const move = (ev: PointerEvent) => at(ev.clientX);
    const up = () => {
      engine.current?.release();
      r.removeEventListener("pointermove", move);
      r.removeEventListener("pointerup", up);
      r.removeEventListener("pointercancel", up);
    };
    r.addEventListener("pointermove", move);
    r.addEventListener("pointerup", up);
    r.addEventListener("pointercancel", up);
  };

  const cell = "flex items-center gap-2 px-3 transition-colors duration-500 ease-bass hover:text-signal";

  return (
    <>
      {/* --- Top-left mark --- */}
      <button
        type="button"
        onClick={() => jump(0)}
        aria-label="CV Studio by Liran Zehavi - back to start"
        className="group fixed left-4 top-4 z-50 flex h-8 items-center gap-2.5 hair bg-paper/85 px-2.5 text-ink backdrop-blur-md md:left-[3vw] md:top-5"
      >
        <span className="flex items-center gap-2.5 transition-colors duration-500 ease-bass group-hover:text-signal">
          <LogoMark className="h-[14px] w-auto" />
          <span className="t-label hidden font-bold sm:inline">CV Studio</span>
        </span>
        <span aria-hidden className="hidden h-3.5 w-px bg-ink/30 sm:block" />
        <span className="t-label hidden font-bold text-ink sm:inline">By Liran Zehavi</span>
      </button>

      {/* --- Top-right utility --- */}
      <nav
        aria-label="Utility"
        className="t-label fixed right-4 top-4 z-50 flex h-8 items-stretch hair bg-paper/85 backdrop-blur-md md:right-[3vw] md:top-5"
      >
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={`${cell} group`} aria-label={`Star on GitHub${stars !== null ? `, ${stars} stars` : ""}`}>
          <span aria-hidden>⭐</span>
          <span className="hidden lg:inline">Star</span>
          <span className="tnum min-w-[1.5ch] text-meta group-hover:text-signal">{stars ?? "-"}</span>
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-ink px-3 font-bold text-paper transition-colors duration-500 ease-bass hover:bg-signal"
        >
          <span className="lg:hidden">Get</span>
          <span className="hidden lg:inline">Get CV Studio</span>
          <span aria-hidden>↗</span>
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setShots(true)}
          className={`${cell} hair-l font-bold text-ink`}
        >
          <span className="md:hidden">Proof</span>
          <span className="hidden md:inline">[ Proof It Exists</span>
          <span aria-hidden>↗</span>
          <span className="hidden md:inline">]</span>
        </button>
        <button type="button" onClick={() => jump(5, "contact-block")} className={`${cell} hair-l`}>
          <span className="xl:hidden">Talk</span>
          <span className="hidden xl:inline">Talk Product &amp; AI</span>
        </button>
        <button type="button" onClick={() => jump(5, "coffee-block")} className={`${cell} hair-l`} aria-label="Buy me a coffee">
          <span aria-hidden>☕</span>
        </button>
      </nav>

      {/* --- The poster --- */}
      <div ref={stage} className="stage md:cursor-grab">
        <div ref={track} className="track relative">
          {/* the pen line spans the entire 600vw track */}
          <svg
            ref={svg}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-20 hidden h-full w-[600vw] md:block"
            preserveAspectRatio="none"
          >
            <defs>
              <PenGradient ref={grad} id="pen-ink" width={6} />
            </defs>
            <path ref={pen} fill="url(#pen-ink)" />
            <path ref={arrow} fill="#FF3B1D" />
          </svg>

          <Panels reached={reached} desktop={desktop} stars={stars} jump={jump} openShots={() => setShots(true)} />
        </div>
      </div>

      {/* --- Progress scrubber (desktop) --- */}
      <div className="fixed inset-x-[8vw] bottom-3 z-40 hidden h-9 items-center gap-6 md:flex">
        <p className="t-label tnum w-[7ch] shrink-0" aria-hidden>
          {pad(active + 1)} <span className="text-meta">/ {pad(PANEL_COUNT)}</span>
        </p>
        <div
          ref={rail}
          role="slider"
          tabIndex={0}
          aria-label="Poster position"
          aria-valuemin={1}
          aria-valuemax={PANEL_COUNT}
          aria-valuenow={active + 1}
          aria-valuetext={`${pad(active + 1)} of ${pad(PANEL_COUNT)}, ${NAMES[active]}`}
          onPointerDown={onRailDown}
          className="relative h-9 flex-1 cursor-pointer touch-none"
        >
          <span aria-hidden className="absolute inset-x-0 top-[17.5px] h-px bg-ink/25" />
          <span
            ref={fill}
            aria-hidden
            className="absolute left-0 top-[17px] h-[1.5px] w-full origin-left bg-ink"
            style={{ transform: "scaleX(0)" }}
          />
          {NAMES.map((_, i) => (
            <span
              key={i}
              aria-hidden
              className={`absolute top-[14px] h-2 w-px ${i <= active ? "bg-ink" : "bg-ink/40"}`}
              style={{ left: `${(i / (PANEL_COUNT - 1)) * 100}%` }}
            />
          ))}
          <span
            ref={knob}
            aria-hidden
            className="absolute top-[13.5px] h-[9px] w-[9px] -translate-x-1/2 bg-signal"
            style={{ left: "0%" }}
          />
        </div>
        <p className="t-label hidden w-[22ch] shrink-0 text-right text-meta lg:block" aria-live="polite">
          {NAMES[active]}
        </p>
      </div>

      <ScreenshotsModal open={shots} onClose={() => setShots(false)} />
    </>
  );
}

