import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

type Format = 'bold' | 'italic' | 'list';

export type RichTextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  minHeight?: number;
};

/**
 * DS RichTextField (Figma node 4867:7104).
 * Label + inline toolbar (Bold / List / Italic / Mic) + bordered multiline input.
 * Toolbar toggles are visual state only — actual rich-text rendering is deferred.
 */
export function RichTextField({
  label,
  value,
  onChangeText,
  placeholder = 'Enter',
  minHeight = 76,
}: RichTextFieldProps) {
  const [active, setActive] = useState<Set<Format>>(new Set());

  const toggle = (fmt: Format) => {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(fmt)) next.delete(fmt);
      else next.add(fmt);
      return next;
    });
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.toolbar}>
        <View style={styles.toolbarLeft}>
          <ToolbarButton
            name="format-bold"
            active={active.has('bold')}
            onPress={() => toggle('bold')}
            ariaLabel="Bold"
          />
          <ToolbarButton
            name="format-list-bulleted"
            active={active.has('list')}
            onPress={() => toggle('list')}
            ariaLabel="Bulleted list"
          />
          <ToolbarButton
            name="format-italic"
            active={active.has('italic')}
            onPress={() => toggle('italic')}
            ariaLabel="Italic"
          />
        </View>
        <ToolbarButton name="microphone-outline" onPress={() => {}} ariaLabel="Dictate" />
      </View>
      <View style={[styles.inputBox, { minHeight }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={system.text.placeholder}
          multiline
          style={[
            styles.input,
            active.has('bold') && { fontWeight: '600' },
            active.has('italic') && { fontStyle: 'italic' },
          ]}
          textAlignVertical="top"
        />
      </View>
    </View>
  );
}

function ToolbarButton({
  name,
  active,
  onPress,
  ariaLabel,
}: {
  name: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  active?: boolean;
  onPress: () => void;
  ariaLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      style={[styles.tb, active && styles.tbActive]}
      accessibilityRole="button"
      accessibilityLabel={ariaLabel}
      accessibilityState={{ selected: active }}
    >
      <MaterialCommunityIcons
        name={name}
        size={18}
        color={active ? system.primaryBrand.onBase : system.text.tertiary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 4,
  },
  label: {
    ...typography.subheadlineEmphasized,
    color: system.text.tertiary,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    padding: 4,
    borderRadius: 30,
  },
  tb: {
    width: 24,
    height: 24,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tbActive: {
    backgroundColor: system.primaryBrand.base,
  },
  inputBox: {
    backgroundColor: system.surface.primary,
    borderWidth: 1,
    borderColor: system.greys.borderMuted,
    borderRadius: 4,
    paddingLeft: 12,
    paddingRight: 12,
  },
  input: {
    ...typography.subheadline,
    color: system.text.primary,
    paddingVertical: 8,
    flex: 1,
  },
});
