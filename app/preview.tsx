import { useMemo, useRef, useState } from 'react';
import { Dimensions, FlatList, Platform, Pressable, StyleSheet, Text, View, ViewToken } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { WebView } from 'react-native-webview';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { usePlanFiles } from '@/src/state/plan';
import { classifyFile, FileKind } from '@/src/components/icons/FileTypeIcon';

const { width: SCREEN_W } = Dimensions.get('window');

export default function PreviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ index?: string }>();
  const allFiles = usePlanFiles();
  const files = useMemo(() => allFiles.filter((f) => !f.draft), [allFiles]);
  const listRef = useRef<FlatList<(typeof files)[number]>>(null);

  const initialIndex = Math.max(0, Math.min(files.length - 1, Number(params.index ?? 0)));
  const [current, setCurrent] = useState(initialIndex);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems[0];
    if (first?.index != null) setCurrent(first.index);
  }).current;
  const viewabilityConfig = useMemo(() => ({ itemVisiblePercentThreshold: 60 }), []);

  const goTo = (i: number) => {
    const clamped = Math.max(0, Math.min(files.length - 1, i));
    listRef.current?.scrollToIndex({ index: clamped, animated: true });
    setCurrent(clamped);
  };

  if (files.length === 0) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom }]}>
        <Text style={styles.emptyText}>No files uploaded.</Text>
        <Pressable onPress={() => router.back()} style={styles.closeInline}>
          <Text style={styles.closeInlineText}>Close</Text>
        </Pressable>
      </View>
    );
  }

  const file = files[current];

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top, height: insets.top + 44 }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close preview"
        >
          <Ionicons name="close" size={26} color={system.surface.primary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {file.name}
          </Text>
          <Text style={styles.headerCounter}>
            {current + 1} / {files.length}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push(`/annotate?id=${file.id}`)}
          hitSlop={8}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Edit annotations"
        >
          <MaterialCommunityIcons name="pencil" size={22} color={system.surface.primary} />
        </Pressable>
      </View>

      {/* Slideshow */}
      <FlatList
        ref={listRef}
        data={files}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialIndex}
        getItemLayout={(_, index) => ({ length: SCREEN_W, offset: SCREEN_W * index, index })}
        onScrollToIndexFailed={() => {}}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => (
          <PreviewPage
            kind={item.annotatedImageUri ? 'image' : classifyFile(item)}
            uri={item.annotatedImageUri ?? item.uri}
            name={item.name}
          />
        )}
      />

      {/* Nav buttons */}
      <View style={[styles.navBar, { bottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => goTo(current - 1)}
          disabled={current === 0}
          style={[styles.navBtn, current === 0 && styles.navBtnDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Previous file"
        >
          <Ionicons name="chevron-back" size={24} color={system.surface.primary} />
        </Pressable>
        <Pressable
          onPress={() => goTo(current + 1)}
          disabled={current === files.length - 1}
          style={[styles.navBtn, current === files.length - 1 && styles.navBtnDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Next file"
        >
          <Ionicons name="chevron-forward" size={24} color={system.surface.primary} />
        </Pressable>
      </View>
    </View>
  );
}

function PreviewPage({ kind, uri, name }: { kind: FileKind; uri: string; name: string }) {
  return (
    <View style={styles.page}>
      {kind === 'image' ? (
        <Image
          source={{ uri }}
          style={styles.pageContent}
          contentFit="contain"
          transition={120}
        />
      ) : kind === 'pdf' ? (
        <PdfPage uri={uri} style={styles.pageContent} />
      ) : (
        <View style={[styles.pageContent, styles.fallback]}>
          <MaterialCommunityIcons
            name={kind === 'dwg' ? 'file-cad' : 'file-document-outline'}
            size={128}
            color={system.surface.primary}
          />
          <Text style={styles.fallbackText} numberOfLines={2}>
            {name}
          </Text>
          {Platform.OS === 'android' && kind === 'dwg' ? (
            <Text style={styles.fallbackHint}>CAD files can't be previewed inline.</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

function PdfPage({ uri, style }: { uri: string; style: any }) {
  const baseUrl = uri.replace(/\/[^/]+$/, '/');
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>html,body{margin:0;padding:0;height:100%;background:#000}embed,iframe{width:100%;height:100%;border:0}</style></head><body><embed src="${encodeURI(uri)}" type="application/pdf"/></body></html>`;
  return (
    <WebView
      source={Platform.OS === 'ios' ? { html, baseUrl } : { uri }}
      style={style}
      originWhitelist={['*']}
      allowFileAccess
      allowFileAccessFromFileURLs
      allowUniversalAccessFromFileURLs
      scalesPageToFit
      javaScriptEnabled
      startInLoadingState
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  close: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeSpacer: { width: 36 },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.bodyEmphasized,
    color: system.surface.primary,
  },
  headerCounter: {
    ...typography.caption1,
    color: 'rgba(255,255,255,0.7)',
  },
  page: {
    width: SCREEN_W,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageContent: {
    width: SCREEN_W,
    flex: 1,
    backgroundColor: '#000',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 32,
  },
  fallbackText: {
    ...typography.bodyEmphasized,
    color: system.surface.primary,
    textAlign: 'center',
  },
  fallbackHint: {
    ...typography.footnote,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  navBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.25,
  },
  emptyText: {
    ...typography.body,
    color: system.text.primary,
    textAlign: 'center',
    marginTop: 40,
  },
  closeInline: {
    alignSelf: 'center',
    marginTop: 12,
    padding: 12,
  },
  closeInlineText: {
    ...typography.bodyEmphasized,
    color: system.primaryBrand.base,
  },
});
