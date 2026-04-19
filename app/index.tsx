import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { system } from '@/src/theme/colors';
import { radius, spacing, typography } from '@/src/theme/typography';
import { Chip } from '@/src/components/ds/Chip';
import { TaskCard } from '@/src/components/ds/TaskCard';
import { FieldLabel } from '@/src/components/ds/FieldLabel';
import { MultiSelectField } from '@/src/components/ds/MultiSelectField';
import { PrimaryButton } from '@/src/components/ds/PrimaryButton';
import { Header } from '@/src/components/ds/Header';
import { RouteIcon } from '@/src/components/icons/RouteIcon';
import { ColdPermitIcon } from '@/src/components/icons/ColdPermitIcon';
import { useHasPlan } from '@/src/state/plan';

type ChipItem = { id: string; label: string; icon?: React.ReactNode };

export default function PermitDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const hasPlan = useHasPlan();

  const [hazards, setHazards] = useState<ChipItem[]>([
    { id: 'vibration', label: 'Vibration' },
    { id: 'visibility', label: 'Poor Visibility' },
  ]);

  const [controls, setControls] = useState<ChipItem[]>([
    { id: 'fall-arrest', label: 'Fall Arrest System' },
    { id: 'scaffolding', label: 'Scaffolding' },
  ]);

  const [ppe, setPpe] = useState<ChipItem[]>([
    {
      id: 'hardhat',
      label: 'Hard hat',
      icon: <MaterialCommunityIcons name="hard-hat" size={24} color={system.text.tertiary} />,
    },
    {
      id: 'gloves',
      label: 'Safety gloves',
      icon: <MaterialCommunityIcons name="hand-front-right-outline" size={24} color={system.text.tertiary} />,
    },
    {
      id: 'glasses',
      label: 'Eye Protection',
      icon: <MaterialCommunityIcons name="glasses" size={24} color={system.text.tertiary} />,
    },
    {
      id: 'boots',
      label: 'Gumboots',
      icon: <MaterialCommunityIcons name="shoe-print" size={24} color={system.text.tertiary} />,
    },
  ]);

  const removeFrom =
    (setter: React.Dispatch<React.SetStateAction<ChipItem[]>>) => (id: string) =>
      setter((prev) => prev.filter((c) => c.id !== id));

  return (
    <View style={styles.root}>
      <View style={styles.headerBlock}>
        <Header stage={{ stageNumber: 1, stageName: 'Raise' }} />

        {/* Title row — white bg, title + trailing route icon */}
        <View style={styles.titleBar}>
          <View style={styles.titleCol}>
            <Text style={styles.title}>OP - Open Valve Permit</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaId}>1000-CWP-000010</Text>
              <View style={styles.coldPill}>
                <ColdPermitIcon size={16} />
                <Text style={styles.coldText}>Cold Work</Text>
              </View>
            </View>
          </View>
          <View style={styles.routeIconWrap}>
            <Pressable
              hitSlop={8}
              accessibilityLabel={hasPlan ? 'View permit route (plan uploaded)' : 'View permit route'}
              accessibilityRole="button"
              onPress={() => router.push('/map')}
              style={styles.routeIconBtn}
            >
              <RouteIcon size={24} />
              {hasPlan ? <View style={styles.routeDot} /> : null}
            </Pressable>
          </View>
        </View>

        {/* Divider under title bar */}
        <View style={styles.divider} />

        {/* Linked WO row */}
        <Pressable style={styles.linkedRow}>
          <View style={styles.linkedCol}>
            <Text style={styles.linkedTitle}>80781 - Repair pump</Text>
            <Text style={styles.linkedSub}>1301 - Open Valve</Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={system.text.tertiary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          { paddingBottom: insets.bottom + 80 + spacing.lg },
        ]}
      >
        <TaskCard>
          <FieldLabel
            label="Hazards"
            required
            leadingIcon={
              <MaterialCommunityIcons name="alert-circle-outline" size={24} color={system.primaryBrand.base} />
            }
          />
          <MultiSelectField>
            {hazards.map((h) => (
              <Chip key={h.id} label={h.label} onDismiss={() => removeFrom(setHazards)(h.id)} />
            ))}
          </MultiSelectField>
        </TaskCard>

        <TaskCard>
          <FieldLabel
            label="Common Control Measures"
            required
            leadingIcon={
              <MaterialCommunityIcons name="tune-vertical" size={24} color={system.primaryBrand.base} />
            }
          />
          <MultiSelectField>
            {controls.map((c) => (
              <Chip key={c.id} label={c.label} onDismiss={() => removeFrom(setControls)(c.id)} />
            ))}
          </MultiSelectField>
        </TaskCard>

        <TaskCard>
          <FieldLabel
            label="Add Evidence (Max Size 10 MB)"
            leadingIcon={
              <MaterialCommunityIcons name="paperclip" size={24} color={system.primaryBrand.base} />
            }
            trailingAction={
              <Pressable
                accessibilityLabel="Add evidence"
                accessibilityRole="button"
                style={styles.addBtn}
              >
                <Ionicons name="add" size={20} color={system.primaryBrand.onBase} />
              </Pressable>
            }
          />
        </TaskCard>

        <TaskCard>
          <FieldLabel
            label="PPE Required"
            required
            leadingIcon={
              <MaterialCommunityIcons name="hand-front-right" size={24} color={system.primaryBrand.base} />
            }
          />
          <MultiSelectField>
            {ppe.map((p) => (
              <Chip
                key={p.id}
                label={p.label}
                leadingIcon={p.icon}
                onDismiss={() => removeFrom(setPpe)(p.id)}
              />
            ))}
          </MultiSelectField>
        </TaskCard>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.sm }]}>
        <PrimaryButton label="Take Action" onPress={() => {}} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: system.surface.secondary },
  headerBlock: {
    backgroundColor: system.surface.primary,
    // Shadow: 0 4 4 0 #F0F0F0 (iOS + Android fallback)
    shadowColor: '#F0F0F0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 3,
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingVertical: spacing.lg,
    backgroundColor: system.surface.primary,
  },
  titleCol: { flex: 1, gap: 4 },
  title: { ...typography.headline, color: system.text.primary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaId: { ...typography.footnote, color: system.text.tertiary },
  coldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(139,144,156,0.25)',
  },
  coldText: {
    ...typography.footnote,
    color: system.text.tertiary,
  },
  routeIconWrap: {
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeIconBtn: {
    position: 'relative',
  },
  routeDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: system.success.base,
    borderWidth: 1.5,
    borderColor: system.surface.primary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: system.greys.borderMuted,
  },
  linkedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 20,
    paddingVertical: spacing.sm,
    backgroundColor: system.surface.primary,
    borderBottomWidth: 1,
    borderBottomColor: system.greys.borderMuted,
  },
  linkedCol: { flex: 1, gap: 4 },
  linkedTitle: {
    ...typography.footnoteEmphasized,
    color: system.text.primary,
  },
  linkedSub: {
    ...typography.caption1,
    color: system.text.tertiary,
  },
  scrollBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  addBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: system.primaryBrand.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: system.surface.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: system.greys.borderMuted,
  },
});
