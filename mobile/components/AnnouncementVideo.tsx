import { StyleSheet } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { radius } from "../theme";

/**
 * The announcement video, played inside the app. Imported only through
 * AnnouncementMedia, and only when the installed build carries the
 * ExpoVideo native module: expo-video throws at import on older builds.
 */
export function AnnouncementVideo({ uri, label }: { uri: string; label: string }) {
  const player = useVideoPlayer(uri);
  return (
    <VideoView
      player={player}
      nativeControls
      contentFit="contain"
      accessibilityLabel={label}
      style={styles.video}
    />
  );
}

const styles = StyleSheet.create({
  // The announcement videos are phone-shaped (9:16).
  video: { width: "100%", aspectRatio: 9 / 16, maxHeight: 560, borderRadius: radius.md, backgroundColor: "#000" },
});
