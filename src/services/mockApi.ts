import AsyncStorage from '@react-native-async-storage/async-storage';
import { VitalEntry, VitalType } from '@/types/models';

// This file stands in for the "API Layer" in the architecture diagram.
// In the full system this would be Axios calls to Express endpoints;
// here it's an in-memory store seeded with sample history, persisted
// to AsyncStorage so data survives app restarts, with an artificial
// delay so the UI's loading states are exercised honestly.

const STORAGE_KEY = 'vitals:entries:v1';
const NETWORK_DELAY_MS = 450;

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function daysAgo(n: number, hour = 8, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function seedEntries(): VitalEntry[] {
  const seed: VitalEntry[] = [];
  // Build ~21 days of plausible, slightly noisy history across vital types.
  for (let i = 20; i >= 0; i--) {
    seed.push({ id: uid(), type: 'blood_pressure', value: 116 + rand(-8, 10), secondaryValue: 76 + rand(-6, 8), timestamp: daysAgo(i, 8, 15) });
    seed.push({ id: uid(), type: 'heart_rate', value: 68 + rand(-6, 14), timestamp: daysAgo(i, 8, 16) });
    if (i % 2 === 0) {
      seed.push({ id: uid(), type: 'blood_glucose', value: 98 + rand(-15, 30), timestamp: daysAgo(i, 7, 45) });
    }
    if (i % 3 === 0) {
      seed.push({ id: uid(), type: 'weight', value: Math.round((72 + rand(-1, 1) + Math.sin(i / 5)) * 10) / 10, timestamp: daysAgo(i, 7, 0) });
    }
    if (i % 4 === 0) {
      seed.push({ id: uid(), type: 'oxygen_saturation', value: 97 + rand(-2, 2), timestamp: daysAgo(i, 8, 20) });
    }
  }
  seed.push({ id: uid(), type: 'temperature', value: 36.7, timestamp: daysAgo(1, 21, 0), note: 'Felt a little warm before bed' });
  return seed.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

function rand(min: number, max: number): number {
  return Math.round(Math.random() * (max - min) + min);
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

async function readStore(): Promise<VitalEntry[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeded = seedEntries();
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(raw) as VitalEntry[];
  } catch {
    return [];
  }
}

async function writeStore(entries: VitalEntry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export const mockApi = {
  async fetchEntries(): Promise<VitalEntry[]> {
    const entries = await readStore();
    return delay([...entries].sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1)));
  },

  async fetchLatestByType(): Promise<Partial<Record<VitalType, VitalEntry>>> {
    const entries = await readStore();
    const latest: Partial<Record<VitalType, VitalEntry>> = {};
    for (const e of entries) {
      const current = latest[e.type];
      if (!current || e.timestamp > current.timestamp) latest[e.type] = e;
    }
    return delay(latest);
  },

  async addEntry(input: Omit<VitalEntry, 'id'>): Promise<VitalEntry> {
    const entries = await readStore();
    const entry: VitalEntry = { ...input, id: uid() };
    const next = [entry, ...entries];
    await writeStore(next);
    return delay(entry);
  },

  async deleteEntry(id: string): Promise<void> {
    const entries = await readStore();
    await writeStore(entries.filter((e) => e.id !== id));
    return delay(undefined);
  },

  async resetToSampleData(): Promise<void> {
    await writeStore(seedEntries());
    return delay(undefined);
  },
};
