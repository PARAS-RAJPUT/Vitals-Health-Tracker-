export type VitalType =
  | 'blood_pressure'
  | 'blood_glucose'
  | 'heart_rate'
  | 'weight'
  | 'temperature'
  | 'oxygen_saturation';

export interface VitalTypeConfig {
  type: VitalType;
  label: string;
  unit: string;
  icon: string; // Ionicons name
  normalRange: [number, number]; // used against the primary numeric field
  decimals: number;
}

export const VITAL_CONFIG: Record<VitalType, VitalTypeConfig> = {
  blood_pressure: {
    type: 'blood_pressure',
    label: 'Blood Pressure',
    unit: 'mmHg',
    icon: 'heart-outline',
    normalRange: [90, 120], // systolic reference
    decimals: 0,
  },
  blood_glucose: {
    type: 'blood_glucose',
    label: 'Blood Glucose',
    unit: 'mg/dL',
    icon: 'water-outline',
    normalRange: [70, 140],
    decimals: 0,
  },
  heart_rate: {
    type: 'heart_rate',
    label: 'Heart Rate',
    unit: 'bpm',
    icon: 'pulse-outline',
    normalRange: [60, 100],
    decimals: 0,
  },
  weight: {
    type: 'weight',
    label: 'Weight',
    unit: 'kg',
    icon: 'scale-outline',
    normalRange: [0, 999],
    decimals: 1,
  },
  temperature: {
    type: 'temperature',
    label: 'Temperature',
    unit: '°C',
    icon: 'thermometer-outline',
    normalRange: [36.1, 37.2],
    decimals: 1,
  },
  oxygen_saturation: {
    type: 'oxygen_saturation',
    label: 'Oxygen Saturation',
    unit: '%',
    icon: 'fitness-outline',
    normalRange: [95, 100],
    decimals: 0,
  },
};

export interface VitalEntry {
  id: string;
  type: VitalType;
  // Primary value always populated (systolic for BP). Secondary used
  // only for blood_pressure (diastolic).
  value: number;
  secondaryValue?: number;
  timestamp: string; // ISO 8601
  note?: string;
}

export type VitalStatus = 'good' | 'watch' | 'alert';

export function getStatus(entry: VitalEntry): VitalStatus {
  const [lo, hi] = VITAL_CONFIG[entry.type].normalRange;
  const span = hi - lo || 1;
  if (entry.value < lo - span * 0.15 || entry.value > hi + span * 0.15) return 'alert';
  if (entry.value < lo || entry.value > hi) return 'watch';
  return 'good';
}
