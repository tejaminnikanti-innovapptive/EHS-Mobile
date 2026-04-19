import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { system } from '@/src/theme/colors';

export type TaskCardProps = {
  children: ReactNode;
  style?: ViewStyle;
};

/**
 * Container card for a single task / form question.
 * Figma spec: bg white, padding 16, radius 8, gap 8 between label and body.
 */
export function TaskCard({ children, style }: TaskCardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: system.surface.primary,
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
});
