import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { MapHeader } from '@/src/components/ds/MapHeader';
import { MapRadiusPill } from '@/src/components/ds/MapRadiusPill';
import { EquipmentMarker } from '@/src/components/ds/EquipmentMarker';
import { EquipmentBottomSheet } from '@/src/components/ds/EquipmentBottomSheet';
import { DashedUploadCard } from '@/src/components/ds/DashedUploadCard';
import { AttachmentListItem } from '@/src/components/ds/AttachmentListItem';
import { planStore, usePlanFiles } from '@/src/state/plan';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

type EquipmentPin = {
  id: string;
  label: string;
  count: number;
  latitude: number;
  longitude: number;
};

const EQUIPMENT: EquipmentPin[] = [
  { id: 'eq-1', label: '90173214 - Bomba Grindex', count: 2, latitude: 37.80612, longitude: -122.27182 },
  { id: 'eq-2', label: 'Hydro Pump Titan ZY75', count: 2, latitude: 37.80456, longitude: -122.27048 },
  { id: 'eq-3', label: 'Plumbing - Restroom F', count: 2, latitude: 37.80372, longitude: -122.26988 },
];

const TABS = [
  { key: 'plan', label: 'Plan' },
  { key: 'map', label: 'Map view' },
];

const HEADER_HEIGHT = 44 + 36;

const RADIUS_OPTIONS = [5, 10, 15, 20] as const;
const MAP_CENTER = { latitude: 37.80512, longitude: -122.27082 };

// Convert a radius in miles to a matching region delta. 1° latitude ≈ 69 mi;
// showing a radius means the visible vertical extent is 2 × radius.
const milesToLatDelta = (miles: number) => (miles * 2) / 69;

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<'plan' | 'map'>('plan');
  const files = usePlanFiles();
  const mapRef = useRef<MapView>(null);
  const [radius, setRadius] = useState<number>(20);
  const [radiusMenuOpen, setRadiusMenuOpen] = useState(false);
  const [selectedPin, setSelectedPin] = useState<EquipmentPin | null>(null);

  const selectRadius = (mi: number) => {
    Haptics.selectionAsync();
    setRadius(mi);
    setRadiusMenuOpen(false);
    const delta = milesToLatDelta(mi);
    mapRef.current?.animateToRegion(
      {
        ...MAP_CENTER,
        latitudeDelta: delta,
        longitudeDelta: delta,
      },
      400,
    );
  };

  const pickAndAdd = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf', 'application/acad', 'application/octet-stream'],
      multiple: false,
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets.length > 0) {
      const a = result.assets[0];
      planStore.add({
        name: a.name,
        uri: a.uri,
        mimeType: a.mimeType ?? undefined,
        size: a.size ?? undefined,
        draft: true,
      });
      const latest = planStore.getAll()[planStore.getAll().length - 1];
      router.push(`/annotate?id=${latest.id}`);
    }
  };

  const committedFiles = useMemo(() => files.filter((f) => !f.draft), [files]);

  const topOffset = insets.top + HEADER_HEIGHT;

  return (
    <View style={styles.root}>
      {view === 'map' && (
        <>
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            provider={PROVIDER_DEFAULT}
            showsUserLocation
            showsMyLocationButton={false}
            initialRegion={{
              ...MAP_CENTER,
              latitudeDelta: milesToLatDelta(radius),
              longitudeDelta: milesToLatDelta(radius),
            }}
          >
            {EQUIPMENT.map((eq) => (
              <Marker
                key={eq.id}
                coordinate={{ latitude: eq.latitude, longitude: eq.longitude }}
                anchor={{ x: 0.5, y: 1 }}
                onPress={(e) => {
                  e.stopPropagation?.();
                  Haptics.selectionAsync();
                  setSelectedPin(eq);
                }}
              >
                <EquipmentMarker label={eq.label} count={eq.count} />
              </Marker>
            ))}
          </MapView>
          {radiusMenuOpen ? (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setRadiusMenuOpen(false)}
            />
          ) : null}
          <View style={[styles.radiusFloat, { top: topOffset + 16 }]}>
            <MapRadiusPill
              radius={`${radius} mi`}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setRadiusMenuOpen((v) => !v);
              }}
            />
            {radiusMenuOpen ? (
              <View style={styles.radiusMenu}>
                {RADIUS_OPTIONS.map((mi, i) => (
                  <Pressable
                    key={mi}
                    onPress={() => selectRadius(mi)}
                    style={({ pressed }) => [
                      styles.radiusItem,
                      i < RADIUS_OPTIONS.length - 1 && styles.radiusItemDivider,
                      pressed && styles.radiusItemPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.radiusItemLabel,
                        mi === radius && styles.radiusItemLabelActive,
                      ]}
                    >
                      {mi} mi
                    </Text>
                    {mi === radius ? (
                      <Ionicons name="checkmark" size={16} color={system.primaryBrand.base} />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </>
      )}

      {view === 'plan' && (
        <View
          style={[
            styles.planBody,
            { paddingTop: topOffset + 16, paddingBottom: insets.bottom + 16 },
          ]}
        >
          {committedFiles.length === 0 ? (
            <DashedUploadCard onPick={pickAndAdd} />
          ) : (
            <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
              {committedFiles.map((f, i) => (
                <AttachmentListItem
                  key={f.id}
                  file={f}
                  onPress={() => router.push(`/preview?index=${i}`)}
                  onRemove={() => planStore.remove(f.id)}
                />
              ))}
              <DashedUploadCard onPick={pickAndAdd} compact />
            </ScrollView>
          )}
        </View>
      )}

      <MapHeader
        onBack={() => router.back()}
        tabs={TABS}
        value={view}
        onChange={(key) => setView(key as 'plan' | 'map')}
      />

      <EquipmentBottomSheet
        equipment={selectedPin}
        onClose={() => setSelectedPin(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F2F2F2' },
  radiusFloat: {
    position: 'absolute',
    right: 16,
    alignItems: 'flex-end',
  },
  radiusMenu: {
    marginTop: 6,
    minWidth: 140,
    backgroundColor: system.surface.primary,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  radiusItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radiusItemDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: system.greys.borderMuted,
  },
  radiusItemPressed: {
    backgroundColor: system.greys.baseMuted,
  },
  radiusItemLabel: {
    ...typography.body,
    color: system.text.primary,
  },
  radiusItemLabelActive: {
    color: system.primaryBrand.base,
    fontWeight: '600',
  },
  planBody: {
    flex: 1,
    paddingHorizontal: 16,
  },
  list: {
    gap: 12,
    paddingBottom: 24,
  },
});
