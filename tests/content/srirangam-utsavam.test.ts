import test from "node:test";
import assert from "node:assert/strict";
import {
  SRIRANGAM_UTSAVAM_2026,
  UTSAVAM_LABELS,
  isKnownUtsavamPhrase,
  srirangamUtsavamFor,
  utsavamText,
  withNextDayDate,
} from "../../content-lib/srirangam-utsavam.ts";
import { formatPanchangamTime } from "../../lib/panchangam-timings.ts";

const LANGS = ["ta", "kn", "hi", "te"] as const;

test("the schedule covers every day from Thirunedunthandakam (9 Dec) to Nammalvar Moksham (30 Dec), once each", () => {
  const dates = SRIRANGAM_UTSAVAM_2026.map((d) => d.date);
  assert.equal(new Set(dates).size, dates.length);
  assert.equal(dates.length, 22);
  for (let day = 9; day <= 30; day++) assert.ok(dates.includes(`2026-12-${String(day).padStart(2, "0")}`), `missing ${day} Dec`);
});

test("every title, item and label is a translated phrase", () => {
  const keys = [
    ...Object.values(UTSAVAM_LABELS),
    ...SRIRANGAM_UTSAVAM_2026.flatMap((d) => d.sections.flatMap((s) => [...s.title, ...s.events.map((e) => e.text)])),
  ];
  for (const key of keys) {
    assert.ok(isKnownUtsavamPhrase(key), `untranslated: ${key}`);
    for (const lang of LANGS) assert.notEqual(utsavamText(key, lang), key, `${lang} missing for ${key}`);
  }
});

test("translations keep to their own script", () => {
  const keys = SRIRANGAM_UTSAVAM_2026.flatMap((d) => d.sections.flatMap((s) => [...s.title, ...s.events.map((e) => e.text)]));
  for (const key of [...keys, ...Object.values(UTSAVAM_LABELS)]) {
    assert.doesNotMatch(utsavamText(key, "kn"), /[ఀ-౿]/, `Telugu letter in kn: ${key}`);
    assert.doesNotMatch(utsavamText(key, "te"), /[ಀ-೿]/, `Kannada letter in te: ${key}`);
    assert.doesNotMatch(utsavamText(key, "ta"), /[A-Za-z]/, `Latin letters in ta: ${key}`);
  }
});

test("every time is one the calendar's time formatter understands", () => {
  for (const day of SRIRANGAM_UTSAVAM_2026) {
    for (const section of day.sections) {
      const times = [...section.events.map((e) => e.time), ...(section.paramapadaVasal && section.paramapadaVasal !== "closed" ? [section.paramapadaVasal] : [])];
      for (const time of times) assert.notEqual(formatPanchangamTime(time, "en-US"), time, `${day.date}: ${time}`);
    }
  }
});

test("Vaikuntha Ekadasi: the Paramapada Vasal opens at 5:15 AM in Vrischika Lagnam", () => {
  const day = srirangamUtsavamFor("2026-12-20");
  assert.ok(day);
  const [section] = day.sections;
  assert.deepEqual(section.title, ["Vaikuntha Ekadasi", "Raapathu – Day 1", "Rathnangi Sevai"]);
  assert.equal(section.paramapadaVasal, "05:15-22:00");
  assert.ok(section.events.some((e) => e.time === "05:15" && e.text === "Paramapada Vasal opens (Vrischika Lagnam)"));
});

test("no sponsor honours are listed; 8-9 PM public darshan on Raapathu 23, 25 and 28 Dec only", () => {
  const all = SRIRANGAM_UTSAVAM_2026.flatMap((d) => d.sections.flatMap((s) => s.events.map((e) => e.text)));
  assert.ok(!all.some((text) => /sponsor|Ubayadharar/i.test(text)));
  const eightPm = (date: string) => srirangamUtsavamFor(date)!.sections[0].events.find((e) => e.time === "20:00-21:00")?.text;
  for (const date of ["2026-12-21", "2026-12-22"]) assert.equal(eightPm(date), undefined);
  for (const date of ["2026-12-23", "2026-12-25", "2026-12-28"]) assert.equal(eightPm(date), "Public darshan");
});

test("Pagal Pathu procession screen ends at 7:00 PM on 11-12 Dec and 7:30 PM on 14-15 Dec", () => {
  const screen = (date: string) => srirangamUtsavamFor(date)!.sections[0].events.find((e) => e.text === "Screen for the next procession")!.time;
  assert.equal(screen("2026-12-11"), "18:00-19:00");
  assert.equal(screen("2026-12-12"), "18:00-19:00");
  assert.equal(screen("2026-12-14"), "18:00-19:30");
  assert.equal(screen("2026-12-15"), "18:00-19:30");
});

test("30 Dec carries both Nammalvar Moksham and Iyarpa Saatrumurai", () => {
  const day = srirangamUtsavamFor("2026-12-30");
  assert.deepEqual(day?.sections.map((s) => s.title[0]), ["Nammalvar Moksham", "Iyarpa Saatrumurai"]);
});

test("no schedule outside the utsavam", () => {
  assert.equal(srirangamUtsavamFor("2026-12-08"), null);
  assert.equal(srirangamUtsavamFor("2026-12-31"), null);
});

test("24 Dec, Raapathu Day 5: Vairamudi Sevai after the 3 PM arrival; Paramapada Vasal 1-8 PM", () => {
  const [day5] = srirangamUtsavamFor("2026-12-24")!.sections;
  assert.deepEqual(day5.title, ["Raapathu – Day 5", "Vairamudi Sevai"]);
  assert.equal(day5.paramapadaVasal, "13:00-20:00");
  const arrival = day5.events.find((e) => e.time === "15:00")!;
  assert.equal(arrival.text, "Arrival at Thirumamani Asthana Mandapam (Vairamudi Sevai begins after arrival)");
  for (const lang of LANGS) assert.notEqual(utsavamText(arrival.text, lang), arrival.text);
});

test("times after midnight carry the next day's date: the 30 Dec Iyarpa rites read 31 Dec", () => {
  assert.equal(withNextDayDate("2:00 AM – 4:00 AM (+1)", "2026-12-30", "en-GB"), "2:00 AM – 4:00 AM (31 Dec)");
  assert.equal(withNextDayDate("9:30 AM", "2026-12-30", "en-GB"), "9:30 AM");
  assert.equal(withNextDayDate("11:00 PM – 3:00 AM (+1)", "2026-12-29", "en-US"), "11:00 PM – 3:00 AM (Dec 30)");
  const iyarpa = srirangamUtsavamFor("2026-12-30")!.sections[1];
  assert.deepEqual(
    iyarpa.events.filter((e) => e.time.endsWith("(+1)")).map((e) => e.time),
    ["21:00-02:00 (+1)", "02:00-04:00 (+1)", "04:00-05:00 (+1)", "05:00-06:00 (+1)"]
  );
});
