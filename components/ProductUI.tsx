"use client";

/*
  Product UI, redrawn at 1:1 readable size for the poster.
  Layout and labels follow the real CV Studio dashboard (Daily Triage, CV Studio,
  Applied Radar, Settings; InterviewHUD; Interview Review). Every name, company,
  role, metric and bullet below is fictional demo data.
*/

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { LogoMark } from "./Logo";

/* ------------------------------------------------------------------ */
/* Demo data (fictional)                                               */
/* ------------------------------------------------------------------ */

export const CANDIDATE = { name: "Maya Ben-Ami", initials: "MB", headline: "Senior Product Manager · Billing & Platform" };

type Source = "career" | "gmail" | "linkedin";
const SOURCE_LABEL: Record<Source, string> = {
  career: "Company Career Page",
  gmail: "Gmail Label Sync",
  linkedin: "LinkedIn Alert",
};

type Job = {
  company: string;
  role: string;
  where: string;
  seen: string;
  sources: Source[];
  match: number;
  why: string[];
};

export const JOBS: Job[] = [
  {
    company: "Kestrel Cloud",
    role: "Senior Product Manager",
    where: "Tel Aviv · Hybrid",
    seen: "Found 2h ago",
    sources: ["career", "gmail", "linkedin"],
    match: 92,
    why: ["B2B SaaS", "Billing", "API products", "Hybrid TLV"],
  },
  {
    company: "Vektor Labs",
    role: "Product Manager, Developer Tools",
    where: "Remote · EU",
    seen: "Found 5h ago",
    sources: ["career"],
    match: 84,
    why: ["API products", "Developer tools"],
  },
  {
    company: "Northstar Systems",
    role: "Group Product Manager, Data Platform",
    where: "Berlin · Onsite",
    seen: "Found yesterday",
    sources: ["linkedin", "gmail"],
    match: 78,
    why: ["Data platform", "Team lead"],
  },
  {
    company: "Halden Analytics",
    role: "Product Lead, AI Workflows",
    where: "Remote",
    seen: "Found yesterday",
    sources: ["gmail"],
    match: 71,
    why: ["B2B SaaS"],
  },
];

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

/** Numbered annotation marker; the matching legend explains it. */
export function Pin({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center bg-signal px-1 font-mono text-[11px] font-bold leading-none text-paper ${className}`}
    >
      {n}
    </span>
  );
}

/** Radio group with roving focus and arrow keys. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className = "",
  size = "md",
}: {
  label: string;
  options: { id: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const i = options.findIndex((o) => o.id === value);
    const next = options[(i + step + options.length) % options.length];
    onChange(next.id);
    const btns = e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
    btns[(i + step + options.length) % options.length]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKey} className={`flex border-[1.5px] border-ink ${className}`}>
      {options.map((o, k) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.id)}
            className={`flex-1 whitespace-nowrap font-mono font-bold uppercase tracking-[0.08em] transition-colors duration-300 ease-bass ${
              size === "sm" ? "h-7 px-2 text-[11px]" : "h-8 px-3 text-[12px]"
            } ${k > 0 ? "border-l-[1.5px] border-ink" : ""} ${on ? "bg-ink text-paper" : "bg-card text-ink hover:bg-ink/10"}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function SourcePill({ s }: { s: Source }) {
  const mark = {
    career: "bg-ink",
    gmail: "bg-signal",
    linkedin: "border-[1.5px] border-ink bg-card",
  }[s];
  return (
    <span className="inline-flex items-center gap-1.5 border border-ink/35 bg-paper px-2 py-[3px] text-[12px] font-semibold leading-none text-ink">
      <span aria-hidden className={`h-[7px] w-[7px] ${mark}`} />
      {SOURCE_LABEL[s]}
    </span>
  );
}

function MatchMeter({ value }: { value: number }) {
  const filled = Math.round(value / 10);
  return (
    <span className="flex items-center gap-2.5" aria-label={`${value}% match with your target roles`}>
      <span aria-hidden className="flex gap-[2px]">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`h-3 w-[5px] ${i < filled ? (value >= 90 ? "bg-signal" : "bg-ink") : "bg-ink/15"}`} />
        ))}
      </span>
      <span aria-hidden className="tnum text-[14px] font-extrabold text-ink">
        {value}% match
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Job Radar                                                           */
/* ------------------------------------------------------------------ */

export function JobCard({
  job,
  onTailor,
  pins = false,
  dense = false,
}: {
  job: Job;
  onTailor?: () => void;
  pins?: boolean;
  dense?: boolean;
}) {
  return (
    <article className={`border-[1.5px] border-ink bg-card ${dense ? "p-3.5" : "p-4"}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-[15px] font-black text-paper">
          {job.company[0]}
        </span>
        <div className="min-w-0 flex-1">
          <h4 className="text-[16px] font-bold leading-snug tracking-[-0.01em] text-ink">
            {job.company} <span className="text-meta">-</span> {job.role}
          </h4>
          <p className="mt-0.5 text-[13px] font-medium text-meta">
            {job.where} · {job.seen}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {pins && <Pin n={3} className="mr-0.5" />}
        <span className="sr-only">Sources:</span>
        {job.sources.map((s) => (
          <SourcePill key={s} s={s} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-ink/15 pt-3">
        <div className="min-w-0">
          <MatchMeter value={job.match} />
          <p className="mt-1 text-[12.5px] font-medium text-meta">Matches: {job.why.join(" · ")}</p>
        </div>
        <span className="flex items-center gap-2">
          {pins && <Pin n={4} />}
          <button
            type="button"
            onClick={onTailor}
            className="inline-flex h-9 items-center gap-2 bg-ink px-3.5 text-[13.5px] font-bold text-paper transition-colors duration-300 ease-bass hover:bg-signal"
          >
            Tailor CV <span aria-hidden>→</span>
          </button>
        </span>
      </div>
    </article>
  );
}

export function RadarCrop({ onTailor }: { onTailor: () => void }) {
  return (
    <div>
      <p className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-semibold text-meta">
        <span>
          <span className="font-bold text-ink">Daily Triage</span> · auto-scanned 08:00 · 12 target companies
        </span>
        <span className="flex items-center gap-1.5 text-ink">
          <span aria-hidden className="h-[7px] w-[7px] bg-signal" />
          Gmail label &ldquo;Job Alerts&rdquo; synced
        </span>
      </p>
      <JobCard job={JOBS[0]} onTailor={onTailor} dense />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Fact-locked tailoring                                               */
/* ------------------------------------------------------------------ */

type Seg = { t: string; add?: boolean; fact?: boolean };

const BEFORE: Seg[] = [
  { t: "Managed billing roadmap. Launched " },
  { t: "usage-based pricing", fact: true },
  { t: " with a team of " },
  { t: "6 engineers", fact: true },
  { t: "; " },
  { t: "invoice disputes down 31%", fact: true },
  { t: "." },
];

const AFTER: Seg[] = [
  { t: "Owned the billing platform roadmap end to end", add: true },
  { t: ", leading " },
  { t: "6 engineers", fact: true },
  { t: " to ship " },
  { t: "usage-based pricing", fact: true },
  { t: " for API customers", add: true },
  { t: " and cut " },
  { t: "invoice disputes 31%", fact: true },
  { t: "." },
];

function Segs({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) =>
        s.add ? (
          <ins key={i} className="bg-signal/15 no-underline">
            {s.t}
          </ins>
        ) : s.fact ? (
          <span key={i} className="border-b-[1.5px] border-dotted border-ink font-bold">
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  );
}

export function FactStamp({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-2 bg-ink px-3 py-2 font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-paper ${className}`}>
      <span aria-hidden className="text-signal">
        ✓
      </span>
      Fact-locked to Master CV · 0 invented claims
    </p>
  );
}

export function TailorDiff({ pins = false }: { pins?: boolean }) {
  return (
    <div className="space-y-2.5">
      <div className="border border-ink/25 bg-paper p-3">
        <p className="t-label flex items-center gap-2 text-meta">
          Before · Master CV · Orbitline, Senior PM
        </p>
        <p className="mt-1.5 text-[14.5px] font-medium leading-[1.5] text-ink">
          <Segs segs={BEFORE} />
        </p>
      </div>
      <div className="border-[1.5px] border-ink bg-card p-3">
        <p className="t-label flex items-center gap-2 text-ink">
          {pins && <Pin n={2} />}
          After · Tailored for Kestrel Cloud
        </p>
        <p className="mt-1.5 text-[14.5px] font-medium leading-[1.5] text-ink">
          <Segs segs={AFTER} />
        </p>
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-semibold text-meta">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-4 bg-signal/15" /> Reworded for this role
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-4 border-b-[1.5px] border-dotted border-ink" /> Fact traced to Master CV
        </span>
      </p>
    </div>
  );
}

export function TailorCrop() {
  return (
    <div>
      <p className="mb-2.5 text-[12.5px] font-semibold text-meta">
        <span className="font-bold text-ink">JD asks:</span> &ldquo;Own the roadmap for a usage-based billing platform&rdquo;
      </p>
      <TailorDiff />
      <FactStamp className="mt-3" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* InterviewHUD                                                        */
/* ------------------------------------------------------------------ */

type Persona = "recruiter" | "hm" | "tech";
type Lang = "en" | "he" | "de";

const PERSONAS: { id: Persona; label: string }[] = [
  { id: "recruiter", label: "Recruiter" },
  { id: "hm", label: "Hiring Manager" },
  { id: "tech", label: "Technical" },
];

const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "he", label: "HE RTL" },
  { id: "de", label: "DE" },
];

const HUD_UI: Record<Lang, { points: string; ask: string }> = {
  en: { points: "Talking points", ask: "Ask them" },
  he: { points: "נקודות מפתח", ask: "שאלה עבורם" },
  de: { points: "Kernpunkte", ask: "Ihre Frage" },
};

const BRIEF: Record<Persona, Record<Lang, { points: string[]; ask: string }>> = {
  recruiter: {
    en: {
      points: [
        "Why Kestrel: usage-based billing is the exact problem I solved at Orbitline.",
        "Comp: anchor on the posted band, flexible on equity.",
        "Notice period: 30 days. Free for an onsite next week.",
      ],
      ask: "What does success look like in the first 90 days?",
    },
    he: {
      points: [
        "למה Kestrel: תמחור לפי שימוש הוא בדיוק הבעיה שפתרתי ב-Orbitline.",
        "שכר: להיצמד לטווח שפורסם, גמישות באופציות.",
        "תקופת הודעה מוקדמת: 30 יום. פנויה לפגישה במשרד בשבוע הבא.",
      ],
      ask: "איך נראית הצלחה ב-90 הימים הראשונים?",
    },
    de: {
      points: [
        "Warum Kestrel: nutzungsbasierte Abrechnung ist genau das Problem, das ich bei Orbitline gelöst habe.",
        "Gehalt: am ausgeschriebenen Rahmen orientieren, flexibel bei Equity.",
        "Kündigungsfrist: 30 Tage. Nächste Woche vor Ort verfügbar.",
      ],
      ask: "Woran messen Sie Erfolg in den ersten 90 Tagen?",
    },
  },
  hm: {
    en: {
      points: [
        "Usage-based pricing launch: 6 engineers, invoice disputes down 31%.",
        "How I say no: roadmap trade-offs tied to revenue impact.",
        "Monthly billing accuracy review with Finance.",
      ],
      ask: "Which billing pain hurts your customers most today?",
    },
    he: {
      points: [
        "השקת תמחור לפי שימוש: 6 מהנדסים, ירידה של 31% במחלוקות על חשבוניות.",
        "איך אני אומרת לא: סדרי עדיפויות לפי השפעה על ההכנסות.",
        "סקירה חודשית של דיוק החיוב יחד עם הכספים.",
      ],
      ask: "איזו בעיית חיוב הכי מציקה ללקוחות שלכם היום?",
    },
    de: {
      points: [
        "Launch nutzungsbasierter Preise: 6 Engineers, 31% weniger Rechnungsreklamationen.",
        "Wie ich Nein sage: Roadmap-Abwägungen nach Umsatzwirkung.",
        "Monatlicher Abrechnungs-Review mit Finance.",
      ],
      ask: "Welches Abrechnungsproblem schmerzt Ihre Kunden heute am meisten?",
    },
  },
  tech: {
    en: {
      points: [
        "Event pipeline: idempotent usage events, late-arrival handling.",
        "API versioning: deprecation windows agreed with the top 20 accounts.",
        "Metrics I watch: invoice accuracy, time to bill, dispute rate.",
      ],
      ask: "How do you reconcile usage data with the ledger?",
    },
    he: {
      points: [
        "צינור אירועים: אירועי שימוש אידמפוטנטיים, טיפול באירועים מאוחרים.",
        "גרסאות API: חלונות הוצאה משימוש שסוכמו עם 20 הלקוחות המובילים.",
        "המדדים שלי: דיוק חשבוניות, זמן עד חיוב, שיעור מחלוקות.",
      ],
      ask: "איך אתם מתאימים בין נתוני השימוש לספר החשבונות?",
    },
    de: {
      points: [
        "Event-Pipeline: idempotente Nutzungsevents, Umgang mit verspäteten Daten.",
        "API-Versionierung: Deprecation-Fenster mit den Top-20-Kunden abgestimmt.",
        "Meine Kennzahlen: Rechnungsgenauigkeit, Time-to-Bill, Reklamationsquote.",
      ],
      ask: "Wie gleichen Sie Nutzungsdaten mit dem Ledger ab?",
    },
  },
};

export function InterviewHUD({ pins = false }: { pins?: boolean }) {
  const [who, setWho] = useState<Persona>("hm");
  const [lang, setLang] = useState<Lang>("en");
  const brief = BRIEF[who][lang];
  const ui = HUD_UI[lang];
  const rtl = lang === "he";
  return (
    <div className="border-[1.5px] border-ink bg-card text-ink">
      {/* title bar */}
      <div className="flex items-center justify-between gap-3 border-b-[1.5px] border-ink bg-ink px-3 py-2 text-paper">
        <p className="flex min-w-0 items-center gap-2 text-[13px] font-bold">
          <LogoMark className="h-[11px] w-auto shrink-0" />
          <span className="truncate">InterviewHUD · Kestrel Cloud · Round 2</span>
        </p>
        <span className="flex shrink-0 items-center gap-1.5">
          {pins && <Pin n={2} />}
          <span className="flex items-center gap-1.5 bg-signal px-2 py-1 font-mono text-[10.5px] font-bold uppercase leading-none tracking-[0.1em] text-paper">
            <span aria-hidden className="h-1.5 w-1.5 bg-paper" />
            Hidden from screen share
          </span>
        </span>
      </div>

      <div className="space-y-2.5 p-3">
        <Segmented label="Interviewer" options={PERSONAS} value={who} onChange={setWho} size="sm" />
        <div className="flex items-center gap-2.5">
          {pins && <Pin n={4} />}
          <Segmented label="Brief language" options={LANGS} value={lang} onChange={setLang} size="sm" className="flex-1" />
          <span className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-meta">CV: EN</span>
        </div>

        <div dir={rtl ? "rtl" : "ltr"} lang={lang} aria-live="polite" className="border-t border-ink/15 pt-2.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-meta">{ui.points}</p>
          <ul className="mt-1.5 space-y-1.5">
            {brief.points.map((p) => (
              <li key={p} className="flex gap-2 text-[14px] font-semibold leading-[1.4]">
                <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 bg-signal" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 bg-paper px-2.5 py-2 text-[13.5px] font-medium leading-[1.4]">
            <span className="font-bold">{ui.ask}: </span>
            {brief.ask}
          </p>
        </div>
      </div>
    </div>
  );
}

export function HudCrop() {
  return (
    <div>
      {/* a sliver of the macOS menu bar the HUD drops down from */}
      <div aria-hidden className="flex items-center justify-end gap-4 border-[1.5px] border-b-0 border-ink bg-paper px-3 py-1 font-mono text-[11px] font-semibold text-ink">
        <span className="text-meta">Wi-Fi</span>
        <span className="flex items-center gap-1 bg-ink px-1.5 py-0.5 text-paper">
          <LogoMark className="h-[9px] w-auto" /> 12:40
        </span>
        <span className="text-meta">Tue 10:14</span>
      </div>
      <InterviewHUD />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stereo recorder + engine                                            */
/* ------------------------------------------------------------------ */

const BARS = 64;
/* interviewer speaks in these windows (fraction of the call); you speak in the gaps */
const THEM: [number, number][] = [
  [0, 0.12],
  [0.27, 0.33],
  [0.4, 0.44],
  [0.62, 0.68],
  [0.86, 0.92],
];
const MARK = 0.44; // 18:42 of 42:18

function level(i: number, ch: "L" | "R") {
  const f = i / BARS;
  const them = THEM.some(([a, b]) => f >= a && f < b);
  const talking = ch === "L" ? them : !them;
  if (!talking) return 6;
  return Math.round(30 + 65 * Math.abs(Math.sin(i * 1.7 + (ch === "L" ? 0 : 2)) * Math.cos(i * 0.37)));
}

function Track({ ch }: { ch: "L" | "R" }) {
  return (
    <div className="flex items-center gap-2.5">
      <p className={`w-[9.5rem] shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.08em] ${ch === "R" ? "text-signal" : "text-ink"}`}>
        {ch === "L" ? "CH-L: Interviewer" : "CH-R: You"}
      </p>
      <div aria-hidden className="relative flex h-9 flex-1 items-center gap-[2px]">
        {Array.from({ length: BARS }, (_, i) => (
          <span key={i} className={`flex-1 ${ch === "R" ? "bg-signal" : "bg-ink"}`} style={{ height: `${level(i, ch)}%` }} />
        ))}
      </div>
    </div>
  );
}

export function StereoTrack({ pins = false }: { pins?: boolean }) {
  return (
    <div role="img" aria-label="Stereo recording: interviewer on the left channel, you on the right channel, 42 minutes 18 seconds, coaching marker at 18:42.">
      <div className="relative space-y-1.5">
        <Track ch="L" />
        <Track ch="R" />
        {/* coaching marker */}
        <div aria-hidden className="pointer-events-none absolute inset-y-[-4px] left-[calc(9.5rem+10px)] right-0">
          <span className="absolute inset-y-0 w-[1.5px] bg-ink" style={{ left: `${MARK * 100}%` }}>
            <span className="absolute -top-[3px] left-1/2 h-2 w-2 -translate-x-1/2 bg-ink" />
          </span>
        </div>
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between pl-[calc(9.5rem+10px)] font-mono text-[11px] font-semibold text-meta">
        <span className="flex items-center gap-1.5">{pins && <Pin n={1} />}00:00</span>
        <span>18:42</span>
        <span>42:18</span>
      </div>
    </div>
  );
}

type Engine = "byok" | "ollama" | "none";
const ENGINES: { id: Engine; label: string }[] = [
  { id: "byok", label: "BYOK API" },
  { id: "ollama", label: "Local Ollama" },
  { id: "none", label: "No-AI Mode" },
];
const ENGINE_NOTE: Record<Engine, string> = {
  byok: "Your own Gemini, Claude or OpenAI key. Requests go straight from your machine to the provider you chose.",
  ollama: "Runs a local model through Ollama on 127.0.0.1. Fully offline: the recording never leaves this Mac.",
  none: "Copy the ready-made prompt into any free AI chat and paste the answer back. No key, no tokens.",
};

export function EngineSwitch({ pins = false }: { pins?: boolean }) {
  const [e, setE] = useState<Engine>("ollama");
  return (
    <div>
      <div className="flex items-center gap-2.5">
        {pins && <Pin n={4} />}
        <p className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">AI Engine</p>
        <Segmented label="AI engine" options={ENGINES} value={e} onChange={setE} size="sm" className="flex-1" />
      </div>
      <p className="mt-2 text-[13px] font-medium leading-[1.45] text-meta" aria-live="polite">
        {ENGINE_NOTE[e]}
      </p>
    </div>
  );
}

function CoachNote() {
  return (
    <div className="border-l-[3px] border-signal bg-paper px-3 py-2.5">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">18:42 · Missed opportunity</p>
      <p className="mt-1 text-[14px] font-medium leading-[1.45] text-ink">
        They asked how you test pricing changes. You described the launch but skipped the annual-plan A/B test from your
        Master CV. Lead with it next round.
      </p>
    </div>
  );
}

export function StereoCrop() {
  return (
    <div className="space-y-3">
      <StereoTrack />
      <CoachNote />
      <EngineSwitch />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Full-size views for the tour                                        */
/* ------------------------------------------------------------------ */

const APP_TABS = ["Daily Triage", "CV Studio", "Applied Radar", "Settings"] as const;

function AppChrome({ tab, children }: { tab: (typeof APP_TABS)[number]; children: ReactNode }) {
  return (
    <div className="border-[1.5px] border-ink bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-ink bg-card px-3 py-2">
        <p className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
          <LogoMark className="h-[12px] w-auto" />
          CV Studio
        </p>
        <nav aria-label="Demo app sections" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {APP_TABS.map((t) => (
            <span
              key={t}
              aria-current={t === tab ? "page" : undefined}
              className={`whitespace-nowrap px-2.5 py-1 text-[13px] font-semibold ${t === tab ? "bg-ink text-paper" : "text-meta"}`}
            >
              {t}
            </span>
          ))}
        </nav>
        <span className="flex items-center gap-2 text-[13px] font-semibold text-meta">
          <span className="hidden md:inline">{CANDIDATE.name}</span>
          <span aria-hidden className="flex h-7 w-7 items-center justify-center border-[1.5px] border-ink text-[11px] font-bold text-ink">
            {CANDIDATE.initials}
          </span>
        </span>
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </div>
  );
}

const TARGETS: [string, number][] = [
  ["Kestrel Cloud", 3],
  ["Vektor Labs", 1],
  ["Northstar Systems", 2],
  ["Halden Analytics", 1],
  ["Quillmark", 0],
];

export function RadarView({ onTailor }: { onTailor: () => void }) {
  return (
    <AppChrome tab="Daily Triage">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[230px_1fr]">
        <aside className="space-y-4">
          <div className="border-[1.5px] border-ink bg-card p-3">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
              <Pin n={1} /> Target companies
            </p>
            <ul className="mt-2 divide-y divide-ink/10 text-[13.5px] font-semibold text-ink">
              {TARGETS.map(([c, n]) => (
                <li key={c} className="flex items-center justify-between py-1.5">
                  {c}
                  <span className={`tnum font-mono text-[11px] font-bold ${n ? "text-signal" : "text-meta"}`}>{n ? `${n} new` : "0"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 border-t border-ink/15 pt-2 text-[12.5px] font-medium text-meta">Scheduled Auto-Scan · Weekdays 08:00</p>
          </div>
          <div className="border-[1.5px] border-ink bg-card p-3">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
              <Pin n={2} /> Job sources
            </p>
            <ul className="mt-2 space-y-2 text-[13px] font-medium text-ink">
              <li>
                <span className="font-bold">Career pages</span>
                <br />
                <span className="text-meta">12 companies scanned · 07:58</span>
              </li>
              <li>
                <span className="font-bold">Gmail label &ldquo;Job Alerts&rdquo;</span>
                <br />
                <span className="text-meta">9 alert emails parsed · Connected</span>
              </li>
              <li>
                <span className="font-bold">LinkedIn alerts</span>
                <br />
                <span className="text-meta">Read through the Gmail label</span>
              </li>
            </ul>
          </div>
        </aside>
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] font-bold text-ink">
              7 new roles <span className="font-medium text-meta">· sorted by match · no AI tokens used for scanning</span>
            </p>
            <span className="border-[1.5px] border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">Scan now</span>
          </div>
          <div className="space-y-2.5">
            {JOBS.map((j, i) => (
              <JobCard key={j.company} job={j} onTailor={onTailor} pins={i === 0} dense />
            ))}
          </div>
        </div>
      </div>
    </AppChrome>
  );
}

const REQS: [string, boolean][] = [
  ["Own a usage-based billing roadmap", true],
  ["Lead cross-functional squads", true],
  ["Ship API-first products", true],
  ["Data-informed pricing decisions", true],
  ["Fintech compliance (SOC 2)", false],
];

const CHECKS: { ok: boolean; title: string; note: string }[] = [
  { ok: true, title: "Titles & dates", note: "3 of 3 roles match the Master CV exactly" },
  { ok: true, title: "Metrics", note: "4 of 4 numbers traced to a Master CV line" },
  { ok: true, title: "Skills", note: "Only skills already listed in your profile" },
  { ok: false, title: "Blocked: “Led a 20-person product org”", note: "Not in the Master CV. Reverted to “leading 6 engineers”." },
];

export function TailorView() {
  return (
    <AppChrome tab="CV Studio">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <aside className="border-[1.5px] border-ink bg-card p-3 md:col-span-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-meta">Job description</p>
          <p className="mt-1 text-[15px] font-bold leading-snug text-ink">Kestrel Cloud - Senior Product Manager</p>
          <p className="mt-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
            <Pin n={1} /> Top requirements
          </p>
          <ul className="mt-2 space-y-1.5 text-[13.5px] font-medium text-ink">
            {REQS.map(([r, ok]) => (
              <li key={r} className="flex gap-2">
                <span aria-hidden className={`w-3 shrink-0 font-bold ${ok ? "text-ink" : "text-signal"}`}>
                  {ok ? "✓" : "○"}
                </span>
                <span>
                  {r}
                  {!ok && <span className="block text-[12px] text-meta">Not in your background. Left out, not invented.</span>}
                </span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="space-y-3 md:col-span-8">
          <div className="border-[1.5px] border-ink bg-card p-3">
            <p className="text-[17px] font-extrabold tracking-[-0.01em] text-ink">{CANDIDATE.name}</p>
            <p className="text-[13px] font-semibold text-meta">{CANDIDATE.headline}</p>
            <p className="mt-2.5 border-t border-ink/15 pt-2 text-[13px] font-bold text-ink">
              Orbitline · Senior Product Manager · 2021 to 2024
            </p>
            <div className="mt-2">
              <TailorDiff pins />
            </div>
          </div>
          <div className="border-[1.5px] border-ink bg-card p-3">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
              <Pin n={3} /> Fact check against Master CV
            </p>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CHECKS.map((c) => (
                <li key={c.title} className={`flex gap-2 p-2 text-[13px] ${c.ok ? "bg-paper" : "border-[1.5px] border-signal bg-signal/8"}`}>
                  {!c.ok && <Pin n={4} className="mt-0.5" />}
                  <span aria-hidden className={`font-bold ${c.ok ? "text-ink" : "text-signal"}`}>
                    {c.ok ? "✓" : "✕"}
                  </span>
                  <span>
                    <span className="block font-bold text-ink">{c.title}</span>
                    <span className="font-medium text-meta">{c.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <FactStamp />
        </div>
      </div>
    </AppChrome>
  );
}

function CallTile({ name, you = false }: { name: string; you?: boolean }) {
  return (
    <div className={`relative flex aspect-video items-center justify-center ${you ? "bg-ink/80" : "bg-ink"}`}>
      <span aria-hidden className="flex h-10 w-10 items-center justify-center border-[1.5px] border-paper/60 text-[13px] font-bold text-paper">
        {name
          .split(" ")
          .map((w) => w[0])
          .join("")}
      </span>
      <span className="absolute bottom-1.5 left-1.5 bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold text-paper">{name}</span>
    </div>
  );
}

function MenuBar({ pin = false }: { pin?: boolean }) {
  return (
    <div aria-hidden className="flex items-center justify-between gap-3 bg-paper px-2.5 py-1 font-mono text-[11px] font-semibold text-ink">
      <span className="font-bold">Meet</span>
      <span className="flex items-center gap-3">
        <span className="text-meta">Wi-Fi</span>
        {pin && <Pin n={1} />}
        <span className="flex items-center gap-1 bg-ink px-1.5 py-0.5 text-paper">
          <LogoMark className="h-[9px] w-auto" /> 12:40
        </span>
        <span className="text-meta">Tue 10:14</span>
      </span>
    </div>
  );
}

export function HudView() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">Your screen</p>
        <div className="border-[1.5px] border-ink bg-ink/10">
          <MenuBar pin />
          <div className="relative p-3">
            <div className="grid grid-cols-2 gap-2">
              <CallTile name="Dana Okafor" />
              <CallTile name={CANDIDATE.name} you />
            </div>
            <div className="mt-3 sm:absolute sm:right-3 sm:top-2 sm:mt-0 sm:w-[340px]">
              <InterviewHUD pins />
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-4 lg:col-span-5">
        <div>
          <p className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">What they see when you share</p>
          <div className="border-[1.5px] border-ink bg-ink/10">
            <MenuBar />
            <div className="relative p-3">
              <div className="grid grid-cols-2 gap-2">
                <CallTile name="Dana Okafor" />
                <CallTile name={CANDIDATE.name} you />
              </div>
              <p className="mt-2 flex items-center gap-2 border-[1.5px] border-dashed border-ink/50 bg-card px-2.5 py-2 text-[13px] font-semibold text-ink">
                <Pin n={3} /> No HUD in the capture. The window is excluded from screen sharing.
              </p>
            </div>
          </div>
        </div>
        <div className="border-[1.5px] border-ink bg-card p-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-meta">Interview Prep · brief</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13.5px]">
            <dt className="font-medium text-meta">With</dt>
            <dd className="font-bold text-ink">Dana Okafor, Head of Product</dd>
            <dt className="font-medium text-meta">Persona</dt>
            <dd className="font-bold text-ink">Hiring Manager</dd>
            <dt className="font-medium text-meta">Language</dt>
            <dd className="font-bold text-ink">Brief in Hebrew (RTL) · CV stays in English</dd>
            <dt className="font-medium text-meta">Built from</dt>
            <dd className="font-bold text-ink">Master CV, tailored CV, Kestrel JD</dd>
          </dl>
        </div>
      </div>
    </div>
  );
}

const TRANSCRIPT: [string, "Interviewer" | "Me", string][] = [
  ["18:31", "Interviewer", "How do you test a pricing change before rolling it out?"],
  ["18:42", "Me", "At Orbitline we launched usage-based pricing with a phased rollout to new accounts first..."],
  ["19:20", "Interviewer", "And how did you measure whether it worked?"],
  ["19:24", "Me", "We tracked invoice disputes, which dropped 31% in two quarters."],
];

const REVIEW: { title: string; pin?: number; items: string[] }[] = [
  {
    title: "What went well",
    items: ["Clear numbers on the billing launch (6 engineers, 31% fewer disputes).", "Strong, specific questions about the ledger at the end."],
  },
  {
    title: "Missed opportunities",
    pin: 2,
    items: [
      "18:42 · Skipped the annual-plan A/B test from your Master CV when asked about testing.",
      "27:05 · Did not mention API customers when they described their roadmap.",
    ],
  },
  {
    title: "Prepare for the next round",
    items: ["Round 3 is technical: rehearse the event pipeline story.", "Bring one slide on pricing experiments."],
  },
];

export function ReviewView() {
  return (
    <AppChrome tab="Applied Radar">
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-[16px] font-extrabold text-ink">Interview Review · Kestrel Cloud · Round 2</p>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-meta">Stereo · 42:18 · Hiring Manager</p>
        </div>
        <div className="border-[1.5px] border-ink bg-card p-3">
          <StereoTrack pins />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {REVIEW.map((r) => (
            <section key={r.title} className={`bg-card p-3 ${r.pin ? "border-[1.5px] border-signal" : "border-[1.5px] border-ink"}`}>
              <h5 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
                {r.pin && <Pin n={r.pin} />}
                {r.title}
              </h5>
              <ul className="mt-2 space-y-1.5">
                {r.items.map((it) => (
                  <li key={it} className="flex gap-2 text-[13px] font-medium leading-[1.45] text-ink">
                    <span aria-hidden className="mt-[7px] h-[5px] w-[5px] shrink-0 bg-ink" />
                    {it}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="border-[1.5px] border-ink bg-card p-3 md:col-span-7">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
              <Pin n={3} /> Transcript
            </p>
            <ul className="mt-2 space-y-1.5">
              {TRANSCRIPT.map(([t, who, line]) => (
                <li key={t} className="grid grid-cols-[3rem_6.5rem_1fr] gap-2 text-[13px] leading-[1.45]">
                  <span className="tnum font-mono text-[11.5px] font-semibold text-meta">{t}</span>
                  <span className={`font-bold ${who === "Me" ? "text-signal" : "text-ink"}`}>{who}</span>
                  <span className="font-medium text-ink">{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-[1.5px] border-ink bg-card p-3 md:col-span-5">
            <EngineSwitch pins />
            <p className="mt-2 border-t border-ink/15 pt-2 font-mono text-[11.5px] font-semibold text-meta">
              Saved locally · ~/CV/interviews/kestrel-cloud/round-2.m4a
            </p>
          </div>
        </div>
      </div>
    </AppChrome>
  );
}
