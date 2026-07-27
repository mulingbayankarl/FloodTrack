import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C } from './theme';

export function Badge({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return <View style={[s.badge, { backgroundColor: bg }]}><Text style={[s.badgeT, { color: fg }]}>{label}</Text></View>;
}

export function Pill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <TouchableOpacity style={[s.pill, active && s.pillActive]} onPress={onPress}><Text style={[s.pillT, active && s.pillTActive]}>{label}</Text></TouchableOpacity>;
}

export function Bar({ pct, color }: { pct: number; color: string }) {
  return <View style={s.barBg}><View style={[s.barFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: color }]} /></View>;
}

const s = StyleSheet.create({
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeT: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  pillActive: { backgroundColor: C.primary, borderColor: C.primary },
  pillT: { fontSize: 13, fontWeight: '600', color: C.sub },
  pillTActive: { color: '#fff' },
  barBg: { flex: 1, height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden', marginHorizontal: 8 },
  barFill: { height: '100%', borderRadius: 4 },
});
