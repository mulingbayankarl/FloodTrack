import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  ScrollView,
  RefreshControl,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Severity = 'critical' | 'advisory' | 'status';

interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  timestamp: Date;
  read: boolean;
}

interface Preferences {
  criticalAlerts: boolean;
  advisoryAlerts: boolean;
  reportUpdates: boolean;
}

const SEVERITY_CONFIG: Record<Severity, { color: string; icon: keyof typeof Ionicons.glyphMap }> = {
  critical: { color: '#DC2626', icon: 'warning' },
  advisory: { color: '#F59E0B', icon: 'information-circle' },
  status: { color: '#3B82F6', icon: 'document-text' },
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
    id: '1',
    title: 'Flash Flood Warning',
    message: 'Severe flooding expected in your area. Move to higher ground immediately if in a low-lying zone.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
  },
  {
    id: '2',
    title: 'River Level Critical',
    message: 'Marikina River has reached 20.5m, approaching critical level of 21m. Stay alert for evacuation orders.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: '3',
    title: 'Dam Release Alert',
    message: 'Angat Dam has initiated water release. Downstream communities should prepare for possible flooding.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    read: false,
  },
  {
    id: '4',
    title: 'Landslide Risk High',
    message: 'Heavy rainfall has increased landslide risk in mountainous areas. Avoid steep terrain.',
    severity: 'critical',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: '5',
    title: 'Rainfall Advisory',
    message: 'Moderate to heavy rain expected throughout the day. Monitor local water levels.',
    severity: 'advisory',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    read: false,
  },
  {
    id: '6',
    title: 'High Tide Advisory',
    message: 'King tide expected tonight between 10PM-2AM. Coastal areas may experience minor flooding.',
    severity: 'advisory',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: '7',
    title: 'Weather Advisory',
    message: 'Intertropical Convergence Zone (ITCZ) affecting the region. Expect scattered rainshowers.',
    severity: 'advisory',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
    read: false,
  },
  {
    id: '8',
    title: 'Flood Report Verified',
    message: 'Your flood report at Barangay San Isidro has been verified by local authorities.',
    severity: 'status',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: true,
  },
  {
    id: '9',
    title: 'Evacuation Complete',
    message: 'All residents from Zone 3 have been safely evacuated to the community center.',
    severity: 'status',
    timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000),
    read: false,
  },
];

function groupAlerts(alerts: AlertItem[]): { title: string; data: AlertItem[] }[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

  const groups: Record<string, AlertItem[]> = {
    Today: [],
    Yesterday: [],
    'This Week': [],
    Earlier: [],
  };

  alerts.forEach((alert) => {
    if (alert.timestamp >= startOfToday) {
      groups.Today.push(alert);
    } else if (alert.timestamp >= startOfYesterday) {
      groups.Yesterday.push(alert);
    } else if (alert.timestamp >= startOfWeek) {
      groups['This Week'].push(alert);
    } else {
      groups.Earlier.push(alert);
    }
  });

  return Object.entries(groups)
    .filter(([, data]) => data.length > 0)
    .map(([title, data]) => ({ title, data }));
}

export default function AlertsScreen() {
  const { width } = useWindowDimensions();
  const [alerts, setAlerts] = useState<AlertItem[]>(MOCK_ALERTS);
  const [preferences, setPreferences] = useState<Preferences>({
    criticalAlerts: true,
    advisoryAlerts: true,
    reportUpdates: false,
  });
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

  const togglePreference = useCallback((key: keyof Preferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const grouped = groupAlerts(alerts);
  const unreadCount = alerts.filter((a) => !a.read).length;

  const preferenceItems: { key: keyof Preferences; label: string; description: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'criticalAlerts', label: 'Critical Alerts', description: 'Flash floods, dam releases, evacuations', icon: 'warning' },
    { key: 'advisoryAlerts', label: 'Advisory Alerts', description: 'Rainfall, tide, and weather advisories', icon: 'information-circle' },
    { key: 'reportUpdates', label: 'Report Updates', description: 'Status changes on your flood reports', icon: 'document-text' },
  ];

  const renderSectionHeader = ({ title }: { title: string }) => (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 13 : 15 }]}>{title}</Text>
    </View>
  );

  const renderAlertCard = ({ item }: { item: AlertItem }) => {
    const severityConfig = SEVERITY_CONFIG[item.severity];
    return (
      <TouchableOpacity
        style={[
          styles.alertCard,
          { marginHorizontal: isSmallScreen ? 12 : 16 },
          !item.read && styles.alertCardUnread,
        ]}
        activeOpacity={0.7}
        onPress={() => markAsRead(item.id)}
      >
        <View style={styles.alertContent}>
          <View
            style={[
              styles.severityIcon,
              { backgroundColor: severityConfig.color + '15' },
            ]}
          >
            <Ionicons
              name={severityConfig.icon}
              size={isSmallScreen ? 18 : 22}
              color={severityConfig.color}
            />
          </View>
          <View style={styles.alertText}>
            <View style={styles.alertTitleRow}>
              <Text
                style={[
                  styles.alertTitle,
                  { fontSize: isSmallScreen ? 13 : 14 },
                  !item.read && styles.alertTitleUnread,
                ]}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              {!item.read && <View style={styles.unreadDot} />}
            </View>
            <Text
              style={[styles.alertMessage, { fontSize: isSmallScreen ? 11 : 13 }]}
              numberOfLines={2}
            >
              {item.message}
            </Text>
            <Text style={styles.alertTime}>{timeAgo(item.timestamp)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const flatData: AlertItem[] = [];
  const sectionData: { title: string; data: AlertItem[] }[] = [];

  grouped.forEach((group) => {
    sectionData.push({ title: group.title, data: group.data });
    group.data.forEach((item) => flatData.push(item));
  });

  const ListHeader = () => (
    <View>
      <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
        <View>
          <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 22 : 26 }]}>Alerts</Text>
          {unreadCount > 0 && (
            <Text style={styles.unreadLabel}>{unreadCount} unread</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllButton} onPress={markAllRead}>
            <Text style={styles.markAllText}>Mark All Read</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={[styles.preferencesCard, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
        <View style={styles.preferencesHeader}>
          <Ionicons name="notifications-outline" size={18} color="#0F766E" />
          <Text style={[styles.preferencesTitle, { fontSize: isSmallScreen ? 14 : 15 }]}>
            Notification Preferences
          </Text>
        </View>
        <ScrollView
          horizontal={false}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        >
          {preferenceItems.map((pref) => (
            <TouchableOpacity
              key={pref.key}
              style={styles.preferenceItem}
              activeOpacity={0.6}
              onPress={() => togglePreference(pref.key)}
            >
              <View style={styles.preferenceLeft}>
                <Ionicons
                  name={pref.icon}
                  size={20}
                  color={preferences[pref.key] ? '#0F766E' : '#94A3B8'}
                />
                <View style={styles.preferenceTextGroup}>
                  <Text style={[styles.preferenceLabel, { fontSize: isSmallScreen ? 13 : 14 }]}>
                    {pref.label}
                  </Text>
                  <Text
                    style={[styles.preferenceDescription, { fontSize: isSmallScreen ? 10 : 11 }]}
                    numberOfLines={1}
                  >
                    {pref.description}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.toggleTrack,
                  preferences[pref.key] && styles.toggleTrackActive,
                ]}
              >
                <View
                  style={[
                    styles.toggleThumb,
                    preferences[pref.key] && styles.toggleThumbActive,
                  ]}
                />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {sectionData.map((section) => (
        <View key={section.title}>
          {renderSectionHeader({ title: section.title })}
          {section.data.map((item) => (
            <React.Fragment key={item.id}>
              {renderAlertCard({ item })}
            </React.Fragment>
          ))}
        </View>
      ))}
    </View>
  );

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="notifications-off-outline" size={64} color="#CBD5E1" />
      <Text style={[styles.emptyTitle, { fontSize: isSmallScreen ? 18 : 20 }]}>No Alerts</Text>
      <Text style={[styles.emptyMessage, { fontSize: isSmallScreen ? 13 : 14 }]}>
        You&apos;re all caught up. Flood alerts and notifications will appear here.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {flatData.length === 0 ? (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListHeaderComponent={
            <>
              <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
                <View>
                  <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 22 : 26 }]}>Alerts</Text>
                </View>
              </View>
              <EmptyState />
            </>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0F766E" />
          }
        />
      ) : (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={EmptyState}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0F766E" />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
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
    color: '#172033',
  },
  unreadLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  markAllButton: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  markAllText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  preferencesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  preferencesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  preferencesTitle: {
    fontWeight: '700',
    color: '#172033',
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  preferenceTextGroup: {
    flex: 1,
  },
  preferenceLabel: {
    fontWeight: '600',
    color: '#172033',
  },
  preferenceDescription: {
    color: '#64748B',
    marginTop: 2,
  },
  toggleTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    paddingHorizontal: 3,
    marginLeft: 12,
  },
  toggleTrackActive: {
    backgroundColor: '#0F766E',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  alertCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 8,
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  alertCardUnread: {
    borderLeftWidth: 3,
    borderLeftColor: '#0F766E',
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
    color: '#172033',
  },
  alertTitleUnread: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DC2626',
  },
  alertMessage: {
    color: '#64748B',
    marginTop: 4,
    lineHeight: 18,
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
    color: '#172033',
    marginTop: 16,
  },
  emptyMessage: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});
