import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

export type ChipProps = {
  label: string;
  onDismiss?: () => void;
  leadingIcon?: React.ReactNode;
  style?: ViewStyle;
};

/**
 * Selected chip for multi-select fields.
 * Figma spec: bg #f4f4f4, h 32, px 8, radius 4, gap 12 between content and X,
 * internal gap 4 between icon and text, icon 24, text Subheadline 15/20.
 */
export function Chip({ label, onDismiss, leadingIcon, style }: ChipProps) {
  return (
    <View style={[styles.chip, style]}>
      <View style={styles.content}>
        {leadingIcon ? <View style={styles.icon}>{leadingIcon}</View> : null}
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          accessibilityLabel={`Remove ${label}`}
          accessibilityRole="button"
          style={styles.cancel}
        >
          <Ionicons name="close" size={16} color={system.text.tertiary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#F4F4F4',
    gap: 12,
    alignSelf: 'flex-start',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  label: {
    ...typography.subheadline,
    color: system.text.tertiary,
  },
  cancel: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
