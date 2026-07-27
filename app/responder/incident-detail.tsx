import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  StatusBar,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";

type Severity = "low" | "moderate" | "high" | "critical";
type Status = "pending" | "in_progress" | "resolved";

interface IncidentData {
  id: string;
  title: string;
  type: string;
  severity: Severity;
  description: string;
  status: Status;
  progressStep: number;
  address: string;
  eta: string;
  distance: string;
  reporter: string;
  reporterPhone: string;
}

const SEVERITY_COLORS: Record<Severity, string> = {
  low: "#22C55E",
  moderate: "#F59E0B",
  high: "#F97316",
  critical: "#DC2626",
};

const STATUS_COLORS: Record<Status, string> = {
  pending: "#EAB308",
  in_progress: "#3B82F6",
  resolved: "#22C55E",
};

const PROGRESS_STEPS = ["Pending", "En Route", "On Scene", "Resolved"];

const MOCK_DATA: Record<string, IncidentData> = {
  "1": {
    id: "1",
    title: "Flash Flood in Tondo Main Road",
    type: "Flash Flood",
    severity: "critical",
    description:
      "Rapidly rising floodwater has inundated the main road in Tondo. Several vehicles are stranded and residents on the ground floor are calling for evacuation assistance. Water level is estimated at 2-3 feet and still rising. Multiple families affected.",
    status: "in_progress",
    progressStep: 2,
    address: "123 Rizal Ave, Tondo, Manila",
    eta: "12 min",
    distance: "1.2 km",
    reporter: "Juan Dela Cruz",
    reporterPhone: "+63 917 123 4567",
  },
  "2": {
    id: "2",
    title: "Rising Water Level in Pasig River",
    type: "River Overflow",
    severity: "high",
    description:
      "Pasig River water level has exceeded critical mark. Nearby communities are being advised to evacuate. The riverbank near the bridge shows signs of erosion. Emergency pumping stations have been activated.",
    status: "in_progress",
    progressStep: 1,
    address: "Pasig River Bridge, Mandaluyong",
    eta: "25 min",
    distance: "3.4 km",
    reporter: "Maria Santos",
    reporterPhone: "+63 918 234 5678",
  },
  "3": {
    id: "3",
    title: "Drainage Overflow in Recto",
    type: "Drainage Issue",
    severity: "moderate",
    status: "in_progress",
    progressStep: 2,
    address: "Recto Ave, Manila",
    description:
      "Storm drain at the intersection of Recto and Legarda is overflowing, causing street flooding. Water is approximately 1 foot deep. Pedestrian and light vehicle traffic is severely affected.",
    eta: "8 min",
    distance: "2.1 km",
    reporter: "Pedro Reyes",
    reporterPhone: "+63 920 345 6789",
  },
  "4": {
    id: "4",
    title: "Blocked Storm Drain in Sampaloc",
    type: "Drainage Issue",
    severity: "low",
    status: "resolved",
    progressStep: 3,
    address: "Sampaloc, Manila",
    description:
      "A blocked storm drain caused localized flooding. The obstruction has been cleared by the response team. Road is now passable and water is receding.",
    eta: "0 min",
    distance: "0 km",
    reporter: "Ana Cruz",
    reporterPhone: "+63 919 456 7890",
  },
  "5": {
    id: "5",
    title: "Neighborhood Submerged in Floodwater",
    type: "Urban Flooding",
    severity: "high",
    status: "pending",
    progressStep: 0,
    address: "Blk 7, Bagong Barrio, Caloocan",
    description:
      "An entire neighborhood block is submerged in waist-deep floodwater. Residents are trapped on upper floors. Emergency evacuation required immediately. At least 15 households affected.",
    eta: "30 min",
    distance: "5.8 km",
    reporter: "Rico Bautista",
    reporterPhone: "+63 921 567 8901",
  },
};

export default function IncidentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>("in_progress");
  const [notes, setNotes] = useState("");
  const [incident, setIncident] = useState<IncidentData>(
    MOCK_DATA[id || "1"] || MOCK_DATA["1"]
  );

  const handleStatusUpdate = () => {
    const stepMap: Record<string, number> = {
      pending: 0,
      in_progress: 2,
      resolved: 3,
    };
    setIncident((prev) => ({
      ...prev,
      status: selectedStatus as Status,
      progressStep: stepMap[selectedStatus] ?? prev.progressStep,
    }));
    setModalVisible(false);
    setNotes("");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F7FB" />

      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={22} color="#172033" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Incident Details</Text>
        <TouchableOpacity
          style={styles.chatButton}
          activeOpacity={0.7}
          onPress={() => {}}
        >
          <Ionicons name="chatbubble-outline" size={20} color="#0F766E" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.severityBadge,
              { backgroundColor: SEVERITY_COLORS[incident.severity] },
            ]}
          >
            <Text style={styles.badgeText}>
              {incident.severity.toUpperCase()}
            </Text>
          </View>
          <View
            style={[
              styles.typeBadge,
            ]}
          >
            <Ionicons name="flash-outline" size={14} color="#64748B" />
            <Text style={styles.typeBadgeText}>{incident.type}</Text>
          </View>
        </View>

        <Text style={styles.title}>{incident.title}</Text>
        <Text style={styles.description}>{incident.description}</Text>

        <View style={styles.locationCard}>
          <View style={styles.mapPlaceholder}>
            <Ionicons name="map-outline" size={48} color="#CBD5E1" />
            <Text style={styles.mapText}>Map View</Text>
          </View>
          <View style={styles.locationInfo}>
            <Ionicons name="location" size={18} color="#0F766E" />
            <View style={{ flex: 1 }}>
              <Text style={styles.locationAddress}>{incident.address}</Text>
              <Text style={styles.locationCoords}>
                Lat: 14.5995, Lng: 120.9842
              </Text>
            </View>
            <TouchableOpacity style={styles.directionsButton} activeOpacity={0.7}>
              <Ionicons name="navigate" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Response Progress</Text>
          <View style={styles.stepperContainer}>
            {PROGRESS_STEPS.map((step, index) => {
              const isActive = index <= incident.progressStep;
              const isCurrent = index === incident.progressStep;
              const isLast = index === PROGRESS_STEPS.length - 1;

              return (
                <View key={step} style={styles.stepperItem}>
                  <View style={styles.stepperLeft}>
                    <View
                      style={[
                        styles.dot,
                        isActive && styles.dotActive,
                        isCurrent && styles.dotCurrent,
                      ]}
                    >
                      {isCurrent && (
                        <View style={styles.dotInner} />
                      )}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.line,
                          index < incident.progressStep && styles.lineActive,
                        ]}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      isActive && styles.stepLabelActive,
                      isCurrent && styles.stepLabelCurrent,
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route Info</Text>
          <View style={styles.routeCard}>
            <View style={styles.routeItem}>
              <View style={styles.routeIcon}>
                <Ionicons name="time-outline" size={20} color="#0F766E" />
              </View>
              <View>
                <Text style={styles.routeLabel}>Estimated Arrival</Text>
                <Text style={styles.routeValue}>{incident.eta}</Text>
              </View>
            </View>
            <View style={styles.routeDivider} />
            <View style={styles.routeItem}>
              <View style={styles.routeIcon}>
                <Ionicons name="navigate-outline" size={20} color="#0F766E" />
              </View>
              <View>
                <Text style={styles.routeLabel}>Distance</Text>
                <Text style={styles.routeValue}>{incident.distance}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reporter</Text>
          <View style={styles.reporterCard}>
            <View style={styles.reporterAvatar}>
              <Ionicons name="person" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.reporterInfo}>
              <Text style={styles.reporterName}>{incident.reporter}</Text>
              <Text style={styles.reporterPhone}>{incident.reporterPhone}</Text>
            </View>
            <TouchableOpacity style={styles.callButton} activeOpacity={0.7}>
              <Ionicons name="call" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.updateStatusButton}
            onPress={() => {
              setSelectedStatus(incident.status);
              setModalVisible(true);
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            <Text style={styles.updateStatusButtonText}>Update Status</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Update Incident Status</Text>

            <Text style={styles.modalLabel}>Status</Text>
            <View style={styles.statusOptions}>
              {(["pending", "in_progress", "resolved"] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.statusOption,
                    selectedStatus === s && styles.statusOptionActive,
                    { borderColor: STATUS_COLORS[s] },
                    selectedStatus === s && { backgroundColor: STATUS_COLORS[s] },
                  ]}
                  onPress={() => setSelectedStatus(s)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === s && styles.statusOptionTextActive,
                    ]}
                  >
                    {s === "pending"
                      ? "Pending"
                      : s === "in_progress"
                      ? "In Progress"
                      : "Resolved"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Notes</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add notes about the status update..."
              placeholderTextColor="#94A3B8"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Text style={styles.modalLabel}>Photo Attachment</Text>
            <TouchableOpacity style={styles.photoAttachButton} activeOpacity={0.7}>
              <Ionicons name="camera-outline" size={22} color="#64748B" />
              <Text style={styles.photoAttachText}>Add Photo</Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={handleStatusUpdate}
                activeOpacity={0.7}
              >
                <Text style={styles.modalSubmitText}>Submit Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 56 : 44,
    paddingBottom: 12,
  },
  backButton: {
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
  topBarTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#172033",
  },
  chatButton: {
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#172033",
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: "#64748B",
    marginBottom: 20,
  },
  locationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mapPlaceholder: {
    height: 160,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  mapText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 6,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 10,
  },
  locationAddress: {
    fontSize: 14,
    fontWeight: "600",
    color: "#172033",
  },
  locationCoords: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 2,
  },
  directionsButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#172033",
    marginBottom: 14,
  },
  stepperContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  stepperItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepperLeft: {
    alignItems: "center",
    marginRight: 14,
    width: 20,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  dotActive: {
    backgroundColor: "#0F766E",
  },
  dotCurrent: {
    backgroundColor: "#0F766E",
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  dotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  line: {
    width: 2,
    height: 28,
    backgroundColor: "#E2E8F0",
    marginTop: 4,
  },
  lineActive: {
    backgroundColor: "#0F766E",
  },
  stepLabel: {
    fontSize: 14,
    color: "#94A3B8",
    paddingBottom: 20,
  },
  stepLabelActive: {
    color: "#172033",
    fontWeight: "500",
  },
  stepLabelCurrent: {
    color: "#0F766E",
    fontWeight: "700",
  },
  routeCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  routeItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  routeIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F0FDFA",
    alignItems: "center",
    justifyContent: "center",
  },
  routeDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 12,
  },
  routeLabel: {
    fontSize: 12,
    color: "#94A3B8",
  },
  routeValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#172033",
    marginTop: 2,
  },
  reporterCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    gap: 12,
  },
  reporterAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
  },
  reporterInfo: {
    flex: 1,
  },
  reporterName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#172033",
  },
  reporterPhone: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0F766E",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  updateStatusButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0F766E",
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    shadowColor: "#0F766E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  updateStatusButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#172033",
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#172033",
    marginBottom: 8,
  },
  statusOptions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  statusOptionActive: {
    borderWidth: 0,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  statusOptionTextActive: {
    color: "#FFFFFF",
  },
  notesInput: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#172033",
    height: 100,
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
  },
  photoAttachButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    borderRadius: 12,
    paddingVertical: 18,
    gap: 8,
    marginBottom: 24,
  },
  photoAttachText: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "500",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748B",
  },
  modalSubmitButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#0F766E",
    alignItems: "center",
  },
  modalSubmitText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
