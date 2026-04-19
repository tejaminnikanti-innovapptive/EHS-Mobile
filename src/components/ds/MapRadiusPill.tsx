import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

export type MapRadiusPillProps = {
  radius: string;
  onPress?: () => void;
};

/**
 * Floating pill for map radius selection. Positioned absolute over the map.
 */
export function MapRadiusPill({ radius, onPress }: MapRadiusPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Map radius ${radius}`}
      style={styles.pill}
    >
      <Text style={styles.label}>Map Radius: </Text>
      <Text style={styles.value}>{radius}</Text>
      <Ionicons
        name="chevron-down"
        size={16}
        color={system.primaryBrand.base}
        style={styles.chevron}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: system.surface.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    ...typography.footnote,
    color: system.text.tertiary,
  },
  value: {
    ...typography.footnoteEmphasized,
    color: system.primaryBrand.base,
  },
  chevron: {
    marginLeft: 4,
  },
});
