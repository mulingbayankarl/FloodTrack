import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
  Animated,
 useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type Severity = "low" | "moderate" | "high" | "critical";
type Status = "pending" | "verified" | "assigned" | "resolved" | "rejected";
type FilterTab = "All" | "Active" | "Closed";

interface Report {
  id: string;
  referenceNumber: string;
  title: string;
  dateTime: string;
  address: string;
  severity: Severity;
  status: Status;
  description: string;
  location: { latitude: number; longitude: number };
}

const MOCK_REPORTS: Report[] = [
  {
    id: "1",
    referenceNumber: "#FRP-2026-001",
    title: "Heavy Flooding in Tondo District",
    dateTime: "Jul 25, 2026 · 8:30 AM",
    address: "123 Rizal Avenue, Tondo, Manila",
    severity: "critical",
    status: "assigned",
    description:
      "Severe flooding due to continuous rainfall. Water level reached waist-high in residential areas. Multiple families displaced.",
    location: { latitude: 14.6091, longitude: 120.9785 },
  },
  {
    id: "2",
    referenceNumber: "#FRP-2026-002",
    title: "Blocked Drainage Canal",
    dateTime: "Jul 24, 2026 · 3:15 PM",
    address: "45 Magsaysay Blvd, Sampaloc, Manila",
    severity: "moderate",
    status: "verified",
    description:
      "Debris and garbage blocking the drainage canal causing water to overflow onto the street during rain.",
    location: { latitude: 14.6127, longitude: 120.9902 },
  },
  {
    id: "3",
    referenceNumber: "#FRP-2026-003",
    title: "Minor Street Flooding",
    dateTime: "Jul 24, 2026 · 10:00 AM",
    address: "88 Quezon Avenue, Quezon City",
    severity: "low",
    status: "resolved",
    description:
      "Minor puddle formation on the road after light rain. No significant impact on traffic or pedestrians.",
    location: { latitude: 14.6537, longitude: 121.0444 },
  },
  {
    id: "4",
    referenceNumber: "#FRP-2026-004",
    title: "Rising Water Level in Pasig River",
    dateTime: "Jul 23, 2026 · 6:45 PM",
    address: "12 Pinagbuhatan, Pasig City",
    severity: "high",
    status: "pending",
    description:
      "Pasig River water level is rising rapidly. Riverside communities at risk. Urgent monitoring needed.",
    location: { latitude: 14.5764, longitude: 121.0851 },
  },
  {
    id: "5",
    referenceNumber: "#FRP-2026-005",
    title: "Roof Leak After Storm",
    dateTime: "Jul 22, 2026 · 1:20 PM",
    address: "56 Aurora Blvd, Cubao, Quezon City",
    severity: "low",
    status: "rejected",
    description:
      "Minor roof leak in residential property after storm. Not flood-related.",
    location: { latitude: 14.6211, longitude: 121.0547 },
  },
  {
    id: "6",
    referenceNumber: "#FRP-2026-006",
    title: "Flash Flood in Marikina",
    dateTime: "Jul 21, 2026 · 9:00 AM",
    address: "23 Shoe Avenue, Marikina City",
    severity: "high",
    status: "assigned",
    description:
      "Flash flood swept through lower areas after heavy downpour. Vehicles submerged. Rescue teams deployed.",
    location: { latitude: 14.6507, longitude: 121.1009 },
  },
];

const COLORS = {
  primary: "#0F766E",
  background: "#F4F7FB",
  card: "#FFFFFF",
  textPrimary: "#172033",
  textSecondary: "#64748B",
  severityLow: "#22C55E",
  severityModerate: "#F59E0B",
  severityHigh: "#F97316",
  severityCritical: "#DC2626",
  statusPending: "#EAB308",
  statusVerified: "#3B82F6",
  statusAssigned: "#8B5CF6",
  statusResolved: "#22C55E",
  statusRejected: "#DC2626",
  border: "#E2E8F0",
  searchBg: "#F1F5F9",
  tabInactive: "#E2E8F0",
};

const SEVERITY_MAP: Record<Severity, { color: string; label: string }> = {
  low: { color: COLORS.severityLow, label: "Low" },
  moderate: { color: COLORS.severityModerate, label: "Moderate" },
  high: { color: COLORS.severityHigh, label: "High" },
  critical: { color: COLORS.severityCritical, label: "Critical" },
};

const STATUS_MAP: Record<Status, { color: string; label: string }> = {
  pending: { color: COLORS.statusPending, label: "Pending" },
  verified: { color: COLORS.statusVerified, label: "Verified" },
  assigned: { color: COLORS.statusAssigned, label: "Assigned" },
  resolved: { color: COLORS.statusResolved, label: "Resolved" },
  rejected: { color: COLORS.statusRejected, label: "Rejected" },
};

const CLOSED_STATUSES: Status[] = ["resolved", "rejected"];

function PulsingDot({ color }: { color: string }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        styles.pulsingDot,
        { backgroundColor: color, opacity: pulseAnim },
      ]}
    />
  );
}

export default function MyReportsScreen() {
  const { width } = useWindowDimensions();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [refreshing, setRefreshing] = useState(false);
  const [reports] = useState<Report[]>(MOCK_REPORTS);

  const isSmallScreen = width < 380;

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      searchQuery === "" ||
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.referenceNumber
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      report.address.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Active" && !CLOSED_STATUSES.includes(report.status)) ||
      (activeTab === "Closed" && CLOSED_STATUSES.includes(report.status));

    return matchesSearch && matchesTab;
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  }, []);

  const handleReportPress = (report: Report) => {
    // Navigation to detail screen would go here
  };

  const renderBadge = (
    label: string,
    bgColor: string,
    textColor: string = "#FFFFFF"
  ) => (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.badgeText, { color: textColor }]}>{label}</Text>
    </View>
  );

  const renderReportCard = ({ item }: { item: Report }) => {
    const severity = SEVERITY_MAP[item.severity];
    const status = STATUS_MAP[item.status];
    const isActive = !CLOSED_STATUSES.includes(item.status);

    return (
      <TouchableOpacity
        style={styles.reportCard}
        activeOpacity={0.7}
        onPress={() => handleReportPress(item)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.referenceNumber}>{item.referenceNumber}</Text>
            {isActive && <PulsingDot color={status.color} />}
          </View>
          {renderBadge(severity.label, severity.color)}
        </View>

        <Text style={styles.reportTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={styles.cardDetailRow}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={COLORS.textSecondary}
          />
          <Text style={styles.cardDetailText}>{item.dateTime}</Text>
        </View>

        <View style={styles.cardDetailRow}>
          <Ionicons
            name="location-outline"
            size={14}
            color={COLORS.textSecondary}
          />
          <Text style={styles.cardDetailText} numberOfLines={1}>
            {item.address}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          {renderBadge(status.label, `${status.color}20`, status.color)}
          <Ionicons
            name="chevron-forward"
            size={18}
            color={COLORS.textSecondary}
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="document-text-outline"
        size={64}
        color={COLORS.textSecondary}
      />
      <Text style={styles.emptyTitle}>No Reports Found</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery
          ? "Try adjusting your search keywords."
          : activeTab === "All"
            ? "You haven't submitted any reports yet."
            : activeTab === "Active"
              ? "No active reports at the moment."
              : "No closed reports at the moment."}
      </Text>
    </View>
  );

  const tabs: FilterTab[] = ["All", "Active", "Closed"];

  const tabCounts = {
    All: reports.length,
    Active: reports.filter((r) => !CLOSED_STATUSES.includes(r.status)).length,
    Closed: reports.filter((r) => CLOSED_STATUSES.includes(r.status)).length,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Reports</Text>
          <Text style={styles.headerSubtitle}>
            {reports.length} total report{reports.length !== 1 ? "s" : ""}
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={COLORS.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by title, reference, or address..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={styles.clearButton}
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.tabContainer}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tab,
                  isSmallScreen && styles.tabSmall,
                  isActive && styles.activeTab,
                ]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.tabText,
                    isActive && styles.activeTabText,
                    isSmallScreen && styles.tabTextSmall,
                  ]}
                >
                  {tab}
                </Text>
                <View
                  style={[
                    styles.tabCountBadge,
                    isActive && styles.activeTabCountBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabCountText,
                      isActive && styles.activeTabCountText,
                    ]}
                  >
                    {tabCounts[tab]}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <FlatList
          data={filteredReports}
          keyExtractor={(item) => item.id}
          renderItem={renderReportCard}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={[
            styles.listContent,
            filteredReports.length === 0 && styles.listContentEmpty,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 55 : 15,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 48,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  clearButton: {
    marginLeft: 8,
    padding: 2,
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 8,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.tabInactive,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 6,
  },
  tabSmall: {
    paddingHorizontal: 12,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  tabTextSmall: {
    fontSize: 13,
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  tabCountBadge: {
    backgroundColor: "#FFFFFF40",
    borderRadius: 10,
    minWidth: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  activeTabCountBadge: {
    backgroundColor: "#FFFFFF30",
  },
  tabCountText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  activeTabCountText: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 4,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  reportCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  referenceNumber: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
    marginBottom: 10,
    lineHeight: 22,
  },
  cardDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 6,
  },
  cardDetailText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
});
