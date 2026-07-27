import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

const C = {
  primary: '#0F766E',
  primaryLight: '#14B8A6',
  primaryDark: '#0D5C56',
  bg: '#F0F5F9',
  card: '#FFFFFF',
  text: '#1A2332',
  sub: '#5A6B7F',
  muted: '#9AA8B8',
  border: '#E4EBF1',
  danger: '#E53E3E',
  dangerBg: '#FFF5F5',
  warn: '#D97706',
  warnBg: '#FFFCF0',
  success: '#16A34A',
  successBg: '#F0FDF4',
  info: '#2563EB',
  infoBg: '#EFF6FF',
  teal50: '#F0FDFA',
  teal100: '#CCFBF1',
};

function greeting(): { text: string; emoji: string } {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good Morning', emoji: '☀️' };
  if (h < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
  return { text: 'Good Evening', emoji: '🌙' };
}

const FLOOD = { river: '18.2m', critical: '21.0m', pct: 87, trend: 'rising' as const, updated: '10 mins ago' };

const ACTIONS = [
  { id: 'report', label: 'Report', icon: 'alert-circle' as const, color: C.danger, bg: C.dangerBg, route: '/resident/report' as const },
  { id: 'shelter', label: 'Shelter', icon: 'business' as const, color: C.primary, bg: C.teal50, route: '/resident/map' as const },
  { id: 'alerts', label: 'Alerts', icon: 'notifications' as const, color: C.warn, bg: C.warnBg, route: '/resident/alerts' as const },
  { id: 'chat', label: 'Chat', icon: 'chatbubbles' as const, color: C.info, bg: C.infoBg, route: '/resident/chat' as const },
];

const ALERTS = [
  { id: '1', title: 'Flash Flood Warning', msg: 'Severe flooding expected in low-lying areas.', sev: 'critical' as const, t: '30m ago' },
  { id: '2', title: 'Rainfall Advisory', msg: 'Moderate to heavy rain expected.', sev: 'advisory' as const, t: '2h ago' },
];

const TIPS = [
  { icon: 'water' as const, text: 'Never walk or drive through floodwater' },
  { icon: 'arrow-up' as const, text: 'Move to higher ground immediately if water rises' },
  { icon: 'call' as const, text: 'Keep emergency hotlines saved and accessible' },
];

const sevCfg: Record<string, { c: string; bg: string; i: keyof typeof Ionicons.glyphMap }> = {
  critical: { c: C.danger, bg: C.dangerBg, i: 'warning' },
  advisory: { c: C.warn, bg: C.warnBg, i: 'information-circle' },
};

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const sm = width < 380;
  const pad = sm ? 16 : 20;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const name = user?.full_name?.split(' ')[0] ?? 'Resident';
  const g = greeting();
  const pct = FLOOD.pct;
  const sColor = pct >= 90 ? C.danger : pct >= 70 ? C.warn : C.success;
  const sLabel = pct >= 90 ? 'CRITICAL' : pct >= 70 ? 'HIGH' : 'MODERATE';

  return (
    <SafeAreaView style={s.root}>
      {/* Hero Header */}
      <View style={[s.hero, { paddingTop: Platform.OS === 'ios' ? 15 : 50 }]}>
        <View style={[s.heroInner, { paddingHorizontal: pad }]}>
          <View style={s.heroLeft}>
            <View style={s.greetRow}>
              <Text style={s.greetEmoji}>{g.emoji}</Text>
              <Text style={s.greetText}>{g.text}</Text>
            </View>
            <Text style={[s.nameText, { fontSize: sm ? 30 : 26 }]}>{name}</Text>
            <View style={s.locRow}>
              <Ionicons name="location-sharp" size={13} color={C.primaryLight} />
              <Text style={s.locText}>Marikina City</Text>
            </View>
          </View>
          <View style={s.heroRight}>
            <TouchableOpacity style={s.heroBtn} activeOpacity={0.10} onPress={() => router.push('/resident/chat')}>
              <Ionicons name="chatbubble-ellipses" size={25} color="#FFF" />
              <View style={s.notifDot} />
            </TouchableOpacity>
            <TouchableOpacity style={s.heroBtn} activeOpacity={0.7} onPress={() => router.push('/resident/profile')}>
              <Ionicons name="person" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[s.scroll, { paddingHorizontal: pad }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
      >
        {/* Flood Status */}
        <View style={s.statusCard}>
          <View style={s.statusTop}>
            <View style={s.statusLeft}>
              <View style={[s.statusDot, { backgroundColor: sColor }]} />
              <Text style={s.statusLabel}>Water Level</Text>
            </View>
            <View style={[s.statusBadge, { backgroundColor: sColor + '15' }]}>
              <Text style={[s.statusBadgeText, { color: sColor }]}>{sLabel}</Text>
            </View>
          </View>

          <View style={s.riverWrap}>
            <Text style={[s.riverNum, { fontSize: sm ? 30 : 36 }]}>{FLOOD.river}</Text>
            <View style={[s.trendPill, { backgroundColor: C.danger + '12' }]}>
              <Ionicons name="trending-up" size={13} color={C.danger} />
              <Text style={s.trendText}>Rising</Text>
            </View>
          </View>
          <Text style={s.critText}>Critical: {FLOOD.critical}</Text>

          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${pct}%`, backgroundColor: sColor }]} />
          </View>
          <View style={s.barLabels}>
            <Text style={s.barLabel}>0m</Text>
            <Text style={s.barLabel}>{FLOOD.critical}</Text>
          </View>

          <View style={s.updatedRow}>
            <Ionicons name="time-outline" size={12} color={C.muted} />
            <Text style={s.updatedText}>Updated {FLOOD.updated}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[s.sectionTitle, { marginTop: 20 }]}>Quick Actions</Text>
        <View style={s.actionsGrid}>
          {ACTIONS.map((a) => (
            <TouchableOpacity key={a.id} style={[s.actionBtn, { backgroundColor: a.bg }]} activeOpacity={0.65} onPress={() => router.push(a.route)}>
              <View style={[s.actionIcon, { backgroundColor: a.color + '14' }]}>
                <Ionicons name={a.icon} size={sm ? 20 : 24} color={a.color} />
              </View>
              <Text style={[s.actionLabel, { color: a.color }]}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Alerts */}
        <View style={s.sectionHead}>
          <Text style={s.sectionTitle}>Recent Alerts</Text>
          <TouchableOpacity onPress={() => router.push('/resident/alerts')} style={s.seeAllBtn}>
            <Text style={s.seeAllText}>See All</Text>
            <Ionicons name="chevron-forward" size={14} color={C.primary} />
          </TouchableOpacity>
        </View>
        {ALERTS.map((a) => {
          const sev = sevCfg[a.sev];
          return (
            <TouchableOpacity key={a.id} style={s.alertCard} activeOpacity={0.7} onPress={() => router.push('/resident/alerts')}>
              <View style={[s.alertIcon, { backgroundColor: sev.bg }]}>
                <Ionicons name={sev.i} size={18} color={sev.c} />
              </View>
              <View style={s.alertBody}>
                <Text style={s.alertTitle} numberOfLines={1}>{a.title}</Text>
                <Text style={s.alertMsg} numberOfLines={1}>{a.msg}</Text>
              </View>
              <Text style={s.alertTime}>{a.t}</Text>
            </TouchableOpacity>
          );
        })}

        {/* Safety Tips */}
        <Text style={[s.sectionTitle, { marginTop: 22 }]}>Safety Tips</Text>
        <View style={s.tipsCard}>
          {TIPS.map((t, i) => (
            <View key={i} style={[s.tipRow, i < TIPS.length - 1 && s.tipSep]}>
              <View style={s.tipIcon}>
                <Ionicons name={t.icon} size={16} color={C.primary} />
              </View>
              <Text style={s.tipText} numberOfLines={2}>{t.text}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  /* Hero */
  hero: { backgroundColor: C.primary, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, paddingBottom: 20 },
  heroInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLeft: { flex: 1 },
  greetRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  greetEmoji: { fontSize: 16 },
  greetText: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  nameText: { fontWeight: '800', color: '#FFFFFF' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  locText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  heroRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.18)', justifyContent: 'center', alignItems: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: '#F56565', borderWidth: 1.5, borderColor: C.primary },

  /* Scroll */
  scroll: { paddingBottom: 20 },

  /* Status Card */
  statusCard: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginTop: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16 }, android: { elevation: 5 } }) },
  statusTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusLabel: { fontSize: 13, fontWeight: '700', color: C.text },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  riverWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  riverNum: { fontWeight: '800', color: C.text },
  trendPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  trendText: { fontSize: 11, fontWeight: '700', color: C.danger },
  critText: { fontSize: 11, color: C.muted, marginTop: 2 },
  barTrack: { height: 7, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden', marginTop: 14 },
  barFill: { height: '100%', borderRadius: 4 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  barLabel: { fontSize: 10, color: C.muted },
  updatedRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 10 },
  updatedText: { fontSize: 11, color: C.muted },

  /* Sections */
  sectionTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 13, fontWeight: '600', color: C.primary },

  /* Actions */
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 10 },
  actionBtn: { width: '47.5%', flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14, borderRadius: 14, gap: 10 },
  actionIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: 14, fontWeight: '700' },

  /* Alerts */
  alertCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, padding: 12, marginTop: 10, gap: 10, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 }, android: { elevation: 2 } }) },
  alertIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  alertBody: { flex: 1 },
  alertTitle: { fontWeight: '700', color: C.text, fontSize: 13 },
  alertMsg: { fontSize: 12, color: C.sub, marginTop: 2 },
  alertTime: { fontSize: 11, color: C.muted },

  /* Tips */
  tipsCard: { backgroundColor: C.card, borderRadius: 14, marginTop: 10, overflow: 'hidden', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 }, android: { elevation: 2 } }) },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  tipSep: { borderBottomWidth: 1, borderBottomColor: C.border },
  tipIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: C.teal100, justifyContent: 'center', alignItems: 'center' },
  tipText: { flex: 1, fontSize: 13, color: C.text, fontWeight: '500', lineHeight: 18 },
});
