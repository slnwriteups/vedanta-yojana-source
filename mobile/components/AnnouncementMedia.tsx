import { useEffect, useState } from "react";
import { Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { announcementMediaUrl, type Announcement } from "../../content-lib/announcements.ts";
import { radius, spacing, typography, useTheme } from "../theme";
import { useT } from "../ui-strings.ts";

/**
 * An announcement's poster and video. The poster is shown at its own
 * proportions; the video opens in the device's player, so no native video
 * module is needed and this ships by over-the-air update.
 */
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
      {video ? (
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
