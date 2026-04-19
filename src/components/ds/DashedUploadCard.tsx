import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { PrimaryButton } from './PrimaryButton';

export type DashedUploadCardProps = {
  onPick: () => void;
  /** When true, renders a compact "add more" card instead of the full empty state. */
  compact?: boolean;
};

/**
 * Dashed-border upload zone. Two layouts:
 * - default: full empty state with cloud icon + copy + primary button
 * - compact: short "+ Add another file" row (used when files already exist)
 */
export function DashedUploadCard({ onPick, compact }: DashedUploadCardProps) {
  if (compact) {
    return (
      <Pressable
        onPress={onPick}
        style={[styles.card, styles.cardCompact]}
        accessibilityRole="button"
        accessibilityLabel="Add another file"
      >
        <Ionicons name="add-circle-outline" size={22} color={system.primaryBrand.base} />
        <Text style={styles.compactText}>Add another file</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPick}
      style={[styles.card, styles.cardCentered]}
      accessibilityRole="button"
      accessibilityLabel="Upload drawing"
    >
      <Ionicons name="cloud-upload-outline" size={72} color="#8F93A3" />
      <View style={styles.copy}>
        <Text style={styles.title}>Tap to browse or upload</Text>
        <Text style={styles.subtitle}>Upload Images, PDFs, CAD</Text>
      </View>
      <PrimaryButton label="Upload Drawing" onPress={onPick} style={styles.button} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: system.greys.borderMuted,
    borderRadius: 8,
    backgroundColor: system.surface.primary,
  },
  cardCentered: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  cardCompact: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  copy: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    ...typography.body,
    color: system.primaryBrand.base,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.subheadline,
    color: system.text.tertiary,
    textAlign: 'center',
  },
  compactText: {
    ...typography.subheadlineEmphasized,
    color: system.primaryBrand.base,
  },
  button: {
    paddingHorizontal: 20,
    alignSelf: 'center',
  },
});
