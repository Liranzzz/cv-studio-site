"use client";

import { useEffect, useRef, useState } from "react";

/* Real screenshots of the CV Studio dashboard (fictional demo profile), copied from ~/CV/docs/screenshots. */
const SHOTS = [
  {
    src: "/screenshots/01-job-radar.png",
    title: "01 · Daily Triage & Job Radar",
    caption: "Every new role from company career pages, ATS boards and your Gmail job-alert label, in one inbox.",
  },
  {
    src: "/screenshots/02-cv-tailoring.png",
    title: "02 · Fact-Locked CV & PDF Preview",
    caption: "The tailored CV in Markdown next to its rendered PDF. Every line is checked against your Master CV before it is saved.",
  },
  {
    src: "/screenshots/03-interview-prep.png",
    title: "03 · Interactive Interview Prep",
    caption: "A brief for the person you are meeting, here a Hiring Manager round, with recall anchors you can grab in five seconds.",
  },
  {
    src: "/screenshots/04-interview-review.png",
    title: "04 · Local Stereo Interview Review",
    caption: "A stereo recording turned into what went well, what you missed from your CV, and the next round's questions. Local model, your key, or no AI.",
  },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

export function ScreenshotsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const go = (n: number) => setI((n + SHOTS.length) % SHOTS.length);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) {
      setI(0);
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const shot = SHOTS[i];

  return (
    <dialog
      ref={dlg}
      aria-labelledby="shots-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          go(i + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
      className="shots m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto overscroll-contain border-[1.5px] border-ink bg-paper p-0 text-ink"
    >
      {open && (
        <div className="flex flex-col">
          {/* header */}
          <div className="flex items-center justify-between gap-4 border-b-[1.5px] border-ink bg-card py-2 pl-4 pr-2">
            <p className="t-label flex min-w-0 items-center gap-2 font-bold">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 bg-signal" />
              <span id="shots-title" className="truncate">
                Proof it exists
              </span>
              <span className="hidden font-semibold text-meta sm:inline">· Real app, fictional demo data</span>
            </p>
            <button
              type="button"
              onClick={onClose}
              className="t-label h-8 shrink-0 bg-ink px-3 font-bold text-paper transition-colors duration-300 ease-bass hover:bg-signal"
            >
              [ Close <span aria-hidden>✕</span> ]<span className="sr-only">, or press Escape</span>
            </button>
          </div>

          {/* screenshot */}
          <figure className="p-3 sm:p-5">
            <div className="border-[1.5px] border-ink bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={shot.src}
                src={shot.src}
                alt={`${shot.title}. ${shot.caption}`}
                width={2880}
                height={1800}
                className="block h-auto w-full"
                decoding="async"
              />
            </div>
            <figcaption className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5" aria-live="polite">
              <span className="shrink-0 text-[17px] font-extrabold tracking-[-0.01em]">{shot.title}</span>
              <span className="text-[15.5px] font-medium text-meta">{shot.caption}</span>
            </figcaption>
          </figure>

          {/* navigation */}
          <div className="flex items-center justify-between gap-3 border-t-[1.5px] border-ink bg-card px-2 py-2">
            <button type="button" onClick={() => go(i - 1)} className="btn btn-line t-label h-8 px-3" aria-label="Previous screenshot">
              <span aria-hidden>←</span> Prev
            </button>
            <div className="flex items-center gap-1.5" role="group" aria-label="Choose screenshot">
              {SHOTS.map((s, k) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={s.title}
                  aria-current={k === i ? "true" : undefined}
                  className={`t-label tnum h-8 w-9 border-[1.5px] border-ink font-bold transition-colors duration-300 ease-bass ${
                    k === i ? "bg-ink text-paper" : "bg-card text-ink hover:bg-ink/10"
                  }`}
                >
                  {pad(k + 1)}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(i + 1)} className="btn btn-line t-label h-8 px-3" aria-label="Next screenshot">
              Next <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
