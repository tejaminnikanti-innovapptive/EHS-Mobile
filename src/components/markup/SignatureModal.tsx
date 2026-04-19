import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  HAS_PENCIL_KIT,
  PencilKitMarkup,
  PencilKitMarkupHandle,
} from '@/src/components/ds/PencilKitMarkup';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

// Keep export-compatible type for the existing annotation model; unused internally now.
export type SignatureStroke = { d: string };

type Props = {
  visible: boolean;
  onCancel: () => void;
  onSave: (png: string, width: number, height: number) => void;
};

const CANVAS_HEIGHT = 240;

export function SignatureModal({ visible, onCancel, onSave }: Props) {
  const pencilRef = useRef<PencilKitMarkupHandle>(null);
  const [hasDrawing, setHasDrawing] = useState(false);
  const layoutRef = useRef({ w: 0, h: CANVAS_HEIGHT });

  // Reset tracked "has drawn" state each time the modal re-opens.
  useEffect(() => {
    if (visible) {
      setHasDrawing(false);
      // Small delay to let the canvas mount before clearing any lingering strokes.
      const t = setTimeout(() => {
        pencilRef.current?.clear?.();
      }, 50);
      return () => clearTimeout(t);
    }
  }, [visible]);

  const handleClear = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    pencilRef.current?.clear?.();
    setHasDrawing(false);
  };

  const handleSave = async () => {
    if (!pencilRef.current) return;
    try {
      const png = await pencilRef.current.getPng();
      if (!png) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSave(png, layoutRef.current.w, layoutRef.current.h);
      pencilRef.current.clear?.();
      setHasDrawing(false);
    } catch {
      // capture failed — keep user's drawing
    }
  };

  const handleCancel = () => {
    pencilRef.current?.clear?.();
    setHasDrawing(false);
    onCancel();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Pressable onPress={handleCancel} hitSlop={8}>
              <Text style={styles.btn}>Cancel</Text>
            </Pressable>
            <Text style={styles.title}>Signature</Text>
            <Pressable onPress={handleSave} hitSlop={8} disabled={!hasDrawing}>
              <Text style={[styles.btn, !hasDrawing && styles.btnDisabled]}>Save</Text>
            </Pressable>
          </View>
          <View
            style={styles.canvas}
            onLayout={(e) => {
              layoutRef.current = {
                w: e.nativeEvent.layout.width,
                h: e.nativeEvent.layout.height,
              };
            }}
          >
            {HAS_PENCIL_KIT && visible ? (
              <PencilKitMarkup
                ref={pencilRef}
                style={StyleSheet.absoluteFill as object}
                onDrawingChanged={() => setHasDrawing(true)}
              />
            ) : null}
            {!hasDrawing ? (
              <View style={styles.hint} pointerEvents="none">
                <Text style={styles.hintText}>Sign here</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.footer}>
            <Pressable onPress={handleClear} hitSlop={8} disabled={!hasDrawing}>
              <Text style={[styles.btn, !hasDrawing && styles.btnDisabled]}>Clear</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: system.surface.primary,
    borderRadius: 14,
    overflow: 'hidden',
  },
  header: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: system.greys.borderMuted,
  },
  title: { ...typography.bodyEmphasized, color: system.text.primary },
  btn: { ...typography.body, color: system.primaryBrand.base },
  btnDisabled: { color: system.text.disabled },
  canvas: {
    height: CANVAS_HEIGHT,
    backgroundColor: system.surface.primary,
  },
  hint: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    ...typography.body,
    color: system.text.placeholder,
    fontStyle: 'italic',
  },
  footer: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: system.greys.borderMuted,
  },
});
