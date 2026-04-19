import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { system } from '@/src/theme/colors';

export type ResizeMode = 'width' | 'box' | 'aspect';

export type BoxPatch = { x?: number; y?: number; width?: number; height?: number };

type Props = {
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  selected: boolean;
  resizeMode?: ResizeMode;
  onMove: (x: number, y: number) => void;
  onResize: (patch: BoxPatch) => void;
  onSelect: () => void;
  onMoveBegin?: () => void;
  onResizeBegin?: () => void;
  children: React.ReactNode;
  contentStyle?: ViewStyle;
};

const HANDLE_SIZE = 12;

export function MarkupBox({
  x,
  y,
  width,
  height,
  minWidth = 40,
  minHeight = 40,
  maxWidth = 600,
  maxHeight = 600,
  selected,
  resizeMode = 'box',
  onMove,
  onResize,
  onSelect,
  onMoveBegin,
  onResizeBegin,
  children,
  contentStyle,
}: Props) {
  const posRef = useRef({ x, y, width, height });
  useEffect(() => {
    posRef.current = { x, y, width, height };
  }, [x, y, width, height]);

  const lift = useRef(new Animated.Value(0)).current;
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(appear, {
      toValue: 1,
      friction: 7,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [appear]);

  const animateLift = useCallback(
    (to: number) => {
      Animated.spring(lift, {
        toValue: to,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }).start();
    },
    [lift],
  );

  const dragStartRef = useRef({ x: 0, y: 0 });
  const maxDistRef = useRef(0);
  // Stabilize callbacks so the PanResponder is created once.
  const onMoveRef = useRef(onMove);
  const onSelectRef = useRef(onSelect);
  const onMoveBeginRef = useRef(onMoveBegin);
  const onResizeBeginRef = useRef(onResizeBegin);
  useEffect(() => {
    onMoveRef.current = onMove;
    onSelectRef.current = onSelect;
    onMoveBeginRef.current = onMoveBegin;
    onResizeBeginRef.current = onResizeBegin;
  }, [onMove, onSelect, onMoveBegin, onResizeBegin]);

  const dragResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          maxDistRef.current = 0;
          dragStartRef.current = { x: posRef.current.x, y: posRef.current.y };
        },
        onPanResponderMove: (_, gs) => {
          const dist = Math.hypot(gs.dx, gs.dy);
          if (dist > maxDistRef.current) {
            // First real movement — fire onMoveBegin once per gesture.
            if (maxDistRef.current <= 3 && dist > 3) {
              onMoveBeginRef.current?.();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              animateLift(1);
            }
            maxDistRef.current = dist;
          }
          onMoveRef.current(dragStartRef.current.x + gs.dx, dragStartRef.current.y + gs.dy);
        },
        onPanResponderRelease: () => {
          animateLift(0);
          if (maxDistRef.current <= 3) {
            // Pure tap → toggle selection.
            onSelectRef.current();
          } else {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        },
        onPanResponderTerminate: () => {
          animateLift(0);
        },
      }),
    [animateLift],
  );

  const makeResizer = (corner: 'tl' | 'tr' | 'bl' | 'br') =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        onResizeBeginRef.current?.();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: (_, gs) => {
        const { x: x0, y: y0, width: w0, height: h0 } = posRef.current;
        let nx = x0;
        let ny = y0;
        let nw = w0;
        let nh = h0;

        if (resizeMode === 'width') {
          if (corner === 'tr' || corner === 'br') {
            nw = clamp(w0 + gs.dx, minWidth, maxWidth);
          } else {
            const raw = w0 - gs.dx;
            nw = clamp(raw, minWidth, maxWidth);
            nx = x0 + (w0 - nw);
          }
          onResize({ x: nx, width: nw });
          return;
        }

        // box / aspect — resize both dims
        const aspect = w0 / Math.max(h0, 1);
        if (corner === 'br') {
          nw = clamp(w0 + gs.dx, minWidth, maxWidth);
          nh = resizeMode === 'aspect' ? nw / aspect : clamp(h0 + gs.dy, minHeight, maxHeight);
        } else if (corner === 'tr') {
          nw = clamp(w0 + gs.dx, minWidth, maxWidth);
          nh = resizeMode === 'aspect' ? nw / aspect : clamp(h0 - gs.dy, minHeight, maxHeight);
          ny = y0 + (h0 - nh);
        } else if (corner === 'bl') {
          nw = clamp(w0 - gs.dx, minWidth, maxWidth);
          nh = resizeMode === 'aspect' ? nw / aspect : clamp(h0 + gs.dy, minHeight, maxHeight);
          nx = x0 + (w0 - nw);
        } else {
          // tl
          nw = clamp(w0 - gs.dx, minWidth, maxWidth);
          nh = resizeMode === 'aspect' ? nw / aspect : clamp(h0 - gs.dy, minHeight, maxHeight);
          nx = x0 + (w0 - nw);
          ny = y0 + (h0 - nh);
        }
        onResize({ x: nx, y: ny, width: nw, height: nh });
      },
      onPanResponderRelease: () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
    });

  const tlResponder = useMemo(() => makeResizer('tl'), [resizeMode, onResize]);
  const trResponder = useMemo(() => makeResizer('tr'), [resizeMode, onResize]);
  const blResponder = useMemo(() => makeResizer('bl'), [resizeMode, onResize]);
  const brResponder = useMemo(() => makeResizer('br'), [resizeMode, onResize]);

  const scale = Animated.multiply(
    appear.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
    lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }),
  );

  return (
    <Animated.View
      {...dragResponder.panHandlers}
      hitSlop={20}
      style={[
        styles.box,
        {
          left: x,
          top: y,
          width,
          height,
          opacity: appear,
          transform: [{ scale }],
          shadowOpacity: lift.interpolate({ inputRange: [0, 1], outputRange: [0, 0.22] }),
        },
        selected && styles.boxSelected,
      ]}
    >
      <View style={[StyleSheet.absoluteFill, contentStyle]}>{children}</View>
      {selected ? (
        <>
          <View {...tlResponder.panHandlers} style={[styles.handle, styles.handleTL]} hitSlop={10} />
          <View {...trResponder.panHandlers} style={[styles.handle, styles.handleTR]} hitSlop={10} />
          <View {...blResponder.panHandlers} style={[styles.handle, styles.handleBL]} hitSlop={10} />
          <View {...brResponder.panHandlers} style={[styles.handle, styles.handleBR]} hitSlop={10} />
        </>
      ) : null}
    </Animated.View>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },
  boxSelected: {
    borderWidth: 1,
    borderColor: system.primaryBrand.base,
    borderStyle: 'dashed',
    borderRadius: 6,
  },
  handle: {
    position: 'absolute',
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: system.primaryBrand.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
  handleTL: { top: -HANDLE_SIZE / 2, left: -HANDLE_SIZE / 2 },
  handleTR: { top: -HANDLE_SIZE / 2, right: -HANDLE_SIZE / 2 },
  handleBL: { bottom: -HANDLE_SIZE / 2, left: -HANDLE_SIZE / 2 },
  handleBR: { bottom: -HANDLE_SIZE / 2, right: -HANDLE_SIZE / 2 },
});
