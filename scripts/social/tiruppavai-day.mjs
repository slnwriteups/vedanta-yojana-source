#!/usr/bin/env node
// Daily social media kit for the Mārgazhi Thingalil Tiruppāvai series
// (English and Kannada).
//
//   node scripts/social/tiruppavai-day.mjs 2        (one day)
//   node scripts/social/tiruppavai-day.mjs 2 30     (a range)
//
// Writes docs/social/margazhi-2026/dayNN/, for English and for Kannada (-kn):
//   image.png / image-kn.png  1080x1350 (4:5). One image for WhatsApp Status,
//                             WhatsApp messages, the Instagram feed and story.
//   copy.md / copy-kn.md      WhatsApp status caption and text status, WhatsApp
//                             message, Instagram caption and story link.
//
// Wording: the full Pāsuram and its meaning come from the published post (its
// Kannada translation for Kannada), the summary from the post's owner-approved
// What's New entry, and the hook line from hooks.json / hooks.kn.json.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BOOK = "margazhi-thingalil-tiruppavai";
const SITE = "https://vedantayojana.org";
const HASHTAGS = "#Tiruppavai #Margazhi #Andal #SriVaishnavam #VedantaYojana"; // Instagram: max 5
const LAST_DAY = 30;
const WA_STATUS_LIMIT = 700;
const IG_CAPTION_LIMIT = 2200;
const W = 1080;
const H = 1350;
const MIN_VERSE_PX = 34; // smaller is hard to read on a phone

const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Fixed strings. The Kannada ones were approved by the owner on 17 December 2026.
const LANG = {
  en: {
    suffix: "", hooks: "hooks.json", locale: "en-GB", font: "'VY Latin', serif",
    day: (n) => `Day ${n}`, margazhi: "Mārgazhi",
    read: (final) => (final ? "Read the final post" : "Read today's post"),
    readFree: (final) => (final ? "Read the final post, free" : "Read today's post, free"),
    imageCta: (final) => `<b>${final ? "Read the final post" : "Read today's post"}</b> in the Vedanta Yojana app or at vedantayojana.org`,
    igCta: (final) => `${final ? "Read the final post" : "Read today's post"} in the Vedanta Yojana app on iPhone and Android, or at vedantayojana.org (link in bio).`,
  },
  kn: {
    suffix: "-kn", hooks: "hooks.kn.json", locale: "kn-IN", font: "'VY Kannada', 'VY Latin', serif",
    day: (n) => `ದಿನ ${n}`, margazhi: "ಮಾರ್ಗೞಿ",
    read: (final) => (final ? "ಕೊನೆಯ ಬರಹವನ್ನು ಉಚಿತವಾಗಿ ಓದಿ" : "ಇಂದಿನ ಬರಹವನ್ನು ಉಚಿತವಾಗಿ ಓದಿ"),
    readFree: (final) => (final ? "ಕೊನೆಯ ಬರಹವನ್ನು ಉಚಿತವಾಗಿ ಓದಿ" : "ಇಂದಿನ ಬರಹವನ್ನು ಉಚಿತವಾಗಿ ಓದಿ"),
    imageCta: (final) => `<b>${final ? "ಕೊನೆಯ ಬರಹವನ್ನು" : "ಇಂದಿನ ಬರಹವನ್ನು"}</b> ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲಿ ಅಥವಾ vedantayojana.org ನಲ್ಲಿ ಓದಿ`,
    igCta: (final) => `${final ? "ಕೊನೆಯ ಬರಹವನ್ನು" : "ಇಂದಿನ ಬರಹವನ್ನು"} iPhone ಮತ್ತು Android ನಲ್ಲಿರುವ ವೇದಾಂತ ಯೋಜನೆ ಆ್ಯಪ್‌ನಲ್ಲಿ ಅಥವಾ vedantayojana.org ನಲ್ಲಿ ಓದಿ (ಲಿಂಕ್ ಬಯೋದಲ್ಲಿದೆ).`,
  },
};

function loadDay(n, lang) {
  const L = LANG[lang];
  const dir = join(ROOT, "content/library", BOOK, "chapters");
  const file = readdirSync(dir).find((f) => f.startsWith(`day-${n}-`));
  if (!file) throw new Error(`No chapter for day ${n}`);
  const ch = readJson(join("content/library", BOOK, "chapters", file));
  const book = readJson(join("content/library", BOOK, "book.json"));
  const all = readJson("content/announcements.json");
  const wn = (all.announcements ?? all).find((a) => a.id.endsWith(`tiruppavai-day-${n}`));
  if (!wn) throw new Error(`No What's New entry for day ${n}`);
  const hook = readJson(`docs/social/margazhi-2026/${L.hooks}`)[String(n)];
  if (!hook) throw new Error(`No hook line for day ${n}`);

  // The Pāsuram is the first quoted paragraph of four or more lines (other
  // quoted paragraphs are prose quotations); its meaning follows it.
  const isVerse = (x) => x.trim().startsWith('"') && x.trim().split("\n").length >= 4;
  const enParas = ch.body.split("\n\n");
  const vi = enParas.findIndex(isVerse);
  if (vi < 0) throw new Error(`Day ${n}: no Pāsuram found`);
  const tr = lang === "en" ? null : ch.translations?.[lang];
  if (tr && !tr.body) throw new Error(`Day ${n}: no ${lang} translation`);
  const paras = tr ? tr.body.split("\n\n") : enParas;
  // Translations keep the English paragraphs one for one (translation guide §4).
  if (paras.length !== enParas.length || !isVerse(paras[vi])) throw new Error(`Day ${n} ${lang}: paragraphs do not line up with the English`);
  const verse = paras[vi].trim().replace(/^"|"$/g, "").split("\n").map((l) => l.trim());
  if (verse.length !== enParas[vi].trim().split("\n").length) throw new Error(`Day ${n} ${lang}: verse line count differs from English`);

  const url = `${SITE}/library/${BOOK}/${ch.slug}/`;
  if (!ch.slug.startsWith(`day-${n}-`)) throw new Error(`Day ${n}: slug ${ch.slug} is for another day`);
  if (`${SITE}${wn.link.href}/` !== url) throw new Error(`Day ${n}: What's New links to ${wn.link.href}, kit links to ${url}`);
  if (wn.publishAt !== ch.publishAt) throw new Error(`Day ${n}: What's New and post open at different times`);

  const w = lang === "en" ? wn : { ...wn, ...wn.translations[lang] };
  const [, name] = w.title.split(/:\s*/, 2);
  const date = new Date(ch.publishAt).toLocaleDateString(L.locale, { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const final = n === LAST_DAY;
  return {
    n, lang, L, final, url, date, name, verse, hook,
    publishAt: ch.publishAt,
    series: lang === "en" ? book.title : book.translations[lang].title,
    meaning: paras[vi + 1].trim(),
    summary: w.body,
  };
}

// ---------- image ----------

function fontFaces() {
  // Inlined: a page made with setContent() may not load file:// fonts.
  const f = (name, file) =>
    `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${readFileSync(join(ROOT, "app/fonts", file)).toString("base64")}) format('woff2');font-weight:100 900;}`;
  return f("VY Latin", "noto-serif-latin.woff2") + f("VY Kannada", "noto-serif-kannada.woff2");
}

function imageHtml(d) {
  const verse = d.verse.map((l) => `<span>${esc(l)}</span>`).join("");
  return `<!doctype html><html lang="${d.lang}"><head><meta charset="utf-8"><style>
${fontFaces()}
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;color:#f6eedf;font-family:${d.L.font};
  background:radial-gradient(ellipse at 50% 30%,#5a2a1f 0%,#3a1a14 55%,#22100c 100%);}
.frame{position:absolute;inset:30px;border:3px solid #e9b949;border-radius:26px}
.frame::after{content:"";position:absolute;inset:10px;border:1px solid rgba(233,185,73,.45);border-radius:18px}
/* The profile grid crops 4:5 posts to 3:4, so text keeps off the side edges. */
.c{position:absolute;left:112px;right:112px;top:72px;bottom:66px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px}
.series{font-size:30px;letter-spacing:.04em;color:#e9b949}
.day{font-size:66px;font-weight:700;line-height:1.05}
.sub{font-size:24px;color:#d9c9ae}
.name{font-size:42px;font-style:italic;color:#f8ecc9;line-height:1.15}
.rule{width:200px;height:2px;flex:none;background:linear-gradient(90deg,transparent,#e9b949,transparent)}
.verse{flex:1 0 auto;width:100%;display:flex;flex-direction:column;justify-content:safe center;font-size:44px;line-height:1.42;color:#fff7e6}
.verse span{display:block;white-space:nowrap}
.verse.wrap{line-height:1.22}
.verse.wrap span{white-space:normal;text-wrap:balance;margin-bottom:.42em}
.note{width:100%;padding:20px 26px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(233,185,73,.35)}
.summary{font-size:29px;line-height:1.42;color:#f1e6d2}
.hook{margin-top:12px;font-size:31px;line-height:1.35;font-style:italic;font-weight:600;color:#e9b949}
.cta{font-size:26px;color:#f6eedf}
:lang(kn) .cta{text-wrap:balance}
.cta b{color:#e9b949}
</style></head><body><div class="frame"></div><div class="c">
<div class="series">${esc(d.series)}</div>
<div class="day">${esc(d.L.day(d.n))}</div>
<div class="sub">${esc(d.L.margazhi)} ${d.n} · ${esc(d.date)}</div>
<div class="name">${esc(d.name)}</div>
<div class="rule"></div>
<div class="verse">${verse}</div>
<div class="rule"></div>
<div class="note"><div class="summary">${esc(d.summary)}</div><div class="hook">${esc(d.hook)}</div></div>
<div class="cta">${d.L.imageCta(d.final)}</div>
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
  const res = await p.evaluate((MIN) => {
    const c = document.querySelector(".c");
    const v = document.querySelector(".verse");
    const size = (el) => parseFloat(getComputedStyle(el).fontSize);
    const widest = () => Math.max(...[...v.children].map((s) => s.scrollWidth));
    // Each line of the Pāsuram on one line, shrinking no further than MIN;
    // past that, long lines wrap (balanced) rather than get too small.
    while (widest() > c.clientWidth && size(v) * 0.97 >= MIN) v.style.fontSize = size(v) * 0.97 + "px";
    if (widest() > c.clientWidth) v.classList.add("wrap");
    // Then make everything fit the height, keeping the verse at MIN or more.
    const shrinkable = [v, ...document.querySelectorAll(".summary,.hook")];
    for (let i = 0; i < 40 && c.scrollHeight > c.clientHeight + 1; i++)
      for (const el of shrinkable) if (el !== v || size(v) * 0.97 >= MIN) el.style.fontSize = size(el) * 0.97 + "px";
    const wide = [...c.querySelectorAll("*")].filter((el) => el.scrollWidth > c.clientWidth + 1).map((el) => el.className);
    const tall = c.scrollHeight > c.clientHeight + 1;
    return {
      problem: tall || wide.length ? `height ${c.scrollHeight}/${c.clientHeight}; too wide: ${wide.join(",")}` : "",
      verse: Math.round(size(v)), wrapped: v.classList.contains("wrap"),
      summary: Math.round(size(document.querySelector(".summary"))),
    };
  }, MIN_VERSE_PX);
  if (res.problem) throw new Error(`text does not fit in ${out}: ${res.problem}`);
  await p.screenshot({ path: out, type: "png" });
  await p.close();
  return res;
}

// ---------- copy ----------

function copyMd(d) {
  const block = (s) => "```text\n" + s + "\n```";
  const verse = d.verse.join("\n");
  const L = d.L;
  const status = `🪔 ${d.series} · ${L.day(d.n)}\n${d.name}\n\n${d.summary}\n\n${d.hook}\n\n${L.read(d.final)}: ${d.url}`;
  const caption = `${L.read(d.final)}: ${d.url}`;
  const message = `*${d.series}*\n*${L.day(d.n)}: ${d.name}*\n\n_${d.verse.join("_\n_")}_\n\n${d.summary}\n\n*${d.hook}*\n\n📖 ${L.readFree(d.final)}:\n${d.url}`;
  const ig = `${d.series} · ${L.day(d.n)}: ${d.name}\n\n${verse}\n\n${d.meaning}\n\n${d.summary}\n\n${d.hook}\n${L.igCta(d.final)}\n\n${HASHTAGS}`;
  // Owner direction, 17 Dec 2026: no "forward this" / "share this" appeals in any kit text.
  for (const [label, text] of [["status", status], ["message", message], ["caption", caption], ["Instagram caption", ig]])
    if (/forward this|share this|ಇದನ್ನು ಕಳುಹಿಸಿ|ಹಂಚಿಕೊಳ್ಳಿ|🙏/i.test(text)) throw new Error(`Day ${d.n}: ${label} asks readers to forward or share`);
  // Owner direction, 22 Dec 2026: no App Store, Play Store or GitHub download links; only the day's vedantayojana.org link.
  for (const [label, text] of [["status", status], ["message", message], ["caption", caption], ["Instagram caption", ig]])
    if (/apps\.apple\.com|play\.google\.com|github\.com/i.test(text)) throw new Error(`Day ${d.n}: ${label} contains a store or download link`);
  if (status.length > WA_STATUS_LIMIT) throw new Error(`Day ${d.n}: WhatsApp status is ${status.length} > ${WA_STATUS_LIMIT}`);
  if (ig.length > IG_CAPTION_LIMIT) throw new Error(`Day ${d.n}: Instagram caption is ${ig.length} > ${IG_CAPTION_LIMIT}`);
  return [
    `# Tiruppāvai Day ${d.n} social kit (${d.lang === "en" ? "English" : "Kannada"})`, "",
    `Post opens ${d.publishAt} (06:30 IST). Post the kit after that, so the link works.`, "",
    `Link: ${d.url}`, "",
    `One image, \`image${L.suffix}.png\` (1080×1350), for every channel below.`, "",
    "## 1. WhatsApp Status", "",
    `Post \`image${L.suffix}.png\` with this caption (the link is tappable in the caption, not in the image):`, "",
    block(caption), "",
    `Text-only status instead (${status.length} / ${WA_STATUS_LIMIT} characters):`, "",
    block(status), "",
    "## 2. WhatsApp message (groups and broadcast lists)", "",
    `Send \`image${L.suffix}.png\`, then this message (${message.length} characters):`, "",
    block(message), "",
    "## 3. Instagram post", "",
    `\`image${L.suffix}.png\` with this caption (${ig.length} / ${IG_CAPTION_LIMIT} characters, 5 hashtags):`, "",
    block(ig), "",
    "## 4. Instagram story", "",
    `Share \`image${L.suffix}.png\` to the story (or the feed post itself), then add a Link sticker below the image pointing to:`, "",
    block(d.url), "",
  ].join("\n");
}

// ---------- main ----------

const [from, to = from] = process.argv.slice(2).map(Number);
if (!from) { console.error("usage: tiruppavai-day.mjs <day> [toDay]"); process.exit(1); }
// The project pins its own Playwright; fall back to a system Chromium if its
// browser is not downloaded (CHROMIUM_PATH overrides).
const executablePath = process.env.CHROMIUM_PATH || (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
for (let n = from; n <= to; n++) {
  const outDir = join(ROOT, "docs/social/margazhi-2026", `day${String(n).padStart(2, "0")}`);
  mkdirSync(outDir, { recursive: true });
  for (const lang of Object.keys(LANG)) {
    const d = loadDay(n, lang);
    const sfx = LANG[lang].suffix;
    const r = await render(browser, imageHtml(d), join(outDir, `image${sfx}.png`));
    writeFileSync(join(outDir, `copy${sfx}.md`), copyMd(d));
    console.log(`day ${n} ${lang}: verse ${r.verse}px${r.wrapped ? " (long lines wrapped)" : ""}, summary ${r.summary}px`);
  }
}
await browser.close();
