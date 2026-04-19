import { StyleSheet, Text, View } from 'react-native';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { PinShape } from '@/src/components/icons/PinShape';
import { EquipmentGearIcon } from '@/src/components/icons/EquipmentGearIcon';

export type EquipmentMarkerProps = {
  label: string;
  count: number;
};

// Pin outline (from Figma Vector asset)
const PIN_W = 34;
const PIN_H = 38;
// Equipment icon (centered over pin body)
const ICON_W = 24;
const ICON_H = 22;

/**
 * Equipment pin marker. Figma node 2622:217846.
 * Teardrop pin (purple fill, white stroke, blue shadow) +
 * centered equipment icon + red count badge + label card below.
 */
export function EquipmentMarker({ label, count }: EquipmentMarkerProps) {
  return (
    <View style={styles.wrap} collapsable={false}>
      <View style={styles.pinBox}>
        <View style={styles.pinShadow}>
          <PinShape width={PIN_W} height={PIN_H} />
        </View>
        {/* Center icon over the upper circular portion of the pin */}
        <View style={styles.iconOverlay} pointerEvents="none">
          <EquipmentGearIcon width={ICON_W} height={ICON_H} color="white" />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>
            {count}
          </Text>
        </View>
      </View>
      <View style={styles.labelCard}>
        <Text style={styles.labelText} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const PIN_SHADOW = {
  shadowColor: 'rgba(0,86,247,0.5)',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 1,
  shadowRadius: 12,
  elevation: 4,
} as const;

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 4,
  },
  pinBox: {
    width: PIN_W,
    height: PIN_H,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  pinShadow: {
    ...PIN_SHADOW,
  },
  iconOverlay: {
    position: 'absolute',
    // Upper circular portion of the teardrop is centered roughly at y=PIN_W/2 from top.
    top: (PIN_W - ICON_H) / 2,
    left: (PIN_W - ICON_W) / 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 30,
    backgroundColor: '#F5484C',
    borderWidth: 1,
    borderColor: system.surface.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    ...typography.caption2Emphasized,
    color: system.surface.primary,
    lineHeight: 14,
    includeFontPadding: false,
  },
  labelCard: {
    backgroundColor: system.surface.primary,
    borderWidth: 0.5,
    borderColor: system.greys.borderMuted,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: 140,
    ...PIN_SHADOW,
  },
  labelText: {
    ...typography.caption2,
    color: system.text.primary,
    lineHeight: 13,
    textAlign: 'center',
  },
});
