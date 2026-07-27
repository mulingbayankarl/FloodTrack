import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#0F766E",
  background: "#F4F7FB",
  card: "#FFFFFF",
  textPrimary: "#172033",
  textSecondary: "#64748B",
  border: "#E5ECF4",
  low: "#22C55E",
  moderate: "#F59E0B",
  high: "#F97316",
  critical: "#DC2626",
  active: "#0F766E",
  inactive: "#94A3B8",
};

const MOCK_STATS = {
  resolved: 47,
  avgResponse: "12 min",
  active: 8,
  resolveRate: "92%",
};

const MOCK_INCIDENTS = [
  {
    id: "1",
    title: "Flash Flood in Barangay San Isidro",
    severity: "critical",
    status: "Responding",
    address: "Purok 3, San Isidro, Quezon City",
    time: "10 min ago",
    reporter: "Maria Santos",
  },
  {
    id: "2",
    title: "Rising Water Level at River Bridge",
    severity: "critical",
    status: "En Route",
    address: "National Highway Bridge, Caloocan",
    time: "18 min ago",
    reporter: "Jose Reyes",
  },
  {
    id: "3",
    title: "Trapped Residents in Flood Zone",
    severity: "critical",
    status: "Responding",
    address: "Blk 5, Lot 12, Tondo, Manila",
    time: "25 min ago",
    reporter: "Ana Cruz",
  },
  {
    id: "4",
    title: "Electrical Hazard Near Flooded Street",
    severity: "high",
    status: "Assigned",
    address: "Rizal Avenue, Ermita, Manila",
    time: "32 min ago",
    reporter: "Pedro Gomez",
  },
  {
    id: "5",
    title: "Road Submersion Blocking Evacuation Route",
    severity: "high",
    status: "En Route",
    address: "EDSA Corner Shaw, Mandaluyong",
    time: "40 min ago",
    reporter: "Rosa Lim",
  },
  {
    id: "6",
    title: "Dam Release Warning Received",
    severity: "high",
    status: "Monitoring",
    address: "Ipo Dam Area, Norzagaray, Bulacan",
    time: "55 min ago",
    reporter: "Carlos Bautista",
  },
  {
    id: "7",
    title: "Minor Flooding in Residential Area",
    severity: "moderate",
    status: "Pending",
    address: "Zone 4, Brgy. Commonwealth, QC",
    time: "1 hr ago",
    reporter: "Liza Pascual",
  },
  {
    id: "8",
    title: "Stagnant Water Reported in Alleyway",
    severity: "moderate",
    status: "Pending",
    address: "Alley 7, Sampaloc, Manila",
    time: "1.5 hrs ago",
    reporter: "Mark Villanueva",
  },
];

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "critical":
      return COLORS.critical;
    case "high":
      return COLORS.high;
    case "moderate":
      return COLORS.moderate;
    case "low":
      return COLORS.low;
    default:
      return COLORS.inactive;
  }
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getCurrentDate = () => {
  const date = new Date();
  const options: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  return date.toLocaleDateString("en-PH", options);
};

type StatCardProps = { icon: any; label: string; value: string | number; color: string };
const StatCard = ({ icon, label, value, color }: StatCardProps) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconWrap, { backgroundColor: color + "15" }]}>
      <Ionicons name={icon} size={18} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

type QuickActionProps = { icon: any; label: string; onPress: () => void };
const QuickAction = ({ icon, label, onPress }: QuickActionProps) => (
  <TouchableOpacity style={styles.quickActionCard} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.quickActionIcon}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
    </View>
    <Text style={styles.quickActionLabel}>{label}</Text>
  </TouchableOpacity>
);

type IncidentCardProps = {
  incident: {
    id: string | number;
    title: string;
    severity: string;
    status: string;
    address: string;
    time: string;
    reporter: string;
  };
};

const IncidentCard = ({ incident }: IncidentCardProps) => (
  <TouchableOpacity style={styles.incidentCard} activeOpacity={0.7}>
    <View style={styles.incidentHeader}>
      <Text style={styles.incidentTitle} numberOfLines={1}>
        {incident.title}
      </Text>
      <View
        style={[
          styles.severityBadge,
          { backgroundColor: getSeverityColor(incident.severity) + "18" },
        ]}
      >
        <Text
          style={[styles.severityText, { color: getSeverityColor(incident.severity) }]}
        >
          {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
        </Text>
      </View>
    </View>
    <View style={styles.incidentStatusRow}>
      <Ionicons
        name={
          incident.status === "Responding"
            ? "pulse"
            : incident.status === "En Route"
            ? "car"
            : incident.status === "Monitoring"
            ? "eye"
            : incident.status === "Assigned"
            ? "person"
            : "time"
        }
        size={13}
        color={COLORS.primary}
      />
      <Text style={styles.incidentStatus}>{incident.status}</Text>
    </View>
    <View style={styles.incidentDetailRow}>
      <Ionicons name="location-outline" size={13} color={COLORS.textSecondary} />
      <Text style={styles.incidentAddress} numberOfLines={1}>
        {incident.address}
      </Text>
    </View>
    <View style={styles.incidentFooter}>
      <View style={styles.incidentFooterLeft}>
        <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
        <Text style={styles.incidentTime}>{incident.time}</Text>
      </View>
      <View style={styles.incidentFooterRight}>
        <Ionicons name="person-outline" size={12} color={COLORS.textSecondary} />
        <Text style={styles.incidentReporter}>{incident.reporter}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const DashboardScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const filteredIncidents =
    activeTab === "overview"
      ? MOCK_INCIDENTS
      : activeTab === "critical"
      ? MOCK_INCIDENTS.filter((i) => i.severity === "critical")
      : MOCK_INCIDENTS.filter(
          (i) => i.status === "Responding" || i.status === "En Route" || i.status === "Assigned"
        );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, Juan!</Text>
            <Text style={styles.date}>{getCurrentDate()}</Text>
          </View>
          <TouchableOpacity style={styles.headerIcon} activeOpacity={0.7}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        <View style={styles.weatherCard}>
          <View style={styles.weatherLeft}>
            <Ionicons name="partly-sunny" size={36} color={COLORS.moderate} />
            <View style={styles.weatherInfo}>
              <Text style={styles.weatherTemp}>31°C</Text>
              <Text style={styles.weatherCond}>Partly Cloudy</Text>
            </View>
          </View>
          <View style={styles.weatherRight}>
            <Ionicons name="location" size={13} color={COLORS.textSecondary} />
            <Text style={styles.weatherLocation}>Quezon City, NCR</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Performance Metrics</Text>
        <View style={styles.statsRow}>
          <StatCard icon="checkmark-circle" label="Resolved" value={MOCK_STATS.resolved} color={COLORS.low} />
          <StatCard icon="time" label="Avg Response" value={MOCK_STATS.avgResponse} color={COLORS.primary} />
          <StatCard icon="alert-circle" label="Active" value={MOCK_STATS.active} color={COLORS.high} />
          <StatCard icon="trending-up" label="Rate" value={MOCK_STATS.resolveRate} color={COLORS.moderate} />
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsRow}>
          <QuickAction icon="list-circle" label="Pending" onPress={() => {}} />
          <QuickAction icon="map" label="Map View" onPress={() => {}} />
          <QuickAction icon="book" label="SOP Manual" onPress={() => {}} />
          <QuickAction icon="alert" label="Latest Alerts" onPress={() => {}} />
        </View>

        <View style={styles.incidentsHeader}>
          <Text style={styles.sectionTitle}>Incidents</Text>
          <Text style={styles.incidentCount}>{MOCK_INCIDENTS.length} total</Text>
        </View>
        <View style={styles.tabRow}>
          {["overview", "critical", "active"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
              {tab === "critical" && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>3</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.incidentList}>
          {filteredIncidents.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  date: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  notifDot: {
    position: "absolute",
    top: 8,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.critical,
    borderWidth: 1.5,
    borderColor: COLORS.card,
  },
  weatherCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  weatherLeft: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  weatherInfo: {
    marginLeft: 14,
  },
  weatherTemp: {
    fontSize: 28,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  weatherCond: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  weatherRight: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  weatherLocation: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    width: "23%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  quickActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  quickActionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    width: "23%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + "12",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textPrimary,
    textAlign: "center",
  },
  incidentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  incidentCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  tabBadge: {
    backgroundColor: COLORS.critical,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 5,
    paddingHorizontal: 5,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  incidentList: {
    gap: 10,
  },
  incidentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  incidentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  incidentTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 10,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  severityText: {
    fontSize: 10,
    fontWeight: "700",
  },
  incidentStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  incidentStatus: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
    marginLeft: 5,
  },
  incidentDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  incidentAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 5,
    flex: 1,
  },
  incidentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  incidentFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  incidentFooterRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  incidentTime: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  incidentReporter: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  bottomSpacer: {
    height: 30,
  },
});

export default DashboardScreen;
