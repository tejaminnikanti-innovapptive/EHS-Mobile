import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

export type TabsOption = {
  key: string;
  label: string;
};

export type TabsProps = {
  options: TabsOption[];
  value: string;
  onChange: (key: string) => void;
  style?: ViewStyle;
};

/**
 * iMaintenance DS Tabs — full-width horizontal tab bar.
 * Figma spec (node 3432:288846): each tab flex 1, px 16, py 12, label is
 * Footnote Emphasized (Medium 13/18) in primary brand, active tab has a 2px
 * bottom indicator in primary brand, bottom divider across full width.
 */
export function Tabs({ options, value, onChange, style }: TabsProps) {
  return (
    <View style={[styles.bar, style]}>
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <View style={styles.tabInner}>
              <Text style={styles.label} numberOfLines={1}>
                {opt.label}
              </Text>
            </View>
            {active ? <View style={styles.indicator} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: system.surface.primary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: system.greys.borderMuted,
  },
  tab: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
  },
  label: {
    ...typography.subheadlineEmphasized,
    color: system.primaryBrand.base,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: system.primaryBrand.base,
  },
});
