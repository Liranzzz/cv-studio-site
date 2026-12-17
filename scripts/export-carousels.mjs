#!/usr/bin/env node
/*
  Export the two LinkedIn carousel PDFs (1080 x 1350, 7 slides each):
    cv-studio-carousel-en.pdf  (English, LTR)
    cv-studio-carousel-he.pdf  (Hebrew, RTL)

  Usage:
    npm run export:carousels
    node scripts/export-carousels.mjs --preview /tmp/carousel-png   # also write one PNG per slide

  Every name, company and number in the UI snippets is fictional demo data.
  The pen stroke is one continuous path across a 7-slide virtual canvas; each slide
  shows its own 1080px window of it, so entry and exit points always line up.
*/

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 1080;
const H = 1350;
const N = 7;

const args = process.argv.slice(2);
const previewDir = args.includes("--preview") ? path.resolve(args[args.indexOf("--preview") + 1] ?? "carousel-preview") : null;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

const EN = {
  lang: "en",
  dir: "ltr",
  file: "cv-studio-carousel-en.pdf",
  cover: {
    title: "Job hunting shouldn’t feel like a full-time admin job.",
    sub: "I built a local tool to remove the repetitive friction around the process. No buzzwords, no external cloud.",
    sig: "Built by Liran Zehavi",
  },
  does: "What it actually does",
  q: ["“", "”"],
  quotes: [
    {
      kicker: "Tab chaos → Target radar",
      quote: "47 open tabs, 3 messy spreadsheets, and endless contradictory advice from LinkedIn gurus.",
      callout:
        "Add the companies you actually want to work for. CV Studio scans their career pages directly, tracks LinkedIn updates, and syncs Gmail job alerts into one clean board.",
    },
    {
      kicker: "Hallucinated resumes → Fact-locked tailoring",
      quote: "Another AI tool rewrote my resume and claimed I led global quantum synergy.",
      callout:
        "Paste a job description to get a tailored resume and cover letter. A built-in fact check compares every line against your master CV and blocks any invented titles or inflated claims.",
    },
    {
      kicker: "Alt-Tab panic → Hidden menu bar HUD",
      quote: "Nothing kills confidence faster than frantically digging through notes while screen-sharing on Zoom.",
      callout:
        "Builds a concise brief tailored to who you are meeting (recruiter, hiring manager, or technical peer) in 7 languages (independent of your CV language), plus a macOS Menu Bar window hidden from Zoom, Meet, and Teams screen sharing.",
    },
    {
      kicker: "Post-call amnesia & privacy → Stereo review",
      quote: "Finished a great call, forgot half the questions 10 minutes later, and I am not uploading my career to a random cloud.",
      callout:
        "Split-channel desktop recorder (interviewer on left, your mic on right, Mac & Windows) surfaces missed follow-ups for the next round. Runs locally with your own API key, local Ollama, or zero AI at all.",
    },
  ],
  punch: {
    head: "Full disclosure:",
    main: "Look - if you show up to a final round in a tank top with a Crocs shoe balanced on your head, this tool won’t save you.",
    sub: "For every other stupid friction in job hunting, it takes one more worry off your plate.",
  },
  close: {
    body: "Open source. Runs locally on your machine. Try the interactive walkthrough and grab the repo (links in the first comment).",
    built: "Built by Liran Zehavi",
    cta: "Let’s connect and talk Product & AI on LinkedIn.",
  },
  ui: {
    radar: {
      bar: "Daily Triage · auto-scanned 08:00",
      demo: "Demo data",
      title: "Kestrel Cloud - Senior Product Manager",
      meta: "Tel Aviv · Hybrid · Found 2h ago",
      pills: ["Company Career Page", "Gmail Label Sync", "LinkedIn Alert"],
      match: "92% match",
      why: "B2B SaaS · Billing · API products",
      cta: "Tailor CV →",
    },
    diff: {
      bar: "CV Studio · Tailoring",
      asks: "JD asks:",
      before: "Before · Master CV",
      after: "After · Tailored for Kestrel Cloud",
      stamp: "✓ Fact-locked to Master CV · 0 invented claims",
    },
    hud: {
      title: "InterviewHUD · Kestrel Cloud · Round 2",
      badge: "Hidden from screen share",
      personas: ["Recruiter", "Hiring Manager", "Technical"],
      langOn: 0,
      points: "Talking points",
      items: ["Usage-based pricing launch: 6 engineers, invoice disputes down 31%.", "How I say no: roadmap trade-offs tied to revenue impact."],
      ask: "Ask them:",
      askText: "Which billing pain hurts your customers most today?",
    },
    stereo: {
      bar: "Interview Review · Kestrel Cloud · Round 2",
      l: "CH-L: Interviewer",
      r: "CH-R: You",
      noteHead: "18:42 · Missed follow-up",
      note: "They asked how you test pricing changes. Lead with the annual-plan A/B test from your Master CV next round.",
      engine: "AI engine",
      engines: ["BYOK", "Local Ollama", "No-AI"],
    },
  },
};

const HE = {
  lang: "he",
  dir: "rtl",
  file: "cv-studio-carousel-he.pdf",
  cover: {
    title: "חיפוש עבודה לא אמור להרגיש כמו עבודת אדמיניסטרציה.",
    sub: "בניתי כלי מקומי שמוריד ממני את הרעש הטכני מסביב לתהליך. בלי באזוורדס, בלי ענן חיצוני.",
    sig: "נבנה על ידי Liran Zehavi",
  },
  does: "מה הכלי באמת עושה",
  q: ['"', '"'],
  quotes: [
    {
      kicker: "בלגן הטאבים ← רדאר חברות ו-Gmail",
      quote: "47 טאבים פתוחים, 3 אקסלים, ואינסוף עצות סותרות של גורואים בלינקדאין.",
      callout:
        "מזינים את שמות החברות שמעניינות אתכם. המערכת סורקת ישירות את עמודי הקריירה שלהן, מושכת עדכוני לינקדאין ומסנכרנת התראות Gmail ללוח אחד נקי.",
    },
    {
      kicker: "הזיות AI ← התאמה שננעלת על העובדות",
      quote: "עוד כלי AI שכתב מחדש את קורות החיים שלי וטען שהובלתי סינרגיה קוונטית גלובלית.",
      callout:
        "מדביקים תיאור משרה ומקבלים קורות חיים ומכתב מקדים מותאמים. מנגנון אימות משווה כל שורה למקור וחוסם כותרות מומצאות או ניסיון שלא היה.",
    },
    {
      kicker: "פאניקת Alt-Tab ← טלפרומפטר מוסתר ב-Menu Bar",
      quote: "אין דבר שהורג ביטחון יותר מלחפש הערות ב-Alt-Tab בזמן שיתוף מסך בזום.",
      callout:
        "בריף ממוקד לפי מי שיושב מולכם (מגייסת, מנהל מגייס או ראיון טכני) ב-7 שפות (כולל עברית RTL, בלי תלות בשפת ה-CV) + חלונית ב-Menu Bar של המק שמוסתרת לגמרי משיתוף מסך.",
    },
    {
      kicker: "שכחה ופרטיות ← הקלטת סטריאו מקומית",
      quote: "סיימתי ראיון מעולה, שכחתי חצי מהשאלות אחרי 10 דקות, ואני לא מעלה את הקריירה שלי לענן אקראי.",
      callout:
        "הקלטת סטריאו מפוצלת (שמאל למראיין, ימין למיקרופון שלכם, Mac ו-Windows) שמחזירה תובנות לסבב הבא. רץ מקומית עם מפתח ה-API שלכם, Ollama, או אפילו בלי AI בכלל.",
    },
  ],
  punch: {
    head: "גילוי נאות:",
    main: "אם תעלו לראיון סופי עם גופייה ונעל קרוקס על הראש, הכלי הזה לא יציל אתכם.",
    sub: "לכל שאר החיכוכים המיותרים בחיפוש עבודה - הוא מוריד דאגה אחת מהראש.",
  },
  close: {
    body: "קוד פתוח, רץ מקומית על המחשב שלכם. התנסו באתר וב-GitHub (הלינקים בתגובה הראשונה).",
    built: "נבנה על ידי Liran Zehavi",
    cta: "מוזמנים להתחבר ולדבר איתי על Product ו-AI בלינקדאין.",
  },
  ui: {
    radar: {
      bar: "סריקה יומית · 08:00",
      demo: "נתוני דמו",
      title: "Kestrel Cloud - Senior PM",
      meta: "תל אביב · היברידי · נמצאה לפני שעתיים",
      pills: ["עמוד קריירה", "סנכרון Gmail", "עדכון לינקדאין"],
      match: "92% התאמה",
      why: "B2B SaaS · Billing · API",
      cta: "להתאים CV ←",
    },
    diff: {
      bar: "CV Studio · התאמת קורות חיים",
      asks: "המשרה מבקשת:",
      before: "לפני · קורות החיים המקוריים",
      after: "אחרי · מותאם ל-Kestrel Cloud",
      stamp: "✓ מאומת מול קורות החיים · 0 המצאות",
    },
    hud: {
      title: "InterviewHUD · Kestrel Cloud · סבב 2",
      badge: "מוסתר משיתוף מסך",
      personas: ["מגייסת", "מנהל מגייס", "טכני"],
      langOn: 1,
      points: "נקודות מפתח",
      items: ["השקת תמחור לפי שימוש: 6 מהנדסים, ירידה של 31% במחלוקות על חשבוניות.", "איך אני אומרת לא: סדרי עדיפויות לפי השפעה על ההכנסות."],
      ask: "שאלה עבורם:",
      askText: "איזו בעיית חיוב הכי מציקה ללקוחות שלכם היום?",
    },
    stereo: {
      bar: "סקירת ראיון · Kestrel Cloud · סבב 2",
      l: "ערוץ שמאל: מראיין",
      r: "ערוץ ימין: אתה",
      noteHead: "18:42 · שאלת המשך שפוספסה",
      note: "שאלו איך בודקים שינוי במחיר. בסבב הבא כדאי לפתוח עם ניסוי ה-A/B על התוכנית השנתית, שכבר מופיע בקורות החיים שלך.",
      engine: "מנוע AI",
      engines: ["BYOK", "Ollama", "ללא AI"],
    },
  },
};

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

const LOGO = (h, color = "currentColor") =>
  `<svg viewBox="5 9.5 24.5 15" height="${h}" fill="none" aria-hidden="true" style="display:block;flex:none"><path d="M15.5 13.5C14.2 12 12.2 11.5 10.3 12C7.8 12.7 6.5 15.3 7 18C7.5 20.8 9.8 22.6 12.5 22.3C14.4 22.1 15.8 21 16.6 19.3L20.5 23.2L26.8 12.8" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22.5 12.5H27.3V17.3" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ltr = (s) => `<span dir="ltr">${esc(s)}</span>`;

function footer(i) {
  return `<footer class="foot">
    <span class="mark" dir="ltr">${LOGO(18)}<span>CV Studio · By Liran Zehavi</span></span>
    <span class="count" dir="ltr"><b>${String(i + 1).padStart(2, "0")}</b> / ${String(N).padStart(2, "0")}</span>
  </footer>`;
}

function card(bar, demo, body) {
  return `<figure class="card">
    <figcaption class="card-bar"><span class="dot"></span><span>${esc(bar)}</span><span class="demo">${esc(demo)}</span></figcaption>
    <div class="card-body">${body}</div>
  </figure>`;
}

function seg(options, on) {
  return `<div class="seg">${options.map((o, k) => `<span class="${k === on ? "on" : ""}">${esc(o)}</span>`).join("")}</div>`;
}

function radarUI(d) {
  const u = d.ui.radar;
  const mark = ["sq-ink", "sq-sig", "sq-line"];
  const bars = Array.from({ length: 10 }, (_, k) => `<i class="${k < 9 ? "on" : ""}"></i>`).join("");
  return card(
    u.bar,
    u.demo,
    `<div class="job">
      <div class="job-head"><span class="co">K</span><div><h4 dir="ltr">${esc(u.title)}</h4><p>${esc(u.meta)}</p></div></div>
      <div class="pills">${u.pills.map((p, k) => `<span class="pill"><i class="${mark[k]}"></i>${esc(p)}</span>`).join("")}</div>
      <div class="job-foot">
        <div><div class="meter"><span class="bars">${bars}</span><b>${esc(u.match)}</b></div><p class="why">${ltr(u.why)}</p></div>
        <span class="btn">${esc(u.cta)}</span>
      </div>
    </div>`,
  );
}

function diffUI(d) {
  const u = d.ui.diff;
  const before = `Managed billing roadmap. Launched <u>usage-based pricing</u> with a team of <u>6 engineers</u>; <u>invoice disputes down 31%</u>.`;
  const after = `<ins>Owned the billing platform roadmap end to end</ins>, leading <u>6 engineers</u> to ship <u>usage-based pricing</u> <ins>for API customers</ins> and cut <u>invoice disputes 31%</u>.`;
  return card(
    u.bar,
    d.ui.radar.demo,
    `<p class="asks"><b>${esc(u.asks)}</b> <span dir="ltr">“Own the roadmap for a usage-based billing platform”</span></p>
    <div class="diff before"><p class="lbl">${esc(u.before)}</p><p class="txt" dir="ltr">${before}</p></div>
    <div class="diff after"><p class="lbl">${esc(u.after)}</p><p class="txt" dir="ltr">${after}</p></div>
    <p class="stamp">${esc(u.stamp)}</p>`,
  );
}

function hudUI(d) {
  const u = d.ui.hud;
  return `<figure class="hud-wrap">
    <div class="menubar" dir="ltr"><span>Wi-Fi</span><span class="mb-app">${LOGO(12, "#FAF9F6")}12:40</span><span>Tue 10:14</span></div>
    <div class="hud">
      <div class="hud-title"><span class="ht">${LOGO(14, "#FAF9F6")}<span>${esc(u.title)}</span></span><span class="badge"><i></i>${esc(u.badge)}</span></div>
      <div class="hud-body">
        ${seg(u.personas, 1)}
        <div class="hud-lang" dir="ltr">${seg(["EN", "HE RTL", "DE"], u.langOn)}<span class="cvlang">CV: EN</span></div>
        <div class="hud-brief">
          <p class="lbl">${esc(u.points)}</p>
          <ul>${u.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <p class="ask"><b>${esc(u.ask)}</b> ${esc(u.askText)}</p>
        </div>
      </div>
    </div>
  </figure>`;
}

const BARS = 56;
const THEM = [
  [0, 0.12],
  [0.27, 0.33],
  [0.4, 0.44],
  [0.62, 0.68],
  [0.86, 0.92],
];
function level(i, ch) {
  const f = i / BARS;
  const them = THEM.some(([a, b]) => f >= a && f < b);
  const talking = ch === "L" ? them : !them;
  if (!talking) return 6;
  return Math.round(30 + 65 * Math.abs(Math.sin(i * 1.7 + (ch === "L" ? 0 : 2)) * Math.cos(i * 0.37)));
}
function stereoUI(d) {
  const u = d.ui.stereo;
  const track = (ch, label) =>
    `<div class="track"><span class="ch ${ch === "R" ? "sig" : ""}">${esc(label)}</span><span class="wave">${Array.from(
      { length: BARS },
      (_, i) => `<i class="${ch === "R" ? "r" : ""}" style="height:${level(i, ch)}%"></i>`,
    ).join("")}</span></div>`;
  return card(
    u.bar,
    d.ui.radar.demo,
    `<div class="stereo" dir="ltr">${track("L", u.l)}${track("R", u.r)}<span class="marker" style="left:calc(var(--chw) + 14px + (100% - var(--chw) - 14px) * 0.44)"></span>
      <div class="ruler"><span>00:00</span><span>18:42</span><span>42:18</span></div></div>
    <div class="note"><p class="lbl">${esc(u.noteHead)}</p><p>${esc(u.note)}</p></div>
    <div class="engine"><span class="lbl">${esc(u.engine)}</span>${seg(u.engines, 1)}</div>`,
  );
}

const UIS = [radarUI, diffUI, hudUI, stereoUI];

/* ------------------------------------------------------------------ */
/* Slides                                                              */
/* ------------------------------------------------------------------ */

function slides(d) {
  const out = [];
  out.push(`<section class="slide cover">
    <div class="content">
      <div class="brand">${LOGO(34)}<span>CV Studio</span></div>
      <div class="cover-text">
        <h1>${esc(d.cover.title)}</h1>
        <p class="sub">${esc(d.cover.sub)}</p>
        <p class="sig"><i></i>${esc(d.cover.sig)}</p>
      </div>
    </div>
  </section>`);

  d.quotes.forEach((q, k) => {
    const i = k + 1;
    out.push(`<section class="slide quote-slide">
      <div class="content">
        <p class="kicker"><b dir="ltr">${String(i + 1).padStart(2, "0")}</b>${esc(q.kicker)}</p>
        <blockquote><span class="qm">${d.q[0]}</span>${esc(q.quote)}<span class="qm">${d.q[1]}</span></blockquote>
        <div class="ui">${UIS[k](d)}</div>
        <aside class="callout"><p class="chip"><i></i>${esc(d.does)}</p><p class="ctext">${esc(q.callout)}</p></aside>
      </div>
    </section>`);
  });

  out.push(`<section class="slide punch">
    <div class="content">
      <p class="disclose">${esc(d.punch.head)}</p>
      <h2>${esc(d.punch.main)}</h2>
      <p class="punch-sub">${esc(d.punch.sub)}</p>
    </div>
  </section>`);

  out.push(`<section class="slide close">
    <div class="content">
      <div class="close-head">${LOGO(64)}<h2 data-pen-target dir="ltr">CV Studio</h2></div>
      <p class="close-body">${esc(d.close.body)}</p>
      <div class="close-sig">
        <p class="built">${esc(d.close.built)}</p>
        <p class="cta"><span class="hy">-</span> ${esc(d.close.cta)}</p>
      </div>
    </div>
  </section>`);

  return out.map((s, i) => s.replace("</section>", `<svg class="pen" viewBox="${i * W} 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"></svg>${footer(i)}</section>`)).join("\n");
}

/* ------------------------------------------------------------------ */
/* Pen (runs in the page after fonts load)                             */
/* ------------------------------------------------------------------ */

function drawPen({ W, H, N }) {
  const rtl = document.documentElement.dir === "rtl";
  const NIB = (-35 * Math.PI) / 180;
  const MIN = 2;
  const MAX = 17;
  const way = [];
  const add = (s, x, y, p = 1) => way.push({ x: s * W + x, y, p });

  /* 01 - a tangled knot in the empty upper right, then pulled taut down the margin */
  const cx = rtl ? 280 : 800,
    cy = 300,
    r = 92,
    K = 26;
  for (let i = 0; i < K; i++) {
    const t = i / (K - 1);
    const a = -Math.PI * 0.75 + t * Math.PI * 2 * 3.2;
    const rr = r * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.7 + 0.4)));
    add(0, cx + r * 0.5 * Math.sin(t * 5.1 + 1) + rr * Math.cos(a) * 1.3, cy + r * 0.45 * Math.cos(t * 4.3) + rr * Math.sin(a), 0.3 + 0.55 * Math.abs(Math.sin(i * 2.3)));
  }
  if (!rtl) {
    add(0, 975, 470, 0.8);
    add(0, 1026, 660);
    add(0, 1034, 880);
    add(0, 1030, 1060);
    add(0, 1052, 1172);
  } else {
    add(0, 150, 470, 0.8);
    add(0, 56, 660);
    add(0, 46, 900);
    add(0, 70, 1120);
    add(0, 240, 1176);
    add(0, 640, 1170);
    add(0, 1052, 1175);
  }

  /* 02-05 - alternate diagonal sweeps; entry and exit share coordinates at every boundary */
  const rise = (s) => [[30, 1175], [200, 1158], [560, 850], [910, 545], [1018, 410], [1034, 270], [1052, 182]].forEach(([x, y]) => add(s, x, y));
  const fall = (s) => [[28, 178], [46, 270], [62, 410], [170, 545], [520, 850], [880, 1158], [1052, 1175]].forEach(([x, y]) => add(s, x, y));
  rise(1);
  fall(2);
  rise(3);
  fall(4);

  /* 06 - straightened into a single shaft */
  [30, 300, 540, 780, 1052].forEach((x) => add(5, x, 1175, 0.85));

  /* 07 - into the arrowhead, aimed at the CV Studio title */
  const slide = document.querySelectorAll(".slide")[6].getBoundingClientRect();
  const t = document.querySelector("[data-pen-target]").getBoundingClientRect();
  const tY = t.top - slide.top + t.height * 0.52;
  /* ride the outer margin up, then hook in toward the title; waypoints stay monotonic for any title width */
  const M = rtl ? 50 : 1032;
  const T = rtl ? t.left - slide.left - 30 : t.right - slide.left + 30;
  const g = T - M; // signed gap: negative in LTR (heading left), positive in RTL
  const entry = rtl ? [[30, 1176], [58, 1110], [M + 4, 880]] : [[30, 1175], [420, 1180], [820, 1160], [990, 1065], [M - 2, 860]];
  [...entry, [M, tY + 220], [M + g * 0.1, tY + 80], [M + g * 0.4, tY + 10], [M + g * 0.72, tY], [T, tY]].forEach(([x, y]) => add(6, x, y, 0.85));

  /* Catmull-Rom through the waypoints */
  const S = 28;
  const pts = [];
  for (let i = 0; i < way.length - 1; i++) {
    const p0 = way[Math.max(0, i - 1)],
      p1 = way[i],
      p2 = way[i + 1],
      p3 = way[Math.min(way.length - 1, i + 2)];
    for (let k = 0; k < S; k++) {
      const u = k / S,
        u2 = u * u,
        u3 = u2 * u;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      pts.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y), p: p1.p + (p2.p - p1.p) * u });
    }
  }
  const last = way[way.length - 1];
  pts.push({ ...last });

  /* arrowhead geometry; the shaft stops inside it */
  const tip = pts[pts.length - 1];
  const back = pts[pts.length - 8];
  let dx = tip.x - back.x,
    dy = tip.y - back.y;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl;
  dy /= dl;
  const AL = 46,
    AH = 17;
  while (pts.length > 2 && Math.hypot(pts[pts.length - 1].x - tip.x, pts[pts.length - 1].y - tip.y) < AL * 0.6) pts.pop();

  /* broad-nib width: thin along the nib, thick across it */
  const w = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const th = Math.atan2(b.y - a.y, b.x - a.x);
    return (MIN + (MAX - MIN) * Math.abs(Math.sin(th - NIB))) * q.p;
  });
  const ws = w.map((_, i) => {
    let s = 0,
      c = 0;
    for (let k = -4; k <= 4; k++) {
      const v = w[i + k];
      if (v !== undefined) {
        s += v;
        c++;
      }
    }
    return Math.max(1.5, s / c);
  });
  /* taper the very first stroke in, keep the shaft even into the arrowhead */
  for (let i = 0; i < 12; i++) ws[i] *= 0.3 + (0.7 * i) / 12;
  for (let i = 1; i <= 40; i++) ws[ws.length - i] = 9;

  const L = [],
    R = [];
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b.x - a.x,
      ty = b.y - a.y;
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const h = ws[i] / 2;
    L.push(`${(q.x - ty * h).toFixed(1)} ${(q.y + tx * h).toFixed(1)}`);
    R.push(`${(q.x + ty * h).toFixed(1)} ${(q.y - tx * h).toFixed(1)}`);
  });
  const body = `M${L.join(" L")} L${R.reverse().join(" L")} Z`;
  const bx = tip.x - dx * AL,
    by = tip.y - dy * AL;
  const arrow = `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)} L${(bx - dy * AH).toFixed(1)} ${(by + dx * AH).toFixed(1)} L${(bx + dx * 8).toFixed(1)} ${(by + dy * 8).toFixed(1)} L${(bx + dy * AH).toFixed(1)} ${(by - dx * AH).toFixed(1)} Z`;

  document.querySelectorAll("svg.pen").forEach((svg) => {
    svg.innerHTML = `<path d="${body}" fill="#111111"/><path d="${arrow}" fill="#FF3B1D"/>`;
  });
  return way.length;
}

/* Layout guard: report anything that spills past its slide or into the pen/footer band. */
function audit() {
  const problems = [];
  document.querySelectorAll(".slide").forEach((s, i) => {
    const sr = s.getBoundingClientRect();
    const c = s.querySelector(".content");
    for (const el of c.children) {
      const r = el.getBoundingClientRect();
      if (r.bottom - sr.top > 1145) problems.push(`slide ${i + 1}: <${el.tagName.toLowerCase()} class="${el.className}"> ends at ${Math.round(r.bottom - sr.top)}px`);
      if (r.left < sr.left + 90 || r.right > sr.right - 90) problems.push(`slide ${i + 1}: <${el.tagName.toLowerCase()}> exceeds side margins`);
    }
    s.querySelectorAll(".content *").forEach((el) => {
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === "hidden") problems.push(`slide ${i + 1}: clipped text in .${el.className}`);
    });
  });
  const txt = document.body.innerText;
  if (/[\u2013\u2014]/.test(txt)) problems.push("en/em dash found in text");
  if (/cool[d]own/i.test(txt)) problems.push("banned word found in text");
  return problems;
}

/* ------------------------------------------------------------------ */
/* Document                                                            */
/* ------------------------------------------------------------------ */

const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&family=Heebo:wght@500;600;700;800;900&family=JetBrains+Mono:wght@600;700&display=block";

function html(d) {
  const he = d.lang === "he";
  return `<!doctype html>
<html lang="${d.lang}" dir="${d.dir}">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>
@page { size: 1080px 1350px; margin: 0; }
:root {
  --paper: #FAF9F6; --ink: #111111; --sig: #FF3B1D; --card: #FFFFFF;
  --sans: ${he ? '"Heebo", "Inter"' : '"Inter"'}, "Helvetica Neue", Arial, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
  --label: ${he ? 'var(--sans)' : 'var(--mono)'};
  --pad: 96px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--paper); }
body { font-family: var(--sans); color: var(--ink); -webkit-font-smoothing: antialiased; font-weight: 500; }
b { font-weight: 800; }
.slide { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: var(--paper); break-after: page; page-break-after: always; }
.slide:last-child { break-after: auto; page-break-after: auto; }
.pen { position: absolute; left: 0; top: 0; z-index: 0; overflow: hidden; }
.content { position: absolute; left: var(--pad); right: var(--pad); top: 96px; bottom: 210px; z-index: 1; display: flex; flex-direction: column; }

/* footer mark + counter */
.foot { position: absolute; left: var(--pad); right: var(--pad); bottom: 62px; z-index: 1; display: flex; justify-content: space-between; align-items: center;
  font: 700 18px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--ink); }
.foot .mark { display: flex; align-items: center; gap: 12px; }
.foot .count { font-weight: 600; letter-spacing: .1em; }
.foot .count b { color: var(--sig); font-weight: 700; }

/* 01 cover */
.brand { display: flex; align-items: center; gap: 16px; font: 700 26px/1 var(--mono); letter-spacing: .14em; text-transform: uppercase; }
.cover-text { margin-top: auto; }
.cover h1 { font-size: ${he ? 96 : 92}px; font-weight: 900; line-height: ${he ? 1.02 : 0.98}; letter-spacing: ${he ? "-0.02em" : "-0.045em"}; text-wrap: balance; }
.cover .sub { margin-top: 44px; font-size: 36px; font-weight: 600; line-height: 1.32; letter-spacing: -0.01em; max-width: 860px; text-wrap: pretty; }
.cover .sig { margin-top: 52px; display: flex; align-items: center; gap: 18px; font-size: 32px; font-weight: 800; letter-spacing: -0.01em; }
.cover .sig i { display: block; width: 56px; height: 6px; background: var(--sig); }

/* 02-05 */
.kicker { display: flex; align-items: center; gap: 16px; font: ${he ? "700 24px/1.2" : "700 20px/1.2"} var(--label); letter-spacing: ${he ? "0" : ".12em"}; text-transform: uppercase; }
.kicker b { font: 700 20px/1 var(--mono); color: var(--paper); background: var(--ink); padding: 7px 10px; letter-spacing: .08em; }
blockquote { margin-top: 30px; font-size: ${he ? 54 : 50}px; font-weight: 800; line-height: 1.12; letter-spacing: ${he ? "-0.01em" : "-0.03em"}; text-wrap: pretty; }
.qm { color: var(--sig); }
.ui { margin-top: 44px; }
.callout { margin-top: auto; background: var(--card); border: 1.5px solid var(--ink); border-inline-start: 10px solid var(--sig); padding: 28px 32px 30px; }
.chip { display: inline-flex; align-items: center; gap: 12px; background: var(--ink); color: var(--paper); padding: 8px 14px; font: 700 ${he ? "22px/1.1" : "18px/1"} var(--label); letter-spacing: ${he ? "0" : ".12em"}; text-transform: uppercase; }
.chip i { width: 9px; height: 9px; background: var(--sig); }
.ctext { margin-top: 18px; font-size: ${he ? 30 : 28}px; font-weight: 600; line-height: 1.36; text-wrap: pretty; }

/* UI cards (fictional demo data) */
.card { background: var(--card); border: 1.5px solid var(--ink); }
.card-bar { display: flex; align-items: center; gap: 12px; padding: 12px 18px; border-bottom: 1.5px solid var(--ink); font: 700 ${he ? "21px/1.1" : "17px/1.1"} var(--label); letter-spacing: ${he ? "0" : ".1em"}; text-transform: uppercase; }
.card-bar .dot { width: 9px; height: 9px; background: var(--sig); flex: none; }
.card-bar .demo { margin-inline-start: auto; border: 1.5px solid var(--ink); padding: 5px 8px; font-size: ${he ? 18 : 14}px; }
.card-body { padding: 22px 24px 24px; }
.lbl { font: 700 ${he ? "20px/1.2" : "16px/1.2"} var(--label); letter-spacing: ${he ? "0" : ".1em"}; text-transform: uppercase; }

.job-head { display: flex; gap: 18px; align-items: flex-start; }
.co { width: 58px; height: 58px; flex: none; background: var(--ink); color: var(--paper); display: flex; align-items: center; justify-content: center; font: 900 28px/1 var(--sans); }
.job h4 { font-size: 32px; font-weight: 800; line-height: 1.15; letter-spacing: -0.015em; text-align: start; }
.job-head p { margin-top: 6px; font-size: 22px; font-weight: 600; }
.pills { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
.pill { display: inline-flex; align-items: center; gap: 10px; border: 1.5px solid var(--ink); background: var(--paper); padding: 8px 13px; font-size: 21px; font-weight: 700; line-height: 1; }
.pill i { width: 12px; height: 12px; display: block; }
.sq-ink { background: var(--ink); } .sq-sig { background: var(--sig); } .sq-line { border: 2px solid var(--ink); }
.job-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 20px; padding-top: 18px; border-top: 1.5px solid var(--ink); }
.meter { display: flex; align-items: center; gap: 14px; font-size: 24px; }
.meter .bars { display: flex; gap: 3px; direction: ltr; }
.meter .bars i { width: 9px; height: 22px; background: #E4E2DC; display: block; }
.meter .bars i.on { background: var(--sig); }
.why { margin-top: 8px; font-size: 20px; font-weight: 600; }
.btn { background: var(--ink); color: var(--paper); font-size: 23px; font-weight: 800; padding: 14px 20px; white-space: nowrap; }

.asks { font-size: 21px; font-weight: 600; line-height: 1.35; }
.diff { margin-top: 14px; padding: 14px 18px; }
.diff.before { background: var(--paper); border: 1.5px dashed var(--ink); }
.diff.after { border: 1.5px solid var(--ink); }
.diff .txt { margin-top: 8px; font-size: 23px; font-weight: 600; line-height: 1.42; text-align: left; font-family: "Inter", sans-serif; }
.diff u { text-decoration: none; border-bottom: 2.5px dotted var(--ink); font-weight: 800; }
.diff ins { text-decoration: none; background: rgba(255, 59, 29, .16); }
.stamp { margin-top: 16px; background: var(--ink); color: var(--paper); padding: 12px 16px; font: 700 ${he ? "22px/1.1" : "18px/1.1"} var(--label); letter-spacing: ${he ? "0" : ".1em"}; text-transform: uppercase; }

.hud-wrap { width: 100%; }
.menubar { display: flex; justify-content: flex-end; align-items: center; gap: 22px; border: 1.5px solid var(--ink); border-bottom: 0; background: var(--paper); padding: 6px 16px; font: 600 16px/1 var(--mono); }
.mb-app { display: flex; align-items: center; gap: 7px; background: var(--ink); color: var(--paper); padding: 5px 8px; }
.hud { border: 1.5px solid var(--ink); background: var(--card); }
.hud-title { display: flex; justify-content: space-between; align-items: center; gap: 14px; background: var(--ink); color: var(--paper); padding: 12px 16px; }
.ht { display: flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 800; white-space: nowrap; }
.badge { display: inline-flex; align-items: center; gap: 9px; background: var(--sig); color: var(--paper); padding: 8px 11px; font: 700 ${he ? "19px/1" : "15px/1"} var(--label); letter-spacing: ${he ? "0" : ".1em"}; text-transform: uppercase; white-space: nowrap; }
.badge i { width: 8px; height: 8px; background: var(--paper); }
.hud-body { padding: 16px 18px 18px; }
.seg { display: flex; border: 1.5px solid var(--ink); }
.seg span { flex: 1; text-align: center; padding: 9px 8px; font: 700 ${he ? "20px/1.1" : "17px/1.1"} ${he ? "var(--sans)" : "var(--mono)"}; letter-spacing: ${he ? "0" : ".06em"}; text-transform: uppercase; white-space: nowrap; }
.seg span + span { border-inline-start: 1.5px solid var(--ink); }
.seg span.on { background: var(--ink); color: var(--paper); }
.hud-lang { display: flex; align-items: center; gap: 14px; margin-top: 10px; }
.hud-lang .seg { flex: 1; }
.hud-lang .seg span { font-family: var(--mono); font-size: 17px; letter-spacing: .06em; }
.cvlang { font: 700 16px/1 var(--mono); letter-spacing: .08em; }
.hud-brief { margin-top: 14px; padding-top: 12px; border-top: 1.5px solid var(--ink); }
.hud-brief ul { list-style: none; margin-top: 8px; }
.hud-brief li { position: relative; padding-inline-start: 22px; font-size: 22px; font-weight: 700; line-height: 1.36; margin-top: 6px; }
.hud-brief li::before { content: ""; position: absolute; inset-inline-start: 0; top: 12px; width: 9px; height: 9px; background: var(--sig); }
.ask { margin-top: 12px; background: var(--paper); padding: 10px 14px; font-size: 20px; font-weight: 600; line-height: 1.35; }

.stereo { --chw: 260px; position: relative; }
.track { display: flex; align-items: center; gap: 14px; margin-top: 8px; }
.ch { width: var(--chw); flex: none; font: 700 ${he ? "20px/1.1 var(--sans)" : "17px/1.1 var(--mono)"}; letter-spacing: ${he ? "0" : ".06em"}; text-transform: uppercase; text-align: ${he ? "right" : "left"}; }
.ch.sig { color: var(--sig); }
.wave { flex: 1; height: 56px; display: flex; align-items: center; gap: 3px; }
.wave i { flex: 1; background: var(--ink); display: block; }
.wave i.r { background: var(--sig); }
.marker { position: absolute; top: 0; bottom: 30px; width: 2.5px; background: var(--ink); }
.marker::before { content: ""; position: absolute; top: -2px; left: -5px; width: 12px; height: 12px; background: var(--ink); }
.ruler { display: flex; justify-content: space-between; padding-left: calc(var(--chw) + 14px); margin-top: 8px; font: 600 16px/1 var(--mono); }
.note { margin-top: 18px; border-inline-start: 6px solid var(--sig); background: var(--paper); padding: 12px 16px; }
.note p:last-child { margin-top: 6px; font-size: 21px; font-weight: 600; line-height: 1.38; }
.engine { display: flex; align-items: center; gap: 16px; margin-top: 16px; }
.engine .seg { flex: 1; }

/* 06 */
.punch .content { justify-content: center; }
.disclose { align-self: flex-start; background: var(--sig); color: var(--paper); padding: 12px 18px; font: 900 ${he ? "40px/1 var(--sans)" : "34px/1 var(--mono)"}; letter-spacing: ${he ? "0" : ".08em"}; text-transform: uppercase; }
.punch h2 { margin-top: 48px; font-size: ${he ? 74 : 68}px; font-weight: 900; line-height: 1.08; letter-spacing: ${he ? "-0.015em" : "-0.035em"}; text-wrap: pretty; }
.punch-sub { margin-top: 52px; padding-top: 36px; border-top: 1.5px solid var(--ink); font-size: ${he ? 42 : 40}px; font-weight: 700; line-height: 1.24; letter-spacing: -0.015em; text-wrap: pretty; }

html[lang="he"] .content *:not(h2) { text-transform: none; }
html[lang="he"] .brand span { text-transform: uppercase; }

/* 07 */
.close .content { justify-content: center; }
.close-head { display: flex; flex-direction: column; align-items: flex-start; gap: 34px; }
.close-head h2 { font: 900 132px/0.86 "Inter", sans-serif; letter-spacing: -0.06em; text-transform: uppercase; white-space: nowrap; }
.close-body { margin-top: 64px; font-size: ${he ? 42 : 40}px; font-weight: 700; line-height: 1.26; letter-spacing: -0.015em; text-wrap: pretty; }
.close-sig { margin-top: 64px; padding-top: 40px; border-top: 1.5px solid var(--ink); }
.built { font-size: ${he ? 60 : 58}px; font-weight: 900; line-height: 1.05; letter-spacing: ${he ? "-0.01em" : "-0.035em"}; }
.cta { margin-top: 16px; font-size: ${he ? 34 : 32}px; font-weight: 600; line-height: 1.3; }
.cta .hy { color: var(--sig); font-weight: 900; }
</style>
</head>
<body>
${slides(d)}
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */

async function launch() {
  try {
    return await chromium.launch();
  } catch (e) {
    try {
      return await chromium.launch({ channel: "chrome" });
    } catch {
      console.error("No browser available. Run `npx playwright install chromium` once, then retry.");
      throw e;
    }
  }
}

const browser = await launch();
let failed = false;
try {
  for (const d of [EN, HE]) {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.setContent(html(d), { waitUntil: "networkidle", timeout: 45000 }).catch(() => {
      console.warn(`[${d.lang}] fonts did not finish loading; falling back to local fonts`);
    });
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });
    await page.evaluate(drawPen, { W, H, N });

    const problems = await page.evaluate(audit);
    for (const p of problems) console.warn(`[${d.lang}] ${p}`);
    if (problems.length) failed = true;

    if (previewDir) {
      await mkdir(previewDir, { recursive: true });
      const els = await page.$$(".slide");
      for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(previewDir, `${d.lang}-${String(i + 1).padStart(2, "0")}.png`) });
    }

    const out = path.join(ROOT, d.file);
    await page.pdf({ path: out, width: `${W}px`, height: `${H}px`, printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    console.log(`✓ ${path.relative(process.cwd(), out) || d.file}`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (failed) {
  console.warn("Layout warnings above. PDFs were still written.");
  process.exitCode = 1;
}
