"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { calendarDay, todayIn } from "@/content-lib/panchangam-place.ts";
import { useLanguage } from "@/lib/language-context";
import { timesInZoneLabel, useT } from "@/lib/ui-strings";
import {
  localizeSankalpamText,
  localizeUpcomingEkadashi,
  nakshatramLabel,
  nakshatramOfDayLabel,
  pakshaLabel,
  rasiLabel,
  tithiLabel,
  tithiOfDayLabel,
} from "@/lib/panchangam-labels";
import type { LanguageCode } from "@/lib/preferences";
import type { GrahanamSummary } from "@/content-lib/panchangam-eclipses.ts";
import { fetchPanchangam, type PanchangamData } from "@/lib/panchangam-service";
import {
  localizePadukaFestival,
  localizePadukaTarpanam,
  padukaPanchangamFor,
  type PadukaPanchangamDay,
  type PadukaTarpanam,
} from "@/content-lib/paduka-panchangam.ts";
import { formatPanchangamTime } from "@/lib/panchangam-timings";
import { dayObservances, observanceLine } from "@/content-lib/panchangam-observances.ts";
import { srirangamUtsavamFor, UTSAVAM_LABELS, utsavamText, withNextDayDate, type UtsavamDay } from "@/content-lib/srirangam-utsavam.ts";
import { setPanchangamPlace, usePanchangamPlace } from "@/lib/panchangam-place-store";
import { PanchangamPlacePicker } from "./PanchangamPlacePicker";

function formatDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return calendarDay(y, m - 1, d);
}

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function PanchangamCalendar({ initialPanchangam }: { initialPanchangam?: PanchangamData | null }) {
  const t = useT();
  const { language } = useLanguage();

  const [selectedDate, setSelectedDate] = useState<Date>(() => todayIn());
  const [data, setData] = useState<PanchangamData | null>(initialPanchangam ?? null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialPanchangam);
  const [showSankalpam, setShowSankalpam] = useState<boolean>(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { place, ready: placeReady } = usePanchangamPlace();
  // "Today" is today at the place the Panchangam is for: with a city chosen
  // in another time zone, that city's date, which can differ from the device's.
  // Re-read whenever Home recomputes today's Panchangam (at the latest at
  // midnight), so a screen left open overnight moves on to the new day.
  const today = useMemo(() => todayIn(place?.timeZone), [place, initialPanchangam]);
  useEffect(() => {
    if (placeReady) setSelectedDate(todayIn(place?.timeZone));
  }, [place, placeReady]);
  // Following today: a reader looking at today when the day turns sees the new today.
  const previousToday = useRef(today);
  useEffect(() => {
    const before = previousToday.current;
    previousToday.current = today;
    if (!isSameDay(before, today)) setSelectedDate((selected) => (isSameDay(selected, before) ? today : selected));
  }, [today]);

  useEffect(() => {
    // Wait for the saved city (if any) rather than computing for the browser's location first.
    if (!placeReady) return;
    if (initialPanchangam && isSameDay(selectedDate, today)) {
      setData(initialPanchangam);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    fetchPanchangam(selectedDate, place)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, initialPanchangam, today, place, placeReady]);

  const chooseButton = (
    <button
      type="button"
      onClick={() => setPickerOpen((open) => !open)}
      aria-expanded={pickerOpen}
      className="text-sm font-semibold text-[var(--accent)] underline"
    >
      {t("panchangamChangePlace")}
    </button>
  );
  const picker = pickerOpen ? (
    <PanchangamPlacePicker
      current={place}
      onChoose={(chosen) => {
        setPanchangamPlace(chosen);
        setPickerOpen(false);
      }}
      onClose={() => setPickerOpen(false)}
    />
  ) : null;

  const goToOffset = (days: number) => {
    const next = new Date(selectedDate.getTime() + days * 24 * 60 * 60 * 1000);
    setSelectedDate(next);
  };

  const goToToday = () => {
    setSelectedDate(todayIn(place?.timeZone));
  };

  const isCurrentToday = isSameDay(selectedDate, today);
  const isPast = !isCurrentToday && selectedDate.getTime() < today.getTime();
  const isUpcoming = !isCurrentToday && selectedDate.getTime() > today.getTime();

  // Generate 7-day pill strip centered around selectedDate
  const stripDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = -3; i <= 3; i++) {
      dates.push(new Date(selectedDate.getTime() + i * 24 * 60 * 60 * 1000));
    }
    return dates;
  }, [selectedDate]);

  const formattedDateHeading = useMemo(() => {
    return selectedDate.toLocaleDateString(language || "en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, [selectedDate, language]);

  const pakshaTithi = data ? tithiOfDayLabel(data, language) : "";
  const nakshatram = data ? nakshatramOfDayLabel(data, language) : "";
  const hasData = Boolean(data && (data.tithi || data.nakshatram || data.festival));
  const paduka = useMemo(() => padukaPanchangamFor(selectedDate), [selectedDate]);
  const utsavam = useMemo(() => srirangamUtsavamFor(formatDateKey(selectedDate)), [selectedDate]);
  const utsavamBlock = utsavam ? <UtsavamBlock day={utsavam} /> : null;
  const showComputed = !isLoading && hasData;
  // The engine's observances merged with the Ashramam's published ones.
  const observances = data
    ? observanceLine(dayObservances(data.festival, paduka?.day ?? null, data.timeZone ?? place?.timeZone), language)
    : "";
  const locale = language || "en-US";
  // Only the timings the endpoint actually returned for this day are shown.
  const timingRows = data
    ? (
        [
          ["homeCalendarSunriseLabel", data.sunrise],
          ["homeCalendarSunsetLabel", data.sunset],
          ["homeCalendarRahuKaalamLabel", data.rahuKaalam],
          ["homeCalendarYamagandamLabel", data.yamagandam],
          ["homeCalendarGulikaKaalamLabel", data.gulikaKaalam],
        ] as const
      )
        .filter(([, value]) => Boolean(value))
        .map(([key, value]) => ({ label: t(key), value: formatPanchangamTime(value as string, locale) }))
    : [];

  return (
    <div className="space-y-3">
      <div>
        <h2 className="section-heading">{t("homeCalendarBrowseTitle")}</h2>
        <p className="mt-1 text-[var(--muted)]">{t("homeCalendarBrowseSubtitle")}</p>
      </div>

      <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
        {/* Navigation Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToOffset(-1)}
              className="inline-flex h-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--background)] px-2.5 text-sm font-medium text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--surface)]"
              aria-label={t("calendarPreviousDay")}
            >
              ← {t("calendarPreviousDay")}
            </button>
            <button
              type="button"
              onClick={goToToday}
              disabled={isCurrentToday}
              className={`inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors ${
                isCurrentToday
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "border border-[var(--border-strong)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--surface)]"
              }`}
            >
              {t("calendarTodayButton")}
            </button>
            <button
              type="button"
              onClick={() => goToOffset(1)}
              className="inline-flex h-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--background)] px-2.5 text-sm font-medium text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--surface)]"
              aria-label={t("calendarNextDay")}
            >
              {t("calendarNextDay")} →
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={formatDateKey(selectedDate)}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedDate(parseDateKey(e.target.value));
                }
              }}
              className="rounded-md border border-[var(--border-strong)] bg-[var(--background)] px-2 py-1 text-sm text-[var(--foreground)] focus:border-[var(--accent)]"
              aria-label="Select date"
            />
          </div>
        </div>

        {/* 7-Day Quick Strip */}
        <div className="grid grid-cols-7 gap-1 pt-1 sm:gap-2">
          {stripDates.map((d) => {
            const isSelected = isSameDay(d, selectedDate);
            const isDayToday = isSameDay(d, today);
            const dayName = d.toLocaleDateString(language || "en-US", { weekday: "narrow" });
            const dayNum = d.getDate();

            return (
              <button
                key={formatDateKey(d)}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`relative flex flex-col items-center justify-center rounded-md py-1.5 text-center transition-colors ${
                  isSelected
                    ? "bg-[var(--highlight)] text-[var(--on-highlight)] font-bold"
                    : "border border-[var(--border-strong)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--accent)] hover:bg-[var(--surface)]"
                }`}
              >
                <span className="text-xs opacity-80">{dayName}</span>
                <span className="text-sm font-semibold">{dayNum}</span>
                {isDayToday && (
                  <span
                    className={`mt-0.5 h-1 w-1 rounded-full ${isSelected ? "bg-[var(--on-highlight)]" : "bg-[var(--accent)]"}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Date Header & Status Badge */}
        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">{formattedDateHeading}</h3>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isCurrentToday
                ? "bg-[var(--highlight-soft)] text-[var(--on-highlight-soft)]"
                : isPast
                ? "bg-[var(--muted)]/15 text-[var(--muted)]"
                : "bg-blue-500/15 text-blue-600 dark:text-blue-400"
            }`}
          >
            {isCurrentToday ? t("calendarTodayButton") : isPast ? t("calendarPastPassed") : t("calendarUpcoming")}
          </span>
        </div>

        {/* Panchangam Content Details */}
        {isLoading ? (
          <div className="py-4 text-center text-sm text-[var(--muted)]">
            <span className="animate-pulse">{t("calendarLoading")}</span>
          </div>
        ) : hasData && data ? (
          <div className="space-y-2 pt-1">
            {observances ? (
              <div>
                <p className="text-sm font-bold text-[var(--accent)]">{observances}</p>
              </div>
            ) : null}
            {data.grahanam ? <GrahanamBlock grahanam={data.grahanam} /> : null}

            {pakshaTithi ? <Row label={t("homeCalendarTithiLabel")} value={pakshaTithi} /> : null}
            {nakshatram ? <Row label={t("homeCalendarNakshatramLabel")} value={nakshatram} /> : null}
            {data.upcomingEkadashiText ? (
              <Row
                label={t("homeCalendarEkadashiLabel")}
                value={localizeUpcomingEkadashi(data.upcomingEkadashiText, language)}
              />
            ) : null}
            {timingRows.map(({ label, value }) => (
              <Row key={label} label={label} value={value} />
            ))}
            {data.timeZoneNote ? (
              <p className="text-sm italic text-[var(--muted)]">{timesInZoneLabel(language, data.timeZoneNote)}</p>
            ) : null}
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm text-[var(--muted)]">{t("homeCalendarLocationLabel")}</span>
              <span className="flex items-baseline gap-2 text-right">
                {data.location ? (
                  <span className="text-sm font-semibold text-[var(--foreground)]">{data.location}</span>
                ) : null}
                {chooseButton}
              </span>
            </div>
            {picker}
            {utsavamBlock}

            {/* Sankalpam Section for Selected Day */}
            {data.sankalpamText || paduka?.tarpanam ? (
              <SankalpamSection
                dailyText={data.sankalpamText || null}
                beforeSunrise={Boolean(data.sankalpamBeforeSunrise)}
                tarpanam={paduka?.tarpanam ?? null}
                show={showSankalpam}
                onToggle={() => setShowSankalpam((prev) => !prev)}
              />
            ) : null}
          </div>
        ) : (
          <div className="space-y-3 py-2">
            {utsavamBlock}
            <p className="text-sm text-[var(--muted)]">{t("homeLocationUnavailable")}</p>
            {pickerOpen ? (
              picker
            ) : (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="mt-2 rounded-md border border-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-[var(--accent)]"
              >
                {t("panchangamChoosePlace")}
              </button>
            )}
          </div>
        )}

        {/* Bundled data: stands in for the computed rows while they are loading or unavailable. */}
        {paduka?.day && !showComputed ? <PadukaFallbackRows day={paduka.day} /> : null}
        {paduka?.tarpanam && !showComputed ? (
          <SankalpamSection
            dailyText={null}
            tarpanam={paduka.tarpanam}
            show={showSankalpam}
            onToggle={() => setShowSankalpam((prev) => !prev)}
          />
        ) : null}
      </div>
    </div>
  );
}

const GRAHANAM_KIND_KEYS = {
  total: "grahanamKindTotal",
  partial: "grahanamKindPartial",
  annular: "grahanamKindAnnular",
  penumbral: "grahanamKindPenumbral",
} as const;

/** The day's eclipse as rows: kind, contacts, the part seen here, nakshatram and rāśi. */
function grahanamRows(g: GrahanamSummary, t: ReturnType<typeof useT>, language: LanguageCode | null, locale: string) {
  const time = (value: string) => formatPanchangamTime(value, locale);
  const rows: Array<{ label: string; value: string }> = [];
  if (g.globalKind !== g.kind) rows.push({ label: t("grahanamElsewhereLabel"), value: t(GRAHANAM_KIND_KEYS[g.globalKind]) });
  rows.push({ label: t("grahanamSparsamLabel"), value: time(g.labels.sparsam) });
  if (g.labels.totalBegin && g.labels.totalEnd) {
    rows.push({ label: t("grahanamTotalPhaseLabel"), value: time(`${g.labels.totalBegin}-${g.labels.totalEnd}`) });
  }
  rows.push({ label: t("grahanamMadhyamLabel"), value: time(g.labels.madhyam) });
  rows.push({ label: t("grahanamMokshamLabel"), value: time(g.labels.moksham) });
  rows.push({ label: t("grahanamVisibleLabel"), value: time(`${g.labels.visibleFrom}-${g.labels.visibleTo}`) });
  rows.push({ label: t("homeCalendarNakshatramLabel"), value: nakshatramLabel(g.nakshatram, language) });
  rows.push({ label: t("grahanamRasiLabel"), value: rasiLabel(g.rasi, language) });
  const lunar = g.body === "lunar";
  const notes = [
    ...(g.underwayAtRise ? [t(lunar ? "grahanamMoonUnderway" : "grahanamSunUnderway")] : []),
    ...(g.setsDuring ? [t(lunar ? "grahanamMoonSets" : "grahanamSunSets")] : []),
  ];
  const title = `${t(lunar ? "grahanamLunarTitle" : "grahanamSolarTitle")} · ${t(GRAHANAM_KIND_KEYS[g.kind])}`;
  return { title, rows, notes, guidance: t("grahanamGuidance") };
}

/** The day's eclipse: what it is, its times here, and the owner's guidance. */
function GrahanamBlock({ grahanam }: { grahanam: GrahanamSummary }) {
  const t = useT();
  const { language } = useLanguage();
  const { title, rows, notes, guidance } = grahanamRows(grahanam, t, language, language || "en-US");
  return (
    <div className="space-y-1.5 rounded-md border border-[var(--accent)]/40 bg-[var(--background)] p-3">
      <p className="text-sm font-bold text-[var(--accent)]">{title}</p>
      {rows.map(({ label, value }) => (
        <Row key={label} label={label} value={value} />
      ))}
      {notes.map((note) => (
        <p key={note} className="text-sm italic text-[var(--muted)]">{note}</p>
      ))}
      <p className="pt-1 text-sm text-[var(--foreground)]">{guidance}</p>
    </div>
  );
}

/**
 * The day's schedule of the Srirangam Adhyayana Utsavam, in the temple's
 * own times (IST) whichever place the calendar is set to.
 */
function UtsavamBlock({ day }: { day: UtsavamDay }) {
  const { language } = useLanguage();
  const locale = language || "en-US";
  const text = (key: string) => utsavamText(key, language);
  const time = (value: string) => withNextDayDate(formatPanchangamTime(value, locale), day.date, locale);
  return (
    <div className="space-y-3 rounded-md border border-[var(--accent)]/40 bg-[var(--background)] p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{text(UTSAVAM_LABELS.heading)}</p>
      {day.sections.map((section) => (
        <div key={section.title.join()} className="space-y-1.5">
          <p className="text-sm font-bold text-[var(--accent)]">{section.title.map(text).join(" · ")}</p>
          {section.paramapadaVasal ? (
            <p className="text-sm font-semibold text-[var(--foreground)]">
              {section.paramapadaVasal === "closed"
                ? text(UTSAVAM_LABELS.vasalClosed)
                : `${text(UTSAVAM_LABELS.vasalOpen)}: ${time(section.paramapadaVasal)}`}
            </p>
          ) : null}
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            {section.events.map((event) => (
              <Fragment key={`${event.time}${event.text}`}>
                <dt className="whitespace-nowrap font-semibold tabular-nums text-[var(--foreground)]">{time(event.time)}</dt>
                <dd className="text-[var(--foreground)]">{text(event.text)}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      ))}
      <p className="text-xs italic text-[var(--muted)]">{text(UTSAVAM_LABELS.timesNote)}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-sm text-[var(--muted)]">{label}</span>
      <span className="text-right text-sm font-semibold text-[var(--foreground)]">{value}</span>
    </div>
  );
}


/**
 * The journal's tithi, nakshatram and observances for the selected day,
 * in the same rows as the computed figures and with no heading of its own,
 * shown only while those live figures are loading or unavailable. Bundled
 * data, so it needs no network or location access.
 */
function PadukaFallbackRows({ day }: { day: PadukaPanchangamDay }) {
  const t = useT();
  const { language } = useLanguage();
  const pakshaTithi = [pakshaLabel(day.paksha, language), tithiLabel(day.tithi, language)].filter(Boolean).join(" ");
  const nakshatram = nakshatramLabel(day.nakshatram, language);

  return (
    <div className="space-y-2 pt-1">
      {day.festival ? (
        <div>
          <p className="text-sm font-bold text-[var(--accent)]">{localizePadukaFestival(day.festival, language, day.festivalTimes)}</p>
        </div>
      ) : null}
      {pakshaTithi ? <Row label={t("homeCalendarTithiLabel")} value={pakshaTithi} /> : null}
      {nakshatram ? <Row label={t("homeCalendarNakshatramLabel")} value={nakshatram} /> : null}
    </div>
  );
}

/**
 * The single Sankalpam box: the computed daily sankalpam and, on the
 * days the Paduka Panchangam prints one, its Tarpana Sankalpam beneath
 * it. Both are shown exactly as their sources give them; the small
 * labels only appear when there are two to tell apart.
 */
function SankalpamSection({
  dailyText,
  beforeSunrise = false,
  tarpanam,
  show,
  onToggle,
}: {
  dailyText: string | null;
  /** Today's Sankalpam is declared before sunrise: explain its previous-day vāsara. */
  beforeSunrise?: boolean;
  tarpanam: PadukaTarpanam | null;
  show: boolean;
  onToggle: () => void;
}) {
  const t = useT();
  const { language } = useLanguage();
  const both = Boolean(dailyText && tarpanam);

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-3">
      <div className="flex items-center justify-between pb-2">
        <span className="text-sm font-semibold text-[var(--muted)]">
          {t("homeSankalpamLabel")}
        </span>
        <button
          type="button"
          onClick={onToggle}
          className="text-sm font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
          aria-label={t("homeSankalpamLabel")}
        >
          {show ? "▲" : "▼"}
        </button>
      </div>
      {show ? (
        <div className="space-y-3 rounded-md border border-[var(--border)] bg-[var(--background)] p-3.5">
          {dailyText ? (
            <div>
              {both ? (
                <p className="pb-1 text-sm font-semibold text-[var(--accent)]">{t("sankalpamDailyLabel")}</p>
              ) : null}
              <p className="prose-body text-sm leading-relaxed text-[var(--foreground)] whitespace-pre-line">
                {localizeSankalpamText(dailyText, language)}
              </p>
              {beforeSunrise ? (
                <p className="pt-2 text-xs italic text-[var(--muted)]">{t("sankalpamBeforeSunriseNote")}</p>
              ) : null}
            </div>
          ) : null}
          {tarpanam ? (
            <div className={both ? "border-t border-[var(--border)] pt-3" : undefined}>
              {both ? (
                <p className="pb-1 text-sm font-semibold text-[var(--accent)]">{t("padukaTarpanamLabel")}</p>
              ) : null}
              <p className="prose-body text-sm leading-relaxed text-[var(--foreground)] whitespace-pre-line">
                {localizePadukaTarpanam(tarpanam, language)}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
