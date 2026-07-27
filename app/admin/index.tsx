import React, { useContext } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, SEV, STAT, timeAgo } from '../../components/admin/theme';
import { AdminDataContext } from './_layout';

export default function AdminDashboard() {
  const { stats, reports, loading, loadData } = useContext(AdminDataContext);

  const statCards = [
    { label: 'Total Reports', value: stats?.total_reports ?? 0, icon: 'document-text-outline', color: C.primary, bg: C.primaryBg },
    { label: 'Pending Review', value: stats?.pending_review ?? 0, icon: 'time-outline', color: C.warn, bg: C.warnBg },
    { label: 'Active Incidents', value: stats?.active_incidents ?? 0, icon: 'warning-outline', color: C.orange, bg: C.orangeBg },
    { label: 'Resolved Today', value: stats?.resolved_today ?? 0, icon: 'checkmark-circle-outline', color: C.success, bg: C.successBg },
  ];

  const quickStats = [
    { label: 'Total Users', value: stats?.total_users ?? 0, icon: 'people-outline', color: C.purple, bg: C.purpleBg },
    { label: 'Responders', value: stats?.total_responders ?? 0, icon: 'shield-outline', color: C.cyan, bg: C.cyanBg },
  ];

  const recentReports = stats?.recent_reports?.slice(0, 8) || [];

  return (
    <ScrollView
      style={s.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} tintColor={C.primary} />}
      showsVerticalScrollIndicator={false}>

      <View style={s.statGrid}>
        {statCards.map((c) => (
          <View key={c.label} style={[s.statCard, { borderLeftColor: c.color }]}>
            <View style={s.statTop}>
              <View style={[s.statIconWrap, { backgroundColor: c.bg }]}>
                <Ionicons name={c.icon as any} size={20} color={c.color} />
              </View>
              <View style={[s.statTrend, { backgroundColor: c.bg }]}>
                <Ionicons name="trending-up" size={12} color={c.color} />
              </View>
            </View>
            <Text style={s.statValue}>{c.value}</Text>
            <Text style={s.statLabel}>{c.label}</Text>
          </View>
        ))}
      </View>

      <View style={s.twoCol}>
        <View style={s.severitySection}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Severity Breakdown</Text>
          </View>
          <View style={s.sectionCard}>
            {stats?.severity_breakdown?.map((item) => {
              const total = stats.total_reports || 1;
              const pct = Math.round((item.count / total) * 100);
              const sev = SEV[item.severity] || { bg: C.borderLight, fg: C.muted, dot: C.muted };
              return (
                <View key={item.severity} style={s.barRow}>
                  <View style={s.barLeft}>
                    <View style={[s.barDot, { backgroundColor: sev.dot }]} />
                    <Text style={s.barLabel}>{item.severity}</Text>
                  </View>
                  <View style={s.barMiddle}>
                    <View style={s.barTrack}>
                      <View style={[s.barFill, { width: `${pct}%`, backgroundColor: sev.fg }]} />
                    </View>
                  </View>
                  <View style={s.barRight}>
                    <Text style={s.barVal}>{item.count}</Text>
                    <Text style={s.barPct}>{pct}%</Text>
                  </View>
                </View>
              );
            })}
            {!stats?.severity_breakdown?.length && (
              <Text style={s.emptyText}>No data yet</Text>
            )}
          </View>
        </View>

        <View style={s.quickStatsSection}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>System Overview</Text>
          </View>
          <View style={s.sectionCard}>
            {quickStats.map((qs) => (
              <View key={qs.label} style={s.quickStatRow}>
                <View style={[s.quickStatIcon, { backgroundColor: qs.bg }]}>
                  <Ionicons name={qs.icon as any} size={18} color={qs.color} />
                </View>
                <View style={s.quickStatInfo}>
                  <Text style={s.quickStatLabel}>{qs.label}</Text>
                  <Text style={s.quickStatValue}>{qs.value}</Text>
                </View>
              </View>
            ))}

            {stats?.status_breakdown && stats.status_breakdown.length > 0 && (
              <View style={s.statusSection}>
                <Text style={s.statusSectionTitle}>Report Status</Text>
                <View style={s.statusGrid}>
                  {stats.status_breakdown.map((item) => {
                    const st = STAT[item.status] || { bg: C.borderLight, fg: C.muted, dot: C.muted };
                    return (
                      <View key={item.status} style={[s.statusChip, { backgroundColor: st.bg }]}>
                        <View style={[s.statusDot, { backgroundColor: st.dot }]} />
                        <Text style={[s.statusChipLabel, { color: st.fg }]}>{item.status}</Text>
                        <Text style={[s.statusChipVal, { color: st.fg }]}>{item.count}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={s.recentSection}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Recent Reports</Text>
          <Text style={s.sectionLink}>View All</Text>
        </View>
        <View style={s.tableCard}>
          <View style={s.tableHeader}>
            <Text style={[s.thCell, { flex: 2 }]}>Report</Text>
            <Text style={[s.thCell, { flex: 1.2 }]}>Reporter</Text>
            <Text style={[s.thCell, { flex: 1 }]}>Severity</Text>
            <Text style={[s.thCell, { flex: 1 }]}>Status</Text>
            <Text style={[s.thCell, { flex: 1, textAlign: 'right' }]}>Date</Text>
          </View>
          {recentReports.map((r, idx) => {
            const sev = SEV[r.severity] || { bg: C.borderLight, fg: C.muted };
            const stat = STAT[r.status] || { bg: C.borderLight, fg: C.muted };
            return (
              <View key={r.id} style={[s.tableRow, idx === recentReports.length - 1 && s.tableRowLast]}>
                <View style={[s.tdCell, { flex: 2 }]}>
                  <Text style={s.tdTitle} numberOfLines={1}>{r.title}</Text>
                  <Text style={s.tdSub}>{r.ref_number}</Text>
                </View>
                <Text style={[s.tdCell, { flex: 1.2 }]} numberOfLines={1}>{r.reporter_name || 'Unknown'}</Text>
                <View style={[s.tdCell, { flex: 1 }]}>
                  <View style={[s.pill, { backgroundColor: sev.bg }]}>
                    <Text style={[s.pillText, { color: sev.fg }]}>{r.severity}</Text>
                  </View>
                </View>
                <View style={[s.tdCell, { flex: 1 }]}>
                  <View style={[s.pill, { backgroundColor: stat.bg }]}>
                    <Text style={[s.pillText, { color: stat.fg }]}>{r.status}</Text>
                  </View>
                </View>
                <Text style={[s.tdCell, { flex: 1, textAlign: 'right', fontSize: 12 }]}>{timeAgo(r.created_at)}</Text>
              </View>
            );
          })}
          {recentReports.length === 0 && (
            <View style={s.emptyTable}>
              <Ionicons name="document-text-outline" size={32} color={C.muted} />
              <Text style={s.emptyText}>No reports yet</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  statGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: C.borderRadius.lg, padding: 20, borderLeftWidth: 4, ...C.shadowSm },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  statIconWrap: { width: 44, height: 44, borderRadius: C.borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  statTrend: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 32, fontWeight: '800', color: C.text, letterSpacing: -1 },
  statLabel: { fontSize: 13, color: C.sub, marginTop: 4, fontWeight: '500' },

  twoCol: { flexDirection: 'row', gap: 20, marginBottom: 24 },
  severitySection: { flex: 1.2 },
  quickStatsSection: { flex: 1 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  sectionLink: { fontSize: 13, fontWeight: '600', color: C.primary },

  sectionCard: { backgroundColor: C.card, borderRadius: C.borderRadius.lg, padding: 20, ...C.shadowSm },

  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  barLeft: { flexDirection: 'row', alignItems: 'center', width: 100 },
  barDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  barLabel: { fontSize: 13, color: C.sub, textTransform: 'capitalize', fontWeight: '500' },
  barMiddle: { flex: 1, marginHorizontal: 12 },
  barTrack: { height: 8, backgroundColor: C.borderLight, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barRight: { flexDirection: 'row', alignItems: 'center', gap: 6, width: 60, justifyContent: 'flex-end' },
  barVal: { fontSize: 14, fontWeight: '700', color: C.text },
  barPct: { fontSize: 11, color: C.muted },

  quickStatRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  quickStatIcon: { width: 40, height: 40, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center' },
  quickStatInfo: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quickStatLabel: { fontSize: 14, color: C.sub, fontWeight: '500' },
  quickStatValue: { fontSize: 18, fontWeight: '700', color: C.text },

  statusSection: { marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.borderLight },
  statusSectionTitle: { fontSize: 13, fontWeight: '600', color: C.sub, marginBottom: 10 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: C.borderRadius.sm },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusChipLabel: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  statusChipVal: { fontSize: 12, fontWeight: '700' },

  recentSection: { marginBottom: 24 },
  tableCard: { backgroundColor: C.card, borderRadius: C.borderRadius.lg, overflow: 'hidden', ...C.shadowSm },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: '#F8FAFC' },
  thCell: { fontSize: 11, fontWeight: '700', color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  tableRowLast: { borderBottomWidth: 0 },
  tdCell: { justifyContent: 'center' },
  tdTitle: { fontSize: 14, fontWeight: '600', color: C.text },
  tdSub: { fontSize: 11, color: C.muted, marginTop: 2 },

  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, alignSelf: 'flex-start' },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },

  emptyTable: { padding: 40, alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 13, color: C.muted },
});
