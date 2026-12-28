/** First builds with expo-audio's background playback switched on in app.json. */
export const BACKGROUND_AUDIO_BUILD = { ios: 34, android: 21 } as const;

export function buildHasBackgroundAudio(os: string, nativeBuildVersion: string | null | undefined): boolean {
  const first = os === "ios" || os === "android" ? BACKGROUND_AUDIO_BUILD[os] : null;
  const build = Number(nativeBuildVersion);
  return first !== null && Number.isInteger(build) && build >= first;
}
