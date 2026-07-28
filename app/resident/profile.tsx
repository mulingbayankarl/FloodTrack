import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { getServerIP, setServerIP, isUsingCustomIP } from '../../api/serverConfig';

type PasswordStrength = 'weak' | 'medium' | 'strong' | 'very_strong';

const STRENGTH_CONFIG: Record<PasswordStrength, { color: string; label: string; width: `${number}%` }> = {
  weak: { color: '#DC2626', label: 'Weak', width: '25%' },
  medium: { color: '#F59E0B', label: 'Medium', width: '50%' },
  strong: { color: '#22C55E', label: 'Strong', width: '75%' },
  very_strong: { color: '#0F766E', label: 'Very Strong', width: '100%' },
};

function getPasswordStrength(password: string): PasswordStrength | null {
  if (password.length === 0) return null;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (score <= 1) return 'weak';
  if (score === 2) return 'medium';
  if (score <= 4) return 'strong';
  return 'very_strong';
}


interface NotificationPrefs {
  criticalAlerts: boolean;
  advisoryAlerts: boolean;
  reportStatusUpdates: boolean;
  chatMessages: boolean;
  familySafetyAlerts: boolean;
}

const NOTIF_ITEMS: { key: keyof NotificationPrefs; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'criticalAlerts', label: 'Critical Alerts', icon: 'warning' },
  { key: 'advisoryAlerts', label: 'Advisory Alerts', icon: 'information-circle' },
  { key: 'reportStatusUpdates', label: 'Report Status Updates', icon: 'document-text' },
  { key: 'chatMessages', label: 'Chat Messages', icon: 'chatbubble' },
  { key: 'familySafetyAlerts', label: 'Family Safety Alerts', icon: 'people' },
];

export default function ProfileScreen() {
  const { width } = useWindowDimensions();
  const { user, updateProfile, logout } = useAuth();

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.full_name ?? '');
  const [editEmail, setEditEmail] = useState(user?.email ?? '');
  const [editAddress, setEditAddress] = useState(user?.address ?? '');
  const [editZipCode, setEditZipCode] = useState(user?.zip_code ?? '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>({
    criticalAlerts: true,
    advisoryAlerts: true,
    reportStatusUpdates: true,
    chatMessages: false,
    familySafetyAlerts: true,
  });

  const [serverIP, setServerIPState] = useState(getServerIP());
  const [isCustomIP, setIsCustomIP] = useState(isUsingCustomIP());

  const isSmallScreen = width < 380;

  const toggleNotif = useCallback((key: keyof NotificationPrefs) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSaveProfile = useCallback(async () => {
    if (!editName.trim() || !editEmail.trim()) {
      Alert.alert('Error', 'Name and email are required.');
      return;
    }
    const result = await updateProfile({ full_name: editName, email: editEmail, address: editAddress, zip_code: editZipCode });
    if (result.success) {
      setEditingProfile(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } else {
      Alert.alert('Error', result.message);
    }
  }, [editName, editEmail, editAddress, editZipCode, updateProfile]);

  const handleSavePassword = useCallback(() => {
    if (!currentPassword) {
      Alert.alert('Error', 'Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    Alert.alert('Success', 'Password changed successfully.');
  }, [currentPassword, newPassword, confirmPassword]);

  const handleLogout = useCallback(() => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }, [logout]);

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I understand, delete my account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'Type DELETE to confirm account deletion.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    logout();
                    router.replace('/(auth)/login');
                  },
                },
              ],
            );
          },
        },
      ],
    );
  }, [logout]);

  const handleSaveServerIP = useCallback(() => {
    const ip = serverIP.trim();
    if (ip && !/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
      Alert.alert('Invalid IP', 'Please enter a valid IP address (e.g. 192.168.1.5)');
      return;
    }
    setServerIP(ip);
    setIsCustomIP(isUsingCustomIP());
    Alert.alert('Saved', `Server IP set to: ${ip || 'auto-detect'}`);
  }, [serverIP]);

  const strength = getPasswordStrength(newPassword);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
          <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 22 : 26 }]}>Profile</Text>
        </View>

        {/* Profile Header */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitials}>
                {user?.full_name.split(' ').map((n) => n[0]).join('') ?? '?'}
              </Text>
            </View>
            <TouchableOpacity style={styles.cameraOverlay} activeOpacity={0.7}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={[styles.userName, { fontSize: isSmallScreen ? 18 : 20 }]}>
            {editingProfile ? editName : user?.full_name ?? 'Not set'}
          </Text>
          <Text style={styles.userEmail}>
            {editingProfile ? editEmail : user?.email ?? 'Not set'}
          </Text>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#0F766E" />
            <Text style={styles.roleBadgeText}>{(user?.role ?? 'resident').charAt(0).toUpperCase() + (user?.role ?? 'resident').slice(1)}</Text>
          </View>
          <TouchableOpacity
            style={styles.editProfileButton}
            activeOpacity={0.7}
            onPress={() => {
              if (editingProfile) {
                handleSaveProfile();
              } else {
                setEditingProfile(true);
              }
            }}
          >
            <Ionicons
              name={editingProfile ? 'checkmark-circle' : 'create-outline'}
              size={18}
              color="#0F766E"
            />
            <Text style={styles.editProfileText}>
              {editingProfile ? 'Save Profile' : 'Edit Profile'}
            </Text>
          </TouchableOpacity>
          {editingProfile && (
            <TouchableOpacity
              style={styles.cancelEditButton}
              activeOpacity={0.7}
              onPress={() => {
                setEditingProfile(false);
                setEditName(user?.full_name ?? '');
                setEditEmail(user?.email ?? '');
                setEditAddress(user?.address ?? '');
                setEditZipCode(user?.zip_code ?? '');
              }}
            >
              <Text style={styles.cancelEditText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Profile Info Section */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16, marginTop: 12 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 14 : 15 }]}>
            Personal Information
          </Text>

          {editingProfile ? (
            <View style={styles.editFieldsContainer}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter your full name"
                placeholderTextColor="#94A3B8"
              />
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.textInput}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Enter your email"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={styles.fieldLabel}>Address</Text>
              <TextInput
                style={styles.textInput}
                value={editAddress}
                onChangeText={setEditAddress}
                placeholder="Enter your address"
                placeholderTextColor="#94A3B8"
              />
              <Text style={styles.fieldLabel}>Zip Code</Text>
              <TextInput
                style={styles.textInput}
                value={editZipCode}
                onChangeText={setEditZipCode}
                placeholder="Enter your zip code"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={4}
              />
            </View>
          ) : (
            <View>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="location-outline" size={18} color="#0F766E" />
                  <View style={styles.infoTextGroup}>
                    <Text style={styles.infoLabel}>Home Address</Text>
                    <Text style={styles.infoValue}>{user?.address ?? 'Not set'}</Text>
                  </View>
                </View>
                <TouchableOpacity activeOpacity={0.6} onPress={() => setEditingProfile(true)}>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </TouchableOpacity>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="mail-outline" size={18} color="#0F766E" />
                  <View style={styles.infoTextGroup}>
                    <Text style={styles.infoLabel}>Email</Text>
                    <Text style={styles.infoValue}>{user?.email ?? 'Not set'}</Text>
                  </View>
                </View>
                <TouchableOpacity activeOpacity={0.6} onPress={() => setEditingProfile(true)}>
                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </TouchableOpacity>
              </View>
              <View style={styles.infoRow}>
                <View style={styles.infoLeft}>
                  <Ionicons name="grid-outline" size={18} color="#0F766E" />
                  <View style={styles.infoTextGroup}>
                    <Text style={styles.infoLabel}>Zip Code</Text>
                    <Text style={styles.infoValue}>{user?.zip_code ?? 'Not set'}</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                <View style={styles.infoLeft}>
                  <Ionicons name="calendar-outline" size={18} color="#0F766E" />
                  <View style={styles.infoTextGroup}>
                    <Text style={styles.infoLabel}>Member Since</Text>
                    <Text style={styles.infoValue}>{user?.id ? `Since ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}` : 'Not set'}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Change Password Section */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16, marginTop: 12 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 14 : 15 }]}>
            Change Password
          </Text>

          <Text style={styles.fieldLabel}>Current Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showCurrentPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              activeOpacity={0.6}
            >
              <Ionicons
                name={showCurrentPassword ? 'eye-off' : 'eye'}
                size={20}
                color="#94A3B8"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>New Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Enter new password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showNewPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowNewPassword(!showNewPassword)}
              activeOpacity={0.6}
            >
              <Ionicons
                name={showNewPassword ? 'eye-off' : 'eye'}
                size={20}
                color="#94A3B8"
              />
            </TouchableOpacity>
          </View>

          {strength && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBarBg}>
                <View
                  style={[
                    styles.strengthBarFill,
                    { backgroundColor: STRENGTH_CONFIG[strength].color, width: STRENGTH_CONFIG[strength].width },
                  ]}
                />
              </View>
              <Text style={[styles.strengthLabel, { color: STRENGTH_CONFIG[strength].color }]}>
                {STRENGTH_CONFIG[strength].label}
              </Text>
            </View>
          )}

          <Text style={styles.fieldLabel}>Confirm New Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              activeOpacity={0.6}
            >
              <Ionicons
                name={showConfirmPassword ? 'eye-off' : 'eye'}
                size={20}
                color="#94A3B8"
              />
            </TouchableOpacity>
          </View>

          {confirmPassword.length > 0 && newPassword !== confirmPassword && (
            <Text style={styles.errorText}>Passwords do not match</Text>
          )}

          <Text style={styles.passwordRequirements}>
            Password must be at least 8 characters with a mix of letters, numbers, and symbols.
          </Text>

          <TouchableOpacity
            style={[
              styles.savePasswordButton,
              (!currentPassword || !newPassword || !confirmPassword) && styles.savePasswordButtonDisabled,
            ]}
            activeOpacity={0.7}
            onPress={handleSavePassword}
            disabled={!currentPassword || !newPassword || !confirmPassword}
          >
            <Ionicons name="lock-closed" size={18} color="#FFFFFF" />
            <Text style={styles.savePasswordText}>Save Password</Text>
          </TouchableOpacity>
        </View>

        {/* Notification Preferences */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16, marginTop: 12 }]}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="notifications-outline" size={18} color="#0F766E" />
            <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 14 : 15, marginBottom: 0 }]}>
              Notification Preferences
            </Text>
          </View>

          {NOTIF_ITEMS.map((item, index) => (
            <View
              key={item.key}
              style={[
                styles.notifRow,
                index === NOTIF_ITEMS.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={styles.notifLeft}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={notifPrefs[item.key] ? '#0F766E' : '#94A3B8'}
                />
                <Text style={[styles.notifLabel, { fontSize: isSmallScreen ? 13 : 14 }]}>
                  {item.label}
                </Text>
              </View>
              <Switch
                value={notifPrefs[item.key]}
                onValueChange={() => toggleNotif(item.key)}
                trackColor={{ false: '#E2E8F0', true: '#0F766E' }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#E2E8F0"
              />
            </View>
          ))}
        </View>

        {/* Server Settings */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16, marginTop: 12 }]}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="server-outline" size={18} color="#0F766E" />
            <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 14 : 15, marginBottom: 0 }]}>
              Server Settings
            </Text>
          </View>

          <Text style={[styles.fieldLabel, { marginTop: 0 }]}>Server IP Address</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              value={serverIP}
              onChangeText={setServerIPState}
              placeholder="Auto-detect (leave empty)"
              placeholderTextColor="#94A3B8"
              keyboardType="numbers-and-punctuation"
              autoCapitalize="none"
            />
            {isCustomIP && (
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => {
                  setServerIP('');
                  setServerIPState('');
                  setIsCustomIP(false);
                  Alert.alert('Reset', 'IP set to auto-detect');
                }}
                activeOpacity={0.6}
              >
                <Ionicons name="close-circle" size={20} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.passwordRequirements}>
            {isCustomIP
              ? 'Using custom IP. Leave empty to auto-detect from WiFi.'
              : 'Auto-detecting IP from WiFi. Enter a custom IP to override.'}
          </Text>

          <TouchableOpacity
            style={styles.savePasswordButton}
            activeOpacity={0.7}
            onPress={handleSaveServerIP}
          >
            <Ionicons name="save-outline" size={18} color="#FFFFFF" />
            <Text style={styles.savePasswordText}>Save Server IP</Text>
          </TouchableOpacity>
        </View>

        {/* Account Actions */}
        <View style={[styles.card, { marginHorizontal: isSmallScreen ? 12 : 16, marginTop: 15, marginBottom: 1 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 14 : 15 }]}>
            Account
          </Text>

          <TouchableOpacity
            style={styles.logoutButton}
            activeOpacity={0.7}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#DC2626" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteAccountButton}
            activeOpacity={0.7}
            onPress={handleDeleteAccount}
          >
            <Ionicons name="trash-outline" size={20} color="#DC2626" />
            <Text style={styles.deleteAccountText}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 50,
    paddingBottom: 12,
  },
  headerTitle: {
    fontWeight: '700',
    color: '#172033',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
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
  avatarContainer: {
    alignSelf: 'center',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0F766E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
  },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#172033',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontWeight: '700',
    color: '#172033',
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#0F766E15',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    gap: 4,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F766E',
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 14,
    gap: 6,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F766E',
  },
  cancelEditButton: {
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 6,
  },
  cancelEditText: {
    fontSize: 14,
    color: '#64748B',
  },
  sectionTitle: {
    fontWeight: '700',
    color: '#172033',
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  infoTextGroup: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#172033',
  },
  editFieldsContainer: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 10,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#172033',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingRight: 4,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#172033',
  },
  eyeButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  strengthBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '600',
    minWidth: 80,
  },
  errorText: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 6,
  },
  passwordRequirements: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 10,
    lineHeight: 16,
  },
  savePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 16,
    gap: 8,
  },
  savePasswordButtonDisabled: {
    opacity: 0.5,
  },
  savePasswordText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  notifRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  notifLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifLabel: {
    fontWeight: '600',
    color: '#172033',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 10,
    gap: 8,
  },
  deleteAccountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#DC2626',
  },
});
