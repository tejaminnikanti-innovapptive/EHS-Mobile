import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

// react-native-pencil-kit's TurboModule is not present in Expo Go. Wrapping
// require in try/catch lets the app load there; the component renders an
// empty view and the caller can fall back to a JS-based markup overlay.
let pkModule: { PencilKitView?: any } | null = null;
try {
  pkModule = require('react-native-pencil-kit');
} catch {
  pkModule = null;
}

export const HAS_PENCIL_KIT = !!pkModule?.PencilKitView;

export type PencilKitMarkupHandle = {
  getDrawing: () => Promise<string>;
  getPng: () => Promise<string>;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  showToolPicker: () => void;
};

export type PencilKitMarkupProps = {
  initialDrawing?: string;
  style?: ViewStyle;
  accessoryItemEnabled?: boolean;
  onAccessoryItemTapped?: () => void;
  onBeginDrawing?: () => void;
  onDrawingChanged?: () => void;
};

export const PencilKitMarkup = forwardRef<PencilKitMarkupHandle, PencilKitMarkupProps>(
  function PencilKitMarkup(
    {
      initialDrawing,
      style,
      accessoryItemEnabled,
      onAccessoryItemTapped,
      onBeginDrawing,
      onDrawingChanged,
    },
    ref,
  ) {
    const pk = useRef<any>(null);
    // The library uses XOR-based prop diffs, so initial values matching the
    // Fabric default never reach the native setter. Mount with "opaque, white"
    // then flip to "transparent" — forces the setter to fire.
    const [isOpaque, setIsOpaque] = useState(true);
    const [bg, setBg] = useState<number>(0xffffffff);

    useEffect(() => {
      const h = requestAnimationFrame(() => {
        setIsOpaque(false);
        setBg(1); // alpha=0, rgb≈0 — fully transparent but ≠ 0 so diff triggers
      });
      return () => cancelAnimationFrame(h);
    }, []);

    useEffect(() => {
      pk.current?.showToolPicker?.();
      if (initialDrawing) {
        pk.current?.loadBase64Data?.(initialDrawing).catch(() => {});
      } else {
        // Clear any leftover strokes when switching to a file with no saved drawing.
        pk.current?.clear?.();
      }
    }, [initialDrawing]);

    useImperativeHandle(
      ref,
      () => ({
        getDrawing: async () => (await pk.current?.getBase64Data?.()) ?? '',
        getPng: async () => (await pk.current?.getBase64PngData?.({ scale: 2 })) ?? '',
        undo: () => pk.current?.undo?.(),
        redo: () => pk.current?.redo?.(),
        clear: () => pk.current?.clear?.(),
        showToolPicker: () => pk.current?.showToolPicker?.(),
      }),
      [],
    );

    const PencilKitView = pkModule?.PencilKitView;
    if (!PencilKitView) {
      return <View style={[styles.wrap, style]} pointerEvents="none" />;
    }

    return (
      <View style={[styles.wrap, style]}>
        <PencilKitView
          ref={pk}
          style={StyleSheet.absoluteFill}
          alwaysBounceVertical={false}
          alwaysBounceHorizontal={false}
          isOpaque={isOpaque}
          backgroundColor={bg}
          drawingPolicy="anyinput"
          accessoryItemEnabled={accessoryItemEnabled}
          onAccessoryItemTapped={onAccessoryItemTapped}
          onCanvasViewDidBeginUsingTool={onBeginDrawing}
          onCanvasViewDrawingDidChange={onDrawingChanged}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
