import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#0F766E',
  background: '#F4F7FB',
  card: '#FFFFFF',
  textPrimary: '#172033',
  textSecondary: '#64748B',
  border: '#E5ECF4',
  danger: '#DC2626',
  warning: '#F59E0B',
  success: '#16A34A',
  info: '#2563EB',
  searchBg: '#F1F5F9',
};

type Severity = 'critical' | 'advisory' | 'status' | 'warning';

interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  timestamp: Date;
  read: boolean;
  linkedIncidentId: string | null;
  linkedIncidentTitle: string | null;
}

const SEVERITY_CONFIG: Record<Severity, { color: string; icon: keyof typeof Ionicons.glyphMap }> = {
  critical: { color: '#DC2626', icon: 'warning' },
  advisory: { color: '#F59E0B', icon: 'information-circle' },
  status: { color: '#3B82F6', icon: 'document-text' },
  warning: { color: '#EA580C', icon: 'alert-circle' },
};

function timeAgo(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

const MOCK_ALERTS: AlertItem[] = [
  {
    id: 'a1',
    title: 'Flash Flood Warning — Nasugbu River',
    message: 'Water level has risen above critical threshold. All responders in Zone 1-3 proceed to staging area.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false,
    linkedIncidentId: 'INC-2024-0847',
    linkedIncidentTitle: 'Severe Flooding — Brgy. Poblacion',
  },
  {
    id: 'a2',
    title: 'Rescue Request — Trapped Families',
    message: '5 families trapped on rooftops in Sitio Maligaya. Boat team deployment required immediately.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 35 * 60 * 1000),
    read: false,
    linkedIncidentId: 'INC-2024-0849',
    linkedIncidentTitle: 'Trapped Residents — Brgy. Papaya',
  },
  {
    id: 'a3',
    title: 'Bridge Damage Report Verified',
    message: 'Kaylaway Creek footbridge partial collapse confirmed. Engineering team dispatched.',
    severity: 'warning',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false,
    linkedIncidentId: 'INC-2024-0851',
    linkedIncidentTitle: 'Bridge Damage — Kaylaway Creek',
  },
  {
    id: 'a4',
    title: 'Dam Water Release Update',
    message: 'Angat Dam second pulse release at 14:00. Downstream evacuation level raised to standby.',
    severity: 'advisory',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: true,
    linkedIncidentId: null,
    linkedIncidentTitle: null,
  },
  {
    id: 'a5',
    title: 'Road Closure — National Highway',
    message: 'Debris blockage on main highway confirmed. Traffic rerouted through Provincial Road.',
    severity: 'warning',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    read: false,
    linkedIncidentId: 'INC-2024-0853',
    linkedIncidentTitle: 'Debris Blockage — National Road',
  },
  {
    id: 'a6',
    title: 'Evacuation Center Update',
    message: 'Nasugbu Central Elementary School at 72% capacity. Gymnasium has available beds.',
    severity: 'status',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    read: true,
    linkedIncidentId: null,
    linkedIncidentTitle: null,
  },
  {
    id: 'a7',
    title: 'Flash Flood Subsiding — Brgy. Looc',
    message: 'Water levels dropping in Sitio Looc. Team Alpha reports area clearing for re-entry.',
    severity: 'status',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    read: true,
    linkedIncidentId: 'INC-2024-0845',
    linkedIncidentTitle: 'Power Outage — Brgy. Looc',
  },
  {
    id: 'a8',
    title: 'Heavy Rainfall Continues',
    message: 'PAGASA reports continuous heavy rain for next 6 hours. All field teams maintain high alert.',
    severity: 'advisory',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    read: true,
    linkedIncidentId: null,
    linkedIncidentTitle: null,
  },
];

function groupAlerts(alerts: AlertItem[]): { title: string; data: AlertItem[] }[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);

  const groups: Record<string, AlertItem[]> = {
    Today: [],
    Yesterday: [],
    Earlier: [],
  };

  alerts.forEach((alert) => {
    if (alert.timestamp >= startOfToday) {
      groups.Today.push(alert);
    } else if (alert.timestamp >= startOfYesterday) {
      groups.Yesterday.push(alert);
    } else {
      groups.Earlier.push(alert);
    }
  });

  return Object.entries(groups)
    .filter(([, data]) => data.length > 0)
    .map(([title, data]) => ({ title, data }));
}

export default function ResponderAlertsScreen() {
  const { width } = useWindowDimensions();
  const [alerts, setAlerts] = useState<AlertItem[]>(MOCK_ALERTS);
  const [refreshing, setRefreshing] = useState(false);

  const isSmallScreen = width < 380;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  const markAllRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const grouped = groupAlerts(alerts);
  const unreadCount = alerts.filter((a) => !a.read).length;

  const flatData: ({ type: 'section'; title: string } | { type: 'alert'; item: AlertItem })[] = [];
  grouped.forEach((group) => {
    flatData.push({ type: 'section', title: group.title });
    group.data.forEach((item) => flatData.push({ type: 'alert', item }));
  });

  const renderAlertCard = (item: AlertItem) => {
    const severityConfig = SEVERITY_CONFIG[item.severity];
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.alertCard,
          { marginHorizontal: isSmallScreen ? 12 : 16 },
          !item.read && styles.alertCardUnread,
        ]}
        activeOpacity={0.7}
        onPress={() => markAsRead(item.id)}
      >
        <View style={styles.alertContent}>
          <View style={[styles.severityIcon, { backgroundColor: severityConfig.color + '15' }]}>
            <Ionicons name={severityConfig.icon} size={isSmallScreen ? 18 : 22} color={severityConfig.color} />
          </View>
          <View style={styles.alertText}>
            <View style={styles.alertTitleRow}>
              <Text
                style={[styles.alertTitle, { fontSize: isSmallScreen ? 13 : 14 }, !item.read && styles.alertTitleUnread]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              {!item.read && <View style={styles.unreadDot} />}
            </View>
            <Text style={[styles.alertMessage, { fontSize: isSmallScreen ? 11 : 13 }]} numberOfLines={2}>
              {item.message}
            </Text>
            {item.linkedIncidentId && (
              <TouchableOpacity style={styles.linkedIncident} onPress={() => alert(`Opening incident: ${item.linkedIncidentId}`)}>
                <Ionicons name="link" size={12} color={COLORS.primary} />
                <Text style={styles.linkedIncidentText} numberOfLines={1}>
                  {item.linkedIncidentId} — {item.linkedIncidentTitle}
                </Text>
                <Ionicons name="chevron-forward" size={10} color={COLORS.primary} />
              </TouchableOpacity>
            )}
            <Text style={styles.alertTime}>{timeAgo(item.timestamp)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderListItem = ({ item }: { item: typeof flatData[number] }) => {
    if (item.type === 'section') {
      return (
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 13 : 15 }]}>{item.title}</Text>
        </View>
      );
    }
    return renderAlertCard(item.item);
  };

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="notifications-off-outline" size={64} color="#CBD5E1" />
      <Text style={[styles.emptyTitle, { fontSize: isSmallScreen ? 18 : 20 }]}>No Alerts</Text>
      <Text style={[styles.emptyMessage, { fontSize: isSmallScreen ? 13 : 14 }]}>
        You&apos;re all caught up. Responder alerts and incident notifications will appear here.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
        <View>
          <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 22 : 26 }]}>Alerts</Text>
          {unreadCount > 0 && (
            <Text style={styles.unreadLabel}>{unreadCount} unread</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllButton} onPress={markAllRead}>
            <Ionicons name="checkmark-done" size={14} color="#FFFFFF" />
            <Text style={styles.markAllText}>Mark All Read</Text>
          </TouchableOpacity>
        )}
      </View>

      {flatData.length === 0 ? (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListHeaderComponent={EmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        />
      ) : (
        <FlatList
          data={flatData}
          renderItem={renderListItem}
          keyExtractor={(item, index) => item.type === 'section' ? `section-${index}` : `alert-${item.item.id}`}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          ListFooterComponent={<View style={{ height: 20 }} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 8 : 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  unreadLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 5,
  },
  markAllText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  alertCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    marginBottom: 8,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  alertCardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  alertContent: {
    flexDirection: 'row',
    gap: 12,
  },
  severityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertText: {
    flex: 1,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alertTitle: {
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  alertTitleUnread: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  alertMessage: {
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  linkedIncident: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '0A',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
    gap: 5,
  },
  linkedIncidentText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  alertTime: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 6,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 16,
  },
  emptyMessage: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
