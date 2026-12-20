#!/usr/bin/env node
// Social media kit for the four-part Gītā Jayantī read (English and Kannada).
//
//   node scripts/social/gita-jayanti.mjs
//
// Writes docs/social/gita-jayanti-2026/: image.png / image-kn.png (1080x1350,
// 4:5, one image for WhatsApp Status, WhatsApp messages, the Instagram feed and
// story) and copy.md / copy-kn.md. Same layout, limits and checks as the
// Mārgazhi kit (docs/social/margazhi-2026/README.md).
//
// Wording: the Charama Shlokam (18.66) and its meaning from the published post
// (its Kannada translation for Kannada), a summary of the four-part read,
// and the hook line from hooks.json, drawn from
// the post's own explanation of "mā śucaḥ".

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BOOK = "srimad-bhagavad-gita";
const SLUG = "gita-jayanti";
const OUT = join(ROOT, "docs/social/gita-jayanti-2026");
const SITE = "https://vedantayojana.org";
const URL = `${SITE}/library/${BOOK}/`;
const APP_STORE_URL = "https://apps.apple.com/app/vedanta-yojana/id6817639347";
const ANDROID_URL = "https://github.com/slnwriteups/vedanta-yojana-releases/releases";
const HASHTAGS = "#GitaJayanti #BhagavadGita #SriVaishnavam #Ramanuja #VedantaYojana"; // Instagram: max 5
const WA_STATUS_LIMIT = 700;
const IG_CAPTION_LIMIT = 2200;
const W = 1080;
const H = 1350;

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const LANG = {
  en: {
    suffix: "", locale: "en-GB", font: "'VY Latin', 'VY Deva', serif",
    title: "Gītā Jayantī", ekadasi: "Vaikuṇṭha Ekādaśī", shlokam: "The Charama Shlokam · 18.66",
    read: "Read all four parts", readFree: "Read all four parts, free",
    summary: "An overview of all eighteen chapters of the Bhagavad Gītā and the Charama Shlokam, guided by Swami Āḷavandār, Swami Rāmānuja and Swami Deshikan. Four short reads, around 10–12 minutes each.",
    imageCta: "<b>Read all four parts</b> in the Vedanta Yojana app or at vedantayojana.org",
    app: "Or in the Vedanta Yojana app",
    forward: "Forward this to someone who loves the Gītā.",
    igCta: "Open Library → Srimad Bhagavad Gītā in the Vedanta Yojana app, or read all four parts at vedantayojana.org (link in bio).",
  },
  kn: {
    suffix: "-kn", locale: "kn-IN", font: "'VY Kannada', 'VY Latin', 'VY Deva', serif",
    title: "ಗೀತಾ ಜಯಂತಿ", ekadasi: "ವೈಕುಂಠ ಏಕಾದಶಿ", shlokam: "ಚರಮ ಶ್ಲೋಕ · 18.66",
    read: "ನಾಲ್ಕೂ ಭಾಗಗಳನ್ನು ಉಚಿತವಾಗಿ ಓದಿ", readFree: "ನಾಲ್ಕೂ ಭಾಗಗಳನ್ನು ಉಚಿತವಾಗಿ ಓದಿ",
    summary: "ಸ್ವಾಮಿ ಆಳವಂದಾರ್, ಸ್ವಾಮಿ ರಾಮಾನುಜರು ಮತ್ತು ಸ್ವಾಮಿ ದೇಶಿಕನ್ ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ಭಗವದ್ ಗೀತೆಯ ಹದಿನೆಂಟು ಅಧ್ಯಾಯಗಳನ್ನೂ ಚರಮ ಶ್ಲೋಕವನ್ನೂ ಪರಿಚಯಿಸುವ ನಾಲ್ಕು ಭಾಗಗಳು. ಪ್ರತಿ ಭಾಗಕ್ಕೂ ಸುಮಾರು 10–12 ನಿಮಿಷಗಳು.",
    imageCta: "<b>ನಾಲ್ಕೂ ಭಾಗಗಳನ್ನು</b> ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲಿ ಅಥವಾ vedantayojana.org ನಲ್ಲಿ ಓದಿ",
    app: "ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲೂ ಓದಬಹುದು",
    forward: "ಗೀತೆಯನ್ನು ಪ್ರೀತಿಸುವವರಿಗೆ ಇದನ್ನು ಕಳುಹಿಸಿ.",
    igCta: "ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲಿ ಶ್ರೀಮದ್ ಭಗವದ್ ಗೀತೆ ಸರಣಿಯನ್ನು ತೆರೆಯಿರಿ ಅಥವಾ vedantayojana.org ನಲ್ಲಿ ನಾಲ್ಕೂ ಭಾಗಗಳನ್ನು ಓದಿ (ಲಿಂಕ್ ಬಯೋದಲ್ಲಿದೆ).",
  },
};

function load(lang) {
  const L = LANG[lang];
  const book = readJson(`content/library/${BOOK}/book.json`);
  const slugs = book.chapterOrder.filter((slug) => /^gita-jayanti(?:-[234])?$/.test(slug));
  if (slugs.length !== 4 || slugs[0] !== SLUG) throw new Error("Expected all four Gītā Jayantī parts in reading order");
  const chapters = slugs.map((slug) => readJson(`content/library/${BOOK}/chapters/${slug}.json`));
  const hook = readJson("docs/social/gita-jayanti-2026/hooks.json")[lang];

  // Search the whole four-part read: the Charama Shlokam now lives in Part 4.
  const en = chapters.flatMap((chapter) => chapter.body.split("\n\n"));
  const paras = lang === "en" ? en : chapters.flatMap((chapter) => chapter.translations[lang].body.split("\n\n"));
  if (paras.length !== en.length) throw new Error(`${lang}: paragraphs do not line up with the English`);
  // The Devanagari of 18.66, its transliteration (IAST, or the Kannada script) and its meaning follow it.
  const di = en.findIndex((p) => p.startsWith("सर्वधर्मान्परित्यज्य"));
  if (di < 0 || paras[di] !== en[di]) throw new Error(`${lang}: Charama Shlokam not found or altered`);
  const lines = (p) => p.split("\n").map((l) => l.trim());
  return {
    lang, L, hook,
    deva: lines(paras[di]), roman: lines(paras[di + 1]),
    meaning: paras[di + 2].trim(),
    series: lang === "en" ? book.title : book.translations[lang].title,
    date: new Date(chapters[0].publishAt).toLocaleDateString(L.locale, { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }),
    summary: L.summary,
  };
}

function fontFaces() {
  const f = (name, file) =>
    `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts", file)).toString("base64")}) format('woff2');font-weight:100 900;}`;
  return f("VY Latin", "noto-serif-latin.woff2") + f("VY Kannada", "noto-serif-kannada.woff2") + f("VY Deva", "noto-serif-devanagari.woff2");
}

function imageHtml(d) {
  const span = (l) => `<span>${esc(l)}</span>`;
  return `<!doctype html><html lang="${d.lang}"><head><meta charset="utf-8"><style>
${fontFaces()}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;color:#f6eedf;font-family:${d.L.font};
  background:radial-gradient(ellipse at 50% 30%,#5a2a1f 0%,#3a1a14 55%,#22100c 100%);}
.frame{position:absolute;inset:30px;border:3px solid #e9b949;border-radius:26px}
.frame::after{content:"";position:absolute;inset:10px;border:1px solid rgba(233,185,73,.45);border-radius:18px}
.c{position:absolute;left:112px;right:112px;top:72px;bottom:66px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.series{font-size:30px;letter-spacing:.04em;color:#e9b949}
.day{font-size:72px;font-weight:700;line-height:1.05}
.sub{font-size:24px;color:#d9c9ae}
.name{font-size:40px;font-style:italic;color:#f8ecc9;line-height:1.15}
.rule{width:200px;height:2px;flex:none;background:linear-gradient(90deg,transparent,#e9b949,transparent)}
.verse{flex:1 0 auto;width:100%;display:flex;flex-direction:column;justify-content:safe center;gap:18px}
.verse span{display:block;white-space:nowrap}
.deva{font-family:'VY Deva',serif;font-size:44px;line-height:1.45;color:#fff7e6}
.roman{font-size:34px;line-height:1.4;color:#f1e6d2}
.meaning{font-size:27px;line-height:1.4;font-style:italic;color:#d9c9ae;text-wrap:balance}
.note{width:100%;padding:20px 26px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(233,185,73,.35)}
.summary{font-size:27px;line-height:1.42;color:#f1e6d2}
.hook{margin-top:12px;font-size:30px;line-height:1.35;font-style:italic;font-weight:600;color:#e9b949}
.cta{font-size:26px;color:#f6eedf;text-wrap:balance}
.cta b{color:#e9b949}
</style></head><body><div class="frame"></div><div class="c">
<div class="series">${esc(d.series)}</div>
<div class="day">${esc(d.L.title)}</div>
<div class="sub">${esc(d.L.ekadasi)} · ${esc(d.date)}</div>
<div class="name">${esc(d.L.shlokam)}</div>
<div class="rule"></div>
<div class="verse"><div class="deva">${d.deva.map(span).join("")}</div><div class="roman">${d.roman.map(span).join("")}</div><div class="meaning">${esc(d.meaning)}</div></div>
<div class="rule"></div>
<div class="note"><div class="summary">${esc(d.summary)}</div><div class="hook">${esc(d.hook)}</div></div>
<div class="cta">${d.L.imageCta}</div>
</div></body></html>`;
}

async function render(browser, html, out) {
  const p = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "load" });
  const bad = await p.evaluate(async () => {
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => {})));
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status !== "loaded").map((f) => `${f.family}:${f.status}`);
  });
  if (bad.length) throw new Error(`fonts not loaded: ${bad.join(", ")}`);
  const res = await p.evaluate(() => {
    const c = document.querySelector(".c");
    const size = (el) => parseFloat(getComputedStyle(el).fontSize);
    const lines = [...document.querySelectorAll(".verse span")];
    // Each verse line stays on one line: shrink both verse blocks together.
    for (let i = 0; i < 30 && Math.max(...lines.map((s) => s.scrollWidth)) > c.clientWidth; i++)
      for (const el of document.querySelectorAll(".deva,.roman")) el.style.fontSize = size(el) * 0.97 + "px";
    for (let i = 0; i < 40 && c.scrollHeight > c.clientHeight + 1; i++)
      for (const el of document.querySelectorAll(".meaning,.summary,.hook")) el.style.fontSize = size(el) * 0.97 + "px";
    const wide = [...c.querySelectorAll("*")].filter((el) => el.scrollWidth > c.clientWidth + 1).map((el) => el.className);
    const tall = c.scrollHeight > c.clientHeight + 1;
    return {
      problem: tall || wide.length ? `height ${c.scrollHeight}/${c.clientHeight}; too wide: ${wide.join(",")}` : "",
      deva: Math.round(size(document.querySelector(".deva"))), summary: Math.round(size(document.querySelector(".summary"))),
    };
  });
  if (res.problem) throw new Error(`text does not fit in ${out}: ${res.problem}`);
  if (res.deva < 34 || res.summary < 22) throw new Error(`text too small in ${out}: ${JSON.stringify(res)}`);
  await p.screenshot({ path: out, type: "png" });
  await p.close();
  return res;
}

function copyMd(d) {
  const L = d.L;
  const block = (s) => "```text\n" + s + "\n```";
  const verse = [...d.deva, "", ...d.roman].join("\n");
  const status = `🪔 ${L.title} · ${L.ekadasi}\n${L.shlokam}\n\n${d.summary}\n\n${d.hook}\n\n${L.read}: ${URL}`;
  const caption = `${L.read}: ${URL}`;
  const message = `*${L.title}*\n*${L.shlokam}*\n\n${d.deva.join("\n")}\n\n_${d.roman.join("_\n_")}_\n\n${d.meaning}\n\n${d.summary}\n\n*${d.hook}*\n\n📖 ${L.readFree}:\n${URL}\n\n📱 ${L.app}:\niPhone: ${APP_STORE_URL}\nAndroid: ${ANDROID_URL}\n\n🙏 ${L.forward}`;
  const ig = `${L.title} · ${L.shlokam}\n\n${verse}\n\n${d.meaning}\n\n${d.summary}\n\n${d.hook}\n${L.igCta}\n\n${HASHTAGS}`;
  if (status.length > WA_STATUS_LIMIT) throw new Error(`${d.lang}: WhatsApp status is ${status.length} > ${WA_STATUS_LIMIT}`);
  if (ig.length > IG_CAPTION_LIMIT) throw new Error(`${d.lang}: Instagram caption is ${ig.length} > ${IG_CAPTION_LIMIT}`);
  const img = `image${L.suffix}.png`;
  return [
    `# Gītā Jayantī social kit (${d.lang === "en" ? "English" : "Kannada"})`, "",
    "All four parts are available. Every reading link below opens the Srimad Bhagavad Gītā series in the Library.", "",
    `Link: ${URL}`, "",
    `One image, \`${img}\` (1080×1350), for every channel below.`, "",
    "## 1. WhatsApp Status", "",
    `Post \`${img}\` with this caption (the link is tappable in the caption, not in the image):`, "",
    block(caption), "",
    `Text-only status instead (${status.length} / ${WA_STATUS_LIMIT} characters):`, "",
    block(status), "",
    "## 2. WhatsApp message (groups and broadcast lists)", "",
    `Send \`${img}\`, then this message (${message.length} characters):`, "",
    block(message), "",
    "## 3. Instagram post", "",
    `\`${img}\` with this caption (${ig.length} / ${IG_CAPTION_LIMIT} characters, 5 hashtags):`, "",
    block(ig), "",
    "## 4. Instagram story", "",
    `Share \`${img}\` to the story (or the feed post itself), then add a Link sticker below the image pointing to:`, "",
    block(URL), "",
  ].join("\n");
}

const executablePath = process.env.CHROMIUM_PATH || (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
mkdirSync(OUT, { recursive: true });
for (const lang of Object.keys(LANG)) {
  const d = load(lang);
  const r = await render(browser, imageHtml(d), join(OUT, `image${LANG[lang].suffix}.png`));
  writeFileSync(join(OUT, `copy${LANG[lang].suffix}.md`), copyMd(d));
  console.log(`${lang}: Devanagari ${r.deva}px, summary ${r.summary}px`);
}
await browser.close();
