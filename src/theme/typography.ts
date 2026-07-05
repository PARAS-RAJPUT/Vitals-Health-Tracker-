// Two roles, deliberately mismatched in character:
// - Inter for anything a human reads (labels, copy, navigation)
// - JetBrains Mono for anything the body produces (readings, timestamps,
//   units) — it should feel measured, not decorative.

export const fonts = {
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
  data: 'JetBrainsMono_500Medium',
  dataBold: 'JetBrainsMono_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.dataBold, fontSize: 40, letterSpacing: -0.5 },
  h1: { fontFamily: fonts.bodyBold, fontSize: 24, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bodySemiBold, fontSize: 18 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.4 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  caption: { fontFamily: fonts.body, fontSize: 12 },
  dataLg: { fontFamily: fonts.data, fontSize: 28 },
  dataSm: { fontFamily: fonts.data, fontSize: 13 },
} as const;
