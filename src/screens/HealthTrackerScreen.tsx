import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme/colors';
import { type } from '@/theme/typography';
import { PulseDivider } from '@/components/PulseDivider';
import { StatCard } from '@/components/StatCard';
import { VitalLogForm } from '@/components/VitalLogForm';
import { mockApi } from '@/services/mockApi';
import { VitalEntry, VitalType, VITAL_CONFIG } from '@/types/models';

const DISPLAY_ORDER: VitalType[] = ['blood_pressure', 'heart_rate', 'blood_glucose', 'weight', 'oxygen_saturation', 'temperature'];

export function HealthTrackerScreen() {
  const [latest, setLatest] = useState<Partial<Record<VitalType, VitalEntry>>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [formType, setFormType] = useState<VitalType>('blood_pressure');

  const load = useCallback(async () => {
    const data = await mockApi.fetchLatestByType();
    setLatest(data);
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

  function openForm(type: VitalType) {
    setFormType(type);
    setFormVisible(true);
  }

  async function handleSubmit(payload: { type: VitalType; value: number; secondaryValue?: number; note?: string }) {
    await mockApi.addEntry({ ...payload, timestamp: new Date().toISOString() });
    setFormVisible(false);
    load();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl tintColor={colors.pulse} refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.eyebrow}>TODAY</Text>
        <Text style={styles.h1}>Your vitals</Text>
        <PulseDivider />

        {!loading && (
          <View style={styles.grid}>
            {DISPLAY_ORDER.map((t) => (
              <StatCard key={t} vitalType={t} entry={latest[t]} onPress={() => openForm(t)} />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => openForm(formType)}>
        <Ionicons name="add" size={26} color={colors.textOnPulse} />
      </Pressable>

      <VitalLogForm
        visible={formVisible}
        initialType={formType}
        onClose={() => setFormVisible(false)}
        onSubmit={handleSubmit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: { ...type.label, color: colors.pulse, marginBottom: spacing.xs },
  h1: { ...type.h1, color: colors.textPrimary, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: spacing.lg },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.pulse,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.pulse,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
