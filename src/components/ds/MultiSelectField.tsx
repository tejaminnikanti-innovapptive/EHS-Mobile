import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';

export type MultiSelectFieldProps = {
  children: ReactNode;
  onPress?: () => void;
};

/**
 * Multi-select input field — bordered box holding selected chips, with a
 * trailing chevron-down to indicate it's a dropdown.
 * Figma spec: border 1 #dcdee1, radius 4, bg white, padding 12,
 * wrap chips with gap 8, trailing chevron in 20x20 container.
 */
export function MultiSelectField({ children, onPress }: MultiSelectFieldProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open options"
      style={styles.box}
    >
      <View style={styles.chips}>{children}</View>
      <View style={styles.dropdown}>
        <Ionicons name="chevron-down" size={20} color={system.greys.onBaseProminent} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: system.greys.borderMuted,
    borderRadius: 4,
    backgroundColor: system.surface.primary,
    padding: 12,
    gap: 8,
  },
  chips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dropdown: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
