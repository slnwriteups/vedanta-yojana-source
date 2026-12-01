import { useEffect, useState, type ComponentType } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { requireOptionalNativeModule } from "expo";
import Ionicons from "@expo/vector-icons/Ionicons";
import { announcementMediaUrl, type Announcement } from "../../content-lib/announcements.ts";
import { radius, spacing, typography, useTheme } from "../theme";
import { useT } from "../ui-strings.ts";

/**
 * Builds that carry the ExpoVideo native module (expo-video) play the
 * video inside the announcement. Older installs, which an over-the-air
 * update also reaches, lack it -- importing expo-video there would crash --
 * so they keep a button that opens the video in the device's player.
 */
const InlineVideo: ComponentType<{ uri: string; label: string }> | null =
  requireOptionalNativeModule("ExpoVideo") !== null ? require("./AnnouncementVideo").AnnouncementVideo : null;

/** An announcement's poster and video. The poster is shown at its own proportions. */
export function AnnouncementMedia({ announcement }: { announcement: Announcement }) {
  const theme = useTheme();
  const t = useT();
  const { image, video } = announcement;
  const imageUrl = image ? announcementMediaUrl(image.src) : null;
  const [aspectRatio, setAspectRatio] = useState(1);
  useEffect(() => {
    if (!imageUrl) return;
    let cancelled = false;
    Image.getSize(imageUrl, (width, height) => {
      if (!cancelled && width > 0 && height > 0) setAspectRatio(width / height);
    }, () => {});
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);
  if (!image && !video) return null;
  return (
    <View style={styles.media}>
      {video && InlineVideo ? (
        <InlineVideo uri={announcementMediaUrl(video.src)} label={t("whatsNewWatchVideo")} />
      ) : video ? (
        <Pressable
          onPress={() => void Linking.openURL(announcementMediaUrl(video.src))}
          accessibilityRole="link"
          style={[styles.videoButton, { borderColor: theme.colors.accent }]}
        >
          <Ionicons name="play-circle" size={22} color={theme.colors.accent} />
          <Text style={[styles.videoLabel, { color: theme.colors.accent }]}>{t("whatsNewWatchVideo")} ↗</Text>
        </Pressable>
      ) : null}
      {image && imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          accessibilityLabel={image.alt}
          resizeMode="contain"
          style={[styles.image, { aspectRatio, backgroundColor: theme.colors.surface }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  media: { gap: spacing.sm, marginTop: spacing.sm },
  videoButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  videoLabel: { fontSize: typography.body, fontWeight: "600" },
  image: { width: "100%", borderRadius: radius.md },
});
