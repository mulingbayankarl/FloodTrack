import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/admin/theme';

interface ToggleItem {
  label: string;
  sub: string;
  icon: string;
  initial: boolean;
}

const AI_SETTINGS: ToggleItem[] = [
  { label: 'AI Auto-Processing', sub: 'Automatically analyze incoming flood reports using AI', icon: 'sparkles', initial: true },
  { label: 'Auto-Verify Reports', sub: 'Auto-verify reports with AI confidence above 85%', icon: 'checkmark-circle-outline', initial: true },
];

const SYSTEM_SETTINGS: ToggleItem[] = [
  { label: 'Auto-Assign Responders', sub: 'Automatically dispatch nearest available responder team', icon: 'car-outline', initial: true },
  { label: 'Push Notifications', sub: 'Send push alerts to all residents in affected zone', icon: 'notifications-outline', initial: true },
  { label: 'Email Digest', sub: 'Send daily summary report to admin email', icon: 'mail-outline', initial: false },
];

export default function AdminSettings() {
  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    [...AI_SETTINGS, ...SYSTEM_SETTINGS].forEach(t => { init[t.label] = t.initial; });
    return init;
  });

  const toggle = (key: string) => setToggles(prev => ({ ...prev, [key]: !prev[key] }));

  const renderSection = (title: string, icon: string, items: ToggleItem[]) => (
    <View style={s.section}>
      <View style={s.sectionHeader}>
        <View style={[s.sectionIcon, { backgroundColor: C.primaryBg }]}>
          <Ionicons name={icon as any} size={18} color={C.primary} />
        </View>
        <Text style={s.sectionTitle}>{title}</Text>
      </View>
      <View style={s.sectionCard}>
        {items.map((item, i) => {
          const isOn = toggles[item.label] ?? item.initial;
          return (
            <TouchableOpacity
              key={item.label}
              style={[s.toggleRow, i < items.length - 1 && s.toggleRowBorder]}
              onPress={() => toggle(item.label)}
              activeOpacity={0.7}>
              <View style={s.toggleLeft}>
                <View style={s.toggleIconWrap}>
                  <Ionicons name={item.icon as any} size={18} color={isOn ? C.primary : C.muted} />
                </View>
                <View style={s.toggleInfo}>
                  <Text style={s.toggleLabel}>{item.label}</Text>
                  <Text style={s.toggleSub}>{item.sub}</Text>
                </View>
              </View>
              <View style={[s.toggleTrack, isOn && s.toggleTrackOn]}>
                <View style={[s.toggleKnob, isOn && s.toggleKnobOn]} />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
      {renderSection('AI Processing', 'sparkles', AI_SETTINGS)}
      {renderSection('System', 'settings-outline', SYSTEM_SETTINGS)}

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <View style={[s.sectionIcon, { backgroundColor: C.dangerBg }]}>
            <Ionicons name="warning-outline" size={18} color={C.danger} />
          </View>
          <Text style={[s.sectionTitle, { color: C.danger }]}>Danger Zone</Text>
        </View>
        <View style={[s.sectionCard, { borderColor: '#FECACA' }]}>
          <View style={s.dangerRow}>
            <View style={s.dangerInfo}>
              <Text style={s.dangerLabel}>Reset AI Models</Text>
              <Text style={s.dangerSub}>Restore all AI processing to default configuration</Text>
            </View>
            <TouchableOpacity style={s.dangerBtn} activeOpacity={0.7}>
              <Ionicons name="refresh-outline" size={16} color={C.danger} />
              <Text style={s.dangerBtnText}>Reset</Text>
            </TouchableOpacity>
          </View>
          <View style={[s.dangerRow, { borderBottomWidth: 0 }]}>
            <View style={s.dangerInfo}>
              <Text style={s.dangerLabel}>Purge Old Reports</Text>
              <Text style={s.dangerSub}>Permanently delete reports older than retention period</Text>
            </View>
            <TouchableOpacity style={s.dangerBtn} activeOpacity={0.7}>
              <Ionicons name="trash-outline" size={16} color={C.danger} />
              <Text style={s.dangerBtnText}>Purge</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionIcon: { width: 32, height: 32, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text },

  sectionCard: { backgroundColor: C.card, borderRadius: C.borderRadius.lg, overflow: 'hidden', borderWidth: 1, borderColor: C.border, ...C.shadowSm },

  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20 },
  toggleRowBorder: { borderBottomWidth: 1, borderBottomColor: C.borderLight },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  toggleIconWrap: { width: 38, height: 38, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: C.text },
  toggleSub: { fontSize: 12, color: C.sub, marginTop: 2, lineHeight: 16 },
  toggleTrack: { width: 48, height: 28, borderRadius: 14, backgroundColor: '#CBD5E1', padding: 3, justifyContent: 'center' },
  toggleTrackOn: { backgroundColor: C.primary },
  toggleKnob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', ...C.shadowSm },
  toggleKnobOn: { alignSelf: 'flex-end' },

  dangerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  dangerInfo: { flex: 1, marginRight: 16 },
  dangerLabel: { fontSize: 15, fontWeight: '600', color: C.text },
  dangerSub: { fontSize: 12, color: C.sub, marginTop: 2 },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.dangerBg, paddingHorizontal: 16, paddingVertical: 10, borderRadius: C.borderRadius.sm, borderWidth: 1, borderColor: '#FECACA' },
  dangerBtnText: { color: C.danger, fontSize: 13, fontWeight: '600' },
});
