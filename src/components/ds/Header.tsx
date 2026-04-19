import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { StageChip, StageChipProps } from './StageChip';

export type HeaderProps = {
  onBack?: () => void;
  stage?: StageChipProps;
};

export function Header({ onBack, stage }: HeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={24} color={system.primaryBrand.base} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        {stage ? (
          <View style={styles.stageWrap}>
            <StageChip {...stage} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: system.surface.primary,
  },
  row: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingVertical: 11,
  },
  backText: {
    ...typography.body,
    color: system.primaryBrand.base,
  },
  stageWrap: {
    paddingHorizontal: 20,
    height: '100%',
    justifyContent: 'center',
  },
});
