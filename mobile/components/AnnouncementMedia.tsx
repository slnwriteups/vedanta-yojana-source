import { useEffect, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { announcementMediaUrl, type Announcement } from "../../content-lib/announcements.ts";
import { radius, spacing, typography, useTheme } from "../theme";
import { useT } from "../ui-strings.ts";

/**
 * The video opens in the device's player. The in-app player (expo-video)
 * was removed: its prebuilt iOS framework did not match the app's
 * ExpoModulesCore and React Native, and iOS 1.3.1 and 1.3.2 were killed at
 * launch before any JavaScript ran. iOS 1.3.3 returns to 1.3.0's native
 * modules; see docs/DEVELOPMENT.md before adding a native module again.
 */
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
  const videoUrl = video ? announcementMediaUrl(video.src) : null;
  return (
    <View style={styles.media}>
      {videoUrl ? (
        <Pressable
          onPress={() => void Linking.openURL(videoUrl)}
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
