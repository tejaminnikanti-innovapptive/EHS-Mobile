import { useState, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { radius, spacing, typography } from '@/src/theme/typography';

export type SectionCardProps = {
  title: string;
  required?: boolean;
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  children?: ReactNode;
};

export function SectionCard({
  title,
  required,
  leadingIcon,
  trailingAction,
  collapsible = true,
  defaultOpen = true,
  children,
}: SectionCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {leadingIcon ? <View style={styles.icon}>{leadingIcon}</View> : null}
          <Text style={styles.title}>
            {title}
            {required ? <Text style={styles.required}> *</Text> : null}
          </Text>
        </View>
        {trailingAction}
        {collapsible ? (
          <Pressable
            onPress={() => setOpen((o) => !o)}
            hitSlop={8}
            accessibilityLabel={open ? 'Collapse section' : 'Expand section'}
            accessibilityRole="button"
          >
            <Ionicons
              name={open ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={system.text.tertiary}
            />
          </Pressable>
        ) : null}
      </View>
      {open && children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: system.surface.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: system.greys.borderMuted,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  title: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
    flexShrink: 1,
  },
  required: { color: system.error.base },
  body: { gap: spacing.sm, flexDirection: 'row', flexWrap: 'wrap' },
});
