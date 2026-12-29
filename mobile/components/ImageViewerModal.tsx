import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Animated, Image, Modal, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { layout, radius, spacing, useTheme } from "../theme";
import { useT } from "../ui-strings.ts";
import {
  classifyRelease,
  clamp,
  DOUBLE_TAP_WINDOW_MS,
  maxPanOffset,
  pinchDistance,
  TAP_MOVE_THRESHOLD,
  type ViewerTouch,
} from "./image-viewer-math.ts";

/**
 * Full-screen image viewer with pinch-to-zoom, pan-while-zoomed, and
 * double-tap-to-zoom, built entirely on react-native core's Animated +
 * PanResponder -- neither is a new dependency (Animated is already used
 * by ContentImage.tsx's FadeInImage). react-native-gesture-handler and
 * react-native-reanimated, which would make this multi-touch math more
 * ergonomic, are NOT installed anywhere in this project (confirmed
 * absent from node_modules; expo-router lists them only as optional
 * peer dependencies for its own Drawer navigator, which this app
 * doesn't use) -- PanResponder is less convenient but sufficient for
 * this one feature, so no new dependency was added.
 *
 * Accessibility: TalkBack/VoiceOver's own touch-exploration layer
 * intercepts raw touches before a bare View's PanResponder would see
 * them, and double-tap is TalkBack's own "activate" gesture -- so the
 * custom pinch/pan/double-tap gestures below are a sighted-user
 * enhancement layer, not the only way to dismiss. The explicit close
 * button is a real Pressable/accessibilityRole="button" specifically so
 * screen-reader users have a reliable, ordinary control regardless of
 * whether the gesture layer responds to their input method. Android
 * back (`onRequestClose`) is unaffected by any of this.
 *
 * Ways to close: tap anywhere, swipe the picture down, the close button
 * (top right, below the status bar), or Android back.
 *
 * Tap-to-close without clashing with zoom: one gesture recognizer covers
 * the whole screen, so taps, pinches and double-taps are all decided in
 * one place. A single tap only schedules the close, after the double-tap
 * window; ANY new touch landing in that window (the second half of a
 * double-tap, or a pinch starting) cancels it outright. An earlier
 * version removed tap-to-close because its timer, checked against a
 * timestamp the double-tap had already reset, still fired after a
 * double-tap and closed the picture mid-zoom; cancelling the timer
 * itself removes that race. While zoomed in, a single tap never closes
 * (the reader is exploring the picture); double-tap zooms back out.
 *
 * Swipe-down-to-close applies only when not zoomed in -- zoomed in, a
 * drag pans the picture.
 *
 * Several pictures (a Divya Desam's): swiping right-to-left goes to the
 * next one and left-to-right to the previous one, also only when not
 * zoomed in. The pictures sit side by side on a strip that moves with
 * the finger; only the current one and its neighbours are mounted. The
 * "2 / 5" counter is also the screen-reader control (role "adjustable":
 * swipe up/down), since those readers never reach the swipe itself.
 */

/** A Metro-bundled asset id (Divya Desam images) or `{ uri }` (a downloaded book's local chapter images) -- see ContentImage.tsx's ImageAsset type. */
export interface ViewerImage {
  id: string;
  asset: number | { uri: string };
  /** What the picture shows, printed below it. */
  caption: string | null;
  label: string | null;
}

const MAX_SCALE = 4;
const DOUBLE_TAP_ZOOM = 2.5;

export function ImageViewerModal({
  images,
  initialIndex,
  onClose,
}: {
  /** The pictures to swipe through; null while the viewer is closed. */
  images: ViewerImage[] | null;
  initialIndex: number;
  onClose: () => void;
}) {
  const visible = images !== null;
  const count = images?.length ?? 0;
  const theme = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const boxWidth = width * 0.92;
  const boxHeight = height * 0.7;

  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  /** Downward drag of the un-zoomed picture while swiping to close; also fades the backdrop. */
  const dismissY = useRef(new Animated.Value(0)).current;
  const backdropOpacity = dismissY.interpolate({ inputRange: [0, 300], outputRange: [1, 0.35], extrapolate: "clamp" });

  /** Sideways position of the strip of pictures: -index * width when at rest. */
  const stripX = useRef(new Animated.Value(-initialIndex * width)).current;
  const [index, setIndex] = useState(initialIndex);
  // The gesture callbacks below are created once, so they read these here.
  const pages = useRef({ index: initialIndex, count, width });

  // On opening, start at the tapped picture; on rotation, stay on the current one.
  useLayoutEffect(() => {
    pages.current.index = initialIndex;
    setIndex(initialIndex);
  }, [visible, initialIndex]);
  useLayoutEffect(() => {
    pages.current.count = count;
    pages.current.width = width;
    stripX.setValue(-pages.current.index * width);
  }, [visible, initialIndex, count, width, stripX]);

  /** Settle on a picture; past either end, spring back to the one shown. */
  function goTo(target: number) {
    const next = clamp(target, 0, pages.current.count - 1);
    pages.current.index = next;
    setIndex(next);
    Animated.spring(stripX, { toValue: -next * pages.current.width, useNativeDriver: true, bounciness: 0, speed: 20 }).start();
  }

  // PanResponder callbacks run outside React's render cycle and need to
  // read the CURRENT transform synchronously (to compute a pinch/pan
  // delta against, or to decide whether a release was "still zoomed
  // in"), so these plain refs mirror the Animated values via listeners.
  const current = useRef({ scale: 1, x: 0, y: 0 });
  const gestureStart = useRef({
    scale: 1,
    x: 0,
    y: 0,
    pinchDistance: 0,
    panOrigin: null as ViewerTouch | null,
    hadMultitouch: false,
    /** Which way an un-zoomed drag went first; it keeps to that axis. */
    axis: null as "x" | "y" | null,
  });
  const lastTapAt = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelPendingClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  // Never leave a close scheduled across opens, or after unmount.
  useEffect(() => {
    if (!visible) cancelPendingClose();
    return cancelPendingClose;
  }, [visible]);

  useEffect(() => {
    const scaleId = scale.addListener(({ value }) => {
      current.current.scale = value;
    });
    const xId = translateX.addListener(({ value }) => {
      current.current.x = value;
    });
    const yId = translateY.addListener(({ value }) => {
      current.current.y = value;
    });
    return () => {
      scale.removeListener(scaleId);
      translateX.removeListener(xId);
      translateY.removeListener(yId);
    };
  }, [scale, translateX, translateY]);

  function animateTo(nextScale: number, x = 0, y = 0) {
    current.current = { scale: nextScale, x, y };
    Animated.parallel([
      Animated.spring(scale, { toValue: nextScale, useNativeDriver: true, friction: 8 }),
      Animated.spring(translateX, { toValue: x, useNativeDriver: true, friction: 8 }),
      Animated.spring(translateY, { toValue: y, useNativeDriver: true, friction: 8 }),
    ]).start();
  }

  function handleClose() {
    cancelPendingClose();
    lastTapAt.current = 0;
    animateTo(1, 0, 0);
    dismissY.setValue(0);
    onClose();
  }

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        // A new touch inside the double-tap window means a double-tap or a
        // pinch is starting: the single tap before it must not close.
        cancelPendingClose();
        const touches = evt.nativeEvent.touches as readonly ViewerTouch[];
        gestureStart.current.scale = current.current.scale;
        gestureStart.current.x = current.current.x;
        gestureStart.current.y = current.current.y;
        gestureStart.current.pinchDistance = touches.length === 2 ? pinchDistance(touches) : 0;
        gestureStart.current.panOrigin = touches.length === 1 ? { pageX: touches[0].pageX, pageY: touches[0].pageY } : null;
        gestureStart.current.hadMultitouch = touches.length >= 2;
        gestureStart.current.axis = null;
      },
      onPanResponderMove: (evt) => {
        const touches = evt.nativeEvent.touches as readonly ViewerTouch[];
        if (touches.length >= 2) {
          gestureStart.current.hadMultitouch = true;
          gestureStart.current.panOrigin = null;
          dismissY.setValue(0);
          if (gestureStart.current.axis === "x") {
            gestureStart.current.axis = null;
            stripX.setValue(-pages.current.index * pages.current.width);
          }
          if (gestureStart.current.pinchDistance === 0) {
            // The second finger just landed (or landed a beat after the
            // first, which is the common case) -- there was no 2-touch
            // baseline yet, so establish one right now instead of only
            // at onPanResponderGrant, which may have fired with just the
            // first finger down.
            gestureStart.current.pinchDistance = pinchDistance(touches);
            gestureStart.current.scale = current.current.scale;
          } else {
            const ratio = pinchDistance(touches) / gestureStart.current.pinchDistance;
            scale.setValue(clamp(gestureStart.current.scale * ratio, 1, MAX_SCALE));
          }
        } else if (touches.length === 1) {
          if (gestureStart.current.pinchDistance !== 0 || !gestureStart.current.panOrigin) {
            // Either a finger was just lifted after a pinch, or this is
            // a fresh single-finger drag -- (re)anchor the pan origin to
            // right now so the image doesn't jump. gestureState.dx/dy
            // isn't used here precisely because it can't be reset
            // mid-gesture the way this raw touch position can.
            gestureStart.current.pinchDistance = 0;
            gestureStart.current.x = current.current.x;
            gestureStart.current.y = current.current.y;
            gestureStart.current.panOrigin = { pageX: touches[0].pageX, pageY: touches[0].pageY };
          }
          if (gestureStart.current.scale <= 1 && gestureStart.current.panOrigin) {
            // Not zoomed in: the picture follows a downward drag (swipe to
            // close) or, with several pictures, a sideways one.
            const dx = touches[0].pageX - gestureStart.current.panOrigin.pageX;
            const dy = touches[0].pageY - gestureStart.current.panOrigin.pageY;
            const { index: page, count: pageCount, width: pageWidth } = pages.current;
            if (gestureStart.current.axis === null && Math.max(Math.abs(dx), Math.abs(dy)) >= TAP_MOVE_THRESHOLD) {
              const canPage = pageCount > 1 && !gestureStart.current.hadMultitouch;
              gestureStart.current.axis = canPage && Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            }
            if (gestureStart.current.axis === "x") {
              const pastEnd = (page === 0 && dx > 0) || (page === pageCount - 1 && dx < 0);
              stripX.setValue(-page * pageWidth + (pastEnd ? dx / 3 : dx));
            } else {
              dismissY.setValue(Math.max(0, dy));
            }
          } else if (gestureStart.current.scale > 1 && gestureStart.current.panOrigin) {
            const dx = touches[0].pageX - gestureStart.current.panOrigin.pageX;
            const dy = touches[0].pageY - gestureStart.current.panOrigin.pageY;
            const maxX = maxPanOffset(boxWidth, gestureStart.current.scale);
            const maxY = maxPanOffset(boxHeight, gestureStart.current.scale);
            translateX.setValue(clamp(gestureStart.current.x + dx, -maxX, maxX));
            translateY.setValue(clamp(gestureStart.current.y + dy, -maxY, maxY));
          }
        }
      },
      onPanResponderRelease: (_evt, gestureState) => {
        const kind = classifyRelease({
          dx: gestureState.dx,
          dy: gestureState.dy,
          vx: gestureState.vx,
          vy: gestureState.vy,
          hadMultitouch: gestureStart.current.hadMultitouch,
          scale: current.current.scale,
          pageWidth: pages.current.width,
        });

        if (kind === "dismiss") {
          handleClose();
          return;
        }
        Animated.spring(dismissY, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
        if (gestureStart.current.axis === "x") {
          goTo(pages.current.index + (kind === "next" ? 1 : kind === "previous" ? -1 : 0));
          return;
        }

        if (kind === "tap") {
          const now = Date.now();
          if (now - lastTapAt.current < DOUBLE_TAP_WINDOW_MS) {
            lastTapAt.current = 0;
            animateTo(current.current.scale > 1 ? 1 : DOUBLE_TAP_ZOOM);
            return;
          }
          lastTapAt.current = now;
          if (current.current.scale <= 1) {
            closeTimer.current = setTimeout(() => {
              closeTimer.current = null;
              handleClose();
            }, DOUBLE_TAP_WINDOW_MS);
          }
          return;
        }

        if (current.current.scale <= 1) animateTo(1, 0, 0);
      },
      onPanResponderTerminate: () => {
        goTo(pages.current.index);
        Animated.spring(dismissY, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
      },
    })
  ).current;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.root} accessibilityViewIsModal>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay, opacity: backdropOpacity }]}
        />
        {/* The whole screen is one gesture area, so a tap anywhere -- on the picture or around it -- is handled the same way. */}
        <View style={[StyleSheet.absoluteFill, styles.gestureArea]} {...panResponder.panHandlers}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              // Scale last, so the pan stays in screen px, as maxPanOffset
              // assumes: panning to the edge must not uncover the next picture.
              { transform: [{ translateY: dismissY }, { translateX }, { translateY }, { scale }] },
            ]}
          >
            <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: stripX }] }]}>
              {images?.map(({ id, asset, caption, label }, page) =>
                Math.abs(page - index) <= 1 ? (
                  <View
                    key={id}
                    style={[styles.page, { left: page * width, width }]}
                    accessibilityElementsHidden={page !== index}
                    importantForAccessibility={page === index ? "auto" : "no-hide-descendants"}
                  >
                    <Image
                      source={asset}
                      accessibilityLabel={caption ?? label ?? undefined}
                      style={{ width: boxWidth, height: boxHeight }}
                      resizeMode="contain"
                    />
                  </View>
                ) : null
              )}
            </Animated.View>
          </Animated.View>
        </View>

        {count > 1 ? (
          <View
            pointerEvents="none"
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={`${index + 1} / ${count}`}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={({ nativeEvent }) => goTo(index + (nativeEvent.actionName === "increment" ? 1 : -1))}
            style={[styles.counter, { top: insets.top + spacing.sm }]}
          >
            <Text style={styles.counterText}>{`${index + 1} / ${count}`}</Text>
          </View>
        ) : null}

        <View pointerEvents="none" style={[styles.footer, { bottom: insets.bottom + spacing.xl }]}>
          {images?.[index]?.caption ? <Text style={styles.caption}>{images[index].caption}</Text> : null}
          <Text style={styles.hint} importantForAccessibility="no">
            {t("tapAnywhereToClose")}
          </Text>
        </View>

        {/* Top right, clear of the status bar and notch, with a generous touch area. */}
        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel={t("closeImage")}
          hitSlop={spacing.md}
          style={({ pressed }) => [
            styles.closeButton,
            { top: insets.top + spacing.sm, right: insets.right + spacing.md, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="close" size={26} color="#fffaf5" />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  gestureArea: {
    overflow: "hidden",
  },
  page: {
    position: "absolute",
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  counter: {
    position: "absolute",
    alignSelf: "center",
    height: layout.minTouchTarget,
    justifyContent: "center",
  },
  counterText: {
    fontSize: 15,
    color: "#fffaf5",
  },
  footer: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
  },
  caption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    overflow: "hidden",
    textAlign: "center",
    fontSize: 16,
    color: "#fffaf5",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  hint: {
    textAlign: "center",
    fontSize: 13,
    color: "#fffaf5",
    opacity: 0.8,
  },
  closeButton: {
    position: "absolute",
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
});
