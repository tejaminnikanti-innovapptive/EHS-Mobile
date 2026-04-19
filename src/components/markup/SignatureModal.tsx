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

  useEffect(() => {
    if (!visible) return;
    setHasDrawing(false);
    const t = setTimeout(() => pencilRef.current?.clear?.(), 50);
    return () => clearTimeout(t);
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
            {HAS_PENCIL_KIT ? (
              <PencilKitMarkup
                ref={pencilRef}
                style={StyleSheet.absoluteFill as object}
                onDrawingChanged={() => setHasDrawing(true)}
              />
            ) : null}
            {!hasDrawing ? (
              <View style={styles.hint} pointerEvents="none">
                <Text style={styles.hintTitle}>Sign Here</Text>
                <Text style={styles.hintBody}>Draw with finger or Apple Pencil</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.footer}>
            <Pressable onPress={handleClear} hitSlop={8} disabled={!hasDrawing}>
              <Text style={[styles.clear, !hasDrawing && styles.clearDisabled]}>Clear</Text>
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: system.surface.primary,
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: system.greys.borderMuted,
  },
  title: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
  },
  btn: {
    ...typography.body,
    color: system.primaryBrand.base,
  },
  btnDisabled: {
    color: system.text.disabled,
  },
  canvas: {
    height: CANVAS_HEIGHT,
    backgroundColor: system.surface.primary,
  },
  hint: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 6,
  },
  hintTitle: {
    ...typography.title2Emphasized,
    color: system.text.tertiary,
  },
  hintBody: {
    ...typography.footnote,
    color: system.text.placeholder,
    textAlign: 'center',
  },
  footer: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: system.greys.borderMuted,
  },
  clear: {
    ...typography.body,
    color: system.primaryBrand.base,
  },
  clearDisabled: {
    color: system.text.disabled,
  },
});
