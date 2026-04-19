import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { Tabs, TabsOption } from './Tabs';

export type MapHeaderProps = {
  onBack?: () => void;
  tabs: TabsOption[];
  value: string;
  onChange: (key: string) => void;
};

/**
 * Map header — solid white.
 * Row 1: Back button.
 * Row 2: DS Tabs (Plan / Map view etc.).
 */
export function MapHeader({ onBack, tabs, value, onChange }: MapHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          hitSlop={8}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={24} color={system.primaryBrand.base} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      </View>
      <Tabs options={tabs} value={value} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: system.surface.primary,
  },
  row: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  backText: {
    ...typography.body,
    color: system.primaryBrand.base,
  },
});
