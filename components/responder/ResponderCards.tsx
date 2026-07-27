import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AssignedIncident, DashboardStat, NotificationItem } from '@/types/responder';

const severityColors = {
  Low: '#16A34A',
  Moderate: '#CA8A04',
  High: '#EA580C',
  Critical: '#DC2626',
};

const statusColors = {
  Assigned: '#475569',
  Accepted: '#2563EB',
  'En Route': '#7C3AED',
  Arrived: '#0891B2',
  Responding: '#EA580C',
  Resolved: '#16A34A',
  Closed: '#334155',
};

export function StatCard({ stat }: { stat: DashboardStat }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <Ionicons name={stat.icon as keyof typeof Ionicons.glyphMap} size={22} color="#0F766E" />
      </View>
      <Text style={styles.statValue}>{stat.value}</Text>
      <Text style={styles.statLabel}>{stat.label}</Text>
      <Text style={styles.statDetail}>{stat.detail}</Text>
    </View>
  );
}

export function IncidentCard({
  incident,
  onAdvance,
  onReject,
}: {
  incident: AssignedIncident;
  onAdvance: (incident: AssignedIncident) => void;
  onReject: (incidentId: string) => void;
}) {
  return (
    <View style={styles.incidentCard}>
      <View style={styles.incidentHeader}>
        <View>
          <Text style={styles.incidentId}>{incident.id}</Text>
          <Text style={styles.incidentCategory}>{incident.category}</Text>
        </View>
        <View style={[styles.severityPill, { backgroundColor: severityColors[incident.severity] }]}>
          <Text style={styles.pillText}>{incident.severity}</Text>
        </View>
      </View>

      <Text style={styles.description}>{incident.description}</Text>

      <View style={styles.detailGrid}>
        <InfoItem icon="person-outline" label={incident.reporterName} />
        <InfoItem icon="call-outline" label={incident.contactNumber} />
        <InfoItem icon="location-outline" label={incident.barangay} />
        <InfoItem icon="navigate-outline" label={`${incident.distanceKm} km - ${incident.etaMinutes} min ETA`} />
      </View>

      <Text style={styles.address}>{incident.address}</Text>

      <View style={styles.footerRow}>
        <View style={[styles.statusPill, { borderColor: statusColors[incident.status] }]}>
          <Text style={[styles.statusText, { color: statusColors[incident.status] }]}>{incident.status}</Text>
        </View>
        <Text style={styles.team}>{incident.assignedTeam}</Text>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.8} onPress={() => onReject(incident.id)}>
          <Ionicons name="close-circle-outline" size={18} color="#475569" />
          <Text style={styles.secondaryButtonText}>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton} activeOpacity={0.85} onPress={() => onAdvance(incident)}>
          <Ionicons name="arrow-forward-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Next Status</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function NotificationCard({ notification }: { notification: NotificationItem }) {
  return (
    <View style={[styles.notificationCard, notification.unread && styles.notificationUnread]}>
      <View style={styles.notificationIcon}>
        <Ionicons
          name={notification.type === 'weather' ? 'rainy-outline' : 'notifications-outline'}
          size={18}
          color="#0F766E"
        />
      </View>
      <View style={styles.notificationBody}>
        <Text style={styles.notificationTitle}>{notification.title}</Text>
        <Text style={styles.notificationMessage}>{notification.message}</Text>
        <Text style={styles.notificationTime}>{notification.createdAt}</Text>
      </View>
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={[styles.skeletonLine, styles.skeletonWide]} />
      <View style={styles.skeletonLine} />
      <View style={styles.skeletonGrid}>
        <View style={styles.skeletonBox} />
        <View style={styles.skeletonBox} />
      </View>
    </View>
  );
}

function InfoItem({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.infoItem}>
      <Ionicons name={icon} size={15} color="#64748B" />
      <Text style={styles.infoText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  statValue: {
    color: '#0F172A',
    fontSize: 28,
    fontWeight: '800',
  },
  statLabel: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  statDetail: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 6,
  },
  incidentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  incidentId: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: '800',
  },
  incidentCategory: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 3,
  },
  severityPill: {
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  description: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
  detailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  infoItem: {
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    color: '#475569',
    flex: 1,
    fontSize: 12,
  },
  address: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 14,
  },
  statusPill: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  team: {
    color: '#64748B',
    flex: 1,
    fontSize: 12,
    textAlign: 'right',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0F766E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '800',
  },
  notificationCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  notificationUnread: {
    borderColor: '#14B8A6',
    backgroundColor: '#F0FDFA',
  },
  notificationIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBody: {
    flex: 1,
  },
  notificationTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  notificationMessage: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  notificationTime: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },
  skeletonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  skeletonLine: {
    height: 14,
    width: '62%',
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    marginBottom: 12,
  },
  skeletonWide: {
    width: '82%',
    height: 18,
  },
  skeletonGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  skeletonBox: {
    flex: 1,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
});
