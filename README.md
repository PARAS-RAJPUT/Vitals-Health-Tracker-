# Vitals — Health Tracker (React Native, mock API)

A standalone Expo / React Native app for the **Health Tracker + History Logging**
slice of the larger architecture (auth, reminders, and the AI assistant are
intentionally out of scope for this build — see *Next slices* below).

## Stack

- **Expo (React Native + TypeScript)**
- **React Navigation** — bottom tabs (Tracker / History) + native stack for the history detail screen
- **AsyncStorage** — stands in for the diagram's "Local Storage Layer"; entries persist across app restarts
- **Mock API layer** (`src/services/mockApi.ts`) — stands in for the diagram's "API Layer" + Express backend. Simulates network latency and returns/accepts the same shapes a real REST API would, so swapping in `axios` calls to a real backend later is a drop-in replacement, not a rewrite.

## Getting started

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press
`i` / `a` in the terminal for a simulator.

The app seeds ~3 weeks of sample readings on first launch (blood pressure,
heart rate, glucose, weight, oxygen saturation, temperature) so the History
tab isn't empty out of the box. Pull to refresh on either tab to re-sync
with the mock store.

## What's included

**Tracker tab**
- Live snapshot of the latest reading per vital type, color-coded against a normal range (good / watch / alert)
- Tap any card, or the floating **+** button, to log a new reading via a bottom-sheet form
- Blood pressure logs systolic + diastolic as a pair; everything else is a single value + unit

**History tab**
- Full log, grouped by day (Today / Yesterday / date)
- Filter chips by vital type
- Tap an entry for full detail: exact timestamp, note, reference range, and delete

## Design notes

The visual language borrows from a bedside monitor rather than a generic
wellness-app template: a dim clinical background, a single coral "pulse"
accent reserved for the live signal (the **+** button, active tab, chip
selections), and a recurring ECG trace as the app's signature motif
(`src/components/PulseDivider.tsx`). Numbers are set in JetBrains Mono to
read like a device readout; everything else uses Inter.

## Project structure

```
App.tsx                        Font loading + splash screen
src/
  navigation/RootNavigator.tsx  Tabs + stacks
  screens/                      HealthTrackerScreen, HistoryScreen, VitalDetailScreen
  components/                   StatCard, VitalLogForm, HistoryListItem, PulseDivider, EmptyState
  services/mockApi.ts           In-memory + AsyncStorage-backed mock backend
  types/models.ts               VitalEntry, VitalType, per-type config + status logic
  theme/                        colors.ts, typography.ts — design tokens
```

## Next slices (not built yet)

- Auth (JWT/Firebase) gating the app behind a real user
- Reminder engine + push notifications (Firebase Cloud Messaging)
- AI assistant (OpenAI) for summarizing trends / answering questions about readings
- Swapping `mockApi.ts` for real `axios` calls to a Node/Express + MongoDB backend
