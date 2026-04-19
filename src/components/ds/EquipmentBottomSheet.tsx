import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';

export type EquipmentSheetData = {
  id: string;
  label: string;
  count: number;
  latitude: number;
  longitude: number;
};

type WorkOrder = {
  id: string;
  title: string;
  description: string;
  dueTime: string;
  dueDate: string;
  asset: { id: string; name: string; subId: string };
  location: { name: string; code: string };
  statusChip: { label: string; tone: 'danger' | 'warning' | 'info' | 'neutral' };
};

type Permit = {
  id: string;
  status: string;
  statusTone: 'info' | 'warning' | 'success' | 'danger';
  type: string;
  title: string;
  subWo: string;
  priority: 'High' | 'Medium' | 'Low';
  equipment: string;
  validity: string;
  links: string[];
};

const TONE_BG: Record<WorkOrder['statusChip']['tone'], string> = {
  danger: '#FAD2D7',
  warning: '#F3DDCC',
  info: '#DEDAF8',
  neutral: '#F2F2F2',
};
const TONE_FG: Record<WorkOrder['statusChip']['tone'], string> = {
  danger: '#961323',
  warning: '#7E3900',
  info: '#3C2F8E',
  neutral: '#46484E',
};

const PERMIT_STATUS_BG: Record<Permit['statusTone'], string> = {
  info: 'rgba(0, 199, 209, 0.25)',
  warning: '#F9D9DC',
  success: '#D3E7D8',
  danger: '#FAD2D7',
};
const PERMIT_STATUS_FG: Record<Permit['statusTone'], string> = {
  info: '#007078',
  warning: '#961323',
  success: '#165828',
  danger: '#961323',
};

const MOCK_WORK_ORDERS: Record<string, WorkOrder[]> = {
  'eq-1': [
    {
      id: '80234',
      title: '80234 - Boiler Pressure Check',
      description:
        'Seems like a breakdown at Bomba Grindex pump, send two technicians immediately.',
      dueTime: '09:00 AM',
      dueDate: '30 Nov',
      asset: { id: '90173223', name: 'Aero Phoenix', subId: '90173214 BS 089' },
      location: { name: 'Pump Submers Ground, BS089', code: '3113-10-60-14-PSU-0089' },
      statusChip: { label: 'Breakdown', tone: 'danger' },
    },
    {
      id: '80235',
      title: '80235 - Vibration Inspection',
      description: 'Scheduled quarterly vibration inspection and measurement.',
      dueTime: '02:00 PM',
      dueDate: '05 Dec',
      asset: { id: '90173214', name: 'Bomba Grindex', subId: '90173214 BS 089' },
      location: { name: 'Pump Submers Ground, BS089', code: '3113-10-60-14-PSU-0089' },
      statusChip: { label: 'Scheduled', tone: 'info' },
    },
  ],
  'eq-2': [
    {
      id: '80411',
      title: '80411 - Impeller Teardown',
      description: 'Cavitation noise during high-load cycles. Open casing and inspect.',
      dueTime: '10:30 AM',
      dueDate: '24 Apr',
      asset: { id: '90173400', name: 'Hydro Pump Titan ZY75', subId: 'ZY75-88-011' },
      location: { name: 'Cooling Tower Room, BA112', code: '3211-22-41-08-COO-0112' },
      statusChip: { label: 'In Progress', tone: 'warning' },
    },
  ],
  'eq-3': [
    {
      id: '80512',
      title: '80512 - Drain Line Unclog',
      description: 'Standing water reported near restroom F. Snake drain + inspect trap.',
      dueTime: '08:00 AM',
      dueDate: '20 Apr',
      asset: { id: '90173612', name: 'Plumbing - Restroom F', subId: 'RF-2A-003' },
      location: { name: 'East Wing, Floor 2', code: '3011-10-22-03-EWR-0202' },
      statusChip: { label: 'Urgent', tone: 'danger' },
    },
  ],
};

const MOCK_PERMITS: Record<string, Permit[]> = {
  '80234': [
    {
      id: '1000-CWP-000010',
      status: 'Pending Authorization',
      statusTone: 'info',
      type: 'Cold Work',
      title: 'WO - 1000-CWP-000010 - Repair Pump',
      subWo: '80781 - Repair pump',
      priority: 'High',
      equipment: '90173214 - Bomba Grindex Matador',
      validity: '25 Nov, 2024 - 30 Nov, 2024',
      links: ['JHA', 'ICC'],
    },
    {
      id: '1000-CWP-000011',
      status: 'Pending Issue',
      statusTone: 'warning',
      type: 'Cold Work',
      title: 'WO - 1000-CWP-000011 - Valve Isolation',
      subWo: '80782 - Valve isolation',
      priority: 'Medium',
      equipment: '90173214 - Bomba Grindex Matador',
      validity: '25 Nov, 2024 - 30 Nov, 2024',
      links: ['JHA'],
    },
    {
      id: '1000-CWP-000012',
      status: 'Approved',
      statusTone: 'success',
      type: 'Hot Work',
      title: 'WO - 1000-CWP-000012 - Welding Prep',
      subWo: '80783 - Welding prep',
      priority: 'Low',
      equipment: '90173214 - Bomba Grindex Matador',
      validity: '26 Nov, 2024 - 28 Nov, 2024',
      links: ['JHA', 'ICC'],
    },
  ],
  '80235': [
    {
      id: '1000-CWP-000020',
      status: 'Approved',
      statusTone: 'success',
      type: 'Cold Work',
      title: 'WO - 1000-CWP-000020 - Vibration Check',
      subWo: '80785 - Vibration inspection',
      priority: 'Medium',
      equipment: '90173214 - Bomba Grindex Matador',
      validity: '03 Dec, 2024 - 05 Dec, 2024',
      links: ['JHA'],
    },
  ],
  '80411': [
    {
      id: '1000-HWP-000031',
      status: 'Pending Authorization',
      statusTone: 'info',
      type: 'Hot Work',
      title: 'WO - 1000-HWP-000031 - Impeller Teardown',
      subWo: '80790 - Impeller teardown',
      priority: 'High',
      equipment: '90173400 - Hydro Pump Titan ZY75',
      validity: '23 Apr, 2026 - 25 Apr, 2026',
      links: ['JHA', 'ICC'],
    },
  ],
  '80512': [
    {
      id: '1000-CWP-000040',
      status: 'Pending Authorization',
      statusTone: 'info',
      type: 'Cold Work',
      title: 'WO - 1000-CWP-000040 - Drain Unclog',
      subWo: '80820 - Drain unclog',
      priority: 'High',
      equipment: '90173612 - Plumbing Restroom F',
      validity: '19 Apr, 2026 - 21 Apr, 2026',
      links: ['JHA'],
    },
  ],
};

type Props = {
  equipment: EquipmentSheetData | null;
  onClose: () => void;
};

const SCREEN_H = Dimensions.get('window').height;
const SHEET_H = Math.round(SCREEN_H * 0.85);
const HEADER_H = 72; // handle row + cancel/title row
const FOOTER_H = 108; // pagination + next button + padding

export function EquipmentBottomSheet({ equipment, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const visible = !!equipment;

  const wos = useMemo(
    () => (equipment ? MOCK_WORK_ORDERS[equipment.id] ?? [] : []),
    [equipment],
  );
  const [woIdx, setWoIdx] = useState(0);
  useEffect(() => {
    setWoIdx(0);
  }, [equipment?.id]);

  const currentWo = wos[woIdx];
  const permits = currentWo ? MOCK_PERMITS[currentWo.id] ?? [] : [];

  // Open/close animation
  const translateY = useRef(new Animated.Value(SHEET_H)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) setMounted(true);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: visible ? 0 : SHEET_H,
        useNativeDriver: true,
        friction: 11,
        tension: 80,
      }),
      Animated.timing(backdropOpacity, {
        toValue: visible ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (!visible) setMounted(false);
    });
  }, [visible, translateY, backdropOpacity]);

  if (!mounted) return null;

  const bodyHeight = SHEET_H - HEADER_H - FOOTER_H - insets.bottom;

  return (
    <View style={[StyleSheet.absoluteFill, styles.root]} pointerEvents="box-none">
      <Animated.View
        style={[styles.backdrop, { opacity: backdropOpacity }]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          {
            height: SHEET_H,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Header (fixed height) */}
        <View style={styles.header}>
          <View style={styles.handleRow}>
            <View style={styles.handle} />
          </View>
          <View style={styles.headerRow}>
            <Pressable onPress={onClose} hitSlop={8} style={styles.cancel}>
              <Ionicons name="close" size={18} color={system.primaryBrand.base} />
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Text style={styles.headerTitle}>Work Orders</Text>
            <View style={styles.headerSpacer} />
          </View>
        </View>

        {/* Body (explicit height, FlatList fills it) */}
        <View style={{ height: bodyHeight }}>
          <FlatList
            data={permits}
            keyExtractor={(p) => p.id}
            contentContainerStyle={styles.bodyContent}
            renderItem={({ item }) => (
              <View style={{ marginBottom: 12 }}>
                <PermitCard permit={item} />
              </View>
            )}
            ListHeaderComponent={
              <View style={{ marginBottom: 16 }}>
                {currentWo ? <WorkOrderDetailsCard wo={currentWo} /> : null}
                {permits.length > 0 ? (
                  <Text style={styles.permitsHeader}>Permits ({permits.length})</Text>
                ) : null}
              </View>
            }
            showsVerticalScrollIndicator
            bounces
            alwaysBounceVertical
          />
        </View>

        {/* Footer (fixed height) */}
        <View style={[styles.footer, { paddingBottom: insets.bottom || 12 }]}>
          <View style={styles.pagination}>
            <Pressable
              onPress={() => setWoIdx((i) => Math.max(0, i - 1))}
              disabled={woIdx === 0}
              hitSlop={8}
              style={[styles.pageBtn, woIdx === 0 && styles.pageBtnDisabled]}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={woIdx === 0 ? system.text.disabled : system.text.secondary}
              />
            </Pressable>
            <Text style={styles.pageText}>
              Work Orders : {wos.length > 0 ? `${woIdx + 1}/${wos.length}` : '0/0'}
            </Text>
            <Pressable
              onPress={() => setWoIdx((i) => Math.min(wos.length - 1, i + 1))}
              disabled={woIdx >= wos.length - 1}
              hitSlop={8}
              style={[
                styles.pageBtn,
                woIdx >= wos.length - 1 && styles.pageBtnDisabled,
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={
                  woIdx >= wos.length - 1 ? system.text.disabled : system.text.secondary
                }
              />
            </Pressable>
          </View>
          <Pressable style={styles.nextBtn} onPress={onClose}>
            <Text style={styles.nextBtnText}>Next</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

function WorkOrderDetailsCard({ wo }: { wo: WorkOrder }) {
  return (
    <View style={woStyles.card}>
      <Text style={woStyles.title}>{wo.title}</Text>
      <Text style={woStyles.description}>{wo.description}</Text>

      <View style={woStyles.dueRow}>
        <Text style={woStyles.dueLabel}>Due</Text>
        <View style={woStyles.dueChip}>
          <Text style={woStyles.dueChipText}>{wo.dueTime}</Text>
          <Text style={woStyles.dueDot}> · </Text>
          <Text style={woStyles.dueChipText}>{wo.dueDate}</Text>
        </View>
      </View>

      <View style={woStyles.metaRow}>
        <MaterialCommunityIcons name="excavator" size={20} color="#46484E" />
        <View style={woStyles.metaText}>
          <Text style={woStyles.metaPrimary}>
            {wo.asset.id} - {wo.asset.name}
          </Text>
          <Text style={woStyles.metaSecondary}>{wo.asset.subId}</Text>
        </View>
      </View>

      <View style={woStyles.metaRow}>
        <MaterialCommunityIcons name="map-marker-outline" size={20} color="#46484E" />
        <View style={woStyles.metaText}>
          <Text style={woStyles.metaPrimary}>{wo.location.name}</Text>
          <Text style={woStyles.metaSecondary}>{wo.location.code}</Text>
        </View>
      </View>

      <View style={woStyles.divider} />

      <View
        style={[
          woStyles.statusChip,
          { backgroundColor: TONE_BG[wo.statusChip.tone] },
        ]}
      >
        <MaterialCommunityIcons
          name="alert"
          size={14}
          color={TONE_FG[wo.statusChip.tone]}
        />
        <Text
          style={[woStyles.statusChipText, { color: TONE_FG[wo.statusChip.tone] }]}
        >
          {wo.statusChip.label}
        </Text>
      </View>
    </View>
  );
}

function PermitCard({ permit }: { permit: Permit }) {
  return (
    <View style={permitStyles.card}>
      <View style={permitStyles.chipRow}>
        <View
          style={[
            permitStyles.statusChip,
            { backgroundColor: PERMIT_STATUS_BG[permit.statusTone] },
          ]}
        >
          <Text
            style={[
              permitStyles.statusChipText,
              { color: PERMIT_STATUS_FG[permit.statusTone] },
            ]}
          >
            {permit.status}
          </Text>
        </View>
        <View style={permitStyles.typeChip}>
          <MaterialCommunityIcons
            name="cog-outline"
            size={12}
            color={system.primaryBrand.base}
          />
          <Text style={permitStyles.typeChipText}>{permit.type}</Text>
        </View>
      </View>

      <Text style={permitStyles.title}>{permit.title}</Text>

      <View style={permitStyles.metaRow}>
        <MaterialCommunityIcons
          name="file-document-outline"
          size={14}
          color="#61656D"
        />
        <Text style={permitStyles.metaText}>{permit.subWo}</Text>
        <View style={permitStyles.priorityChip}>
          <View style={permitStyles.priorityDot} />
          <Text style={permitStyles.priorityText}>{permit.priority}</Text>
        </View>
      </View>

      <View style={permitStyles.metaRow}>
        <MaterialCommunityIcons name="excavator" size={14} color="#61656D" />
        <Text style={permitStyles.metaText}>{permit.equipment}</Text>
      </View>

      <View style={permitStyles.metaRow}>
        <MaterialCommunityIcons name="calendar-outline" size={14} color="#61656D" />
        <Text style={permitStyles.metaText}>
          Validity <Text style={permitStyles.metaBold}>{permit.validity}</Text>
        </Text>
      </View>

      <View style={permitStyles.divider} />

      <View style={permitStyles.linksRow}>
        {permit.links.map((l) => (
          <Pressable key={l} hitSlop={6}>
            <Text style={permitStyles.linkText}>{l}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    zIndex: 100,
    elevation: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F2F2F2',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: system.surface.primary,
  },
  handleRow: {
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    backgroundColor: system.greys.base,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  cancel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
  },
  cancelText: {
    ...typography.body,
    color: system.primaryBrand.base,
  },
  headerTitle: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
  },
  headerSpacer: { minWidth: 80 },
  bodyContent: {
    padding: 16,
  },
  permitsHeader: {
    ...typography.bodyEmphasized,
    color: system.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  footer: {
    backgroundColor: system.surface.primary,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: system.greys.borderMuted,
    gap: 10,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  pageBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnDisabled: {
    opacity: 0.4,
  },
  pageText: {
    ...typography.body,
    color: system.text.secondary,
  },
  nextBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: system.primaryBrand.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    ...typography.bodyEmphasized,
    color: system.surface.primary,
  },
});

const woStyles = StyleSheet.create({
  card: {
    backgroundColor: system.surface.primary,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  title: {
    ...typography.title3Emphasized,
    color: '#0E0F10',
  },
  description: {
    ...typography.body,
    color: '#46484E',
    lineHeight: 22,
  },
  dueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  dueLabel: {
    ...typography.body,
    color: '#46484E',
  },
  dueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  dueChipText: {
    ...typography.footnoteEmphasized,
    color: '#0E0F10',
  },
  dueDot: {
    ...typography.footnote,
    color: '#46484E',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  metaText: { flex: 1, gap: 2 },
  metaPrimary: {
    ...typography.bodyEmphasized,
    color: '#0E0F10',
  },
  metaSecondary: {
    ...typography.footnote,
    color: '#61656D',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#DCDEE1',
    marginVertical: 4,
  },
  statusChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusChipText: {
    ...typography.footnoteEmphasized,
  },
});

const permitStyles = StyleSheet.create({
  card: {
    backgroundColor: system.surface.primary,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusChipText: {
    ...typography.footnoteEmphasized,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#EAE7FE',
    borderRadius: 6,
  },
  typeChipText: {
    ...typography.footnoteEmphasized,
    color: '#5C48DA',
  },
  title: {
    ...typography.title3Emphasized,
    color: '#0E0F10',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...typography.footnote,
    color: '#46484E',
    flexShrink: 1,
  },
  metaBold: {
    ...typography.footnoteEmphasized,
    color: '#0E0F10',
  },
  priorityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE6D3',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 'auto',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F16E00',
  },
  priorityText: {
    ...typography.caption1Emphasized,
    color: '#0E0F10',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#DCDEE1',
    marginVertical: 2,
  },
  linksRow: {
    flexDirection: 'row',
    gap: 20,
  },
  linkText: {
    ...typography.bodyEmphasized,
    color: system.primaryBrand.base,
  },
});
