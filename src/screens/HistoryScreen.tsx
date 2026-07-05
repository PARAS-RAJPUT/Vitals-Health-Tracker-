import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, SectionList, Pressable, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radii, spacing } from '@/theme/colors';
import { type } from '@/theme/typography';
import { HistoryListItem } from '@/components/HistoryListItem';
import { EmptyState } from '@/components/EmptyState';
import { mockApi } from '@/services/mockApi';
import { VitalEntry, VitalType } from '@/types/models';

const FILTERS: Array<{ key: VitalType | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'blood_pressure', label: 'BP' },
  { key: 'heart_rate', label: 'Heart rate' },
  { key: 'blood_glucose', label: 'Glucose' },
  { key: 'weight', label: 'Weight' },
  { key: 'oxygen_saturation', label: 'SpO2' },
  { key: 'temperature', label: 'Temp' },
];

function dateHeading(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(d, today)) return 'Today';
  if (sameDay(d, yesterday)) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function HistoryScreen() {
  const navigation = useNavigation<any>();
  const [entries, setEntries] = useState<VitalEntry[]>([]);
  const [filter, setFilter] = useState<VitalType | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const data = await mockApi.fetchEntries();
    setEntries(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const filtered = useMemo(
    () => (filter === 'all' ? entries : entries.filter((e) => e.type === filter)),
    [entries, filter]
  );

  const sections = useMemo(() => {
    const groups = new Map<string, VitalEntry[]>();
    for (const e of filtered) {
      const key = dateHeading(e.timestamp);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(e);
    }
    return Array.from(groups.entries()).map(([title, data]) => ({ title, data }));
  }, [filtered]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerBlock}>
        <Text style={styles.eyebrow}>LOG</Text>
        <Text style={styles.h1}>History</Text>
      </View>

      <View style={styles.filterRow}>
        <SectionList
          horizontal
          showsHorizontalScrollIndicator={false}
          sections={[{ title: '', data: FILTERS }]}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
          renderItem={({ item }) => {
            const active = item.key === filter;
            return (
              <Pressable onPress={() => setFilter(item.key)} style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          }}
        />
      </View>

      {!loading && sections.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="Nothing logged yet"
          message={filter === 'all' ? 'Entries you add from the tracker tab will show up here.' : 'No readings of this type yet.'}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl tintColor={colors.pulse} refreshing={refreshing} onRefresh={onRefresh} />}
          renderSectionHeader={({ section }) => <Text style={styles.sectionHeader}>{section.title}</Text>}
          renderItem={({ item }) => (
            <HistoryListItem entry={item} onPress={() => navigation.navigate('VitalDetail', { entryId: item.id })} />
          )}
          stickySectionHeadersEnabled={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  headerBlock: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  eyebrow: { ...type.label, color: colors.teal, marginBottom: spacing.xs },
  h1: { ...type.h1, color: colors.textPrimary, marginBottom: spacing.md },
  filterRow: { marginBottom: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: spacing.sm,
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { ...type.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.bg, fontFamily: 'Inter_600SemiBold' },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  sectionHeader: { ...type.label, color: colors.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
});
