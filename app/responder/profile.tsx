import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";

const PRIMARY = "#0F766E";
const BG = "#F4F7FB";
const CARD = "#FFFFFF";
const TEXT = "#172033";
const SUBTEXT = "#64748B";
const DANGER = "#DC2626";
const BORDER = "#E2E8F0";
const DUTY_ON = "#22C55E";
const DUTY_OFF = "#94A3B8";

export default function ProfileScreen() {
  const { logout } = useAuth();
  const router = useRouter();

  const [isOnDuty, setIsOnDuty] = useState(true);
  const [name, setName] = useState("Juan Dela Cruz");
  const [email, setEmail] = useState("juan.delacruz@floodtrack.ph");
  const [phone, setPhone] = useState("+63 917 123 4567");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const getPasswordStrength = (pw: string): { label: string; color: string; width: `${number}%` } => {
    if (pw.length === 0) return { label: "", color: BORDER, width: "0%" };
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { label: "Weak", color: DANGER, width: "20%" };
    if (score <= 2) return { label: "Fair", color: "#F59E0B", width: "40%" };
    if (score <= 3) return { label: "Good", color: "#3B82F6", width: "60%" };
    if (score <= 4) return { label: "Strong", color: "#22C55E", width: "80%" };
    return { label: "Very Strong", color: "#10B981", width: "100%" };
  };

  const strength = getPasswordStrength(newPassword);

  const handleSaveProfile = () => {
    Alert.alert("Profile Updated", "Your profile has been saved successfully.", [
      { text: "OK" },
    ]);
    setEditMode(false);
  };

  const handleChangePassword = () => {
    if (!currentPassword) {
      Alert.alert("Error", "Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert("Error", "New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match.");
      return;
    }
    Alert.alert("Password Changed", "Your password has been updated.", [
      { text: "OK" },
    ]);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleLogout = () => {
    setShowLogoutModal(false);
    logout();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitials}>
                {name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity style={styles.cameraBtn} activeOpacity={0.7}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{name}</Text>
          <Text style={styles.profileRole}>Responder</Text>
        </View>

        <View style={styles.dutyCard}>
          <View style={styles.dutyLeft}>
            <View
              style={[
                styles.dutyIndicator,
                { backgroundColor: isOnDuty ? DUTY_ON : DUTY_OFF },
              ]}
            />
            <View>
              <Text style={styles.dutyLabel}>
                {isOnDuty ? "On Duty" : "Off Duty"}
              </Text>
              <Text style={styles.dutySubtext}>
                {isOnDuty
                  ? "You are currently active"
                  : "You are currently inactive"}
              </Text>
            </View>
          </View>
          <Switch
            value={isOnDuty}
            onValueChange={setIsOnDuty}
            trackColor={{ false: DUTY_OFF, true: "#86EFAC" }}
            thumbColor={isOnDuty ? DUTY_ON : "#FFFFFF"}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>142</Text>
            <Text style={styles.statLabel}>Total Resolved</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statValue}>8m</Text>
            <Text style={styles.statLabel}>Avg Response</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={16} color="#F59E0B" />
              <Text style={styles.statValue}>4.9</Text>
            </View>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <TouchableOpacity
              onPress={() => setEditMode(!editMode)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.editBtn, editMode && { color: DANGER }]}
              >
                {editMode ? "Cancel" : "Edit"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Ionicons name="person-outline" size={18} color={SUBTEXT} />
            {editMode ? (
              <TextInput
                style={styles.fieldInput}
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
                placeholderTextColor={SUBTEXT}
              />
            ) : (
              <Text style={styles.fieldValue}>{name}</Text>
            )}
          </View>

          <View style={styles.fieldDivider} />

          <View style={styles.field}>
            <Ionicons name="mail-outline" size={18} color={SUBTEXT} />
            {editMode ? (
              <TextInput
                style={styles.fieldInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                placeholderTextColor={SUBTEXT}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            ) : (
              <Text style={styles.fieldValue}>{email}</Text>
            )}
          </View>

          <View style={styles.fieldDivider} />

          <View style={styles.field}>
            <Ionicons name="call-outline" size={18} color={SUBTEXT} />
            {editMode ? (
              <TextInput
                style={styles.fieldInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone"
                placeholderTextColor={SUBTEXT}
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.fieldValue}>{phone}</Text>
            )}
          </View>

          {editMode && (
            <TouchableOpacity
              style={styles.saveProfileBtn}
              onPress={handleSaveProfile}
              activeOpacity={0.8}
            >
              <Text style={styles.saveProfileBtnText}>Save Changes</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>

          <View style={styles.passwordField}>
            <Ionicons name="lock-closed-outline" size={18} color={SUBTEXT} />
            <TextInput
              style={styles.fieldInput}
              placeholder="Current password"
              placeholderTextColor={SUBTEXT}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry={!showCurrentPassword}
            />
            <TouchableOpacity
              onPress={() => setShowCurrentPassword(!showCurrentPassword)}
            >
              <Ionicons
                name={showCurrentPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={SUBTEXT}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.fieldDivider} />

          <View style={styles.passwordField}>
            <Ionicons name="lock-closed-outline" size={18} color={SUBTEXT} />
            <TextInput
              style={styles.fieldInput}
              placeholder="New password"
              placeholderTextColor={SUBTEXT}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNewPassword}
            />
            <TouchableOpacity
              onPress={() => setShowNewPassword(!showNewPassword)}
            >
              <Ionicons
                name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={SUBTEXT}
              />
            </TouchableOpacity>
          </View>

          {newPassword.length > 0 && (
            <View style={styles.strengthMeter}>
              <View style={styles.strengthBarBg}>
                <View
                  style={[
                    styles.strengthBarFill,
                    { width: strength.width, backgroundColor: strength.color },
                  ]}
                />
              </View>
              <Text style={[styles.strengthLabel, { color: strength.color }]}>
                {strength.label}
              </Text>
            </View>
          )}

          <View style={styles.fieldDivider} />

          <View style={styles.passwordField}>
            <Ionicons name="lock-closed-outline" size={18} color={SUBTEXT} />
            <TextInput
              style={styles.fieldInput}
              placeholder="Confirm new password"
              placeholderTextColor={SUBTEXT}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={SUBTEXT}
              />
            </TouchableOpacity>
          </View>

          {newPassword &&
            confirmPassword &&
            newPassword !== confirmPassword && (
              <Text style={styles.errorText}>Passwords do not match</Text>
            )}

          <TouchableOpacity
            style={styles.changePasswordBtn}
            onPress={handleChangePassword}
            activeOpacity={0.8}
          >
            <Text style={styles.changePasswordBtnText}>Update Password</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Preferences</Text>

          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Ionicons name="notifications-outline" size={20} color={TEXT} />
              <Text style={styles.prefLabel}>Push Notifications</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "#E2E8F0", true: "#99F6E4" }}
              thumbColor={notificationsEnabled ? PRIMARY : "#FFFFFF"}
            />
          </View>

          <View style={styles.prefDivider} />

          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Ionicons name="volume-high-outline" size={20} color={TEXT} />
              <Text style={styles.prefLabel}>Sound Alerts</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: "#E2E8F0", true: "#99F6E4" }}
              thumbColor={soundEnabled ? PRIMARY : "#FFFFFF"}
            />
          </View>

          <View style={styles.prefDivider} />

          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Ionicons
                name="phone-portrait-outline"
                size={20}
                color={TEXT}
              />
              <Text style={styles.prefLabel}>Vibration</Text>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={setVibrationEnabled}
              trackColor={{ false: "#E2E8F0", true: "#99F6E4" }}
              thumbColor={vibrationEnabled ? PRIMARY : "#FFFFFF"}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/responder/protocols")}
          activeOpacity={0.7}
        >
          <View style={styles.menuLeft}>
            <View style={[styles.menuIconWrap, { backgroundColor: "#EEF2FF" }]}>
              <Ionicons name="book-outline" size={20} color="#6366F1" />
            </View>
            <Text style={styles.menuLabel}>Response Protocols</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={SUBTEXT} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => setShowLogoutModal(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color={DANGER} />
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowLogoutModal(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="log-out-outline" size={32} color={DANGER} />
            </View>
            <Text style={styles.modalTitle}>Confirm Logout</Text>
            <Text style={styles.modalDesc}>
              Are you sure you want to log out? You will need to sign in again
              to access your responder account.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowLogoutModal(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalLogoutBtn}
                onPress={handleLogout}
                activeOpacity={0.7}
              >
                <Text style={styles.modalLogoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: TEXT,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: CARD,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "700",
    color: TEXT,
  },
  profileRole: {
    fontSize: 15,
    color: SUBTEXT,
    marginTop: 2,
  },
  dutyCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dutyLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  dutyIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  dutyLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT,
  },
  dutySubtext: {
    fontSize: 13,
    color: SUBTEXT,
    marginTop: 1,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    alignItems: "center",
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: BORDER,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: TEXT,
  },
  statLabel: {
    fontSize: 12,
    color: SUBTEXT,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  section: {
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT,
  },
  editBtn: {
    fontSize: 14,
    fontWeight: "600",
    color: PRIMARY,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    color: TEXT,
    paddingVertical: 4,
  },
  fieldValue: {
    flex: 1,
    fontSize: 15,
    color: TEXT,
  },
  fieldDivider: {
    height: 1,
    backgroundColor: BORDER,
  },
  saveProfileBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveProfileBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  passwordField: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  strengthMeter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 4,
    gap: 10,
  },
  strengthBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: BORDER,
    overflow: "hidden",
  },
  strengthBarFill: {
    height: 6,
    borderRadius: 3,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: "600",
    minWidth: 70,
    textAlign: "right",
  },
  errorText: {
    fontSize: 13,
    color: DANGER,
    marginTop: 6,
  },
  changePasswordBtn: {
    backgroundColor: PRIMARY,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 14,
  },
  changePasswordBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  prefLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  prefLabel: {
    fontSize: 15,
    color: TEXT,
  },
  prefDivider: {
    height: 1,
    backgroundColor: BORDER,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: TEXT,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: CARD,
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: "#FECACA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutBtnText: {
    color: DANGER,
    fontSize: 16,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  modalContent: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
  },
  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: TEXT,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    color: SUBTEXT,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: TEXT,
  },
  modalLogoutBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: DANGER,
    alignItems: "center",
  },
  modalLogoutText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
