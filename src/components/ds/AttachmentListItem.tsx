import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { system } from '@/src/theme/colors';
import { typography } from '@/src/theme/typography';
import { classifyFile, FileTypeIcon } from '@/src/components/icons/FileTypeIcon';
import { formatSize, PlanFile } from '@/src/state/plan';

export type AttachmentListItemProps = {
  file: PlanFile;
  onPress?: () => void;
  onRemove?: () => void;
};

/**
 * DS AttachmentsTab list item (Figma 2358:2841).
 * Layout: file-type icon (38px) + name (15/20) + subtext (12/16) + trailing X (24px).
 */
export function AttachmentListItem({ file, onPress, onRemove }: AttachmentListItemProps) {
  const kind = classifyFile(file);

  return (
    <Pressable
      onPress={onPress}
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={`Open ${file.name}`}
    >
      <View style={styles.iconSlot}>
        <FileTypeIcon kind={kind} uri={file.uri} size={38} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {file.name}
        </Text>
        <View style={styles.subRow}>
          {file.size ? <Text style={styles.sub}>{formatSize(file.size)}</Text> : null}
          <Text style={styles.sub}>{kind.toUpperCase()}</Text>
        </View>
      </View>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${file.name}`}
        >
          <Ionicons name="close-circle" size={24} color={system.text.tertiary} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    backgroundColor: system.surface.primary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: system.greys.borderMuted,
  },
  iconSlot: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 1,
  },
  name: {
    ...typography.subheadline,
    color: system.text.primary,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sub: {
    ...typography.caption1,
    color: system.text.tertiary,
  },
  remove: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
