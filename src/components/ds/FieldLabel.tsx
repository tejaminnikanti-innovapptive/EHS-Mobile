import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

export type FieldLabelProps = {
  label: string;
  required?: boolean;
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
};

/**
 * Label for a form field inside a TaskCard.
 * Figma spec: 24px icon + Subheadline Emphasized (15/20 Semibold) text,
 * color system.text.tertiary (#46484e), red asterisk when required.
 */
export function FieldLabel({ label, required, leadingIcon, trailingAction }: FieldLabelProps) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {leadingIcon ? <View style={styles.icon}>{leadingIcon}</View> : null}
        <Text style={styles.text}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      </View>
      {trailingAction ? <View>{trailingAction}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  text: {
    ...typography.subheadlineEmphasized,
    color: system.text.tertiary,
    flexShrink: 1,
  },
  required: {
    ...typography.subheadlineEmphasized,
    color: system.error.base,
  },
});
