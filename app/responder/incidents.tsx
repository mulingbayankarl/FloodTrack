import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

type Severity = "low" | "moderate" | "high" | "critical";
type Status = "pending" | "verified" | "assigned" | "in_progress" | "resolved";

interface Incident {
  id: string;
  title: string;
  type: string;
  severity: Severity;
  status: Status;
  address: string;
  reporter: string;
  timeSince: string;
  distance?: string;
}

const SEVERITY_COLORS: Record<Severity, string> = {
  low: "#22C55E",
  moderate: "#F59E0B",
  high: "#F97316",
  critical: "#DC2626",
};

const STATUS_COLORS: Record<Status, string> = {
  pending: "#EAB308",
  verified: "#3B82F6",
  assigned: "#8B5CF6",
  in_progress: "#3B82F6",
  resolved: "#22C55E",
};

const STATUS_LABELS: Record<Status, string> = {
  pending: "Pending",
  verified: "Verified",
  assigned: "Assigned",
  in_progress: "In Progress",
  resolved: "Resolved",
};

type FilterTab = "all" | "pending" | "in_progress" | "resolved";
type SortOption = "newest" | "nearest" | "severity";

const MOCK_INCIDENTS: Incident[] = [
  {
    id: "1",
    title: "Flash Flood in Tondo Main Road",
    type: "Flash Flood",
    severity: "critical",
    status: "pending",
    address: "123 Rizal Ave, Tondo, Manila",
    reporter: "Juan Dela Cruz",
    timeSince: "5 min ago",
    distance: "1.2 km",
  },
  {
    id: "2",
    title: "Rising Water Level in Pasig River",
    type: "River Overflow",
    severity: "high",
    status: "pending",
    address: "Pasig River Bridge, Mandaluyong",
    reporter: "Maria Santos",
    timeSince: "12 min ago",
    distance: "3.4 km",
  },
  {
    id: "3",
    title: "Drainage Overflow in Recto",
    type: "Drainage Issue",
    severity: "moderate",
    status: "in_progress",
    address: "Recto Ave, Manila",
    reporter: "Pedro Reyes",
    timeSince: "30 min ago",
    distance: "2.1 km",
  },
  {
    id: "4",
    title: "Blocked Storm Drain in Sampaloc",
    type: "Drainage Issue",
    severity: "low",
    status: "resolved",
    address: "Sampaloc, Manila",
    reporter: "Ana Cruz",
    timeSince: "1 hr ago",
  },
  {
    id: "5",
    title: "Neighborhood Submerged in Floodwater",
    type: "Urban Flooding",
    severity: "high",
    status: "in_progress",
    address: "Blk 7, Bagong Barrio, Caloocan",
    reporter: "Rico Bautista",
    timeSince: "45 min ago",
    distance: "5.8 km",
  },
  {
    id: "6",
    title: "Landslide Risk Near Hillside Village",
    type: "Landslide Risk",
    severity: "moderate",
    status: "pending",
    address: "Hillside Village, Antipolo",
    reporter: "Liza Mendoza",
    timeSince: "20 min ago",
    distance: "8.3 km",
  },
  {
    id: "7",
    title: "Coastal Flooding in Manila Bay Area",
    type: "Coastal Flooding",
    severity: "critical",
    status: "verified",
    address: "CCP Complex, Manila Bay",
    reporter: "Carlos Garcia",
    timeSince: "2 hr ago",
    distance: "4.6 km",
  },
  {
    id: "8",
    title: "Minor Flooding in Quezon City Road",
    type: "Urban Flooding",
    severity: "low",
    status: "resolved",
    address: "EDSA, Quezon City",
    reporter: "Joy Lim",
    timeSince: "3 hr ago",
  },
];

function timeToSeverityMinutes(t: string): number {
  if (t.includes("min")) return parseInt(t);
  if (t.includes("hr")) return parseInt(t) * 60;
  return 999;
}

function getSeverityOrder(s: Severity): number {
  const order: Record<Severity, number> = {
    critical: 0,
    high: 1,
    moderate: 2,
    low: 3,
  };
  return order[s];
}

function IncidentCard({
  incident,
  onPress,
  onAccept,
  onReject,
}: {
  incident: Incident;
  onPress: () => void;
  onAccept: () => void;
  onReject: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardTopRow}>
        <View
          style={[
            styles.severityBadge,
            { backgroundColor: SEVERITY_COLORS[incident.severity] },
          ]}
        >
          <Text style={styles.severityBadgeText}>
            {incident.severity.toUpperCase()}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: STATUS_COLORS[incident.status] },
          ]}
        >
          <Text style={styles.statusBadgeText}>
            {STATUS_LABELS[incident.status]}
          </Text>
        </View>
      </View>

      <Text style={styles.cardTitle}>{incident.title}</Text>
      <Text style={styles.cardType}>{incident.type}</Text>

      <View style={styles.cardInfoRow}>
        <Ionicons name="location-outline" size={14} color="#64748B" />
        <Text style={styles.cardInfoText}>{incident.address}</Text>
      </View>

      <View style={styles.cardInfoRow}>
        <Ionicons name="person-outline" size={14} color="#64748B" />
        <Text style={styles.cardInfoText}>{incident.reporter}</Text>
      </View>

      <View style={styles.cardBottomRow}>
        <View style={styles.cardBottomLeft}>
          <Ionicons name="time-outline" size={14} color="#64748B" />
          <Text style={styles.cardTimeText}>{incident.timeSince}</Text>
          {incident.distance && (
            <>
              <Ionicons
                name="navigate-outline"
                size={14}
                color="#64748B"
                style={{ marginLeft: 12 }}
              />
              <Text style={styles.cardTimeText}>{incident.distance}</Text>
            </>
          )}
        </View>

        {incident.status === "pending" && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={onReject}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={16} color="#DC2626" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={onAccept}
              activeOpacity={0.7}
            >
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function ResponderIncidentsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>(MOCK_INCIDENTS);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const filteredIncidents = useMemo(() => {
    let result = [...incidents];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.type.toLowerCase().includes(q) ||
          i.address.toLowerCase().includes(q) ||
          i.reporter.toLowerCase().includes(q)
      );
    }

    if (activeTab === "pending") {
      result = result.filter((i) => i.status === "pending");
    } else if (activeTab === "in_progress") {
      result = result.filter(
        (i) => i.status === "in_progress" || i.status === "verified" || i.status === "assigned"
      );
    } else if (activeTab === "resolved") {
      result = result.filter((i) => i.status === "resolved");
    }

    if (sortOption === "newest") {
      result.sort(
        (a, b) => timeToSeverityMinutes(a.timeSince) - timeToSeverityMinutes(b.timeSince)
      );
    } else if (sortOption === "nearest") {
      result.sort((a, b) => {
        const aD = a.distance ? parseFloat(a.distance) : 999;
        const bD = b.distance ? parseFloat(b.distance) : 999;
        return aD - bD;
      });
    } else if (sortOption === "severity") {
      result.sort((a, b) => getSeverityOrder(a.severity) - getSeverityOrder(b.severity));
    }

    return result;
  }, [search, activeTab, sortOption, incidents]);

  const handleAccept = (id: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "in_progress" as Status } : i))
    );
  };

  const handleReject = (id: string) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, status: "verified" as Status } : i)));
  };

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "in_progress", label: "In Progress" },
    { key: "resolved", label: "Resolved" },
  ];

  const sortLabels: { key: SortOption; label: string; icon: string }[] = [
    { key: "newest", label: "Newest", icon: "time-outline" },
    { key: "nearest", label: "Nearest", icon: "navigate-outline" },
    { key: "severity", label: "Severity", icon: "warning-outline" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F7FB" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Incidents</Text>
          <Text style={styles.headerCount}>
            {filteredIncidents.length} incident{filteredIncidents.length !== 1 ? "s" : ""} found
          </Text>
        </View>
        <TouchableOpacity style={styles.headerIcon} activeOpacity={0.7}>
          <Ionicons name="notifications-outline" size={22} color="#172033" />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={18} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search incidents..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.sortRow}>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setShowSortMenu(!showSortMenu)}
          activeOpacity={0.7}
        >
          <Ionicons name="swap-vertical" size={16} color="#64748B" />
          <Text style={styles.sortButtonText}>
            {sortLabels.find((s) => s.key === sortOption)?.label || "Sort"}
          </Text>
          <Ionicons
            name={showSortMenu ? "chevron-up" : "chevron-down"}
            size={14}
            color="#64748B"
          />
        </TouchableOpacity>
      </View>

      {showSortMenu && (
        <View style={styles.sortMenu}>
          {sortLabels.map((s) => (
            <TouchableOpacity
              key={s.key}
              style={[
                styles.sortMenuItem,
                sortOption === s.key && styles.sortMenuItemActive,
              ]}
              onPress={() => {
                setSortOption(s.key);
                setShowSortMenu(false);
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={s.icon as any}
                size={16}
                color={sortOption === s.key ? "#0F766E" : "#64748B"}
              />
              <Text
                style={[
                  styles.sortMenuItemText,
                  sortOption === s.key && styles.sortMenuItemTextActive,
                ]}
              >
                {s.label}
              </Text>
              {sortOption === s.key && (
                <Ionicons name="checkmark" size={16} color="#0F766E" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={filteredIncidents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <IncidentCard
            incident={item}
            onPress={() =>
              router.push({
                pathname: "/responder/incident-detail",
                params: { id: item.id },
              })
            }
            onAccept={() => handleAccept(item.id)}
            onReject={() => handleReject(item.id)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          filteredIncidents.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#0F766E"]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="alert-circle-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No incidents found</Text>
            <Text style={styles.emptySubtitle}>
              {search
                ? "Try adjusting your search or filters"
                : "There are no incidents matching the current filters"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#172033",
  },
  headerCount: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  headerIcon: {
    position: "relative",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  notifDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#DC2626",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: "#172033",
    paddingVertical: 0,
  },
  tabsContainer: {
    marginTop: 14,
    paddingLeft: 20,
  },
  tabsScroll: {
    paddingRight: 20,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tabActive: {
    backgroundColor: "#0F766E",
    borderColor: "#0F766E",
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  sortRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    marginTop: 12,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sortButtonText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  sortMenu: {
    position: "absolute",
    right: 20,
    top: 268,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 100,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sortMenuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  sortMenuItemActive: {
    backgroundColor: "#F0FDFA",
  },
  sortMenuItemText: {
    fontSize: 14,
    color: "#64748B",
    flex: 1,
  },
  sortMenuItemTextActive: {
    color: "#0F766E",
    fontWeight: "600",
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  cardTopRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  severityBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#172033",
    marginBottom: 2,
  },
  cardType: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 10,
  },
  cardInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 6,
  },
  cardInfoText: {
    fontSize: 13,
    color: "#64748B",
    flex: 1,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  cardBottomLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardTimeText: {
    fontSize: 12,
    color: "#64748B",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  rejectButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  acceptButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingBottom: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#172033",
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#94A3B8",
    marginTop: 6,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
