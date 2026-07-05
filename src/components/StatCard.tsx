import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing } from '@/theme/colors';
import { type, fonts } from '@/theme/typography';
import { VitalEntry, VITAL_CONFIG, getStatus, VitalStatus } from '@/types/models';

interface Props {
  vitalType: keyof typeof VITAL_CONFIG;
  entry?: VitalEntry;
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
    return `${primary}/${entry.secondaryValue.toFixed(0)}`;
  }
  return primary;
}

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diffMs / 3_600_000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function StatCard({ vitalType, entry, onPress }: Props) {
  const cfg = VITAL_CONFIG[vitalType];
  const status = entry ? getStatus(entry) : null;
  const dotColor = status ? STATUS_COLOR[status] : colors.textMuted;

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.cardPressed]} onPress={onPress}>
      <View style={styles.headerRow}>
        <Ionicons name={cfg.icon as any} size={16} color={colors.textSecondary} />
        <Text style={styles.label}>{cfg.label}</Text>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
      </View>

      {entry ? (
        <>
          <View style={styles.valueRow}>
            <Text style={styles.value}>{formatValue(entry)}</Text>
            <Text style={styles.unit}>{cfg.unit}</Text>
          </View>
          <Text style={styles.meta}>{timeAgo(entry.timestamp)}</Text>
        </>
      ) : (
        <Text style={styles.empty}>No readings yet — tap to log one</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardPressed: { backgroundColor: colors.surfaceAlt },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  label: { ...type.label, color: colors.textSecondary, marginLeft: 6, flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end' },
  value: { ...type.dataLg, color: colors.textPrimary },
  unit: { ...type.dataSm, color: colors.textMuted, marginLeft: 6, marginBottom: 4 },
  meta: { ...type.caption, fontFamily: fonts.data, color: colors.textMuted, marginTop: spacing.xs },
  empty: { ...type.caption, color: colors.textMuted, marginTop: spacing.xs },
});
