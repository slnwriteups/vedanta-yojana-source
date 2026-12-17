import { useEffect, useMemo, useRef, useState } from "react";
import { calendarDay, todayIn } from "../../content-lib/panchangam-place.ts";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { layout, radius, spacing, typography, useTheme } from "../theme";
import { timesInZoneLabel, useT } from "../ui-strings.ts";
import { useLanguage } from "../language-context.ts";
import { readingFont } from "../reading-font.ts";
import {
  localizeSankalpamText,
  localizeUpcomingEkadashi,
  nakshatramLabel,
  nakshatramOfDayLabel,
  pakshaLabel,
  rasiLabel,
  tithiLabel,
  tithiOfDayLabel,
} from "../panchangam-labels.ts";
import type { LanguageCode } from "../content-lib/preferences.ts";
import type { GrahanamSummary } from "../../content-lib/panchangam-eclipses.ts";
import { fetchPanchangam, type PanchangamData } from "../services/panchangamService.ts";
import {
  localizePadukaFestival,
  localizePadukaTarpanam,
  padukaDateKey,
  padukaPanchangamFor,
  type PadukaPanchangamDay,
  type PadukaTarpanam,
} from "../../content-lib/paduka-panchangam.ts";
import { formatPanchangamTime } from "../services/panchangamTimings.ts";
import { dayObservances, observanceLine } from "../../content-lib/panchangam-observances.ts";
import { srirangamUtsavamFor, UTSAVAM_LABELS, utsavamText, withNextDayDate, type UtsavamDay } from "../../content-lib/srirangam-utsavam.ts";
import { setPanchangamPlace, usePanchangamPlace } from "../services/panchangamPlaceStore.ts";
import { PanchangamPlacePicker } from "./PanchangamPlacePicker";
import { PanchangamDatePicker } from "./PanchangamDatePicker";
import { TourTarget } from "../tour/Tour";

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function PanchangamCalendar({ initialPanchangam }: { initialPanchangam?: PanchangamData | null } = {}) {
  const theme = useTheme();
  const t = useT();
  const { language } = useLanguage();

  const [selectedDate, setSelectedDate] = useState<Date>(() => todayIn());
  const [data, setData] = useState<PanchangamData | null>(initialPanchangam ?? null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialPanchangam);
  const [showSankalpam, setShowSankalpam] = useState<boolean>(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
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
    // Wait for the saved city (if any) rather than computing for the phone's location first.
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

  const goToOffset = (days: number) => {
    const next = new Date(selectedDate.getTime() + days * 24 * 60 * 60 * 1000);
    setSelectedDate(next);
  };

  const goToToday = () => {
    setSelectedDate(todayIn(place?.timeZone));
  };

  const isCurrentToday = isSameDay(selectedDate, today);
  const isPast = !isCurrentToday && selectedDate.getTime() < today.getTime();

  const stripDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = -3; i <= 3; i++) {
      dates.push(new Date(selectedDate.getTime() + i * 24 * 60 * 60 * 1000));
    }
    return dates;
  }, [selectedDate]);

  const formattedDateHeading = useMemo(() => {
    return selectedDate.toLocaleDateString(language || "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [selectedDate, language]);

  const pakshaTithi = data ? tithiOfDayLabel(data, language) : "";
  const nakshatram = data ? nakshatramOfDayLabel(data, language) : "";
  const hasData = Boolean(data && (data.tithi || data.nakshatram || data.festival));
  const paduka = useMemo(() => padukaPanchangamFor(selectedDate), [selectedDate]);
  const utsavam = useMemo(() => srirangamUtsavamFor(padukaDateKey(selectedDate)), [selectedDate]);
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
    <View style={styles.section}>
      <View style={styles.headerArea}>
        <Text style={[styles.sectionLabel, { color: theme.colors.foreground }]} accessibilityRole="header">{t("homeCalendarBrowseTitle")}</Text>
        <Text style={[styles.sectionSubtitle, { color: theme.colors.muted }]}>{t("homeCalendarBrowseSubtitle")}</Text>
      </View>

      <View
        style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
      >
        {/* Navigation Toolbar */}
        <View style={[styles.toolbar, { borderBottomColor: theme.colors.border }]}>
          <Pressable
            onPress={() => goToOffset(-1)}
            style={({ pressed }) => [
              styles.navBtn,
              { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.background, opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t("calendarPreviousDay")}
          >
            <Text style={[styles.navBtnText, { color: theme.colors.foreground }]}>← {t("calendarPreviousDay")}</Text>
          </Pressable>

          <Pressable
            onPress={goToToday}
            disabled={isCurrentToday}
            style={({ pressed }) => [
              styles.navBtn,
              isCurrentToday
                ? { backgroundColor: theme.colors.accent, borderColor: theme.colors.accent }
                : { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.background, opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t("calendarTodayButton")}
          >
            <Text
              style={[
                styles.navBtnText,
                { color: isCurrentToday ? theme.colors.onAccent : theme.colors.foreground, fontWeight: isCurrentToday ? "700" : "500" },
              ]}
            >
              {t("calendarTodayButton")}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => goToOffset(1)}
            style={({ pressed }) => [
              styles.navBtn,
              { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.background, opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={t("calendarNextDay")}
          >
            <Text style={[styles.navBtnText, { color: theme.colors.foreground }]}>{t("calendarNextDay")} →</Text>
          </Pressable>
        </View>

        {/* 7-Day Quick Strip */}
        <View style={styles.stripRow}>
          {stripDates.map((d) => {
            const isSelected = isSameDay(d, selectedDate);
            const isDayToday = isSameDay(d, today);
            const dayName = d.toLocaleDateString(language || "en-US", { weekday: "narrow" });
            const dayNum = d.getDate();

            return (
              <Pressable
                key={d.toISOString()}
                onPress={() => setSelectedDate(d)}
                style={[
                  styles.stripChip,
                  isSelected
                    ? { backgroundColor: theme.colors.highlight, borderColor: theme.colors.highlight }
                    : { backgroundColor: theme.colors.background, borderColor: theme.colors.borderStrong },
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${d.toDateString()}`}
              >
                <Text
                  style={[
                    styles.chipDayName,
                    { color: isSelected ? theme.colors.onHighlight : theme.colors.muted },
                  ]}
                >
                  {dayName}
                </Text>
                <Text
                  style={[
                    styles.chipDayNum,
                    { color: isSelected ? theme.colors.onHighlight : theme.colors.foreground, fontWeight: isSelected ? "700" : "600" },
                  ]}
                >
                  {dayNum}
                </Text>
                {isDayToday ? (
                  <View
                    style={[
                      styles.todayDot,
                      { backgroundColor: isSelected ? theme.colors.onHighlight : theme.colors.accent },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* Selected Date Header with Status Badge */}
        <View style={[styles.dateHeadingRow, { borderTopColor: theme.colors.border }]}>
          <TourTarget id="panchangam-date" style={styles.dateTarget}>
          <Pressable
            onPress={() => setDatePickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${t("panchangamChooseDate")}: ${formattedDateHeading}`}
            hitSlop={8}
            style={({ pressed }) => [
              styles.dateButton,
              { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.background, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.dateHeadingText, { color: theme.colors.foreground }]}>{formattedDateHeading}</Text>
            <Text style={[styles.dateCaret, { color: theme.colors.muted }]}>▾</Text>
          </Pressable>
          </TourTarget>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isCurrentToday
                  ? theme.colors.highlightSoft
                  : isPast
                  ? theme.colors.muted + "20"
                  : theme.colors.accent + "15",
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: isCurrentToday ? theme.colors.onHighlightSoft : isPast ? theme.colors.muted : theme.colors.accent },
              ]}
            >
              {isCurrentToday ? t("calendarTodayButton") : isPast ? t("calendarPastPassed") : t("calendarUpcoming")}
            </Text>
          </View>
        </View>

        {/* Details Content */}
        {isLoading ? (
          <View style={styles.loadingArea}>
            <Text style={[styles.loadingText, { color: theme.colors.muted }]}>{t("calendarLoading")}</Text>
          </View>
        ) : hasData && data ? (
          <View style={styles.contentRows}>
            {observances ? (
              <View style={styles.observances}>
                <Text style={[styles.festival, { color: theme.colors.accent }]}>{observances}</Text>
              </View>
            ) : null}
            {data.grahanam ? <GrahanamBlock grahanam={data.grahanam} /> : null}
            {pakshaTithi ? (
              <Row
                label={t("homeCalendarTithiLabel")}
                value={pakshaTithi}
                muted={theme.colors.muted}
                fg={theme.colors.foreground}
              />
            ) : null}
            {nakshatram ? (
              <Row
                label={t("homeCalendarNakshatramLabel")}
                value={nakshatram}
                muted={theme.colors.muted}
                fg={theme.colors.foreground}
              />
            ) : null}
            {data.upcomingEkadashiText ? (
              <Row
                label={t("homeCalendarEkadashiLabel")}
                value={localizeUpcomingEkadashi(data.upcomingEkadashiText, language)}
                muted={theme.colors.muted}
                fg={theme.colors.foreground}
              />
            ) : null}
            {timingRows.map(({ label, value }) => (
              <Row key={label} label={label} value={value} muted={theme.colors.muted} fg={theme.colors.foreground} />
            ))}
            {data.timeZoneNote ? (
              <Text style={[styles.zoneNote, { color: theme.colors.muted }]}>
                {timesInZoneLabel(language, data.timeZoneNote)}
              </Text>
            ) : null}
            <TourTarget id="panchangam-place">
            <View style={styles.row}>
              <Text style={[styles.rowLabel, { color: theme.colors.muted }]}>{t("homeCalendarLocationLabel")}</Text>
              <View style={styles.locationValue}>
                {data.location ? (
                  <Text style={[styles.rowValue, styles.locationText, { color: theme.colors.foreground }]}>{data.location}</Text>
                ) : null}
                <Pressable
                  onPress={() => setPickerOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel={t("panchangamChoosePlace")}
                  hitSlop={10}
                >
                  <Text style={[styles.changeLink, { color: theme.colors.accent }]}>{t("panchangamChangePlace")}</Text>
                </Pressable>
              </View>
            </View>
            </TourTarget>
            {utsavamBlock}

            {data.sankalpamText || paduka?.tarpanam ? (
              <SankalpamSection
                dailyText={data.sankalpamText || null}
                beforeSunrise={Boolean(data.sankalpamBeforeSunrise)}
                tarpanam={paduka?.tarpanam ?? null}
                show={showSankalpam}
                onToggle={() => setShowSankalpam((prev) => !prev)}
              />
            ) : null}
          </View>
        ) : (
          <View>
            {utsavamBlock}
            <Text style={[styles.unavailable, { color: theme.colors.muted }]}>{t("homeLocationUnavailable")}</Text>
            <TourTarget id="panchangam-place" style={styles.chooseTarget}>
            <Pressable
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.chooseBtn,
                { borderColor: theme.colors.accent, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Text style={[styles.chooseBtnText, { color: theme.colors.accent }]}>{t("panchangamChoosePlace")}</Text>
            </Pressable>
            </TourTarget>
          </View>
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
      </View>
      <PanchangamDatePicker
        visible={datePickerOpen}
        selected={selectedDate}
        today={today}
        onChoose={({ year, month, day }) => {
          setSelectedDate(calendarDay(year, month, day));
          setDatePickerOpen(false);
        }}
        onClose={() => setDatePickerOpen(false)}
      />
      <PanchangamPlacePicker
        visible={pickerOpen}
        current={place}
        onChoose={(chosen) => {
          setPanchangamPlace(chosen);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </View>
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
  const theme = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const { title, rows, notes, guidance } = grahanamRows(grahanam, t, language, language || "en-US");
  return (
    <View style={[styles.grahanamBox, { borderColor: theme.colors.accent, backgroundColor: theme.colors.background }]}>
      <Text style={[styles.festival, { color: theme.colors.accent }]}>{title}</Text>
      {rows.map(({ label, value }) => (
        <Row key={label} label={label} value={value} muted={theme.colors.muted} fg={theme.colors.foreground} />
      ))}
      {notes.map((note) => (
        <Text key={note} style={[styles.zoneNote, { color: theme.colors.muted }]}>{note}</Text>
      ))}
      <Text style={[styles.grahanamGuidance, { color: theme.colors.foreground }]}>{guidance}</Text>
    </View>
  );
}

/**
 * The day's schedule of the Srirangam Adhyayana Utsavam, in the temple's
 * own times (IST) whichever place the calendar is set to.
 */
function UtsavamBlock({ day }: { day: UtsavamDay }) {
  const theme = useTheme();
  const { language } = useLanguage();
  const locale = language || "en-US";
  const text = (key: string) => utsavamText(key, language);
  const time = (value: string) => withNextDayDate(formatPanchangamTime(value, locale), day.date, locale);
  const fg = theme.colors.foreground;
  return (
    <View style={[styles.grahanamBox, styles.utsavamBox, { borderColor: theme.colors.accent, backgroundColor: theme.colors.background }]}>
      <Text style={[styles.utsavamHeading, { color: theme.colors.muted }]}>{text(UTSAVAM_LABELS.heading)}</Text>
      {day.sections.map((section) => (
        <View key={section.title.join()} style={styles.utsavamSection}>
          <Text style={[styles.festival, { color: theme.colors.accent }]}>{section.title.map(text).join(" · ")}</Text>
          {section.paramapadaVasal ? (
            <Text style={[styles.rowValue, styles.utsavamVasal, { color: fg }]}>
              {section.paramapadaVasal === "closed"
                ? text(UTSAVAM_LABELS.vasalClosed)
                : `${text(UTSAVAM_LABELS.vasalOpen)}: ${time(section.paramapadaVasal)}`}
            </Text>
          ) : null}
          {section.events.map((event) => (
            <View key={`${event.time}${event.text}`} style={styles.utsavamRow}>
              <Text style={[styles.utsavamTime, { color: fg }]}>{time(event.time)}</Text>
              <Text style={[styles.utsavamText, { color: fg }]}>{text(event.text)}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={[styles.zoneNote, { color: theme.colors.muted }]}>{text(UTSAVAM_LABELS.timesNote)}</Text>
    </View>
  );
}

function Row({ label, value, muted, fg }: { label: string; value: string; muted: string; fg: string }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: muted }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: fg }]}>{value}</Text>
    </View>
  );
}

/**
 * The journal's tithi, nakshatram and observances for the selected day,
 * in the same rows as the computed figures and with no heading of its own,
 * shown only while those live figures are loading or unavailable. Bundled
 * data, so it needs no network or location access.
 */
function PadukaFallbackRows({ day }: { day: PadukaPanchangamDay }) {
  const theme = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const pakshaTithi = [pakshaLabel(day.paksha, language), tithiLabel(day.tithi, language)].filter(Boolean).join(" ");
  const nakshatram = nakshatramLabel(day.nakshatram, language);

  return (
    <View style={styles.contentRows}>
      {day.festival ? (
        <View style={styles.observances}>
          <Text style={[styles.festival, { color: theme.colors.accent }]}>{localizePadukaFestival(day.festival, language, day.festivalTimes)}</Text>
        </View>
      ) : null}
      {pakshaTithi ? (
        <Row label={t("homeCalendarTithiLabel")} value={pakshaTithi} muted={theme.colors.muted} fg={theme.colors.foreground} />
      ) : null}
      {nakshatram ? (
        <Row label={t("homeCalendarNakshatramLabel")} value={nakshatram} muted={theme.colors.muted} fg={theme.colors.foreground} />
      ) : null}
    </View>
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
  const theme = useTheme();
  const t = useT();
  const { language } = useLanguage();
  const both = Boolean(dailyText && tarpanam);
  const bodyStyle = [
    styles.sankalpamBody,
    { color: theme.colors.foreground, ...readingFont(language) },
  ];

  return (
    <View style={[styles.sankalpamSection, { borderTopColor: theme.colors.border }]}>
      <Pressable
        onPress={onToggle}
        style={styles.sankalpamToggleBtn}
        accessibilityRole="button"
        accessibilityLabel={t("homeSankalpamLabel")}
      >
        <Text style={[styles.sankalpamSectionLabel, { color: theme.colors.muted }]}>{t("homeSankalpamLabel")}</Text>
        <Text style={[styles.toggleArrow, { color: theme.colors.muted }]}>{show ? "▲" : "▼"}</Text>
      </Pressable>
      {show ? (
        <View
          style={[
            styles.sankalpamBox,
            styles.sankalpamParts,
            { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
          ]}
        >
          {dailyText ? (
            <View>
              {both ? (
                <Text style={[styles.sankalpamPartLabel, { color: theme.colors.accent }]}>{t("sankalpamDailyLabel")}</Text>
              ) : null}
              <Text style={bodyStyle}>{localizeSankalpamText(dailyText, language)}</Text>
              {beforeSunrise ? (
                <Text style={[styles.sankalpamNote, { color: theme.colors.muted }]}>{t("sankalpamBeforeSunriseNote")}</Text>
              ) : null}
            </View>
          ) : null}
          {tarpanam ? (
            <View style={both ? [styles.sankalpamPartDivider, { borderTopColor: theme.colors.border }] : undefined}>
              {both ? (
                <Text style={[styles.sankalpamPartLabel, { color: theme.colors.accent }]}>{t("padukaTarpanamLabel")}</Text>
              ) : null}
              <Text style={bodyStyle}>{localizePadukaTarpanam(tarpanam, language)}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  headerArea: {
    paddingHorizontal: layout.screenPadding,
    gap: 2,
  },
  sectionLabel: {
    fontSize: typography.title,
    fontWeight: "600",
  },
  sectionSubtitle: {
    fontSize: typography.body,
    lineHeight: typography.body * 1.4,
  },
  card: {
    marginHorizontal: layout.screenPadding,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
  },
  navBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  navBtnText: {
    fontSize: typography.small,
  },
  stripRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  stripChip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipDayName: {
    fontSize: typography.eyebrow,
  },
  chipDayNum: {
    fontSize: typography.small,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  dateHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dateTarget: {
    flexShrink: 1,
  },
  chooseTarget: {
    alignSelf: "flex-start",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    minHeight: layout.minTouchTarget,
    flexShrink: 1,
  },
  dateCaret: {
    fontSize: typography.small,
  },
  dateHeadingText: {
    fontSize: typography.body,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.lg,
  },
  badgeText: {
    fontSize: typography.small,
    fontWeight: "700",
  },
  loadingArea: {
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  loadingText: {
    fontSize: typography.small,
  },
  contentRows: {
    gap: spacing.xs,
  },
  observances: {
    marginBottom: spacing.xs,
  },
  festival: {
    fontSize: typography.body,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: spacing.sm,
  },
  rowLabel: {
    fontSize: typography.small,
  },
  rowValue: {
    fontSize: typography.small,
    fontWeight: "600",
    flexShrink: 1,
    textAlign: "right",
  },
  sankalpamSection: {
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
  },
  sankalpamToggleBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  sankalpamSectionLabel: {
    fontSize: typography.small,
    fontWeight: "600",
  },
  toggleArrow: {
    fontSize: 12,
  },
  sankalpamBox: {
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  sankalpamParts: {
    gap: spacing.sm,
  },
  sankalpamPartLabel: {
    fontSize: typography.small,
    fontWeight: "600",
    paddingBottom: 2,
  },
  sankalpamPartDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
  },
  grahanamBox: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  utsavamBox: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  utsavamHeading: {
    fontSize: typography.eyebrow,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  utsavamSection: {
    gap: spacing.xs,
  },
  utsavamVasal: {
    textAlign: "left",
  },
  utsavamRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  utsavamTime: {
    fontSize: typography.small,
    fontWeight: "600",
    width: 132,
    fontVariant: ["tabular-nums"],
  },
  utsavamText: {
    fontSize: typography.small,
    flex: 1,
  },
  grahanamGuidance: {
    fontSize: typography.small,
    paddingTop: spacing.xs,
  },
  sankalpamNote: {
    fontSize: typography.small,
    fontStyle: "italic",
    paddingTop: spacing.xs,
  },
  sankalpamBody: {
    fontSize: typography.body,
    lineHeight: 24,
  },
  unavailable: {
    fontSize: typography.small,
    paddingVertical: spacing.sm,
  },
  chooseBtn: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: layout.minTouchTarget,
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  chooseBtnText: {
    fontSize: typography.small,
    fontWeight: "600",
  },
  zoneNote: {
    fontSize: typography.small,
    fontStyle: "italic",
  },
  locationValue: {
    flexDirection: "row",
    alignItems: "baseline",
    flexShrink: 1,
    gap: spacing.sm,
    justifyContent: "flex-end",
  },
  locationText: {
    textAlign: "right",
  },
  changeLink: {
    fontSize: typography.small,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});

