import {
  ComponentProps,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Image as RNImage,
  InputAccessoryView,
  Keyboard,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import Pdf from 'react-native-pdf';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { captureRef } from 'react-native-view-shot';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { classifyFile, FileKind } from '@/src/components/icons/FileTypeIcon';
import {
  HAS_PENCIL_KIT,
  PencilKitMarkup,
  PencilKitMarkupHandle,
} from '@/src/components/ds/PencilKitMarkup';
import { MarkupBox, BoxPatch } from '@/src/components/markup/MarkupBox';
import { SignatureModal } from '@/src/components/markup/SignatureModal';
import {
  planStore,
  usePlanFiles,
  type ShapeAnnotation,
  type ShapeKind,
  type SignatureAnnotation,
  type StickerAnnotation,
  type TextAnnotation,
} from '@/src/state/plan';

const IS_IOS = Platform.OS === 'ios';

const DEFAULT_TEXT_WIDTH = 180;
const MIN_TEXT_WIDTH = 60;
const MAX_TEXT_WIDTH = 400;

const STICKER_EMOJIS = ['✅', '❌', '⚠️', '⭐', '❤️', '🔥', '👍', '👎', '📍', '🔧', '💡', '🎯'];

const SHAPE_COLORS = [
  '#000000',
  system.primaryBrand.base,
  '#E71D36',
  '#22873E',
  '#C25700',
  '#FFBA08',
];

const newId = () => String(Date.now()) + Math.random().toString(36).slice(2, 6);

const TEXT_INPUT_ACCESSORY_ID = 'annotate-text-accessory';

type JsSnapshot = {
  texts: TextAnnotation[];
  stickers: StickerAnnotation[];
  shapes: ShapeAnnotation[];
  signatures: SignatureAnnotation[];
};

type HistoryEntry = { kind: 'pk' } | { kind: 'js'; snapshot: JsSnapshot };

export default function AnnotateScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const files = usePlanFiles();
  const file = useMemo(() => files.find((f) => f.id === id), [files, id]);
  const pencilRef = useRef<PencilKitMarkupHandle>(null);
  const docFrameRef = useRef<View>(null);

  const kind = useMemo<FileKind | null>(() => (file ? classifyFile(file) : null), [file]);
  const [menuOpen, setMenuOpen] = useState(false);
  // Lazy-init from the stored file so re-opening an annotated file restores its markup.
  const [texts, setTexts] = useState<TextAnnotation[]>(() => file?.texts ?? []);
  const [stickers, setStickers] = useState<StickerAnnotation[]>(() => file?.stickers ?? []);
  const [shapes, setShapes] = useState<ShapeAnnotation[]>(() => file?.shapes ?? []);
  const [signatures, setSignatures] = useState<SignatureAnnotation[]>(() => file?.signatures ?? []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [aspect, setAspect] = useState<number | null>(null);
  const [previewSize, setPreviewSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const [shapePickerOpen, setShapePickerOpen] = useState(false);
  const [signatureOpen, setSignatureOpen] = useState(false);

  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);

  const selectedShape = useMemo(
    () => shapes.find((s) => s.id === selectedId) ?? null,
    [shapes, selectedId],
  );

  const snapshotRef = useRef<JsSnapshot>({
    texts: [],
    stickers: [],
    shapes: [],
    signatures: [],
  });
  useEffect(() => {
    snapshotRef.current = { texts, stickers, shapes, signatures };
  }, [texts, stickers, shapes, signatures]);

  const pushJsHistory = useCallback(() => {
    setUndoStack((prev) => [...prev, { kind: 'js', snapshot: snapshotRef.current }]);
    setRedoStack([]);
  }, []);

  const applySnapshot = (s: JsSnapshot) => {
    setTexts(s.texts);
    setStickers(s.stickers);
    setShapes(s.shapes);
    setSignatures(s.signatures);
  };

  const handleUndo = () => {
    const entry = undoStack[undoStack.length - 1];
    if (!entry) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (entry.kind === 'pk') {
      pencilRef.current?.undo();
      setUndoStack((prev) => prev.slice(0, -1));
      setRedoStack((prev) => [...prev, { kind: 'pk' }]);
    } else {
      const current = snapshotRef.current;
      applySnapshot(entry.snapshot);
      setUndoStack((prev) => prev.slice(0, -1));
      setRedoStack((prev) => [...prev, { kind: 'js', snapshot: current }]);
    }
  };

  // Tracks whether the user explicitly resolved the draft via Cancel/Done.
  // If they navigate away by back-swipe instead, cleanup discards the draft.
  const resolvedRef = useRef(false);

  const handleCancel = () => {
    // Don't mark resolved — unmount cleanup removes the draft after navigation.
    router.back();
  };

  const handleDone = async () => {
    resolvedRef.current = true;
    // Clear UI affordances that shouldn't appear in the saved image.
    setSelectedId(null);
    setMenuOpen(false);
    setEditingId(null);
    Keyboard.dismiss();
    // Wait a frame so handles / selection borders aren't captured.
    await new Promise((r) => requestAnimationFrame(() => r(undefined)));

    const patch: Parameters<typeof planStore.update>[1] = {
      draft: false,
      texts,
      stickers,
      shapes,
      signatures,
    };
    try {
      const uri = await captureRef(docFrameRef, {
        format: 'png',
        quality: 1,
        result: 'data-uri',
      });
      if (uri) patch.annotatedImageUri = uri;
    } catch {
      // capture failed — still commit the draft flag so the file appears.
    }
    try {
      const drawing = await pencilRef.current?.getDrawing?.();
      if (drawing) patch.pencilKitData = drawing;
    } catch {}

    if (file) planStore.update(file.id, patch);
    router.back();
  };

  useEffect(() => {
    return () => {
      if (resolvedRef.current) return;
      if (!id) return;
      const f = planStore.getById(id);
      if (f?.draft) planStore.remove(id);
    };
  }, [id]);

  // When switching to a different file, reset all session state from that file's saved data.
  const prevIdRef = useRef(id);
  useEffect(() => {
    if (prevIdRef.current === id) return;
    prevIdRef.current = id;
    const f = id ? planStore.getById(id) : undefined;
    setTexts(f?.texts ?? []);
    setStickers(f?.stickers ?? []);
    setShapes(f?.shapes ?? []);
    setSignatures(f?.signatures ?? []);
    setSelectedId(null);
    setEditingId(null);
    setMenuOpen(false);
    setStickerPickerOpen(false);
    setShapePickerOpen(false);
    setSignatureOpen(false);
    setUndoStack([]);
    setRedoStack([]);
    resolvedRef.current = false;
  }, [id]);

  const handleRedo = () => {
    const entry = redoStack[redoStack.length - 1];
    if (!entry) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (entry.kind === 'pk') {
      pencilRef.current?.redo();
      setRedoStack((prev) => prev.slice(0, -1));
      setUndoStack((prev) => [...prev, { kind: 'pk' }]);
    } else {
      const current = snapshotRef.current;
      applySnapshot(entry.snapshot);
      setRedoStack((prev) => prev.slice(0, -1));
      setUndoStack((prev) => [...prev, { kind: 'js', snapshot: current }]);
    }
  };

  const frameSize = useMemo(() => {
    if (!aspect || previewSize.w === 0 || previewSize.h === 0) return null;
    const parentAspect = previewSize.w / previewSize.h;
    if (aspect > parentAspect) {
      // Wider than container → fit to width
      return { width: previewSize.w, height: previewSize.w / aspect };
    }
    // Taller than container → fit to height
    return { width: previewSize.h * aspect, height: previewSize.h };
  }, [aspect, previewSize]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!file) return;
      if (kind === 'image') {
        RNImage.getSize(
          file.uri,
          (w, h) => !cancelled && w > 0 && h > 0 && setAspect(w / h),
          () => {},
        );
      } else if (kind === 'pdf') {
        const a = await getPdfAspect(file.uri);
        if (!cancelled && a) setAspect(a);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file, kind]);

  const handleMenuSelect = (key: string) => {
    Haptics.selectionAsync();
    setMenuOpen(false);
    if (key === 'text') {
      pushJsHistory();
      const id = newId();
      const offset = (texts.length % 8) * 18;
      setTexts((prev) => [
        ...prev,
        { id, x: 40 + offset, y: 40 + offset, width: DEFAULT_TEXT_WIDTH, text: '' },
      ]);
      setEditingId(id);
    } else if (key === 'sticker') {
      setStickerPickerOpen(true);
    } else if (key === 'shape') {
      setShapePickerOpen(true);
    } else if (key === 'signature') {
      setSignatureOpen(true);
    }
  };

  const addSticker = (emoji: string) => {
    pushJsHistory();
    const id = newId();
    const offset = (stickers.length % 8) * 18;
    setStickers((prev) => [
      ...prev,
      { id, emoji, x: 40 + offset, y: 40 + offset, width: 56, height: 56 },
    ]);
    setStickerPickerOpen(false);
    setSelectedId(id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const addShape = (shape: ShapeKind) => {
    pushJsHistory();
    const id = newId();
    const offset = (shapes.length % 8) * 18;
    const defaults: Record<ShapeKind, { w: number; h: number }> = {
      rect: { w: 120, h: 80 },
      circle: { w: 100, h: 100 },
      line: { w: 140, h: 4 },
    };
    const d = defaults[shape];
    setShapes((prev) => [
      ...prev,
      {
        id,
        shape,
        color: system.primaryBrand.base,
        x: 40 + offset,
        y: 40 + offset,
        width: d.w,
        height: d.h,
      },
    ]);
    setShapePickerOpen(false);
    setSelectedId(id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const addSignature = (png: string, w: number, h: number) => {
    pushJsHistory();
    const id = newId();
    const offset = (signatures.length % 8) * 18;
    const initW = 200;
    const aspectRatio = w > 0 ? h / w : 0.5;
    setSignatures((prev) => [
      ...prev,
      {
        id,
        png,
        x: 40 + offset,
        y: 40 + offset,
        width: initW,
        height: initW * aspectRatio,
      },
    ]);
    setSelectedId(id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const moveAnnotation = useCallback(
    (
      id: string,
      x: number,
      y: number,
      setter: Dispatch<SetStateAction<any[]>>,
    ) => {
      setter((prev: any[]) => prev.map((a) => (a.id === id ? { ...a, x, y } : a)));
    },
    [],
  );

  const patchAnnotation = useCallback(
    (
      id: string,
      patch: BoxPatch,
      setter: Dispatch<SetStateAction<any[]>>,
    ) => {
      setter((prev: any[]) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    },
    [],
  );

  const updateText = (id: string, text: string) => {
    setTexts((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));
  };

  const commitText = (id: string) => {
    setEditingId(null);
    // Drop empties
    setTexts((prev) => prev.filter((t) => t.id !== id || t.text.trim().length > 0));
    // TextInput stole first-responder; bring the PK tool picker back.
    setTimeout(() => pencilRef.current?.showToolPicker?.(), 50);
  };

  const moveText = useCallback((id: string, x: number, y: number) => {
    setTexts((prev) => prev.map((t) => (t.id === id ? { ...t, x, y } : t)));
  }, []);

  const resizeText = useCallback(
    (id: string, patch: { x?: number; y?: number; width?: number }) => {
      setTexts((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    [],
  );

  if (!file) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.missing}>File not found.</Text>
        <Pressable onPress={() => router.back()} style={styles.missingBtn}>
          <Text style={styles.missingBtnText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={handleCancel} hitSlop={8} style={styles.headerBtn}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {file.name}
        </Text>
        <View style={styles.headerRight}>
          {IS_IOS && HAS_PENCIL_KIT ? (
            <>
              <Pressable
                onPress={handleUndo}
                hitSlop={8}
                disabled={undoStack.length === 0}
                style={[styles.historyBtn, undoStack.length === 0 && styles.historyBtnDisabled]}
                accessibilityLabel="Undo"
              >
                <MaterialCommunityIcons
                  name="undo-variant"
                  size={18}
                  color={undoStack.length === 0 ? system.text.disabled : system.text.secondary}
                />
              </Pressable>
              <Pressable
                onPress={handleRedo}
                hitSlop={8}
                disabled={redoStack.length === 0}
                style={[styles.historyBtn, redoStack.length === 0 && styles.historyBtnDisabled]}
                accessibilityLabel="Redo"
              >
                <MaterialCommunityIcons
                  name="redo-variant"
                  size={18}
                  color={redoStack.length === 0 ? system.text.disabled : system.text.secondary}
                />
              </Pressable>
            </>
          ) : null}
          <Pressable onPress={handleDone} hitSlop={8}>
            <Text style={styles.save}>Done</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.preview}>
        <View
          style={styles.docArea}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            const innerW = width - 32;
            const innerH = height - 32;
            if (innerW !== previewSize.w || innerH !== previewSize.h) {
              setPreviewSize({ w: innerW, h: innerH });
            }
          }}
        >
          <View
            ref={docFrameRef}
            collapsable={false}
            style={[
              styles.docFrame,
              frameSize ?? { flex: 1, alignSelf: 'stretch' },
            ]}
          >
            <PreviewInner kind={kind!} uri={file.uri} name={file.name} />

            {IS_IOS && HAS_PENCIL_KIT ? (
              <PencilKitMarkup
                ref={pencilRef}
                style={StyleSheet.absoluteFill as object}
                initialDrawing={file.pencilKitData}
                accessoryItemEnabled
                onAccessoryItemTapped={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setMenuOpen((v) => !v);
                }}
                onBeginDrawing={() => {
                  setSelectedId(null);
                  setUndoStack((prev) => [...prev, { kind: 'pk' }]);
                  setRedoStack([]);
                }}
              />
            ) : null}
            {editingId ? (
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={() => Keyboard.dismiss()}
              />
            ) : null}

            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
              {texts.map((t) => (
                <TextBox
                  key={t.id}
                  annotation={t}
                  editing={editingId === t.id}
                  onChangeText={(v) => updateText(t.id, v)}
                  onStartEdit={() => setEditingId(t.id)}
                  onCommit={() => commitText(t.id)}
                  onMove={moveText}
                  onResize={resizeText}
                  onMoveBegin={pushJsHistory}
                  onResizeBegin={pushJsHistory}
                />
              ))}
              {stickers.map((s) => (
                <MarkupBox
                  key={s.id}
                  x={s.x}
                  y={s.y}
                  width={s.width}
                  height={s.height}
                  minWidth={32}
                  minHeight={32}
                  selected={selectedId === s.id}
                  resizeMode="aspect"
                  onMove={(x, y) => moveAnnotation(s.id, x, y, setStickers as any)}
                  onResize={(p) => patchAnnotation(s.id, p, setStickers as any)}
                  onSelect={() => setSelectedId((cur) => (cur === s.id ? null : s.id))}
                  onMoveBegin={pushJsHistory}
                  onResizeBegin={pushJsHistory}
                >
                  <View style={styles.stickerFill}>
                    <Text style={{ fontSize: Math.min(s.width, s.height) * 0.8 }}>
                      {s.emoji}
                    </Text>
                  </View>
                </MarkupBox>
              ))}
              {shapes.map((s) => (
                <MarkupBox
                  key={s.id}
                  x={s.x}
                  y={s.y}
                  width={s.width}
                  height={s.height}
                  minWidth={s.shape === 'line' ? 40 : 40}
                  minHeight={s.shape === 'line' ? 2 : 40}
                  selected={selectedId === s.id}
                  onMove={(x, y) => moveAnnotation(s.id, x, y, setShapes as any)}
                  onResize={(p) => patchAnnotation(s.id, p, setShapes as any)}
                  onSelect={() => setSelectedId((cur) => (cur === s.id ? null : s.id))}
                  onMoveBegin={pushJsHistory}
                  onResizeBegin={pushJsHistory}
                >
                  <ShapeContent shape={s.shape} color={s.color} />
                </MarkupBox>
              ))}
              {signatures.map((s) => (
                <MarkupBox
                  key={s.id}
                  x={s.x}
                  y={s.y}
                  width={s.width}
                  height={s.height}
                  minWidth={80}
                  minHeight={40}
                  selected={selectedId === s.id}
                  resizeMode="aspect"
                  onMove={(x, y) => moveAnnotation(s.id, x, y, setSignatures as any)}
                  onResize={(p) => patchAnnotation(s.id, p, setSignatures as any)}
                  onSelect={() => setSelectedId((cur) => (cur === s.id ? null : s.id))}
                  onMoveBegin={pushJsHistory}
                  onResizeBegin={pushJsHistory}
                >
                  <Image
                    source={{ uri: s.png }}
                    style={StyleSheet.absoluteFill}
                    contentFit="contain"
                  />
                </MarkupBox>
              ))}
              {selectedShape ? (
                <ColorBar
                  shape={selectedShape}
                  onChange={(color) => {
                    pushJsHistory();
                    setShapes((prev) =>
                      prev.map((sh) => (sh.id === selectedShape.id ? { ...sh, color } : sh)),
                    );
                  }}
                />
              ) : null}
            </View>
          </View>
        </View>
        {/* Reserve space so the floating PKToolPicker doesn't cover the doc. */}
        {IS_IOS && HAS_PENCIL_KIT ? (
          <View style={{ height: insets.bottom + 100 }} pointerEvents="none" />
        ) : null}
      </View>

      {menuOpen ? (
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)}>
          <View
            style={[
              styles.menuAnchor,
              { bottom: insets.bottom + 96, right: 12 },
            ]}
            pointerEvents="box-none"
          >
            <AddMenu onSelect={handleMenuSelect} />
          </View>
        </Pressable>
      ) : null}

      <StickerPicker
        visible={stickerPickerOpen}
        onCancel={() => setStickerPickerOpen(false)}
        onPick={addSticker}
      />
      <ShapePicker
        visible={shapePickerOpen}
        onCancel={() => setShapePickerOpen(false)}
        onPick={addShape}
      />
      <SignatureModal
        visible={signatureOpen}
        onCancel={() => setSignatureOpen(false)}
        onSave={(png, w, h) => {
          addSignature(png, w, h);
          setSignatureOpen(false);
        }}
      />

      {IS_IOS ? (
        <InputAccessoryView nativeID={TEXT_INPUT_ACCESSORY_ID}>
          <View style={styles.inputAccessory}>
            <Pressable onPress={() => Keyboard.dismiss()} hitSlop={8}>
              <Text style={styles.inputAccessoryDone}>Done</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
}

const MENU_ITEMS = [
  { key: 'sticker', label: 'Add Sticker', icon: 'sticker-outline' as const },
  { key: 'text', label: 'Add Text', icon: 'format-text' as const },
  { key: 'signature', label: 'Add Signature', icon: 'draw-pen' as const },
  { key: 'shape', label: 'Add Shape', icon: 'shape-outline' as const },
];

function TextBox({
  annotation,
  editing,
  onChangeText,
  onStartEdit,
  onCommit,
  onMove,
  onResize,
  onMoveBegin,
  onResizeBegin,
}: {
  annotation: TextAnnotation;
  editing: boolean;
  onChangeText: (v: string) => void;
  onStartEdit: () => void;
  onCommit: () => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, patch: { x?: number; y?: number; width?: number }) => void;
  onMoveBegin?: () => void;
  onResizeBegin?: () => void;
}) {
  const posRef = useRef({ x: annotation.x, y: annotation.y });
  const dragStartRef = useRef({ x: 0, y: 0 });
  const didDragRef = useRef(false);

  const appear = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    posRef.current = { x: annotation.x, y: annotation.y };
  }, [annotation.x, annotation.y]);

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

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gs) =>
          Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,
        onPanResponderGrant: () => {
          didDragRef.current = true;
          dragStartRef.current = { ...posRef.current };
          onMoveBegin?.();
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          animateLift(1);
        },
        onPanResponderMove: (_, gs) => {
          onMove(
            annotation.id,
            dragStartRef.current.x + gs.dx,
            dragStartRef.current.y + gs.dy,
          );
        },
        onPanResponderRelease: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          animateLift(0);
          setTimeout(() => {
            didDragRef.current = false;
          }, 50);
        },
        onPanResponderTerminate: () => {
          animateLift(0);
        },
      }),
    [annotation.id, onMove, animateLift],
  );

  if (editing) {
    return (
      <View
        style={[
          styles.textBox,
          styles.textBoxSelected,
          { left: annotation.x, top: annotation.y, width: annotation.width },
        ]}
      >
        <TextInput
          autoFocus
          value={annotation.text}
          onChangeText={onChangeText}
          onBlur={onCommit}
          multiline
          placeholder="Type text"
          placeholderTextColor="rgba(60,60,67,0.5)"
          style={styles.textBoxInput}
          inputAccessoryViewID={IS_IOS ? TEXT_INPUT_ACCESSORY_ID : undefined}
        />
        <LollipopHandles annotation={annotation} onResize={onResize} onResizeBegin={onResizeBegin} />
      </View>
    );
  }
  if (!annotation.text.trim()) return null;
  const scale = Animated.multiply(
    appear.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
    lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }),
  );
  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.textBox,
        styles.textBoxCommitted,
        {
          left: annotation.x,
          top: annotation.y,
          width: annotation.width,
          opacity: appear,
          transform: [{ scale }],
          shadowOpacity: lift.interpolate({ inputRange: [0, 1], outputRange: [0, 0.25] }),
        },
      ]}
    >
      <Pressable
        onPress={() => {
          if (didDragRef.current) return;
          Haptics.selectionAsync();
          onStartEdit();
        }}
      >
        <Text style={styles.textBoxLabel}>{annotation.text}</Text>
      </Pressable>
    </Animated.View>
  );
}

function LollipopHandles({
  annotation,
  onResize,
  onResizeBegin,
}: {
  annotation: TextAnnotation;
  onResize: (id: string, patch: { x?: number; y?: number; width?: number }) => void;
  onResizeBegin?: () => void;
}) {
  return (
    <>
      <ResizeHandle
        style={styles.handleTL}
        annotation={annotation}
        onResize={onResize}
        onResizeBegin={onResizeBegin}
        corner="left"
      />
      <ResizeHandle
        style={styles.handleTR}
        annotation={annotation}
        onResize={onResize}
        onResizeBegin={onResizeBegin}
        corner="right"
      />
      <ResizeHandle
        style={styles.handleBL}
        annotation={annotation}
        onResize={onResize}
        onResizeBegin={onResizeBegin}
        corner="left"
      />
      <ResizeHandle
        style={styles.handleBR}
        annotation={annotation}
        onResize={onResize}
        onResizeBegin={onResizeBegin}
        corner="right"
      />
    </>
  );
}

function ResizeHandle({
  style,
  annotation,
  onResize,
  onResizeBegin,
  corner,
}: {
  style: any;
  annotation: TextAnnotation;
  onResize: (id: string, patch: { x?: number; y?: number; width?: number }) => void;
  onResizeBegin?: () => void;
  corner: 'left' | 'right';
}) {
  const annRef = useRef(annotation);
  useEffect(() => {
    annRef.current = annotation;
  }, [annotation]);
  const startRef = useRef({ x: 0, width: 0 });
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          startRef.current = { x: annRef.current.x, width: annRef.current.width };
          onResizeBegin?.();
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
        onPanResponderMove: (_, gs) => {
          const id = annRef.current.id;
          if (corner === 'right') {
            const next = clamp(startRef.current.width + gs.dx, MIN_TEXT_WIDTH, MAX_TEXT_WIDTH);
            onResize(id, { width: next });
          } else {
            const rawWidth = startRef.current.width - gs.dx;
            const next = clamp(rawWidth, MIN_TEXT_WIDTH, MAX_TEXT_WIDTH);
            const actualDx = startRef.current.width - next;
            onResize(id, { width: next, x: startRef.current.x + actualDx });
          }
        },
        onPanResponderRelease: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      }),
    [corner, onResize],
  );
  return <View {...panResponder.panHandlers} style={[styles.handle, style]} hitSlop={8} />;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function ColorBar({
  shape,
  onChange,
}: {
  shape: ShapeAnnotation;
  onChange: (color: string) => void;
}) {
  const barWidth = SHAPE_COLORS.length * 32 + 16;
  const x = shape.x + shape.width / 2 - barWidth / 2;
  const y = shape.y - 48;
  return (
    <View style={[styles.colorBar, { left: x, top: y, width: barWidth }]} pointerEvents="box-none">
      {SHAPE_COLORS.map((c) => (
        <Pressable
          key={c}
          onPress={() => {
            Haptics.selectionAsync();
            onChange(c);
          }}
          hitSlop={6}
          style={[
            styles.colorDot,
            { backgroundColor: c },
            shape.color === c && styles.colorDotSelected,
          ]}
        />
      ))}
    </View>
  );
}

function ShapeContent({ shape, color }: { shape: ShapeKind; color: string }) {
  if (shape === 'rect') {
    return (
      <Svg width="100%" height="100%">
        <Rect
          x="1.5"
          y="1.5"
          width="98%"
          height="98%"
          stroke={color}
          strokeWidth={3}
          fill="none"
          rx={4}
        />
      </Svg>
    );
  }
  if (shape === 'circle') {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Circle cx="50" cy="50" r="47" stroke={color} strokeWidth={3} fill="none" />
      </Svg>
    );
  }
  // line
  return (
    <Svg width="100%" height="100%" preserveAspectRatio="none">
      <Line x1="0" y1="50%" x2="100%" y2="50%" stroke={color} strokeWidth={3} />
    </Svg>
  );
}

function StickerPicker({
  visible,
  onCancel,
  onPick,
}: {
  visible: boolean;
  onCancel: () => void;
  onPick: (emoji: string) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.pickerBackdrop} onPress={onCancel}>
        <Pressable style={styles.pickerCard} onPress={() => {}}>
          <Text style={styles.pickerTitle}>Add Sticker</Text>
          <View style={styles.stickerGrid}>
            {STICKER_EMOJIS.map((e) => (
              <Pressable
                key={e}
                onPress={() => {
                  Haptics.selectionAsync();
                  onPick(e);
                }}
                style={({ pressed }) => [styles.stickerCell, pressed && styles.stickerCellPressed]}
              >
                <Text style={styles.stickerCellText}>{e}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ShapePicker({
  visible,
  onCancel,
  onPick,
}: {
  visible: boolean;
  onCancel: () => void;
  onPick: (shape: ShapeKind) => void;
}) {
  const items: { kind: ShapeKind; icon: ComponentProps<typeof MaterialCommunityIcons>['name'] }[] = [
    { kind: 'rect', icon: 'rectangle-outline' },
    { kind: 'circle', icon: 'circle-outline' },
    { kind: 'line', icon: 'minus' },
  ];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.pickerBackdrop} onPress={onCancel}>
        <Pressable style={styles.pickerCard} onPress={() => {}}>
          <Text style={styles.pickerTitle}>Add Shape</Text>
          <View style={styles.shapeRow}>
            {items.map((it) => (
              <Pressable
                key={it.kind}
                onPress={() => {
                  Haptics.selectionAsync();
                  onPick(it.kind);
                }}
                style={({ pressed }) => [styles.shapeCell, pressed && styles.stickerCellPressed]}
              >
                <MaterialCommunityIcons
                  name={it.icon}
                  size={40}
                  color={system.text.primary}
                />
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function AddMenu({ onSelect }: { onSelect: (key: string) => void }) {
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(appear, {
      toValue: 1,
      friction: 8,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [appear]);
  return (
    <Animated.View
      style={{
        opacity: appear,
        transform: [
          { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
        ],
      }}
    >
      <BlurView intensity={70} tint="light" style={styles.menu}>
        <View style={styles.menuHeader}>
          <Text style={styles.menuHeaderText}>Add to markup</Text>
        </View>
        {MENU_ITEMS.map((item, i) => (
          <Pressable
            key={item.key}
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => [
              styles.menuRow,
              i < MENU_ITEMS.length - 1 && styles.menuRowDivider,
              pressed && styles.menuRowPressed,
            ]}
          >
            <Text style={styles.menuRowLabel}>{item.label}</Text>
            <MaterialCommunityIcons name={item.icon} size={22} color={system.text.primary} />
          </Pressable>
        ))}
      </BlurView>
    </Animated.View>
  );
}

/**
 * Read the PDF's first MediaBox entry to get the natural page aspect ratio.
 * MediaBox is `[x1 y1 x2 y2]` in PDF points. The header is ASCII even in PDFs
 * with binary streams, so decoding the first ~32KB via atob is enough.
 */
async function getPdfAspect(uri: string): Promise<number | null> {
  try {
    const b64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const slice = b64.slice(0, Math.min(b64.length, 48000));
    const padded = slice.padEnd(Math.ceil(slice.length / 4) * 4, '=');
    const binary = globalThis.atob(padded);
    const m = binary.match(
      /\/MediaBox\s*\[\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*\]/,
    );
    if (!m) return null;
    const w = parseFloat(m[3]) - parseFloat(m[1]);
    const h = parseFloat(m[4]) - parseFloat(m[2]);
    if (w > 0 && h > 0) return w / h;
    return null;
  } catch {
    return null;
  }
}

function PreviewInner({ kind, uri, name }: { kind: FileKind; uri: string; name: string }) {
  if (kind === 'image') {
    return <Image source={{ uri }} style={styles.previewContent} contentFit="contain" transition={120} />;
  }
  if (kind === 'pdf') {
    return (
      <Pdf
        source={{ uri, cache: false }}
        style={styles.previewContent}
        trustAllCerts={false}
        fitPolicy={2}
        spacing={0}
        enablePaging
        singlePage
      />
    );
  }
  return (
    <View style={[styles.previewContent, styles.fallback]}>
      <MaterialCommunityIcons name="file-document-outline" size={96} color={system.text.tertiary} />
      <Text style={styles.fallbackName}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: system.surface.primary,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: system.surface.primary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: system.greys.borderMuted,
  },
  headerBtn: { minWidth: 60 },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 60,
    justifyContent: 'flex-end',
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: system.greys.baseMuted,
  },
  historyBtnDisabled: {
    opacity: 0.5,
  },
  headerTitle: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
    textAlign: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  cancel: { ...typography.body, color: system.primaryBrand.base },
  save: { ...typography.bodyEmphasized, color: system.primaryBrand.base, textAlign: 'right' },
  preview: {
    flex: 1,
    backgroundColor: system.surface.secondary ?? '#F2F2F7',
  },
  docArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  docFrame: {
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: system.greys.borderMuted,
  },
  previewContent: {
    flex: 1,
    width: '100%',
  },
  fallback: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  fallbackName: { ...typography.subheadline, color: system.text.primary, textAlign: 'center' },
  missing: { ...typography.body, color: system.text.primary, textAlign: 'center', marginTop: 40 },
  missingBtn: { alignSelf: 'center', marginTop: 12, padding: 12 },
  missingBtnText: { ...typography.bodyEmphasized, color: system.primaryBrand.base },
  menuAnchor: {
    position: 'absolute',
    width: 260,
  },
  menu: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
  },
  menuHeader: {
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60,60,67,0.29)',
  },
  menuHeaderText: {
    ...typography.footnote,
    color: system.text.secondary,
    fontWeight: '500',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 50,
  },
  menuRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60,60,67,0.29)',
  },
  menuRowPressed: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  menuRowLabel: {
    ...typography.body,
    color: system.text.primary,
  },
  textBox: {
    position: 'absolute',
    minWidth: 80,
    maxWidth: 260,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  textBoxInput: {
    ...typography.body,
    color: system.text.primary,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: system.primaryBrand.base,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    minHeight: 30,
  },
  textBoxCommitted: {
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },
  textBoxSelected: {
    borderWidth: 1,
    borderColor: system.primaryBrand.base,
    borderStyle: 'dashed',
    borderRadius: 6,
  },
  handle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: system.primaryBrand.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
  handleTL: { top: -6, left: -6 },
  handleTR: { top: -6, right: -6 },
  handleBL: { bottom: -6, left: -6 },
  handleBR: { bottom: -6, right: -6 },
  stickerFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  pickerCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: system.surface.primary,
    borderRadius: 14,
    padding: 20,
    gap: 16,
  },
  pickerTitle: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
    textAlign: 'center',
  },
  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  stickerCell: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: system.greys.baseMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickerCellPressed: {
    backgroundColor: system.greys.base,
  },
  stickerCellText: { fontSize: 32 },
  shapeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  shapeCell: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: system.greys.baseMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputAccessory: {
    height: 44,
    backgroundColor: system.greys.baseMuted,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: system.greys.borderMuted,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inputAccessoryDone: {
    ...typography.bodyEmphasized,
    color: system.primaryBrand.base,
  },
  colorBar: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  colorDotSelected: {
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
  },
  textBoxLabel: {
    ...typography.body,
    color: system.text.primary,
    fontWeight: '600',
  },
});
