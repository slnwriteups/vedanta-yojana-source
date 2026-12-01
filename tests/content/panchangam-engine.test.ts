import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  FESTIVAL_NAMES,
  NAKSHATRA_NAMES,
  computePanchangam,
  computePanchangamForDate,
  dayNumberOf,
  karanaAt,
  karanaName,
  nakshatraAt,
  tithiAt,
  tithiName,
  type PanchangamPlace,
} from "../../content-lib/panchangam-engine.ts";
import { sunLongitude } from "../../content-lib/panchangam-astronomy.ts";
import { formatPanchangamTime } from "../../lib/panchangam-timings.ts";
import { PADUKA_PANCHANGAM_ISSUES } from "../../content-lib/paduka-panchangam.ts";
import { localizeSankalpamText, nakshatramLabel, nakshatramOfDayLabel, pakshaLabel, tithiLabel, tithiOfDayLabel } from "../../lib/panchangam-labels.ts";

/**
 * The reference values below are the published ones, never this engine's
 * own output: Sri Ahobila Mutt's Parābhava (2026–27) calendar for each
 * place (tithi/nakshatram end times, sunrise, kaalams, observances), the
 * Paduka journal bundled in content-lib/paduka-panchangam.ts, and Swiss
 * Ephemeris 2.10 for the observed Sun.
 */

const CHENNAI: PanchangamPlace = { latitude: 13.08, longitude: 80.27, timeZone: "Asia/Kolkata" };
const SRIRANGAM: PanchangamPlace = { latitude: 10.8625, longitude: 78.6896, timeZone: "Asia/Kolkata" };
const NEW_YORK: PanchangamPlace = { latitude: 40.71, longitude: -74.0, timeZone: "America/New_York" };
const LONDON: PanchangamPlace = { latitude: 51.5, longitude: -0.12, timeZone: "Europe/London" };
const SYDNEY: PanchangamPlace = { latitude: -33.87, longitude: 151.21, timeZone: "Australia/Sydney" };
const SINGAPORE: PanchangamPlace = { latitude: 1.35, longitude: 103.82, timeZone: "Asia/Singapore" };

function day(place: PanchangamPlace, iso: string, sankalpamAt?: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return computePanchangam(dayNumberOf(y, m, d), place, { placeName: "Chennai", sankalpamAt });
}

function minutes(clock: string): number {
  const [h, m] = clock.replace(" (+1)", "").split(":").map(Number);
  return h * 60 + m + (clock.includes("(+1)") ? 1440 : 0);
}

function observances(place: PanchangamPlace, iso: string): string[] {
  return day(place, iso).festival.split(", ");
}

test("the observed Sun agrees with Swiss Ephemeris", () => {
  // [epoch ms, apparent tropical longitude from swe.calc_ut]
  for (const [ms, sun] of [
    [Date.UTC(2026, 9, 8, 4, 30), 194.9182],
    [Date.UTC(2000, 0, 1, 12, 0), 280.3689],
    [Date.UTC(2040, 5, 15, 0, 0), 84.5197],
  ]) {
    assert.ok(Math.abs(sunLongitude(ms) - sun) < 0.01, `Sun at ${new Date(ms).toISOString()}`);
  }
});

test("a day matches the traditional calendar: tithi, nakshatram, their ends, sunrise, sunset and kaalams", () => {
  // Published for Chennai, 8 Oct 2026: k.trayodasi 22:41, p.phalguni 22:31,
  // Sunrise 06:02, Sunset 17:51, RK 13:22-14:50, YG 06:02-07:30, Gulikan 08:58-10:26.
  const p = day(CHENNAI, "2026-10-08");
  assert.equal(p.paksha, "Krishna Paksha");
  assert.equal(p.tithi, "Trayodasi");
  assert.equal(p.nakshatram, "Purva Phalguni");
  assert.ok(Math.abs(minutes(p.tithiEnds) - minutes("22:41")) <= 2, p.tithiEnds);
  assert.ok(Math.abs(minutes(p.nakshatramEnds) - minutes("22:31")) <= 2, p.nakshatramEnds);
  assert.equal(p.sunrise, "06:02");
  assert.equal(p.sunset, "17:51");
  assert.equal(p.rahuKaalam, "13:22-14:50");
  assert.equal(p.yamagandam, "06:02-07:30");
  assert.equal(p.gulikaKaalam, "08:58-10:26");
  // The Paduka journal dates 10 Oct 2026 "Parābhava Puraṭṭāsi 23".
  assert.equal(p.tamilDate, "Purattasi 21");
  assert.equal(day(CHENNAI, "2026-10-10").tamilDate, "Purattasi 23");
});

test("traditional tithi and nakshatram ends hold across the year", () => {
  // [date, published tithi end, published nakshatram end] -- Chennai.
  const published: Array<[string, string, string]> = [
    ["2026-03-27", "12:54", "17:52"],
    ["2026-08-10", "06:42", "12:02"],
    ["2026-10-18", "07:17", "12:29"],
    ["2026-11-21", "02:10 (+1)", "04:00 (+1)"],
    ["2027-02-01", "12:32", "10:15"],
  ];
  for (const [date, tithiEnd, nakshatramEnd] of published) {
    const p = day(CHENNAI, date);
    assert.ok(Math.abs(minutes(p.tithiEnds) - minutes(tithiEnd)) <= 4, `${date} tithi ${p.tithiEnds} vs ${tithiEnd}`);
    assert.ok(
      Math.abs(minutes(p.nakshatramEnds) - minutes(nakshatramEnd)) <= 4,
      `${date} nakshatram ${p.nakshatramEnds} vs ${nakshatramEnd}`
    );
  }
});

test("a tithi that begins before the next sunrise is listed with its start time", () => {
  // Published for Chennai, 8 Oct 2026: k.trayodasi 22:41 -- Chaturdasi from then.
  const changing = day(CHENNAI, "2026-10-08");
  assert.deepEqual(
    changing.tithiChanges.map((c) => [c.paksha, c.tithi]),
    [["Krishna Paksha", "Chaturdasi"]]
  );
  assert.equal(changing.tithiChanges[0].startsAt, changing.tithiEnds);
  assert.equal(tithiOfDayLabel(changing, null), `Krishna Paksha Trayodasi till ${formatPanchangamTime(changing.tithiEnds, "en-US")}, then Chaturdasi`);

  // Krishna Chaturthi holds the next sunrise too: no change that day.
  const whole = day(CHENNAI, "2026-05-05");
  assert.deepEqual(whole.tithiChanges, []);
  assert.equal(tithiOfDayLabel(whole, null), "Krishna Paksha Chaturthi");

  // Shukla Shashthi sees no sunrise (kshaya): it begins and ends within the day.
  const kshaya = day(CHENNAI, "2026-04-22");
  assert.deepEqual(kshaya.tithiChanges.map((c) => c.tithi), ["Shashthi", "Saptami"]);
  assert.match(kshaya.tithiChanges[1].startsAt, /\(\+1\)$/);

  // Across a year, the last tithi and nakshatram listed are always the next sunrise's.
  for (let d = dayNumberOf(2026, 4, 14); d < dayNumberOf(2027, 4, 14); d += 1) {
    const p = computePanchangam(d, CHENNAI, { placeName: "Chennai" });
    const next = computePanchangam(d + 1, CHENNAI, { placeName: "Chennai" });
    const last = p.tithiChanges.at(-1) ?? p;
    assert.deepEqual([last.paksha, last.tithi], [next.paksha, next.tithi], String(d));
    assert.equal((p.nakshatramChanges.at(-1) ?? p).nakshatram, next.nakshatram, String(d));
  }
});

test("a nakshatram that begins before the next sunrise is listed with its start time", () => {
  // Published for Chennai, 8 Oct 2026: p.phalguni 22:31 -- Uttara Phalguni from then.
  const p = day(CHENNAI, "2026-10-08");
  assert.deepEqual(p.nakshatramChanges.map((c) => c.nakshatram), ["Uttara Phalguni"]);
  assert.equal(p.nakshatramChanges[0].startsAt, p.nakshatramEnds);
  const at = formatPanchangamTime(p.nakshatramEnds, "en-US");
  assert.equal(nakshatramOfDayLabel(p, null), `Purva Phalguni till ${at}, then Uttara Phalguni`);
  assert.equal(nakshatramOfDayLabel(p, "ta"), `பூரம் ${formatPanchangamTime(p.nakshatramEnds, "ta")} வரை, பிறகு உத்திரம்`);
  // Older cached data without the field still shows the sunrise nakshatram.
  assert.equal(nakshatramOfDayLabel({ nakshatram: "Rohini" }, null), "Rohini");
});

test("the tithi line names the paksha again only when it turns, in every language", () => {
  const pournami = {
    paksha: "Shukla Paksha",
    tithi: "Pournami",
    tithiChanges: [{ paksha: "Krishna Paksha", tithi: "Prathama", startsAt: "15:20" }],
  };
  const at = formatPanchangamTime("15:20", "en-US");
  assert.equal(tithiOfDayLabel(pournami, null), `Shukla Paksha Pournami till ${at}, then Krishna Paksha Prathama`);
  assert.ok(tithiOfDayLabel(pournami, "ta").endsWith("பிறகு கிருஷ்ண பக்ஷம் பிரதமை"));
  for (const language of ["ta", "kn", "hi", "te"] as const) {
    const label = tithiOfDayLabel(pournami, language);
    assert.ok(label.startsWith(`${pakshaLabel("Shukla Paksha", language)} ${tithiLabel("Pournami", language)} `), label);
    assert.ok(label.endsWith(` ${pakshaLabel("Krishna Paksha", language)} ${tithiLabel("Prathama", language)}`), label);
  }
  // Older cached data without the field still shows the sunrise tithi.
  assert.equal(tithiOfDayLabel({ paksha: "Shukla Paksha", tithi: "Dasami" }, null), "Shukla Paksha Dasami");
});

test("the present moment's Panchangam says when it stops being current", () => {
  const BENGALURU: PanchangamPlace = { latitude: 12.97, longitude: 77.59, timeZone: "Asia/Kolkata" };
  const ist = (h: number, m: number, d = 19) => new Date(Date.UTC(2026, 9, d, h, m) - 330 * 60_000);
  // 19 Oct 2026, 12:27 PM IST: valid until Uttara Ashadha ends at 2:50:57 PM.
  const noon = computePanchangamForDate(ist(12, 27), BENGALURU, "Bengaluru", ist(12, 27));
  assert.match(noon.sankalpamText, /valid through 02:50:57 PM: .*uttarāṣāḍhā nakṣatra/);
  assert.ok(Math.abs(noon.currentUntil! - (ist(14, 50).getTime() + 57_000)) < 1000, String(new Date(noon.currentUntil!)));
  // Recomputed then, the Sankalpam names the new nakshatram.
  const after = computePanchangamForDate(new Date(noon.currentUntil! + 1000), BENGALURU, "Bengaluru", new Date(noon.currentUntil! + 1000));
  assert.match(after.sankalpamText, /śravaṇa nakṣatra/);
  // Late in the evening nothing changes before midnight, which ends it.
  const late = computePanchangamForDate(ist(23, 30), BENGALURU, "Bengaluru", ist(23, 30));
  assert.equal(late.currentUntil, ist(0, 0, 20).getTime());
  // Any other day is not "current" at all.
  assert.equal(computePanchangamForDate(ist(12, 0, 20), BENGALURU, "Bengaluru", ist(12, 27)).currentUntil, undefined);
});

test("a Sankalpam declared before sunrise is flagged, since it names the previous day's vāsara", () => {
  const BENGALURU: PanchangamPlace = { latitude: 12.97, longitude: 77.59, timeZone: "Asia/Kolkata" };
  const ist = (h: number, m: number) => new Date(Date.UTC(2026, 10, 23, h, m) - 330 * 60_000);
  // Monday 23 Nov 2026, 5:09 AM IST: sunrise is 6:25, so the vāra is still Sunday's.
  const early = computePanchangamForDate(ist(5, 9), BENGALURU, "Bengaluru", ist(5, 9));
  assert.match(early.sankalpamText, /bhānu vāsara/);
  assert.equal(early.sankalpamBeforeSunrise, true);
  // After sunrise it names Monday, with no flag.
  const later = computePanchangamForDate(ist(6, 30), BENGALURU, "Bengaluru", ist(6, 30));
  assert.match(later.sankalpamText, /indu vāsara/);
  assert.equal(later.sankalpamBeforeSunrise, undefined);
  // Any other day's Sankalpam is declared at its sunrise: never flagged.
  const dayBefore = new Date(ist(5, 9).getTime() - 86_400_000);
  assert.equal(computePanchangamForDate(ist(5, 9), BENGALURU, "Bengaluru", dayBefore).sankalpamBeforeSunrise, undefined);
});

test("the present moment's Panchangam expires at each change the Sankalpam names", () => {
  const ist = (d: number, h: number, m: number) => new Date(Date.UTC(2026, 9, d, h, m) - 330 * 60_000);
  const at = (place: PanchangamPlace, now: Date) => computePanchangamForDate(now, place, "x", now);
  // Tithi: 18 Oct, 06:30 IST -- Saptami ends at 07:17 (published), first of all.
  const tithi = at(SRIRANGAM, ist(18, 6, 30));
  assert.ok(Math.abs(tithi.currentUntil! - ist(18, 7, 17).getTime()) < 90_000, String(new Date(tithi.currentUntil!)));
  // Solar month: 18 Oct, 06:10 IST -- the Sun enters Tula at 06:21 (published), before the tithi ends.
  const month = at(SRIRANGAM, ist(18, 6, 10));
  assert.ok(Math.abs(month.currentUntil! - ist(18, 6, 21).getTime()) < 90_000, String(new Date(month.currentUntil!)));
  assert.match(month.sankalpamText, /kanyā māse/);
  assert.match(at(SRIRANGAM, new Date(month.currentUntil! + 1000)).sankalpamText, /tulā māse/);
  // Local date: New York's own midnight (EDT), not India's.
  const ny = new Date(Date.UTC(2026, 9, 20, 3, 30)); // 23:30 EDT on 19 Oct
  const late = at(NEW_YORK, ny);
  assert.ok(late.currentUntil! <= Date.UTC(2026, 9, 20, 4, 0), String(new Date(late.currentUntil!)));
  assert.match(late.sankalpamText, / EDT /);
});

test("Pradosham: the later sunset counts only if Trayodasi runs half a nazhigai past it", () => {
  // Sri Ahobila Mutt's published days, with Trayodasi's run past the later sunset in its own figures.
  const LA: PanchangamPlace = { latitude: 34.05, longitude: -118.24, timeZone: "America/Los_Angeles" };
  const AUCKLAND: PanchangamPlace = { latitude: -36.85, longitude: 174.76, timeZone: "Pacific/Auckland" };
  const pradosham = (place: PanchangamPlace, iso: string) => observances(place, iso).includes("Pradosham");
  // 24 vinazhigai (Los Angeles): the evening it begins instead.
  assert.ok(pradosham(LA, "2026-03-29") && !pradosham(LA, "2026-03-30"));
  // 26 vinazhigai (Srirangam): the earlier sunset.
  assert.ok(pradosham(SRIRANGAM, "2027-02-03") && !pradosham(SRIRANGAM, "2027-02-04"));
  // 30 vinazhigai (Auckland) and 48 (Chennai): the later.
  assert.ok(!pradosham(AUCKLAND, "2026-10-23") && pradosham(AUCKLAND, "2026-10-24"));
  assert.ok(!pradosham(CHENNAI, "2027-02-03") && pradosham(CHENNAI, "2027-02-04"));
});

test("a day without sunrise is reckoned from the Sun's transits, as the Mutt's calendar takes it", () => {
  const TROMSO: PanchangamPlace = { latitude: 69.65, longitude: 18.96, timeZone: "Europe/Oslo" };
  // Midnight sun: sunrise at the lowest point (00:47), sunset at the next -- so Trayodasi, from
  // 21:00, holds the 26th's "sunset" and its Pradosham is kept that day, as published.
  assert.ok(observances(TROMSO, "2026-06-26").includes("Pradosham"));
  assert.ok(!observances(TROMSO, "2026-06-27").includes("Pradosham"));
  assert.match(observances(TROMSO, "2026-06-26").join(", "), /Dvadasi Paranai 01:5\d-/);
  // Nothing is displayed: the Sun doesn't rise.
  const p = day(TROMSO, "2026-06-26");
  assert.deepEqual([p.sunrise, p.sunset, p.rahuKaalam], ["", "", ""]);
});

test("yoga and karana agree with the Ashramam's Tarpana Sankalpams", () => {
  // Sri Ranganātha Pādukā, Sep 2026 issue (content-lib/paduka-panchangam.ts),
  // for Srirangam. A karana's printed end ("catuṣpāda till 09.05") is in
  // nāzhigai.vināzhigai after sunrise (1 nāzhigai = 24 min, 1 vināzhigai =
  // 24 s): read as a clock time, "vaṇija till 2.55" could not be right.
  const nazhigai = (printed: string) => {
    const [n, v] = printed.split(".").map(Number);
    return n * 24 + v * 0.4;
  };
  const sunriseMs = (iso: string, sunrise: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    const [h, min] = sunrise.split(":").map(Number);
    return Date.UTC(y, m - 1, d, h, min) - 330 * 60_000;
  };
  const cases: Array<[string, string, string, string?, string?, string?]> = [
    // [date, yoga, karana at sunrise, next karana, printed end of the sunrise karana]
    ["2026-09-17", "Vishkambha", "Taitula"],
    ["2026-10-10", "Mahendra", "Chatushpada", "Nagava", "09.05"],
    ["2026-10-18", "Sukarma", "Vanija", "Bhadra", "2.55"],
  ];
  for (const [iso, yoga, karana, next, printed] of cases) {
    const p = day(SRIRANGAM, iso);
    assert.equal(p.yoga, yoga, iso);
    assert.equal(p.karana, karana, iso);
    if (!next || !printed) continue;
    assert.equal(p.karanaChanges[0].karana, next, iso);
    const ends = karanaAt(sunriseMs(iso, p.sunrise)).end;
    const after = (ends - sunriseMs(iso, p.sunrise)) / 60_000;
    assert.ok(Math.abs(after - nazhigai(printed)) <= 2, `${iso}: ${after.toFixed(1)} min after sunrise vs ${printed} nāzhigai`);
  }
});

test("karanas run Kimstughna, the movable seven eight times, then Shakuni, Chatushpada, Nagava", () => {
  const names = Array.from({ length: 60 }, (_, i) => karanaName(i));
  assert.deepEqual(names.slice(0, 9), ["Kimstughna", "Bava", "Balava", "Kaulava", "Taitula", "Garaja", "Vanija", "Bhadra", "Bava"]);
  assert.deepEqual(names.slice(55), ["Vanija", "Bhadra", "Shakuni", "Chatushpada", "Nagava"]);
  assert.equal(names.filter((n) => n === "Bhadra").length, 8);
  // Across a year, the last yoga and karana listed are the next sunrise's.
  for (let d = dayNumberOf(2026, 4, 14); d < dayNumberOf(2027, 4, 14); d += 1) {
    const p = computePanchangam(d, CHENNAI, { placeName: "Chennai" });
    const next = computePanchangam(d + 1, CHENNAI, { placeName: "Chennai" });
    assert.equal((p.yogaChanges.at(-1) ?? p).yoga, next.yoga, String(d));
    assert.equal((p.karanaChanges.at(-1) ?? p).karana, next.karana, String(d));
  }
});

test("agrees with Sri Ahobila Mutt's published days for Srirangam, 18 Sep - 24 Nov 2026", () => {
  // tests/content/fixtures: the Mutt's daily view for the days the Pādukā
  // journal covers; docs/PANCHANGAM-COMPARISON.md sets them side by side.
  const fixture = JSON.parse(
    readFileSync(new URL("./fixtures/ahobila-srirangam-2026-09-18_11-24.json", import.meta.url), "utf8")
  ) as {
    days: Array<{
      date: string;
      sunrise: string;
      tithis: Array<{ paksha: string; tithi: string; ends: string | null }>;
      nakshatrams: Array<{ nakshatram: string; ends: string | null }>;
      karanas: Array<{ karana: string; ends: string | null }>;
    }>;
  };
  const at = (iso: string, clock: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    const [h, min] = clock.slice(0, 5).split(":").map(Number);
    return Date.UTC(y, m - 1, d + (clock.endsWith("(+1)") ? 1 : 0), h, min) - 330 * 60_000;
  };
  const within = (engine: number, published: number, what: string) =>
    assert.ok(Math.abs(engine - published) <= 5 * 60_000, `${what}: ${((engine - published) / 60_000).toFixed(1)} min`);
  fixture.days.forEach((pub, i) => {
    const p = day(SRIRANGAM, pub.date);
    const next = fixture.days[i + 1];
    assert.deepEqual([p.paksha, p.tithi, p.nakshatram], [pub.tithis[0].paksha, pub.tithis[0].tithi, pub.nakshatrams[0].nakshatram], pub.date);
    assert.ok(Math.abs(minutes(p.sunrise) - minutes(pub.sunrise)) <= 1, `${pub.date} sunrise`);
    pub.tithis.forEach((t, j) => {
      // The daily view caps an element still running at the next sunrise; the next day shows its real end.
      const capped = j === pub.tithis.length - 1 && next?.tithis[0].tithi === t.tithi;
      if (t.ends && !capped) within(tithiAt(at(pub.date, t.ends) - 1_800_000).end, at(pub.date, t.ends), `${pub.date} ${t.tithi}`);
    });
    pub.nakshatrams.forEach((n, j) => {
      const capped = j === pub.nakshatrams.length - 1 && next?.nakshatrams[0].nakshatram === n.nakshatram;
      if (n.ends && !capped) within(nakshatraAt(at(pub.date, n.ends) - 1_800_000).end, at(pub.date, n.ends), `${pub.date} ${n.nakshatram}`);
    });
    for (const k of pub.karanas) {
      if (!k.ends) continue;
      const karana = karanaAt(at(pub.date, k.ends) - 1_800_000);
      assert.equal(karanaName(karana.index), k.karana, `${pub.date} karana`);
      within(karana.end, at(pub.date, k.ends), `${pub.date} ${k.karana}`);
    }
  });
});

test("agrees with every day of the Paduka journal's printed panchangam", () => {
  for (const d of PADUKA_PANCHANGAM_ISSUES.flatMap((issue) => issue.days)) {
    const p = day(SRIRANGAM, d.date);
    assert.deepEqual([p.paksha, p.tithi, p.nakshatram], [d.paksha, d.tithi, d.nakshatram], d.date);
  }
});

test("observances fall on the traditional calendar's dates in Chennai", () => {
  const expected: Array<[string, string]> = [
    ["2026-03-19", "Ugadi"],
    ["2026-03-19", "Chaitram"],
    ["2026-03-27", "Sri Rama Navami"],
    ["2026-04-22", "Sri Bhagavad Ramanuja"],
    ["2026-04-30", "Sri Nrsimha Jayanthi"],
    ["2026-05-01", "Chitra Pournami"],
    ["2026-05-17", "Adhika Jyeshtham"],
    ["2026-06-16", "Nija Jyeshtham"],
    ["2026-08-24", "Ekadasi Vratam"],
    ["2026-08-26", "Rig Upakarma"],
    ["2026-08-27", "Yajur Upakarma"],
    ["2026-08-28", "Gayatri Japam"],
    ["2026-09-04", "Sri Jayanthi"],
    ["2026-09-22", "Sri Vedanta Desikan"],
    ["2026-09-25", "17th Azhagiyasingar Tirunakshatram"],
    ["2026-09-29", "Maha Bharani"],
    ["2026-10-03", "Madhyashtami"],
    ["2026-10-08", "Pradosham"],
    ["2026-10-10", "Mahalaya Amavasya"],
    ["2026-10-12", "Navaratri Pooja Begins"],
    ["2026-10-21", "Vijaya Dasami"],
    ["2026-11-08", "Deepavali"],
    ["2026-11-08", "Swathi"],
    ["2026-11-16", "Poigai Azhvar"],
    ["2026-11-20", "Kaisika Ekadasi"],
    ["2026-11-24", "Karthigai Deepam"],
    ["2026-11-25", "AnadhyAyana Kalam Begins"],
    ["2026-12-16", "Margazhi Thingal"],
    ["2026-12-20", "Vaikunta Ekadasi"],
    ["2027-01-11", "Koodarai Vellum"],
    ["2027-01-14", "Bhogi"],
    ["2027-01-15", "Uttarayana Punyakalam"],
    ["2027-01-16", "Kanu Pandigai"],
    ["2027-01-21", "Embar"],
    ["2027-02-04", "Pradosham"],
    ["2027-02-17", "Bhishma Ekadasi"],
    ["2027-02-28", "Ashtaka"],
  ];
  for (const [date, name] of expected) {
    assert.ok(observances(CHENNAI, date).includes(name), `${name} on ${date}: ${day(CHENNAI, date).festival}`);
  }
});

test("Parakala Swamis' tirunakshatrams fall once a year, on their lineage-page stars", () => {
  const expected: Array<[string, string]> = [
    // Solar month: Mesha Revathi, Mesha Rohini, Purattasi Sravanam.
    ["2026-05-14", "36th Parakala Swami Tirunakshatram"],
    ["2026-04-20", "25th Parakala Swami Tirunakshatram"],
    ["2026-09-22", "1st Parakala Swami Tirunakshatram"],
    // Lunar month: Vishakha begins just after Vaishaka Poornima ends in 2026, on it in 2027.
    ["2026-05-02", "30th Parakala Swami Tirunakshatram"],
    ["2027-05-20", "30th Parakala Swami Tirunakshatram"],
    ["2026-07-03", "31st Parakala Swami Tirunakshatram"],
    ["2026-12-19", "29th Parakala Swami Tirunakshatram"],
    // Punarvasu falls twice in Ashada 2027 (5 Jul, 1 Aug): the second is kept.
    ["2027-08-01", "33rd Parakala Swami Tirunakshatram"],
  ];
  for (const [date, name] of expected) {
    assert.ok(observances(CHENNAI, date).includes(name), `${name} on ${date}: ${day(CHENNAI, date).festival}`);
  }
  assert.ok(!observances(CHENNAI, "2027-07-05").includes("33rd Parakala Swami Tirunakshatram"));
});

test("in India, each institution's acharya days fall on one date, its own place's", () => {
  const BENGALURU: PanchangamPlace = { latitude: 12.97, longitude: 77.59, timeZone: "Asia/Kolkata" };
  const DELHI: PanchangamPlace = { latitude: 28.61, longitude: 77.21, timeZone: "Asia/Kolkata" };
  // Ashwini holds Chennai's 20 Dec 2026 sunrise for 12 nazhigai, not Mysore's: Mysore's 19 Dec everywhere.
  // Pooradam falls twice in Purattasi 2026: the Ashramam's Srirangam date, everywhere.
  const expected: Array<[string, string]> = [
    ["2026-12-19", "29th Parakala Swami Tirunakshatram"],
    ["2026-12-01", "Srimad Chinnandavan Sri Paduka Sevaka Ramanuja Mahadesikan Tirunakshatram"],
    ["2026-09-25", "17th Azhagiyasingar Tirunakshatram"],
  ];
  for (const place of [CHENNAI, BENGALURU, DELHI]) {
    for (const [date, name] of expected) {
      assert.ok(observances(place, date).includes(name), `${name} on ${date} at ${place.latitude}: ${day(place, date).festival}`);
    }
    assert.ok(!observances(place, "2026-12-20").includes("29th Parakala Swami Tirunakshatram"));
  }
});

test("worldwide, each observance is kept by the reader's own sunrise and clock", () => {
  const expected: Array<[PanchangamPlace, string, string]> = [
    // New York keeps Periyazhvar a day before Chennai: Swathi holds New
    // York's 25 June sunrise for under 12 nazhigai.
    [NEW_YORK, "2026-06-24", "Sri Periyazhvar"],
    [NEW_YORK, "2026-10-09", "Mahalaya Amavasya"],
    [NEW_YORK, "2026-10-11", "Navaratri Pooja Begins"],
    [NEW_YORK, "2027-01-14", "Uttarayana Punyakalam"],
    [LONDON, "2026-07-16", "Dakshinayana Punyakalam"],
    [LONDON, "2026-10-19", "Poigai Azhvar"],
    [LONDON, "2027-01-15", "Uttarayana Punyakalam"],
    [SYDNEY, "2026-03-20", "Ugadi"],
    [SYDNEY, "2026-11-25", "Karthigai Deepam"],
    [SYDNEY, "2027-02-28", "Ashtaka"],
    [SYDNEY, "2027-04-20", "Chitra Pournami"],
    [SINGAPORE, "2026-03-19", "Ugadi"],
    [SINGAPORE, "2026-08-28", "Yajur Upakarma"],
    [SINGAPORE, "2026-12-17", "Margazhi Thingal"],
    [SINGAPORE, "2027-01-15", "Vanga Kadal"],
  ];
  for (const [place, date, name] of expected) {
    assert.ok(observances(place, date).includes(name), `${name} on ${date} in ${place.timeZone}: ${day(place, date).festival}`);
  }
});

test("sankrantis are listed with their time, and their punyakalam on the right day", () => {
  assert.match(day(CHENNAI, "2026-10-18").festival, /Thula Ravi 06:2\d, Punyakalam/);
  // After midnight: listed on the Hindu day, punyakalam the next morning.
  assert.match(day(CHENNAI, "2026-11-16").festival, /Vruschika Ravi 04:0\d \(\+1\)/);
  assert.ok(observances(CHENNAI, "2026-11-17").includes("Vruschika Masa Punyakalam"));
});

test("Ekadasi follows the Vaishnava rules, and Paranai waits out Hari Vasara", () => {
  // Dvadasi holds two sunrises after the 23 Aug Ekadasi: the fast moves to the 24th.
  assert.ok(!observances(CHENNAI, "2026-08-23").includes("Ekadasi Vratam"));
  assert.ok(observances(CHENNAI, "2026-08-24").includes("Ekadasi Vratam"));
  // Published: "Alpa Dvadasi Paranai 05:59-06:42" and "Dvadasi Paranai after 08:47".
  assert.match(day(CHENNAI, "2026-08-10").festival, /Alpa Dvadasi Paranai 05:59-06:4\d/);
  assert.match(day(CHENNAI, "2026-11-21").festival, /Dvadasi Paranai after 08:4\d/);
  assert.equal(day(CHENNAI, "2026-10-08").upcomingEkadashiText, "Next Ekadasi: Thursday, 22nd Oct 2026.");
  assert.equal(day(CHENNAI, "2026-10-22").upcomingEkadashiText, "Next Ekadasi: Thursday, 22nd Oct 2026.");
});

test("every observance over a year, anywhere, is in the closed vocabulary", () => {
  for (const place of [CHENNAI, LONDON]) {
    const start = dayNumberOf(2026, 1, 1);
    for (let offset = 0; offset < 366; offset += 1) {
      const p = computePanchangam(start + offset, place, { placeName: "x" });
      for (const name of p.festival.split(", ").filter(Boolean)) {
        if (/^(Alpa )?Dvadasi Paranai /.test(name) || / Ravi \d\d:\d\d/.test(name)) continue;
        assert.ok(FESTIVAL_NAMES.includes(name), `unexpected festival "${name}"`);
      }
    }
  }
});

test("every tithi and nakshatram name localizes", () => {
  for (let i = 0; i < 30; i += 1) assert.notEqual(tithiLabel(tithiName(i), "ta"), tithiName(i));
  for (const name of NAKSHATRA_NAMES) assert.notEqual(nakshatramLabel(name, "ta"), name);
});

test("the Sankalpam names the moment, the place and how long it holds", () => {
  // Published: "...At 10:00 AM IST and valid through 10:31:24 PM: parAbhava nAma saMvathsare..."
  const p = day(CHENNAI, "2026-10-08", Date.UTC(2026, 9, 8, 4, 30));
  assert.match(
    p.sankalpamText,
    /^Sankalpam for Chennai on 8th Oct 2026 At 10:00 AM IST and valid through 10:3[0-3]:\d\d PM: Parābhava nāma saṁvatsare, dakṣiṇāyane, varṣa ṛtau, kanyā māse, kṛṣṇa pakṣe, trayodaśyām śubha tithau, guru vāsara yuktāyām, pūrvaphalgunī nakṣatra yuktāyām, /
  );
  assert.match(localizeSankalpamText(p.sankalpamText, "ta"), /^Chennai க்கான சங்கல்பம் — 8 அக்டோபர் 2026, 10:00 AM IST முதல் 10:/);
});

test("the Sankalpam reads on the reader's own clock outside India", () => {
  const p = computePanchangam(dayNumberOf(2026, 7, 4), NEW_YORK, {
    placeName: "New York",
    sankalpamAt: Date.UTC(2026, 6, 4, 14, 0),
  });
  assert.match(p.sankalpamText, /^Sankalpam for New York on 4th Jul 2026 At 10:00 AM EDT and valid through .* of following day: /);
  assert.match(p.sankalpamText, /uttarāyaṇe, grīṣma ṛtau, mithuna māse/);
  assert.match(localizeSankalpamText(p.sankalpamText, "hi"), /^New York के लिए संकल्प — 4 जुलाई 2026, 10:00 AM EDT से अगले दिन /);
});

test("today's Sankalpam is for now; another day's is for its sunrise", () => {
  const now = new Date(Date.UTC(2026, 9, 8, 4, 30));
  assert.match(computePanchangamForDate(now, CHENNAI, "Chennai", now).sankalpamText, / At 10:00 AM IST /);
  const tomorrow = new Date(Date.UTC(2026, 9, 9, 4, 30));
  assert.match(computePanchangamForDate(tomorrow, CHENNAI, "Chennai", now).sankalpamText, / At 6:02 AM IST /);
});

test("a polar day with no sunrise still computes, with no sun times rather than invented ones", () => {
  const p = computePanchangam(
    dayNumberOf(2026, 6, 21),
    { latitude: 78.22, longitude: 15.65, timeZone: "Arctic/Longyearbyen" },
    { placeName: "Longyearbyen" }
  );
  assert.ok(p.tithi && p.nakshatram);
  assert.equal(p.sunrise, "");
  assert.equal(p.rahuKaalam, "");
});

test("works the same way everywhere in the world, across a whole year", () => {
  // Every inhabited latitude band and the extremes of time zone and
  // daylight-saving rules: no failures, the same Ekadasis everywhere, each
  // yearly observance kept exactly once, and the kaalams inside daylight.
  const places: Array<[string, PanchangamPlace]> = [
    ["Chennai", CHENNAI],
    ["Kathmandu", { latitude: 27.72, longitude: 85.32, timeZone: "Asia/Kathmandu" }],
    ["Nairobi", { latitude: -1.29, longitude: 36.82, timeZone: "Africa/Nairobi" }],
    ["Reykjavik", { latitude: 64.15, longitude: -21.94, timeZone: "Atlantic/Reykjavik" }],
    ["Los Angeles", { latitude: 34.05, longitude: -118.24, timeZone: "America/Los_Angeles" }],
    ["Sao Paulo", { latitude: -23.55, longitude: -46.63, timeZone: "America/Sao_Paulo" }],
    ["Honolulu", { latitude: 21.31, longitude: -157.86, timeZone: "Pacific/Honolulu" }],
    ["Auckland", { latitude: -36.85, longitude: 174.76, timeZone: "Pacific/Auckland" }],
    ["Kiritimati", { latitude: 1.87, longitude: -157.4, timeZone: "Pacific/Kiritimati" }],
    ["Tromso", { latitude: 69.65, longitude: 18.96, timeZone: "Europe/Oslo" }],
  ];
  const yearly = ["Sri Jayanthi", "Sri Bhagavad Ramanuja", "Sri Vedanta Desikan", "Vijaya Dasami", "Deepavali", "Vaikunta Ekadasi"];
  const start = dayNumberOf(2026, 4, 1);
  for (const [name, place] of places) {
    let ekadasis = 0;
    const seen = new Map<string, number>();
    for (let offset = 0; offset < 365; offset += 1) {
      const p = computePanchangam(start + offset, place, { placeName: name });
      assert.ok(p.tithi && p.nakshatram && p.sankalpamText, `${name} day ${offset} is incomplete`);
      const festivals = p.festival.split(", ");
      ekadasis += festivals.filter((f) => /Ekadasi/.test(f) && !/Paranai/.test(f)).length;
      for (const f of yearly) if (festivals.includes(f)) seen.set(f, (seen.get(f) ?? 0) + 1);
      if (p.sunrise && p.rahuKaalam) {
        const minutesOf = (clock: string) => minutes(clock);
        const [from, to] = p.rahuKaalam.split("-");
        assert.ok(minutesOf(from) >= minutesOf(p.sunrise) && minutesOf(to) <= minutesOf(p.sunset), `${name} day ${offset}: ${p.rahuKaalam}`);
      }
    }
    assert.equal(ekadasis, 24, `${name} Ekadasis`);
    for (const f of yearly) assert.equal(seen.get(f), 1, `${name}: ${f}`);
  }
});
