#!/usr/bin/env node
// Daily social media kit for the Mārgazhi Thingalil Tiruppāvai series.
//
//   node scripts/social/tiruppavai-day.mjs 2        (one day)
//   node scripts/social/tiruppavai-day.mjs 3 30     (a range)
//
// Writes docs/social/margazhi-2026/dayNN/:
//   whatsapp-status-{en,ta,kn,hi,te}.png  1080x1920
//   instagram-post.png                    1080x1350
//   instagram-story.png                   1080x1920
//   copy.md   WhatsApp status text, WhatsApp message (5 languages),
//             Instagram caption and story notes, with character counts.
//
// All reader-facing wording comes from the published post (verse, meaning)
// and its owner-approved What's New entry. The only new wording is the short
// fixed strings in UI below, which go to the owner for review once.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BOOK = "margazhi-thingalil-tiruppavai";
const SITE = "https://vedantayojana.org";
const APP_STORE_URL = "https://apps.apple.com/app/vedanta-yojana/id6817639347";
const ANDROID_URL = "https://github.com/slnwriteups/vedanta-yojana-releases/releases";
const LANGS = ["en", "ta", "kn", "hi", "te"];
const HASHTAGS = "#Tiruppavai #Margazhi #Andal #SriVaishnavam #VedantaYojana"; // Instagram: max 5
const WA_STATUS_LIMIT = 700;
const IG_CAPTION_LIMIT = 2200;

// Fixed strings. New wording: owner review needed before first use.
const UI = {
  en: { read: "Read today's post, free", app: "Also in the Vedanta Yojana app", share: "Forward this to someone keeping the Mārgazhi vow.", margazhi: "Mārgazhi" },
  ta: { read: "இன்றைய பதிவை இலவசமாகப் படிக்க", app: "வேதாந்த யோஜனா செயலியிலும் படிக்கலாம்", share: "மார்கழி நோன்பு நோற்பவர்களுக்கு இதை அனுப்புங்கள்.", margazhi: "மார்கழி" },
  kn: { read: "ಇಂದಿನ ಬರಹವನ್ನು ಉಚಿತವಾಗಿ ಓದಿ", app: "ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲೂ ಓದಬಹುದು", share: "ಮಾರ್ಗೞಿ ವ್ರತ ಆಚರಿಸುವವರಿಗೆ ಇದನ್ನು ಕಳುಹಿಸಿ.", margazhi: "ಮಾರ್ಗೞಿ" },
  hi: { read: "आज की पोस्ट निःशुल्क पढ़ें", app: "वेदांत योजना ऐप में भी पढ़ें", share: "मार्गऴि व्रत रखने वालों को यह भेजें।", margazhi: "मार्गऴि" },
  te: { read: "ఈరోజు పోస్ట్‌ను ఉచితంగా చదవండి", app: "వేదాంత యోజన యాప్‌లో కూడా చదవవచ్చు", share: "మార్గళి వ్రతం చేసేవారికి దీనిని పంపండి.", margazhi: "మార్గళి" },
};

const FONT_FAMILY = {
  en: "'VY Latin', 'VY Tamil', serif",
  ta: "'VY Tamil', 'VY Latin', serif",
  kn: "'VY Kannada', 'VY Latin', serif",
  hi: "'VY Deva', 'VY Latin', serif",
  te: "'VY Telugu', 'VY Latin', serif",
};

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const u16 = (s) => s.length; // JS length = UTF-16 code units (the stricter count)
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function loadDay(n) {
  const dir = join(ROOT, "content/library", BOOK, "chapters");
  const file = readdirSync(dir).find((f) => f.startsWith(`day-${n}-`));
  if (!file) throw new Error(`No chapter for day ${n}`);
  const ch = readJson(join("content/library", BOOK, "chapters", file));
  const book = readJson(join("content/library", BOOK, "book.json"));
  const wn = [].concat(readJson("content/announcements.json").announcements ?? readJson("content/announcements.json")).find((a) => a.id.endsWith(`tiruppavai-day-${n}`));
  if (!wn) throw new Error(`No What's New entry for day ${n}`);

  const verseOf = (body) => {
    const p = body.split("\n\n").find((x) => x.trim().startsWith('"'));
    return p.trim().replace(/^"|"$/g, "").split("\n").map((l) => l.trim());
  };
  const meaningOf = (body) => {
    const paras = body.split("\n\n");
    const i = paras.findIndex((x) => x.trim().startsWith('"'));
    return paras[i + 1].trim();
  };

  const L = {};
  for (const lang of LANGS) {
    const tr = lang === "en" ? null : ch.translations[lang];
    const body = tr ? tr.body : ch.body;
    const wt = lang === "en" ? wn : { ...wn, ...wn.translations[lang] };
    const [dayLabel, name] = wt.title.split(/:\s*/, 2);
    L[lang] = {
      series: lang === "en" ? book.title : book.translations[lang].title,
      dayLabel: dayLabel.replace(/^[^,]+,\s*/, ""), // "Tiruppāvai, Day 2" -> "Day 2"
      name,
      verse: verseOf(body),
      meaning: meaningOf(body),
      wnBody: wt.body,
      ui: UI[lang],
    };
  }
  L.en.tamilVerse = L.ta.verse;
  const url = `${SITE}/library/${BOOK}/${ch.slug}/`;
  const opens = new Date(ch.publishAt);
  const dateEn = opens.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  return { n, url, dateEn, publishAt: ch.publishAt, L };
}

// ---------- images ----------

function fontFaces() {
  const f = (name, file) =>
    // Inlined: a page made with setContent() may not load file:// fonts.
    `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts", file)).toString("base64")}) format('woff2');font-weight:100 900;}`;
  return [
    f("VY Latin", "noto-serif-latin.woff2"),
    f("VY Tamil", "noto-serif-tamil.woff2"),
    f("VY Kannada", "noto-serif-kannada.woff2"),
    f("VY Deva", "noto-serif-devanagari.woff2"),
    f("VY Telugu", "noto-serif-telugu.woff2"),
  ].join("\n");
}

const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:var(--w);height:var(--h);overflow:hidden;color:#f6eedf;
  background:radial-gradient(ellipse at 50% 30%,#5a2a1f 0%,#3a1a14 55%,#22100c 100%);}
.frame{position:absolute;inset:var(--inset);border:3px solid #e9b949;border-radius:28px;}
.frame::after{content:"";position:absolute;inset:12px;border:1px solid rgba(233,185,73,.45);border-radius:20px;}
.c{position:absolute;left:var(--side);right:var(--side);top:var(--top);bottom:var(--bottom);
  display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--gap);}
.series{font-size:38px;letter-spacing:.04em;color:#e9b949;}
.day{font-size:92px;font-weight:700;line-height:1.05;}
.sub{font-size:30px;color:#d9c9ae;}
.name{font-size:52px;font-style:italic;color:#f8ecc9;line-height:1.2;}
.rule{width:220px;height:2px;background:linear-gradient(90deg,transparent,#e9b949,transparent);flex:none}
.verse{flex:1 0 auto;width:100%;display:flex;flex-direction:column;justify-content:safe center;gap:18px}
.verse span{display:block;white-space:nowrap}
.verse .script{font-size:64px;line-height:1.5;color:#fff7e6}
.verse .translit{font-size:42px;line-height:1.45;font-style:italic;color:#d9c9ae}
.body{font-size:46px;line-height:1.5;color:#f1e6d2;}
.cta{font-size:34px;color:#e9b949;font-weight:600}
.url{font-size:30px;color:#f6eedf;letter-spacing:.02em}
.app{font-size:28px;color:#d9c9ae}
.sticker{flex:none;width:640px;height:150px;border:2px dashed rgba(233,185,73,.0);}
`;

function page({ w, h, lang, inset, side, top, bottom, gap, inner }) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
${fontFaces()}
:root{--w:${w}px;--h:${h}px;--inset:${inset}px;--side:${side}px;--top:${top}px;--bottom:${bottom}px;--gap:${gap}px}
${CSS}
body{font-family:${FONT_FAMILY[lang]}}
</style></head><body><div class="frame"></div><div class="c">${inner}</div></body></html>`;
}

const spans = (ls) => ls.map((x) => `<span>${esc(x)}</span>`).join("");

function verseBlock(d, lang, lines) {
  const l = d.L[lang];
  if (lang === "en") {
    const ta = spans(d.L.en.tamilVerse.slice(0, lines));
    const tr = spans(l.verse.slice(0, lines));
    return `<div class="verse"><div class="script" lang="ta" style="font-family:${FONT_FAMILY.ta}">${ta}</div><div class="translit">${tr}</div></div>`;
  }
  return `<div class="verse"><div class="script">${spans(l.verse.slice(0, lines))}</div></div>`;
}

function headBlock(d, lang, withDate) {
  const l = d.L[lang];
  const sub = withDate && lang === "en" ? `${l.ui.margazhi} ${d.n} · ${d.dateEn}` : `${l.ui.margazhi} ${d.n}`;
  return `<div class="series">${esc(l.series)}</div><div class="day">${esc(l.dayLabel)}</div><div class="sub">${esc(sub)}</div><div class="name">${esc(l.name)}</div><div class="rule"></div>`;
}

function statusHtml(d, lang) {
  const l = d.L[lang];
  // WhatsApp draws the poster's name and progress bar at the top and the caption
  // and reply box at the bottom, so keep ~220px top and ~330px bottom quiet.
  const inner = `${headBlock(d, lang, true)}${verseBlock(d, lang, 2)}<div class="rule"></div>
<div class="body" data-fit>${esc(l.wnBody)}</div>
<div class="cta">${esc(l.ui.read)}</div><div class="url">vedantayojana.org</div><div class="app">${esc(l.ui.app)} · iPhone · Android</div>`;
  return page({ w: 1080, h: 1920, lang, inset: 40, side: 110, top: 230, bottom: 330, gap: 26, inner });
}

function postHtml(d) {
  const l = d.L.en;
  const inner = `${headBlock(d, "en", true)}${verseBlock(d, "en", 2)}<div class="rule"></div>
<div class="body" data-fit style="font-size:40px">${esc(l.wnBody)}</div>
<div class="url">vedantayojana.org · link in bio</div>`;
  // Profile grid crops 4:5 posts to 3:4: keep text off the outer ~70px each side.
  return page({ w: 1080, h: 1350, lang: "en", inset: 36, side: 120, top: 90, bottom: 80, gap: 20, inner });
}

function storyHtml(d) {
  const l = d.L.en;
  // Instagram UI covers roughly the top 250px and bottom 340px. The empty band
  // above the footer is where the link sticker goes.
  const inner = `${headBlock(d, "en", true)}${verseBlock(d, "en", 2)}<div class="rule"></div>
<div class="body" data-fit>${esc(l.wnBody)}</div>
<div class="cta">Tap the link to read Day ${d.n}</div><div class="sticker"></div>`;
  return page({ w: 1080, h: 1920, lang: "en", inset: 40, side: 110, top: 250, bottom: 340, gap: 24, inner });
}

async function render(browser, html, w, h, out) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "load" });
  const bad = await p.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === "error").map((f) => f.family);
  });
  if (bad.length) throw new Error(`fonts failed to load: ${bad.join(", ")}`);
  // Shrink the verse and body text until the column fits.
  const overflow = await p.evaluate(() => {
    const c = document.querySelector(".c");
    // Each verse line stays on one line: shrink its block until the widest fits.
    for (const el of document.querySelectorAll(".verse .script,.verse .translit")) {
      const widest = () => Math.max(...[...el.children].map((s) => s.scrollWidth));
      for (let i = 0; i < 60 && widest() > c.clientWidth; i++) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * 0.97 + "px";
    }
    const shrink = [...document.querySelectorAll(".verse .script,.verse .translit,.body")];
    for (let i = 0; i < 40 && c.scrollHeight > c.clientHeight + 1; i++) {
      for (const el of shrink) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * 0.96 + "px";
    }
    const tooWide = [...c.querySelectorAll("*")].some((el) => el.scrollWidth > c.clientWidth + 1);
    return c.scrollHeight > c.clientHeight + 1 || tooWide;
  });
  if (overflow) console.warn(`WARN overflow in ${out}`);
  await p.screenshot({ path: out, type: "png" });
  await p.close();
}

// ---------- copy ----------

function statusText(d, lang) {
  const l = d.L[lang];
  const verse = lang === "en"
    ? `${d.L.en.tamilVerse[0]}\n${l.verse[0]}`
    : l.verse[0];
  return `🪔 ${l.series} · ${l.dayLabel}\n${l.name}\n\n${verse}\n\n${l.wnBody}\n\n${l.ui.read}: ${d.url}`;
}

function waMessage(d, lang) {
  const l = d.L[lang];
  const verse = (lang === "en" ? d.L.en.tamilVerse.slice(0, 2).concat([""], l.verse.slice(0, 2)) : l.verse.slice(0, 2))
    .map((x) => (x ? `_${x}_` : "")).join("\n");
  return `*${l.series}*\n*${l.dayLabel}: ${l.name}*\n\n${verse}\n\n${l.wnBody}\n\n📖 ${l.ui.read}:\n${d.url}\n\n📱 ${l.ui.app}:\niPhone: ${APP_STORE_URL}\nAndroid: ${ANDROID_URL}\n\n🙏 ${l.ui.share}`;
}

function igCaption(d) {
  const l = d.L.en;
  return `${l.series} · ${l.dayLabel}: ${l.name}\n\n${d.L.en.tamilVerse.slice(0, 2).join("\n")}\n${l.verse.slice(0, 2).join("\n")}\n\n${l.wnBody}\n\n${l.meaning}\n\nRead the full post, free, at vedantayojana.org (link in bio), or in the Vedanta Yojana app on iPhone and Android.\n\nShare this with someone keeping the Mārgazhi vow.\n\n${HASHTAGS}`;
}

function copyMd(d) {
  const out = [];
  const block = (s) => "```text\n" + s + "\n```";
  out.push(`# Tiruppāvai Day ${d.n} social kit`, "");
  out.push(`Post opens ${d.publishAt} (06:30 IST). Link: ${d.url}`, "");
  out.push("Post everything after the post opens, so the link works.", "");
  out.push("## 1. WhatsApp Status", "");
  out.push(`Image status: \`whatsapp-status-<lang>.png\`. Add the link as the caption (links in captions are tappable; text in the image is not). Text-only status: limit ${WA_STATUS_LIMIT} characters; shorter reads better because the font shrinks as text grows.`, "");
  for (const lang of LANGS) {
    const s = statusText(d, lang);
    if (u16(s) > WA_STATUS_LIMIT) throw new Error(`WhatsApp status ${lang} is ${u16(s)} > ${WA_STATUS_LIMIT}`);
    out.push(`### ${lang} (${u16(s)} / ${WA_STATUS_LIMIT})`, "", `Image caption: ${d.L[lang].ui.read}: ${d.url}`, "", "Text-only status:", "", block(s), "");
  }
  out.push("## 2. WhatsApp message (groups and broadcast lists)", "");
  for (const lang of LANGS) {
    const s = waMessage(d, lang);
    out.push(`### ${lang} (${u16(s)} characters)`, "", block(s), "");
  }
  out.push("## 3. Instagram post", "");
  const cap = igCaption(d);
  if (u16(cap) > IG_CAPTION_LIMIT) throw new Error(`Instagram caption is ${u16(cap)} > ${IG_CAPTION_LIMIT}`);
  out.push(`Image: \`instagram-post.png\` (1080×1350). Caption (${u16(cap)} / ${IG_CAPTION_LIMIT}, 5 hashtags):`, "", block(cap), "");
  out.push("## 4. Instagram story", "");
  out.push("Image: `instagram-story.png` (1080×1920). Add a Link sticker in the empty band under “Tap the link”, pointing to:", "", block(d.url), "");
  return out.join("\n");
}

// ---------- main ----------

const [from, to = from] = process.argv.slice(2).map(Number);
if (!from) { console.error("usage: tiruppavai-day.mjs <day> [toDay]"); process.exit(1); }
// The project pins its own Playwright; fall back to a system Chromium if its
// browser is not downloaded (CHROMIUM_PATH overrides).
const executablePath = process.env.CHROMIUM_PATH || (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
for (let n = from; n <= to; n++) {
  const d = loadDay(n);
  const outDir = join(ROOT, "docs/social/margazhi-2026", `day${String(n).padStart(2, "0")}`);
  mkdirSync(outDir, { recursive: true });
  for (const lang of LANGS) await render(browser, statusHtml(d, lang), 1080, 1920, join(outDir, `whatsapp-status-${lang}.png`));
  await render(browser, postHtml(d), 1080, 1350, join(outDir, "instagram-post.png"));
  await render(browser, storyHtml(d), 1080, 1920, join(outDir, "instagram-story.png"));
  writeFileSync(join(outDir, "copy.md"), copyMd(d));
  console.log(`day ${n}: ${outDir}`);
}
await browser.close();
