import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing } from '@/theme/colors';
import { type } from '@/theme/typography';
import { VitalEntry, VITAL_CONFIG, getStatus, VitalStatus } from '@/types/models';

interface Props {
  entry: VitalEntry;
  onPress: () => void;
}

const STATUS_COLOR: Record<VitalStatus, string> = {
  good: colors.good,
  watch: colors.watch,
  alert: colors.alert,
};

function formatValue(entry: VitalEntry): string {
  const cfg = VITAL_CONFIG[entry.type];
  const primary = entry.value.toFixed(cfg.decimals);
  if (entry.type === 'blood_pressure' && entry.secondaryValue != null) {
    return `${primary}/${entry.secondaryValue.toFixed(0)} ${cfg.unit}`;
  }
  return `${primary} ${cfg.unit}`;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function HistoryListItem({ entry, onPress }: Props) {
  const cfg = VITAL_CONFIG[entry.type];
  const status = getStatus(entry);

  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && styles.rowPressed]} onPress={onPress}>
      <View style={[styles.iconWrap, { borderColor: STATUS_COLOR[status] }]}>
        <Ionicons name={cfg.icon as any} size={16} color={STATUS_COLOR[status]} />
      </View>
      <View style={styles.textCol}>
        <Text style={styles.title}>{cfg.label}</Text>
        {entry.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {entry.note}
          </Text>
        ) : null}
      </View>
      <View style={styles.valueCol}>
        <Text style={styles.value}>{formatValue(entry)}</Text>
        <Text style={styles.time}>{formatTime(entry.timestamp)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowPressed: { backgroundColor: colors.surfaceAlt },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textCol: { flex: 1 },
  title: { ...type.body, color: colors.textPrimary, fontFamily: 'Inter_500Medium' },
  note: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  valueCol: { alignItems: 'flex-end' },
  value: { ...type.dataSm, color: colors.textPrimary, fontSize: 14 },
  time: { ...type.caption, fontFamily: 'JetBrainsMono_500Medium', color: colors.textMuted, marginTop: 2 },
});
