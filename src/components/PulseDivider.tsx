import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/colors';

// The signature element: a single-line ECG trace. It appears quietly
// wherever the app wants to say "this is a living signal" — the
// tracker header and the tab bar's active indicator — and nowhere else.

interface Props {
  color?: string;
  height?: number;
}

const PATH =
  'M0,20 L40,20 L48,20 L54,4 L62,36 L68,20 L76,20 L82,12 L88,20 L400,20';

export function PulseDivider({ color = colors.pulse, height = 24 }: Props) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 400 40" preserveAspectRatio="none">
        <Path d={PATH} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', opacity: 0.9 },
});
