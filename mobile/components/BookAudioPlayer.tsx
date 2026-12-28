import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { layout, spacing, typography, useTheme } from "../theme";
import { useT } from "../ui-strings.ts";
import { formatPlaybackTime } from "../services/playbackTime.ts";
import { hasBackgroundAudio } from "../services/nativeFeatures.ts";

const SKIP_SECONDS = 15;

/**
 * Plays a book's recording (BookSchema.audioUrl) -- the chanted
 * Tiruppāvai above Mārgazhi Thingalil Tiruppāvai's posts -- streamed from
 * its URL, so a reader can listen while following the PDF in their own
 * script listed beneath it. Nothing is fetched until Play is first
 * pressed (the player starts with no source), so opening the book costs
 * no data. Leaving the book releases the player, which stops the recording.
 *
 * On builds with background audio (iOS 34, Android 21 on) it keeps playing
 * with the phone locked or another app open, with play, pause and 15-second
 * skips on the lock screen. Older builds share this JavaScript but stop when
 * the phone locks, so there a reader is offered the phone's browser instead.
 */
export function BookAudioPlayer({ url, title }: { url: string; title: string }) {
  const theme = useTheme();
  const t = useT();
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const loaded = useRef(false);
  const [background] = useState(hasBackgroundAudio);

  useEffect(() => {
    if (status.didJustFinish) void player.seekTo(0);
  }, [status.didJustFinish, player]);

  async function toggle() {
    if (status.playing) {
      player.pause();
      return;
    }
    if (!loaded.current) {
      loaded.current = true;
      await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "doNotMix", shouldPlayInBackground: background }).catch(() => {});
      player.replace({ uri: url });
      // Android stops background audio after about 3 minutes without these controls.
      if (background) {
        player.setActiveForLockScreen(true, { title }, {
          showSeekBackward: true,
          showSeekForward: true,
          seekBackwardIntervalSeconds: SKIP_SECONDS,
          seekForwardIntervalSeconds: SKIP_SECONDS,
        });
      }
    }
    player.play();
  }

  function skip(seconds: number) {
    if (!loaded.current) return;
    const target = Math.max(0, Math.min(status.currentTime + seconds, status.duration || status.currentTime + seconds));
    void player.seekTo(target);
  }

  // Paused first: the app resumes its own audio when the reader returns to it.
  function openInBrowser() {
    player.pause();
    void Linking.openURL(url);
  }

  const waiting = loaded.current && (status.isBuffering || !status.isLoaded) && !status.playing;
  const color = theme.colors.accent;

  return (
    <View style={[styles.box, { borderColor: theme.colors.border }]}>
      <View style={styles.controls}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("audioBack")} onPress={() => skip(-SKIP_SECONDS)} style={styles.button}>
          <Text style={[styles.skip, { color }]}>↺ 15</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={status.playing ? t("audioPause") : t("audioPlay")}
          accessibilityState={{ busy: waiting }}
          onPress={() => void toggle()}
          style={[styles.play, { backgroundColor: color }]}
        >
          {waiting ? (
            <ActivityIndicator color={theme.colors.background} />
          ) : (
            <Text style={[styles.playLabel, { color: theme.colors.background }]}>{status.playing ? "❚❚" : "▶"}</Text>
          )}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("audioForward")} onPress={() => skip(SKIP_SECONDS)} style={styles.button}>
          <Text style={[styles.skip, { color }]}>15 ↻</Text>
        </Pressable>
      </View>
      <Text style={[styles.time, { color: theme.colors.muted }]} accessibilityLiveRegion="none">
        {waiting && status.currentTime === 0
          ? t("audioLoading")
          : `${formatPlaybackTime(status.currentTime)}${status.duration > 0 ? ` / ${formatPlaybackTime(status.duration)}` : ""}`}
      </Text>
      {background ? null : (
        <>
          <Pressable accessibilityRole="link" accessibilityHint={t("audioScreenOffHint")} onPress={openInBrowser} style={styles.button}>
            <Text style={[styles.skip, { color }]}>{t("audioScreenOff")} ↗</Text>
          </Pressable>
          <Text style={[styles.hint, { color: theme.colors.muted }]}>{t("audioScreenOffHint")}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    gap: spacing.xs,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  button: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  skip: {
    fontSize: typography.body,
    fontWeight: "600",
  },
  play: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  playLabel: {
    fontSize: typography.heading,
    fontWeight: "700",
  },
  time: {
    fontSize: typography.small,
    fontVariant: ["tabular-nums"],
  },
  hint: {
    fontSize: typography.small,
    textAlign: "center",
  },
});
