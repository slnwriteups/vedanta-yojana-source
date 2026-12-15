import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import {
  ANNOUNCEMENTS_LAST_SEEN_KEY,
  announcementLocalDate,
  sortAnnouncements,
  announcementsForMobile,
  formatAnnouncementDate,
  isNewAnnouncement,
  isValidLastSeenDate,
  localizeAnnouncement,
  type Announcement,
} from "../../content-lib/announcements.ts";
import { radius, spacing, typography, useTheme } from "../theme";
import { releasedOnly } from "../../content-lib/release.ts";
import { useLanguage } from "../language-context.ts";
import { useT } from "../ui-strings.ts";
import { readJSON, writeJSON } from "../storage";
import { AnnouncementReader } from "./AnnouncementReader";
import { AnnouncementMedia } from "./AnnouncementMedia";
import { isAnnouncementReadLink } from "../content-lib/announcement-links.ts";

/**
 * The What's New list -- app half of components/whats-new/WhatsNewList.tsx
 * on the website, same behavior: Home shows the latest two (`limit`), the
 * whats-new screen shows all of them and, with `markSeen`, records the
 * newest date as read so the "New" badges clear from the next visit on.
 */
export function WhatsNewList({
  announcements: allAnnouncements,
  limit,
  markSeen = false,
  compact = false,
  initialAnnouncementId,
}: {
  announcements: Announcement[];
  initialAnnouncementId?: string;
  limit?: number;
  markSeen?: boolean;
  /** Date and title (opening the full What's New screen), plus the announcement's own link when it has one. */
  compact?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();
  const { language } = useLanguage();
  const t = useT();
  // undefined = not read yet (no badges); null = never opened the list.
  const [lastSeen, setLastSeen] = useState<string | null | undefined>(undefined);
  const [today, setToday] = useState(announcementLocalDate);
  // An entry with a publishAt stays hidden until that instant.
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => {
      setToday(announcementLocalDate());
      setNow(Date.now());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);
  const announcements = useMemo(() => releasedOnly(allAnnouncements, now), [allAnnouncements, now]);

  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  useEffect(() => {
    if (!initialAnnouncementId) return;
    const selected = announcementsForMobile(announcements, Platform.OS).find(a => a.id === initialAnnouncementId);
    if (selected) setSelectedAnnouncement(localizeAnnouncement(selected, language));
  }, [initialAnnouncementId, announcements, language]);


  useEffect(() => {
    let cancelled = false;
    readJSON(ANNOUNCEMENTS_LAST_SEEN_KEY, isValidLastSeenDate).then((stored) => {
      if (cancelled) return;
      setLastSeen(stored);
      const newest = announcements[0]?.date;
      if (markSeen && newest && (stored === null || newest > stored)) void writeJSON(ANNOUNCEMENTS_LAST_SEEN_KEY, newest);
    });
    return () => {
      cancelled = true;
    };
  }, [announcements, markSeen]);

  const shown = useMemo(
    () => {
      const relevant = sortAnnouncements(announcementsForMobile(announcements, Platform.OS), today);
      return (limit === undefined ? relevant : relevant.slice(0, limit)).map((a) => localizeAnnouncement(a, language));
    },
    [announcements, limit, language, today]
  );

  const openLink = (href: string) => {
    if (href.startsWith("/")) router.push(href as never);
    else void Linking.openURL(href);
  };
  const openAction = (announcement: Announcement) => {
    if (!announcement.link || isAnnouncementReadLink(announcement.link.href, announcement.id)) {
      setSelectedAnnouncement(announcement);
    } else {
      openLink(announcement.link.href);
    }
  };
  const reader = <AnnouncementReader announcement={selectedAnnouncement} onClose={() => setSelectedAnnouncement(null)} />;

  if (compact) {
    return (
      <>
      <View style={styles.list}>
        {shown.map((announcement) => (
          <View key={announcement.id} style={styles.compactRow}>
            <Text style={[styles.compactDate, { color: theme.colors.muted }]}>{formatAnnouncementDate(announcement.date)}</Text>
            <View style={styles.compactText}>
              <Pressable
                onPress={() => setSelectedAnnouncement(announcement)}
                accessibilityRole="link"
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <Text style={[styles.compactTitle, { color: theme.colors.foreground }]}>{announcement.title}</Text>
              </Pressable>
              {/* The announcement's own link (an app download, a new screen) is
                  kept even in the short list, so a notice that needs acting on
                  can be acted on from Home. */}
              {announcement.link ? (
                <Pressable
                  onPress={() => openAction(announcement)}
                  accessibilityRole="link"
                  hitSlop={spacing.sm}
                  style={({ pressed }) => [styles.compactLink, { opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text style={[styles.link, { color: theme.colors.accent }]}>
                    {announcement.link.label} {announcement.link.href.startsWith("/") || isAnnouncementReadLink(announcement.link.href, announcement.id) ? "→" : "↗"}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ))}
      </View>
      {reader}
      </>
    );
  }

  return (
    <>
    <View style={styles.list}>
      {shown.map((announcement) => (
        <View
          key={announcement.id}
          style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
        >
          <View style={[styles.stripe, { backgroundColor: theme.colors.accent }]} />
          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: theme.colors.muted }]}>{formatAnnouncementDate(announcement.date)}</Text>
            {announcement.platforms.map((platform) => (
              <Text key={platform} style={[styles.tag, { color: theme.colors.muted, borderColor: theme.colors.border }]}>
                {t(platform === "app" ? "whatsNewAppTag" : "whatsNewWebsiteTag")}
              </Text>
            ))}
            {lastSeen !== undefined && isNewAnnouncement(announcement, lastSeen) ? (
              <Text style={[styles.tag, styles.newTag, { backgroundColor: theme.colors.highlight, borderColor: theme.colors.highlight, color: theme.colors.onHighlight }]}>
                {t("whatsNewNewBadge")}
              </Text>
            ) : null}
          </View>
            <Pressable onPress={() => setSelectedAnnouncement(announcement)} accessibilityRole="link" hitSlop={spacing.sm}>
              <Text style={[styles.title, { color: theme.colors.foreground }]}>{announcement.title}</Text>
            </Pressable>
          <Text style={[styles.body, { color: theme.colors.muted }]}>{announcement.body}</Text>
          <AnnouncementMedia announcement={announcement} />
          {announcement.link ? (
            <Pressable
              onPress={() => openAction(announcement)}
              accessibilityRole="link"
              hitSlop={spacing.sm}
              style={styles.linkButton}
            >
              <Text style={[styles.link, { color: theme.colors.accent }]}>
                {announcement.link.label} {announcement.link.href.startsWith("/") || isAnnouncementReadLink(announcement.link.href, announcement.id) ? "→" : "↗"}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
    {reader}
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  compactRow: {
    flexDirection: "row",
    gap: spacing.lg,
    minHeight: 44,
    alignItems: "flex-start",
  },

  compactDate: {
    width: 92,
    paddingTop: 2,
    fontSize: typography.small,
    fontVariant: ["tabular-nums"],
  },
  compactText: {
    flex: 1,
    gap: spacing.xs,
  },
  compactTitle: {
    fontSize: typography.body,
    fontWeight: "500",
  },
  compactLink: {
    alignSelf: "flex-start",
    minHeight: 32,
    justifyContent: "center",
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.lg,
    paddingLeft: spacing.lg + spacing.xs,
    overflow: "hidden",
    gap: spacing.xs,
  },
  stripe: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
  },
  meta: {
    fontSize: typography.eyebrow,
  },
  tag: {
    fontSize: typography.eyebrow,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    overflow: "hidden",
  },
  newTag: {
    fontWeight: "700",
  },
  title: {
    fontSize: typography.heading,
    fontWeight: "600",
    marginTop: spacing.xs,
  },
  body: {
    fontSize: typography.small,
    lineHeight: typography.small * 1.5,
  },
  linkButton: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
  },
  link: {
    fontSize: typography.small,
    fontWeight: "700",
  },
});

