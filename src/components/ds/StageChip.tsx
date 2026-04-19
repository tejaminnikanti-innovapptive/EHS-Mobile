import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { FileSafetyIcon } from '@/src/components/icons/FileSafetyIcon';

export type StageChipProps = {
  stageNumber: number;
  stageName: string;
};

export function StageChip({ stageNumber, stageName }: StageChipProps) {
  return (
    <View style={styles.chip}>
      <View style={styles.inner}>
        <FileSafetyIcon size={16} />
        <View style={styles.textRow}>
          <Text style={styles.label}>{`Stage ${stageNumber}: `}</Text>
          <Text style={styles.stageName}>{stageName}</Text>
        </View>
      </View>
      <View style={styles.dropdown}>
        <Ionicons name="chevron-down" size={12} color={system.text.tertiary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 100,
    backgroundColor: system.surface.secondary,
    alignSelf: 'flex-start',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  textRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  label: { ...typography.caption2, color: system.primaryBrand.base },
  stageName: { ...typography.caption2Emphasized, color: system.primaryBrand.base },
  dropdown: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
