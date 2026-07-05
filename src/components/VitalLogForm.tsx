import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Modal, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing } from '@/theme/colors';
import { type } from '@/theme/typography';
import { VitalType, VITAL_CONFIG } from '@/types/models';

interface Props {
  visible: boolean;
  initialType: VitalType;
  onClose: () => void;
  onSubmit: (payload: { type: VitalType; value: number; secondaryValue?: number; note?: string }) => void;
}

const TYPE_ORDER: VitalType[] = ['blood_pressure', 'heart_rate', 'blood_glucose', 'weight', 'temperature', 'oxygen_saturation'];

export function VitalLogForm({ visible, initialType, onClose, onSubmit }: Props) {
  const [selectedType, setSelectedType] = useState<VitalType>(initialType);
  const [value, setValue] = useState('');
  const [secondary, setSecondary] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setSelectedType(initialType);
      setValue('');
      setSecondary('');
      setNote('');
      setError(null);
    }
  }, [visible, initialType]);

  const cfg = VITAL_CONFIG[selectedType];
  const isBP = selectedType === 'blood_pressure';

  function handleSave() {
    const numValue = parseFloat(value);
    if (Number.isNaN(numValue)) {
      setError(isBP ? 'Enter a systolic value' : `Enter a value in ${cfg.unit}`);
      return;
    }
    let numSecondary: number | undefined;
    if (isBP) {
      numSecondary = parseFloat(secondary);
      if (Number.isNaN(numSecondary)) {
        setError('Enter a diastolic value');
        return;
      }
    }
    onSubmit({ type: selectedType, value: numValue, secondaryValue: numSecondary, note: note.trim() || undefined });
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.grabber} />
            <View style={styles.headerRow}>
              <Text style={styles.title}>Log a reading</Text>
              <Pressable onPress={onClose} hitSlop={12}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Type</Text>
              <View style={styles.typeGrid}>
                {TYPE_ORDER.map((t) => {
                  const active = t === selectedType;
                  return (
                    <Pressable
                      key={t}
                      onPress={() => {
                        setSelectedType(t);
                        setError(null);
                      }}
                      style={[styles.typeChip, active && styles.typeChipActive]}
                    >
                      <Ionicons
                        name={VITAL_CONFIG[t].icon as any}
                        size={14}
                        color={active ? colors.textOnPulse : colors.textSecondary}
                      />
                      <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>
                        {VITAL_CONFIG[t].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.sectionLabel}>{isBP ? 'Systolic / Diastolic' : `Value (${cfg.unit})`}</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, isBP && { flex: 1 }]}
                  keyboardType="decimal-pad"
                  placeholder={isBP ? '120' : `e.g. ${cfg.normalRange[0]}`}
                  placeholderTextColor={colors.textMuted}
                  value={value}
                  onChangeText={setValue}
                />
                {isBP && (
                  <>
                    <Text style={styles.slash}>/</Text>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      keyboardType="decimal-pad"
                      placeholder="80"
                      placeholderTextColor={colors.textMuted}
                      value={secondary}
                      onChangeText={setSecondary}
                    />
                  </>
                )}
              </View>

              <Text style={styles.sectionLabel}>Note (optional)</Text>
              <TextInput
                style={styles.noteInput}
                placeholder="Anything worth remembering about this reading"
                placeholderTextColor={colors.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
              />

              {error && <Text style={styles.error}>{error}</Text>}

              <Pressable style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save reading</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(6,12,13,0.6)', justifyContent: 'flex-end' },
  sheetWrap: { width: '100%' },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  grabber: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  title: { ...type.h1 },
  sectionLabel: { ...type.label, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.md },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  typeChipActive: { backgroundColor: colors.pulse, borderColor: colors.pulse },
  typeChipText: { ...type.caption, color: colors.textSecondary },
  typeChipTextActive: { color: colors.textOnPulse, fontFamily: 'Inter_600SemiBold' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    ...type.dataLg,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  slash: { color: colors.textMuted, fontSize: 20 },
  noteInput: {
    ...type.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 64,
    textAlignVertical: 'top',
  },
  error: { color: colors.alert, ...type.caption, marginTop: spacing.sm },
  saveButton: {
    backgroundColor: colors.pulse,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  saveButtonText: { color: colors.textOnPulse, fontFamily: 'Inter_700Bold', fontSize: 15 },
});
