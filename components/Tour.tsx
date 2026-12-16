"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { HudView, RadarView, ReviewView, TailorView } from "./ProductUI";

type Note = [string, string];

export const VIEWS: { tab: string; title: string; lede: string; notes: Note[] }[] = [
  {
    tab: "Job Radar",
    title: "Job Radar",
    lede: "Every open role at the companies you picked, pulled into one board each morning.",
    notes: [
      ["Target companies", "You choose the companies. CV Studio scans their career pages on a schedule and counts what is new."],
      ["Job sources", "Career pages, a Gmail label for job-alert emails, and LinkedIn alerts arriving through that label."],
      ["Source pills", "Each card shows where the role was found, so one posting seen three ways is still one card."],
      ["Tailor CV", "One click hands the role to CV Studio with the job description already attached."],
    ],
  },
  {
    tab: "CV Tailoring",
    title: "CV Tailoring & Fact Check",
    lede: "Your CV, rewritten for one job description, then checked line by line against your Master CV.",
    notes: [
      ["Top requirements", "Pulled from the job description and matched to your real background. Gaps stay gaps."],
      ["Before / after", "Phrasing is reworded for the role. Facts (numbers, team sizes, products) are carried over untouched."],
      ["Fact check", "Titles, dates, metrics and skills are compared with the Master CV before anything is saved."],
      ["Blocked claim", "An invented claim is caught and reverted to what your Master CV actually says."],
    ],
  },
  {
    tab: "InterviewHUD",
    title: "Live InterviewHUD + Prep",
    lede: "A brief for the person you are meeting, in the language you want, floating where only you can see it.",
    notes: [
      ["Menu bar", "The HUD lives in the macOS menu bar with a call timer, one click away during the call."],
      ["Hidden from share", "The window is excluded from screen capture on Zoom, Meet and Teams. Try the tabs, they work."],
      ["Their view", "What the other side sees when you share your screen: the call, and nothing else."],
      ["Brief language", "English, Hebrew (right to left) or German, independent of the language your CV is in."],
    ],
  },
  {
    tab: "Interview Review",
    title: "Stereo Interview Review",
    lede: "The call recorded in stereo, so CV Studio always knows who said what, and what you can say better.",
    notes: [
      ["Two channels", "Interviewer on the left channel, your microphone on the right. No guessing who is speaking."],
      ["Missed opportunities", "Moments where your Master CV had a stronger answer than the one you gave, with timestamps."],
      ["Transcript", "Speaker-labelled and time-stamped, so you can jump straight to the question."],
      ["Engine", "Your own API key, a local Ollama model, or no AI at all. Recordings stay on your machine."],
    ],
  },
];

export function Tour({ view, setView }: { view: number | null; setView: (v: number | null) => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const body = useRef<HTMLDivElement>(null);
  const open = view !== null;

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    body.current?.scrollTo({ top: 0 });
  }, [view]);

  const go = (i: number, focus = false) => {
    const n = (i + VIEWS.length) % VIEWS.length;
    setView(n);
    if (focus) tabs.current[n]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (view === null) return;
    const map: Record<string, number> = { ArrowRight: view + 1, ArrowLeft: view - 1, Home: 0, End: VIEWS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(map[e.key], true);
  };

  const v = VIEWS[view ?? 0];
  const i = view ?? 0;
  const screens: ReactNode[] = [
    <RadarView key="r" onTailor={() => go(1)} />,
    <TailorView key="t" />,
    <HudView key="h" />,
    <ReviewView key="v" />,
  ];

  return (
    <dialog
      ref={dlg}
      aria-labelledby="tour-title"
      onClose={() => setView(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setView(null);
      }}
      className="tour m-auto h-[min(100dvh_-_1.5rem,920px)] max-h-none w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden border-[1.5px] border-ink bg-paper p-0 text-ink"
    >
      {open && (
        <div className="flex h-full flex-col">
          {/* header */}
          <div className="flex items-center justify-between gap-4 border-b-[1.5px] border-ink bg-card py-2 pl-4 pr-2">
            <p className="t-label flex min-w-0 items-center gap-2 font-bold">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 bg-signal" />
              <span id="tour-title" className="truncate">
                CV Studio · UI Tour
              </span>
              <span className="hidden font-semibold text-meta sm:inline">· Fictional demo data</span>
            </p>
            <button
              type="button"
              onClick={() => setView(null)}
              className="t-label h-8 shrink-0 bg-ink px-3 font-bold text-paper transition-colors duration-300 ease-bass hover:bg-signal"
            >
              [ Close <span aria-hidden>✕</span> ]<span className="sr-only">, or press Escape</span>
            </button>
          </div>

          {/* tabs */}
          <div role="tablist" aria-label="Product views" onKeyDown={onTabKey} className="flex overflow-x-auto border-b-[1.5px] border-ink bg-paper">
            {VIEWS.map((x, k) => (
              <button
                key={x.tab}
                ref={(el) => {
                  tabs.current[k] = el;
                }}
                type="button"
                role="tab"
                id={`tour-tab-${k}`}
                aria-selected={k === i}
                aria-controls="tour-panel"
                tabIndex={k === i ? 0 : -1}
                onClick={() => go(k)}
                className={`t-label flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-3 font-bold transition-colors duration-300 ease-bass ${
                  k > 0 ? "border-l border-ink/20" : ""
                } ${k === i ? "bg-ink text-paper" : "text-ink hover:bg-ink/10"}`}
              >
                <span className={k === i ? "text-signal" : "text-meta"}>{String(k + 1).padStart(2, "0")}</span>
                {x.tab}
              </button>
            ))}
          </div>

          {/* view */}
          <div ref={body} className="flex-1 overflow-y-auto overscroll-contain">
            <div role="tabpanel" id="tour-panel" aria-labelledby={`tour-tab-${i}`} tabIndex={0} className="p-4 outline-none sm:p-6">
              <h2 className="text-[clamp(1.35rem,2.4vw,1.85rem)] font-extrabold leading-tight tracking-[-0.02em]">{v.title}</h2>
              <p className="mt-1 max-w-[62ch] text-[15.5px] font-medium text-meta">{v.lede}</p>

              <div className="mt-5">{screens[i]}</div>

              <ol className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t-[1.5px] border-ink pt-4 sm:grid-cols-2" aria-label="What each numbered area does">
                {v.notes.map(([t, d], k) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="flex h-[22px] min-w-[22px] items-center justify-center bg-signal font-mono text-[12px] font-bold text-paper">
                      {k + 1}
                    </span>
                    <p className="text-[14.5px] leading-[1.45]">
                      <span className="font-bold">{t}. </span>
                      <span className="font-medium text-meta">{d}</span>
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* footer */}
          <div className="flex items-center justify-between gap-3 border-t-[1.5px] border-ink bg-card px-2 py-2">
            <button type="button" onClick={() => go(i - 1)} className="btn btn-line t-label h-8 px-3">
              <span aria-hidden>←</span> {VIEWS[(i + VIEWS.length - 1) % VIEWS.length].tab}
            </button>
            <p className="t-label tnum hidden text-meta sm:block" aria-hidden>
              {String(i + 1).padStart(2, "0")} / {String(VIEWS.length).padStart(2, "0")}
            </p>
            <button type="button" onClick={() => go(i + 1)} className="btn btn-line t-label h-8 px-3">
              {VIEWS[(i + 1) % VIEWS.length].tab} <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
