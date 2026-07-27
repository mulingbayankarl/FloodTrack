import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PRIMARY = "#0F766E";
const BG = "#F4F7FB";
const CARD = "#FFFFFF";
const TEXT = "#172033";
const SUBTEXT = "#64748B";
const DANGER = "#DC2626";
const BORDER = "#E2E8F0";
const WARNING_BG = "#FEF3C7";
const WARNING_BORDER = "#F59E0B";

type HazardKey = "flash" | "river" | "coastal" | "urban";

interface Protocol {
  key: HazardKey;
  title: string;
  icon: string;
  description: string;
  steps: string[];
  safetyReminders: string[];
  trainingResources: string[];
}

const PROTOCOLS: Protocol[] = [
  {
    key: "flash",
    title: "Flash Flood",
    icon: "thunderstorm",
    description:
      "Rapid-onset flooding caused by intense rainfall in a short period. Extremely dangerous due to minimal warning time and powerful water flow.",
    steps: [
      "Immediately issue flash flood warning to all residents in the affected zone.",
      "Coordinate with PAGASA for real-time weather radar updates and rainfall data.",
      "Deploy rescue teams to low-lying areas and riverbanks within 15 minutes.",
      "Establish road barriers on all identified flood-prone roads.",
      "Set up evacuation routes to the nearest designated evacuation center.",
      "Conduct door-to-door evacuation for households in critical zones.",
      "Monitor water levels every 15 minutes and relay updates to dispatch.",
    ],
    safetyReminders: [
      "Never attempt to walk or drive through moving water, even if shallow.",
      "Always wear PFDs (Personal Flotation Devices) during water rescue operations.",
      "Maintain radio contact with command center at all times during deployment.",
      "If water rises rapidly, abandon vehicle and move to higher ground immediately.",
    ],
    trainingResources: [
      "NDRRMC Flash Flood Response Module (online)",
      "Swift Water Rescue Certification (annual refresher)",
      "Community-based disaster risk reduction seminar",
    ],
  },
  {
    key: "river",
    title: "River Flooding",
    icon: "water",
    description:
      "Gradual or sudden rise in river water levels due to sustained rainfall or upstream dam release. Can affect wide areas along river systems.",
    steps: [
      "Monitor river gauge readings and compare against critical water level thresholds.",
      "Alert riverside communities when water reaches caution level.",
      "Activate flood gates and pumping stations as water levels rise.",
      "Set up sandbag防线 along critical infrastructure and residential areas.",
      "Coordinate with upstream dam operators for controlled water release schedules.",
      "Evacuate households within the 100-year floodplain when warning level is reached.",
      "Document water levels and damage extent for post-incident assessment.",
    ],
    safetyReminders: [
      "Be aware of debris and contaminants carried by floodwaters.",
      "Do not allow residents to return until water levels have been below critical for 24 hours.",
      "Ensure all evacuation centers have adequate supplies for extended stays.",
      "Test water quality before allowing use of any water sources post-flood.",
    ],
    trainingResources: [
      "River Flood Management Workshop (PHIVOLCS)",
      "Dam Break Emergency Response Drill",
      "Flood mapping and GIS tools for responders",
    ],
  },
  {
    key: "coastal",
    title: "Coastal Flooding",
    icon: "wave",
    description:
      "Flooding of coastal areas caused by storm surge, high tides, or tsunami events. Can cause extensive damage to coastal infrastructure.",
    steps: [
      "Monitor tide schedules and storm surge advisories from PAGASA and PHIVOLCS.",
      "Issue coastal evacuation orders at least 6 hours before expected surge.",
      "Deploy coastal barriers and reinforce sea walls at vulnerable points.",
      "Evacuate all residents and businesses within the designated coastal zone.",
      "Secure boats and maritime equipment at designated safe harbors.",
      "Set up emergency shelters inland for displaced coastal residents.",
      "Conduct post-storm coastal damage survey and report findings.",
    ],
    safetyReminders: [
      "Storm surge can arrive before the actual storm makes landfall.",
      "Tsunami evacuation must follow designated routes to high ground immediately.",
      "Never re-enter coastal zones until all-clear is issued by authorities.",
      "Watch for weakened structures and fallen power lines after the event.",
    ],
    trainingResources: [
      "Storm Surge Awareness and Response (NDRRMC)",
      "Tsunami Evacuation Drill Program",
      "Coastal Erosion and Flood Risk Assessment course",
    ],
  },
  {
    key: "urban",
    title: "Urban Flooding",
    icon: "business",
    description:
      "Flooding in densely populated urban areas caused by overwhelmed drainage systems, clogged waterways, or heavy rainfall exceeding infrastructure capacity.",
    steps: [
      "Identify and clear blocked drainage canals and waterways in affected areas.",
      "Deploy portable pumps to critical intersections and underground passages.",
      "Redirect traffic away from flooded roads and establish alternative routes.",
      "Provide assistance to trapped residents in ground-floor and basement units.",
      "Coordinate with MMDA and LGU engineering teams for infrastructure support.",
      "Set up temporary shelters in elevated community buildings.",
      "Log all flooding incidents and affected addresses for city engineering review.",
    ],
    safetyReminders: [
      "Avoid contact with floodwater in urban areas due to sewage contamination.",
      "Watch for submerged hazards like open manholes and debris.",
      "Electrocution risk is high near downed power lines and submerged electrical boxes.",
      "Ensure responders carry first aid kits and tetanus boosters are up to date.",
    ],
    trainingResources: [
      "Urban Search and Rescue (USAR) Basic Training",
      "City Drainage System Orientation",
      "Community Emergency Response Team (CERT) Workshop",
    ],
  },
];

const HAZARD_COLORS: Record<HazardKey, string> = {
  flash: "#F59E0B",
  river: "#3B82F6",
  coastal: "#6366F1",
  urban: "#8B5CF6",
};

export default function ProtocolsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedKey, setExpandedKey] = useState<HazardKey | null>(null);

  const filteredProtocols = useMemo(() => {
    if (!searchQuery.trim()) return PROTOCOLS;
    const q = searchQuery.toLowerCase();
    return PROTOCOLS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.steps.some((s) => s.toLowerCase().includes(q)) ||
        p.safetyReminders.some((r) => r.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const toggleExpand = (key: HazardKey) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedKey(expandedKey === key ? null : key);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Response Protocols</Text>
      </View>

      <View style={styles.searchWrapper}>
        <Ionicons
          name="search-outline"
          size={18}
          color={SUBTEXT}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search protocols..."
          placeholderTextColor={SUBTEXT}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={18} color={SUBTEXT} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.safetyBanner}>
          <Ionicons name="warning" size={20} color={DANGER} />
          <Text style={styles.safetyBannerText} numberOfLines={3}>
            Always prioritize your safety and the safety of your team. Follow
            all protocols and maintain communication with the command center.
            Never operate alone in hazardous conditions.
          </Text>
        </View>

        {filteredProtocols.map((protocol) => {
          const isExpanded = expandedKey === protocol.key;
          const hazardColor = HAZARD_COLORS[protocol.key];
          return (
            <View key={protocol.key} style={styles.protocolCard}>
              <TouchableOpacity
                style={styles.protocolHeader}
                onPress={() => toggleExpand(protocol.key)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: hazardColor + "15" },
                  ]}
                >
                  <Ionicons
                    name={protocol.icon as any}
                    size={24}
                    color={hazardColor}
                  />
                </View>
                <View style={styles.protocolHeaderText}>
                  <Text style={styles.protocolTitle}>{protocol.title}</Text>
                  <Text style={styles.protocolDesc} numberOfLines={1}>
                    {protocol.description}
                  </Text>
                </View>
                <Ionicons
                  name={isExpanded ? "chevron-up" : "chevron-down"}
                  size={22}
                  color={SUBTEXT}
                />
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.protocolBody}>
                  <Text style={styles.protocolFullDesc}>
                    {protocol.description}
                  </Text>

                  <Text style={styles.subTitle}>Step-by-Step Procedures</Text>
                  {protocol.steps.map((step, idx) => (
                    <View key={idx} style={styles.stepRow}>
                      <View
                        style={[
                          styles.stepNumber,
                          { backgroundColor: hazardColor },
                        ]}
                      >
                        <Text style={styles.stepNumberText}>{idx + 1}</Text>
                      </View>
                      <Text style={styles.stepText}>{step}</Text>
                    </View>
                  ))}

                  <View style={styles.warningBox}>
                    <View style={styles.warningHeader}>
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color={DANGER}
                      />
                      <Text style={styles.warningTitle}>Safety Reminders</Text>
                    </View>
                    {protocol.safetyReminders.map((reminder, idx) => (
                      <View key={idx} style={styles.reminderRow}>
                        <Ionicons
                          name="shield-checkmark"
                          size={14}
                          color={DANGER}
                          style={{ marginRight: 8, marginTop: 2 }}
                        />
                        <Text style={styles.reminderText}>{reminder}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.trainingSection}>
                    <Text style={styles.trainingTitle}>Training Resources</Text>
                    {protocol.trainingResources.map((resource, idx) => (
                      <View key={idx} style={styles.trainingRow}>
                        <Ionicons
                          name="document-text-outline"
                          size={16}
                          color={PRIMARY}
                          style={{ marginRight: 8, marginTop: 1 }}
                        />
                        <Text style={styles.trainingText}>{resource}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {filteredProtocols.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color={BORDER} />
            <Text style={styles.emptyText}>No protocols found</Text>
            <Text style={styles.emptySubtext}>Try a different search term</Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    backgroundColor: PRIMARY,
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: TEXT,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  safetyBanner: {
    flexDirection: "row",
    backgroundColor: WARNING_BG,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: WARNING_BORDER,
    alignItems: "flex-start",
  },
  safetyBannerText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 18,
  },
  protocolCard: {
    backgroundColor: CARD,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
  },
  protocolHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  protocolHeaderText: {
    flex: 1,
  },
  protocolTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: TEXT,
    marginBottom: 2,
  },
  protocolDesc: {
    fontSize: 13,
    color: SUBTEXT,
  },
  protocolBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  protocolFullDesc: {
    fontSize: 14,
    color: SUBTEXT,
    lineHeight: 20,
    marginTop: 14,
    marginBottom: 16,
  },
  subTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: TEXT,
    marginBottom: 10,
  },
  stepRow: {
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 1,
  },
  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: TEXT,
    lineHeight: 20,
  },
  warningBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  warningHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 6,
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: DANGER,
  },
  reminderRow: {
    flexDirection: "row",
    marginBottom: 8,
    alignItems: "flex-start",
  },
  reminderText: {
    flex: 1,
    fontSize: 13,
    color: "#991B1B",
    lineHeight: 18,
  },
  trainingSection: {
    marginTop: 4,
  },
  trainingTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: TEXT,
    marginBottom: 10,
  },
  trainingRow: {
    flexDirection: "row",
    marginBottom: 8,
    alignItems: "flex-start",
  },
  trainingText: {
    flex: 1,
    fontSize: 14,
    color: PRIMARY,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: "600",
    color: SUBTEXT,
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: BORDER,
    marginTop: 4,
  },
});
