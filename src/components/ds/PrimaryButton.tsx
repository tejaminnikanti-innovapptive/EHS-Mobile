import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { system } from '@/src/theme/colors';
import { radius, spacing, typography } from '@/src/theme/typography';

export type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function PrimaryButton({ label, onPress, disabled, loading, style }: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: isDisabled
            ? system.greys.base
            : pressed
              ? system.primaryBrand.onContainer
              : system.primaryBrand.base,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={system.primaryBrand.onBase} />
      ) : (
        <Text
          style={[
            styles.label,
            { color: isDisabled ? system.greys.onBaseMuted : system.primaryBrand.onBase },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  label: { ...typography.bodyEmphasized },
});
