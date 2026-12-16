"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ContactForm } from "./ContactForm";
import { HudCrop, RadarCrop, StereoCrop, TailorCrop } from "./ProductUI";
import { VIEWS } from "./Tour";
import { LogoMark } from "./Logo";
import { MobilePen } from "./Pen";
import { COFFEE_URL, LINKEDIN_URL, REPO_URL, SETUP_COMMAND } from "@/lib/site";

export const NAMES = ["CV Studio", "Tab chaos", "AI hallucination", "Live call panic", "Amnesia & privacy", "The punchline"];
export const PANEL_COUNT = NAMES.length;

const pad = (n: number) => String(n).padStart(2, "0");
const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

type Props = {
  reached: number;
  desktop: boolean;
  stars: number | null;
  jump: (i: number, anchor?: string) => void;
  openTour: (view: number) => void;
};

function Panel({ i, seen, children, className = "" }: { i: number; seen: boolean; children: ReactNode; className?: string }) {
  return (
    <section
      id={`p${i + 1}`}
      data-panel={i}
      data-seen={seen}
      aria-label={`${pad(i + 1)} of ${pad(PANEL_COUNT)}: ${NAMES[i]}`}
      className={`panel relative flex min-h-[100svh] w-full shrink-0 flex-col px-6 pb-16 pt-28 md:h-full md:min-h-0 md:w-screen md:px-[8vw] md:pb-[13vh] md:pt-[14vh] ${className}`}
    >
      {i > 0 && (
        <p className="t-label absolute left-6 top-16 text-meta md:left-[8vw] md:top-[30px]">
          <span className="font-bold text-ink">{pad(i + 1)}</span> / {pad(PANEL_COUNT)}
          <span className="hidden sm:inline"> &nbsp;·&nbsp; {NAMES[i]}</span>
        </p>
      )}
      {children}
    </section>
  );
}

/* The value callout: one unmistakable block per panel. */
function Callout({
  lines,
  compact = false,
  className = "",
}: {
  lines: [ReactNode, ReactNode];
  compact?: boolean;
  className?: string;
}) {
  return (
    <aside className={`callout ${compact ? "p-6" : "p-5 md:p-6"} ${className}`}>
      <p className="t-label inline-flex shrink-0 items-center gap-2 bg-ink px-2.5 py-1 font-bold text-paper">
        <span aria-hidden className="h-1.5 w-1.5 bg-signal" />
        What it actually does
      </p>
      <div className={`${compact ? "mt-5 text-[17px]" : "callout-text mt-4 text-[16px]"} space-y-3 leading-[1.5] text-ink`}>
        <p className="font-semibold">{lines[0]}</p>
        <p className="font-medium">{lines[1]}</p>
      </div>
    </aside>
  );
}

/* --- 01 --- */

function TitlePanel({ seen }: { seen: boolean }) {
  return (
    <Panel i={0} seen={seen} className="items-center justify-center overflow-hidden md:overflow-visible">
      <MobilePen />
      <div className="relative flex flex-col items-center">
        <LogoMark className="mb-6 h-[clamp(1.75rem,3.2vw,2.75rem)] w-auto text-ink md:mb-8" />
        <h1 className="t-title text-center uppercase">
          <span className="block md:inline">CV</span>
          <span className="hidden md:inline"> </span>
          <span className="block md:inline">Studio</span>
        </h1>
        <p className="mt-6 flex items-center gap-3 text-[clamp(1.05rem,1.5vw,1.35rem)] font-bold tracking-[-0.01em] text-ink md:mt-8">
          <span aria-hidden className="h-[1.5px] w-8 bg-ink" />
          A tool by Liran Zehavi
          <span aria-hidden className="h-[1.5px] w-8 bg-ink" />
        </p>
      </div>
      <p className="t-label absolute bottom-8 left-6 flex items-center gap-3 font-bold text-ink md:bottom-[9vh] md:left-[8vw]">
        <span aria-hidden className="hidden md:inline">→</span>
        <span aria-hidden className="md:hidden">↓</span>
        <span className="hidden md:inline">Scroll / Drag</span>
        <span className="md:hidden">Scroll</span>
      </p>
    </Panel>
  );
}

/* --- 02-05 --- */

type Quote = { lines: string[]; does: [ReactNode, ReactNode]; crop: (openTour: (v: number) => void) => ReactNode };

const QUOTES: Quote[] = [
  {
    lines: [
      "I have 47 open tabs, three color-coded spreadsheets,",
      "and I just applied to the same role twice",
      "because a LinkedIn guru told me to ‘out-hustle the algorithm.’",
    ],
    does: [
      "Point CV Studio at the companies you actually want to work for and connect your Gmail job alerts. It scans open roles automatically, pulls every matching position into one clean board, and flags companies you already applied to so you never embarrass yourself by applying twice.",
      "Instead of juggling browser tabs and messy spreadsheets, you see every active lead, status, and follow-up date in one place on your computer.",
    ],
    crop: (open) => <RadarCrop onTailor={() => open(1)} />,
  },
  {
    lines: [
      "Another AI wrapper just rewrote my CV and claimed I ‘spearheaded global quantum synergy.’",
      "I shipped a B2B roadmap - I didn’t land on Mars.",
    ],
    does: [
      "Paste a job description and CV Studio rewrites your resume and cover letter to highlight the parts of your real background that match that specific role.",
      "Before anything is saved, a built-in fact check compares every line against your master CV and blocks any invented titles, fake skills, or inflated claims. You get a tailored application you can actually defend in an interview.",
    ],
    crop: () => <TailorCrop />,
  },
  {
    lines: [
      "Nothing kills confidence faster",
      "than frantically Alt-Tabbing through messy notes",
      "while sharing your screen on a live call.",
    ],
    does: [
      "Before each call, CV Studio builds a concise interview brief tailored to who you are speaking with (recruiter, hiring manager, or peer) in your preferred language, even if your CV is in another language.",
      "During the video call, your key talking points, metrics, and questions sit in a floating macOS Menu Bar window that stays completely invisible when you share your screen on Zoom, Meet, or Teams.",
    ],
    crop: () => <HudCrop />,
  },
  {
    lines: [
      "I finished a great interview, forgot half their questions ten minutes later,",
      "and I’m not uploading my career history to some random cloud startup.",
    ],
    does: [
      "A lightweight desktop recorder captures the interviewer's voice on one audio channel and your microphone on the other (Mac and Windows), then feeds the call back into CV Studio to surface missed opportunities and sharpen your answers for the next round.",
      "Everything stays stored locally on your machine. Connect your own AI key (Gemini, Claude, or OpenAI), run completely offline with local Ollama, or use the app with zero AI at all.",
    ],
    crop: () => <StereoCrop />,
  },
];

/* A 1:1 crop of the real UI, framed like a plate in an architectural drawing. */
function UICard({ view, openTour, children }: { view: number; openTour: (v: number) => void; children: ReactNode }) {
  return (
    <figure className="border-[1.5px] border-ink bg-card">
      <figcaption className="flex items-center justify-between gap-3 border-b-[1.5px] border-ink py-1.5 pl-3.5 pr-1.5">
        <span className="t-label flex min-w-0 items-center gap-2 text-meta">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 bg-signal" />
          <span className="truncate">
            <span className="font-bold text-ink">{VIEWS[view].tab}</span> · Demo data
          </span>
        </span>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => openTour(view)}
          className="t-label h-8 shrink-0 bg-ink px-3 font-bold text-paper transition-colors duration-300 ease-bass hover:bg-signal"
        >
          [ Expand Full UI <span aria-hidden>↗</span> ]
        </button>
      </figcaption>
      <div className="p-3.5 md:p-4">{children}</div>
    </figure>
  );
}

function QuotePanel({ i, q, seen, openTour }: { i: number; q: Quote; seen: boolean; openTour: (v: number) => void }) {
  return (
    <Panel i={i} seen={seen}>
      <div className="grid flex-1 grid-cols-1 content-center gap-10 md:grid-cols-12 md:items-center md:gap-x-[4vw]">
        <figure data-in style={stagger(0)} className="md:col-span-5">
          <blockquote className="t-quote space-y-[2.2vh] text-ink">
            {q.lines.map((line, k) => (
              <p key={k} className="relative">
                {k === 0 && (
                  <span aria-hidden className="absolute -translate-x-full pr-1 text-signal">
                    “
                  </span>
                )}
                {line}
                {k === q.lines.length - 1 && (
                  <span aria-hidden className="text-signal">
                    ”
                  </span>
                )}
              </p>
            ))}
          </blockquote>
          <figcaption className="t-label mt-[3.5vh] text-meta">- A job seeker, before CV Studio</figcaption>
        </figure>

        <div data-in style={stagger(1)} className="flex flex-col gap-4 md:col-span-7">
          <UICard view={i - 1} openTour={openTour}>
            {q.crop(openTour)}
          </UICard>
          <Callout lines={q.does} />
        </div>
      </div>
    </Panel>
  );
}

/* --- 06 --- */

const TIERS = [
  { price: 5, name: "Espresso" },
  { price: 15, name: "Double" },
  { price: 25, name: "Full pot" },
] as const;

function Terminal() {
  const [copied, setCopied] = useState(false);
  const t = useRef(0);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_COMMAND);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = SETUP_COMMAND;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="border-[1.5px] border-ink bg-card">
      <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-ink py-1.5 pl-4 pr-1.5">
        <p className="t-label text-meta">Dashboard · macOS / Linux</p>
        <button
          type="button"
          onClick={copy}
          className={`t-label h-8 shrink-0 px-3 font-bold text-paper transition-colors duration-300 ease-bass ${
            copied ? "bg-signal" : "bg-ink hover:bg-signal"
          }`}
        >
          <span aria-live="polite">{copied ? "[ Copied ✓ ]" : "[ Copy Command ]"}</span>
        </button>
      </div>
      <p className="t-code break-all px-4 py-3 text-ink">
        <span className="select-none font-bold text-signal">$ </span>
        {SETUP_COMMAND}
      </p>
    </div>
  );
}

function ZoneLabel({ n, title }: { n: string; title: string }) {
  return (
    <p className="t-label flex items-center gap-3 border-b-[1.5px] border-ink pb-2.5 font-bold text-ink">
      <span className="text-signal">{n}</span>
      {title}
    </p>
  );
}

function GetTheTool() {
  return (
    <div id="setup-block" className="scroll-mt-24">
      <ZoneLabel n="01" title="Get the tool" />
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-pen-target
        className="btn btn-solid group mt-4 h-14 w-full px-5 text-[17px]"
      >
        Open CV Studio on GitHub
        <span aria-hidden className="text-[18px] transition-transform duration-500 ease-bass group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
          ↗
        </span>
      </a>
      <div className="mt-4">
        <Terminal />
      </div>
    </div>
  );
}

function LinkedInGlyph() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="currentColor">
      <path d="M0 1.15C0 .5.53 0 1.2 0h13.6c.67 0 1.2.5 1.2 1.15v13.7c0 .64-.53 1.15-1.2 1.15H1.2C.53 16 0 15.49 0 14.85V1.15zM4.85 13.4V6.17H2.44v7.23h2.4zm-1.2-8.22c.84 0 1.36-.56 1.36-1.25-.02-.71-.52-1.25-1.35-1.25-.82 0-1.36.54-1.36 1.25 0 .7.52 1.25 1.33 1.25h.02zm2.53 8.22h2.4V9.36c0-.21.02-.43.08-.58.17-.43.57-.88 1.23-.88.87 0 1.21.66 1.21 1.63v3.87h2.4V9.25c0-2.22-1.18-3.26-2.76-3.26-1.28 0-1.84.71-2.16 1.21v.03h-.02l.02-.03V6.17h-2.4c.03.68 0 7.23 0 7.23z" />
    </svg>
  );
}

function TalkAndSupport({ stars }: { stars: number | null }) {
  const [tier, setTier] = useState<(typeof TIERS)[number]>(TIERS[1]);
  return (
    <div>
      <ZoneLabel n="02" title="Talk product & support" />
      <h3 className="mt-4 text-[clamp(1.5rem,2.3vw,2.1rem)] font-black leading-none tracking-[-0.035em] text-ink">
        Built by Liran Zehavi
      </h3>
      <div className="mt-4 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6">
        <div className="flex flex-col gap-2.5">
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="btn btn-solid h-12 px-4 text-[15px]">
            <span className="flex items-center gap-2.5">
              <LinkedInGlyph />
              Let’s talk Product &amp; AI
            </span>
            <span aria-hidden>↗</span>
          </a>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="btn btn-line h-12 px-4 text-[15px]">
            <span className="flex items-center gap-2.5">
              <span aria-hidden>⭐</span> Star on GitHub
            </span>
            <span className="t-label tnum font-bold">{stars ?? "-"}</span>
          </a>
          <div id="coffee-block" className="scroll-mt-24 pt-2">
            <div role="group" aria-label="Coffee size" className="grid grid-cols-3 gap-1.5">
              {TIERS.map((t) => (
                <button
                  key={t.price}
                  type="button"
                  aria-pressed={t.price === tier.price}
                  onClick={() => setTier(t)}
                  className="btn btn-line tnum h-10 justify-center px-2 text-[15px]"
                  title={t.name}
                >
                  ${t.price}
                </button>
              ))}
            </div>
            <a
              href={COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line btn-coffee mt-1.5 h-11 w-full px-4 text-[15px]"
            >
              <span>
                <span aria-hidden>☕</span> Buy me a coffee · <span className="tnum">${tier.price}</span>
              </span>
              <span aria-hidden>→</span>
            </a>
          </div>
        </div>
        <div id="contact-block" className="scroll-mt-24">
          <ContactForm source="Panel 06" />
        </div>
      </div>
    </div>
  );
}

function PunchPanel({ seen, stars, jump }: { seen: boolean; stars: number | null; jump: Props["jump"] }) {
  return (
    <Panel i={5} seen={seen} className="md:pb-[11vh] md:pt-[10.5vh]">
      <div className="flex flex-1 flex-col justify-center gap-10 md:gap-[4.5vh]">
        {/* reading block */}
        <div data-in style={stagger(0)} className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-[4vw]">
          <div className="lg:col-span-7">
            <h2 className="t-punch space-y-[1.4vh] text-ink">
              <span className="block">
                <span className="text-signal">“</span>Look - if you show up to a final round in a tank top with a Crocs
                shoe balanced on your head, this tool won’t save you.
              </span>
              <span className="block">
                For every other stupid friction in job hunting, it takes one more worry off your plate.
                <span className="text-signal">”</span>
              </span>
            </h2>
            <button type="button" onClick={() => jump(0)} className="btn btn-line t-label mt-5 h-9 gap-2.5 px-3.5 font-bold">
              <span aria-hidden className="text-[14px] leading-none">
                ↺
              </span>
              Back to start
            </button>
          </div>
          <Callout
            compact
            className="lg:col-span-5"
            lines={[
              "Finds the roles, keeps your CV honest, hides your notes, and remembers every interview.",
              "Free, open source, local-first. Your key, Ollama, or no AI.",
            ]}
          />
        </div>

        {/* interactive zones */}
        <div data-in style={stagger(1)} className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-[4vw]">
          <div className="lg:col-span-5">
            <GetTheTool />
          </div>
          <div className="lg:col-span-7">
            <TalkAndSupport stars={stars} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function Panels({ reached, desktop, stars, jump, openTour }: Props) {
  const seen = (i: number) => !desktop || i <= reached;
  return (
    <>
      <TitlePanel seen={seen(0)} />
      {QUOTES.map((q, k) => (
        <QuotePanel key={k} i={k + 1} q={q} seen={seen(k + 1)} openTour={openTour} />
      ))}
      <PunchPanel seen={seen(5)} stars={stars} jump={jump} />
    </>
  );
}
