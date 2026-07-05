import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing } from '@/theme/colors';
import { type } from '@/theme/typography';
import { mockApi } from '@/services/mockApi';
import { VitalEntry, VITAL_CONFIG, getStatus } from '@/types/models';

const STATUS_LABEL = { good: 'Within normal range', watch: 'Slightly outside range', alert: 'Well outside range' };
const STATUS_COLOR = { good: colors.good, watch: colors.watch, alert: colors.alert };

export function VitalDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { entryId } = route.params as { entryId: string };
  const [entry, setEntry] = useState<VitalEntry | null>(null);

  useEffect(() => {
    mockApi.fetchEntries().then((all) => {
      setEntry(all.find((e) => e.id === entryId) ?? null);
    });
  }, [entryId]);

  if (!entry) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.notFound}>Reading not found.</Text>
      </SafeAreaView>
    );
  }

  const cfg = VITAL_CONFIG[entry.type];
  const status = getStatus(entry);
  const valueStr =
    entry.type === 'blood_pressure' && entry.secondaryValue != null
      ? `${entry.value.toFixed(0)}/${entry.secondaryValue.toFixed(0)}`
      : entry.value.toFixed(cfg.decimals);

  function handleDelete() {
    Alert.alert('Delete reading', 'This can\u2019t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await mockApi.deleteEntry(entry!.id);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <Pressable onPress={handleDelete} hitSlop={12}>
          <Ionicons name="trash-outline" size={20} color={colors.alert} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Ionicons name={cfg.icon as any} size={28} color={colors.pulse} />
        </View>
        <Text style={styles.label}>{cfg.label}</Text>
        <View style={styles.valueRow}>
          <Text style={styles.value}>{valueStr}</Text>
          <Text style={styles.unit}>{cfg.unit}</Text>
        </View>

        <View style={[styles.statusPill, { borderColor: STATUS_COLOR[status] }]}>
          <View style={[styles.statusDot, { backgroundColor: STATUS_COLOR[status] }]} />
          <Text style={[styles.statusText, { color: STATUS_COLOR[status] }]}>{STATUS_LABEL[status]}</Text>
        </View>

        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Recorded</Text>
          <Text style={styles.metaValue}>
            {new Date(entry.timestamp).toLocaleString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </Text>
        </View>

        {entry.note && (
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Note</Text>
            <Text style={styles.metaValue}>{entry.note}</Text>
          </View>
        )}

        <View style={styles.metaBlock}>
          <Text style={styles.metaLabel}>Reference range</Text>
          <Text style={styles.metaValue}>
            {cfg.normalRange[0]}\u2013{cfg.normalRange[1]} {cfg.unit}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  body: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  label: { ...type.label, color: colors.textSecondary },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.sm },
  value: { ...type.display, color: colors.textPrimary },
  unit: { ...type.dataSm, color: colors.textMuted, marginLeft: spacing.sm, marginBottom: 8 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: spacing.md,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...type.caption, fontFamily: 'Inter_600SemiBold' },
  metaBlock: { width: '100%', marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  metaLabel: { ...type.label, color: colors.textMuted, marginBottom: spacing.xs },
  metaValue: { ...type.body, color: colors.textPrimary },
  notFound: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xxl },
});
