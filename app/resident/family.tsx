import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PRIMARY = '#0F766E';
const BG = '#F4F7FB';
const CARD = '#FFFFFF';
const TEXT_PRIMARY = '#172033';
const TEXT_SECONDARY = '#64748B';
const SAFE_COLOR = '#22C55E';
const HELP_COLOR = '#DC2626';
const UNKNOWN_COLOR = '#94A3B8';

type CheckInStatus = 'safe' | 'needs_help' | 'unknown';

interface FamilyMember {
  id: string;
  name: string;
  status: CheckInStatus;
  lastSeen: Date;
  lat: number;
  lon: number;
  isSelf: boolean;
  distance?: string;
}

interface FamilyGroup {
  name: string;
  inviteCode: string;
}

const STATUS_CONFIG: Record<CheckInStatus, { color: string; label: string; icon: keyof typeof Ionicons.glyphMap; bg: string }> = {
  safe: { color: SAFE_COLOR, label: 'Safe', icon: 'checkmark-circle', bg: '#F0FDF4' },
  needs_help: { color: HELP_COLOR, label: 'Needs Help', icon: 'alert-circle', bg: '#FEF2F2' },
  unknown: { color: UNKNOWN_COLOR, label: 'Unknown', icon: 'help-circle', bg: '#F8FAFC' },
};

const MOCK_GROUP: FamilyGroup = {
  name: 'Dela Cruz Family',
  inviteCode: 'FAM-2026-XYZ',
};

const MOCK_MEMBERS: FamilyMember[] = [
  {
    id: 'self',
    name: 'Juan Dela Cruz (You)',
    status: 'safe',
    lastSeen: new Date(Date.now() - 5 * 60 * 1000),
    lat: 14.5995,
    lon: 120.9842,
    isSelf: true,
  },
  {
    id: 'm1',
    name: 'Maria Dela Cruz',
    status: 'safe',
    lastSeen: new Date(Date.now() - 12 * 60 * 1000),
    lat: 14.6015,
    lon: 120.9862,
    isSelf: false,
    distance: '0.3 km',
  },
  {
    id: 'm2',
    name: 'Jose Dela Cruz',
    status: 'needs_help',
    lastSeen: new Date(Date.now() - 25 * 60 * 1000),
    lat: 14.5975,
    lon: 120.9812,
    isSelf: false,
    distance: '0.5 km',
  },
  {
    id: 'm3',
    name: 'Ana Dela Cruz',
    status: 'unknown',
    lastSeen: new Date(Date.now() - 3 * 60 * 60 * 1000),
    lat: 14.6035,
    lon: 120.9792,
    isSelf: false,
    distance: '1.2 km',
  },
];

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function FamilyScreen() {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = height < 720 || width < 380;

  const [inGroup, setInGroup] = useState(true);
  const [group, setGroup] = useState<FamilyGroup | null>(MOCK_GROUP);
  const [members, setMembers] = useState<FamilyMember[]>(MOCK_MEMBERS);
  const [myStatus, setMyStatus] = useState<CheckInStatus>('safe');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [joinCode, setJoinCode] = useState('');
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [, setShowAddMember] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleStatusChange = useCallback((status: CheckInStatus) => {
    setMyStatus(status);
    setLastUpdated(new Date());
    setMembers((prev) =>
      prev.map((m) => (m.isSelf ? { ...m, status, lastSeen: new Date() } : m))
    );
  }, []);

  const handleJoinGroup = useCallback(() => {
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      Alert.alert('Enter code', 'Please enter a valid invite code.');
      return;
    }
    setGroup({ name: 'Joined Family', inviteCode: code });
    setInGroup(true);
    setJoinCode('');
  }, [joinCode]);

  const handleCreateGroup = useCallback(() => {
    const code = `FAM-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
    setGeneratedCode(code);
    setGroup({ name: 'My Family', inviteCode: code });
    setInGroup(true);
  }, []);

  const handleCopyCode = useCallback((code: string) => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const handleShareCode = useCallback((code: string) => {
    Alert.alert('Share Code', `Share invite code: ${code}`, [
      { text: 'OK' },
    ]);
  }, []);

  const handleLeaveGroup = useCallback(() => {
    Alert.alert('Leave Family Group', 'Are you sure you want to leave this family group?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          setGroup(null);
          setInGroup(false);
          setMembers([]);
          setSelectedMember(null);
        },
      },
    ]);
  }, []);

  const handleAddMember = useCallback(() => {
    setShowAddMember(true);
  }, []);

  if (!inGroup || !group) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, isSmallScreen && styles.scrollContentCompact]}
          showsVerticalScrollIndicator={false}>
          <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
            <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 24 : 28 }]}>
              Family Safety
            </Text>
            <Text style={styles.headerSubtitle}>
              Stay connected with your loved ones during emergencies
            </Text>
          </View>

          <View style={[styles.noGroupContainer, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
            <View style={styles.noGroupIconContainer}>
              <Ionicons name="people-outline" size={64} color="#CBD5E1" />
            </View>
            <Text style={[styles.noGroupTitle, { fontSize: isSmallScreen ? 18 : 20 }]}>
              No Family Group
            </Text>
            <Text style={styles.noGroupSubtitle}>
              Create a family group to track your loved ones&apos; safety during floods and emergencies.
            </Text>

            <TouchableOpacity
              style={[styles.createButton, { marginTop: 24 }]}
              activeOpacity={0.85}
              onPress={handleCreateGroup}>
              <Ionicons name="add-circle-outline" size={22} color="#FFFFFF" />
              <Text style={styles.createButtonText}>Create Family Group</Text>
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.joinSection}>
              <Text style={styles.joinLabel}>Join with Invite Code</Text>
              <View style={styles.joinInputRow}>
                <TextInput
                  style={styles.joinInput}
                  placeholder="Enter invite code"
                  placeholderTextColor="#94A3B8"
                  value={joinCode}
                  onChangeText={setJoinCode}
                  autoCapitalize="characters"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={[styles.joinButton, !joinCode.trim() && styles.joinButtonDisabled]}
                  activeOpacity={0.85}
                  onPress={handleJoinGroup}
                  disabled={!joinCode.trim()}>
                  <Ionicons name="enter-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.joinButtonText}>Join</Text>
                </TouchableOpacity>
              </View>
            </View>

            {generatedCode ? (
              <View style={[styles.inviteCodeCard, { marginTop: 24 }]}>
                <Text style={styles.inviteCodeLabel}>Your Invite Code</Text>
                <Text style={styles.inviteCodeValue}>{generatedCode}</Text>
                <Text style={styles.inviteCodeHint}>
                  Share this code with family members so they can join your group.
                </Text>
                <View style={styles.inviteCodeActions}>
                  <TouchableOpacity
                    style={styles.inviteCodeButton}
                    activeOpacity={0.8}
                    onPress={() => handleCopyCode(generatedCode)}>
                    <Ionicons
                      name={copied ? 'checkmark' : 'copy-outline'}
                      size={18}
                      color={PRIMARY}
                    />
                    <Text style={styles.inviteCodeButtonText}>
                      {copied ? 'Copied!' : 'Copy'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.inviteCodeButton, styles.inviteCodeShareButton]}
                    activeOpacity={0.8}
                    onPress={() => handleShareCode(generatedCode)}>
                    <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
                    <Text style={[styles.inviteCodeButtonText, { color: '#FFFFFF' }]}>Share</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, isSmallScreen && styles.scrollContentCompact]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { paddingHorizontal: isSmallScreen ? 16 : 20 }]}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={[styles.headerTitle, { fontSize: isSmallScreen ? 24 : 28 }]}>
                Family Safety
              </Text>
              <Text style={styles.headerSubtitle}>{group.name}</Text>
            </View>
            <TouchableOpacity
              style={styles.leaveButton}
              activeOpacity={0.8}
              onPress={handleLeaveGroup}>
              <Ionicons name="exit-outline" size={20} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginHorizontal: isSmallScreen ? 12 : 16 }}>
          <View style={styles.inviteCodeCard}>
            <View style={styles.inviteCodeHeader}>
              <Ionicons name="key-outline" size={20} color={PRIMARY} />
              <Text style={styles.inviteCodeLabel}>Invite Code</Text>
            </View>
            <Text style={styles.inviteCodeValue}>{group.inviteCode}</Text>
            <View style={styles.inviteCodeActions}>
              <TouchableOpacity
                style={styles.inviteCodeButton}
                activeOpacity={0.8}
                onPress={() => handleCopyCode(group.inviteCode)}>
                <Ionicons
                  name={copied ? 'checkmark' : 'copy-outline'}
                  size={18}
                  color={PRIMARY}
                />
                <Text style={styles.inviteCodeButtonText}>
                  {copied ? 'Copied!' : 'Copy'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.inviteCodeButton, styles.inviteCodeShareButton]}
                activeOpacity={0.8}
                onPress={() => handleShareCode(group.inviteCode)}>
                <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
                <Text style={[styles.inviteCodeButtonText, { color: '#FFFFFF' }]}>Share</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.inviteCodeButton, styles.inviteCodeAddButton]}
                activeOpacity={0.8}
                onPress={handleAddMember}>
                <Ionicons name="person-add-outline" size={18} color={PRIMARY} />
                <Text style={styles.inviteCodeButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.checkInSection, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 15 : 17 }]}>
            Your Status
          </Text>
          <View style={styles.statusRow}>
            {(Object.keys(STATUS_CONFIG) as CheckInStatus[]).map((status) => {
              const config = STATUS_CONFIG[status];
              const isActive = myStatus === status;
              return (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusButton,
                    { borderColor: config.color, backgroundColor: isActive ? config.bg : CARD },
                    isActive && { borderWidth: 2, borderColor: config.color },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => handleStatusChange(status)}>
                  <Ionicons
                    name={config.icon}
                    size={28}
                    color={isActive ? config.color : '#CBD5E1'}
                  />
                  <Text
                    style={[
                      styles.statusLabel,
                      { color: isActive ? config.color : TEXT_SECONDARY },
                      isActive && styles.statusLabelActive,
                    ]}>
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.lastUpdated}>
            Last updated: {timeAgo(lastUpdated)}
          </Text>
        </View>

        <View style={[styles.mapSection, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 15 : 17 }]}>
            Family Locations
          </Text>
          <View style={styles.mapContainer}>
            <View style={styles.mapGridLines}>
              <View style={styles.mapGridH1} />
              <View style={styles.mapGridH2} />
              <View style={styles.mapGridV1} />
              <View style={styles.mapGridV2} />
            </View>
            {members.map((member) => {
              const config = STATUS_CONFIG[member.status];
              const offsetX = ((member.lon - 120.9812) / 0.008) * (width - (isSmallScreen ? 24 : 32) - 40);
              const offsetY = ((member.lat - 14.5975) / 0.008) * 160 * -1;
              const clampedX = Math.max(10, Math.min(offsetX, (width - (isSmallScreen ? 24 : 32) - 50)));
              const clampedY = Math.max(10, Math.min(offsetY, 150));
              return (
                <TouchableOpacity
                  key={member.id}
                  style={[
                    styles.mapPin,
                    {
                      left: clampedX,
                      top: clampedY + 10,
                      backgroundColor: config.color + '20',
                      borderColor: config.color,
                    },
                    selectedMember === member.id && styles.mapPinSelected,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedMember(member.id === selectedMember ? null : member.id)}>
                  <Ionicons name="location" size={24} color={config.color} />
                  {member.isSelf && (
                    <View style={[styles.mapSelfDot, { backgroundColor: config.color }]} />
                  )}
                </TouchableOpacity>
              );
            })}
            <View style={styles.mapLegend}>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <View key={key} style={styles.mapLegendItem}>
                  <View style={[styles.mapLegendDot, { backgroundColor: config.color }]} />
                  <Text style={styles.mapLegendText}>{config.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={[styles.memberListSection, { marginHorizontal: isSmallScreen ? 12 : 16 }]}>
          <Text style={[styles.sectionTitle, { fontSize: isSmallScreen ? 15 : 17 }]}>
            Family Members ({members.length})
          </Text>
          {members.map((member) => {
            const config = STATUS_CONFIG[member.status];
            const isSelected = selectedMember === member.id;
            return (
              <TouchableOpacity
                key={member.id}
                style={[
                  styles.memberCard,
                  isSelected && { borderWidth: 2, borderColor: config.color },
                ]}
                activeOpacity={0.7}
                onPress={() => setSelectedMember(member.id === selectedMember ? null : member.id)}>
                <View style={styles.memberAvatarContainer}>
                  <View style={[styles.memberAvatar, { backgroundColor: config.color + '20' }]}>
                    <Ionicons name="person" size={22} color={config.color} />
                  </View>
                  <View style={[styles.memberStatusDot, { backgroundColor: config.color }]} />
                </View>
                <View style={styles.memberInfo}>
                  <View style={styles.memberNameRow}>
                    <Text style={[styles.memberName, { fontSize: isSmallScreen ? 14 : 15 }]} numberOfLines={1}>
                      {member.name}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
                      <View style={[styles.statusBadgeDot, { backgroundColor: config.color }]} />
                      <Text style={[styles.statusBadgeText, { color: config.color }]}>
                        {config.label}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.memberMeta}>
                    <View style={styles.memberMetaItem}>
                      <Ionicons name="time-outline" size={14} color={TEXT_SECONDARY} />
                      <Text style={styles.memberMetaText}>{timeAgo(member.lastSeen)}</Text>
                    </View>
                    {member.distance && (
                      <View style={styles.memberMetaItem}>
                        <Ionicons name="navigate-outline" size={14} color={TEXT_SECONDARY} />
                        <Text style={styles.memberMetaText}>{member.distance}</Text>
                      </View>
                    )}
                    {member.isSelf && (
                      <View style={styles.memberMetaItem}>
                        <Ionicons name="person-outline" size={14} color={PRIMARY} />
                        <Text style={[styles.memberMetaText, { color: PRIMARY, fontWeight: '600' }]}>
                          You
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.memberMapButton}
                  activeOpacity={0.7}
                  onPress={() => setSelectedMember(member.id)}>
                  <Ionicons name="map-outline" size={18} color={PRIMARY} />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scrollContent: { flexGrow: 1, paddingBottom: 100 },
  scrollContentCompact: { paddingBottom: 80 },

  header: { paddingTop: 12, paddingBottom: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headerLeft: { flex: 1 },
  headerTitle: { fontWeight: '800', color: TEXT_PRIMARY },
  headerSubtitle: { fontSize: 15, color: TEXT_SECONDARY, marginTop: 2 },
  leaveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },

  noGroupContainer: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5ECF4',
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12 },
      android: { elevation: 3 },
    }),
  },
  noGroupIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  noGroupTitle: { fontWeight: '800', color: TEXT_PRIMARY },
  noGroupSubtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    paddingHorizontal: 8,
  },

  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    width: '100%',
    ...Platform.select({
      ios: { shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  createButtonText: { marginLeft: 8, fontSize: 16, fontWeight: '700', color: '#FFFFFF' },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 20,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5ECF4' },
  dividerText: { marginHorizontal: 14, fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },

  joinSection: { width: '100%' },
  joinLabel: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 8 },
  joinInputRow: { flexDirection: 'row', gap: 10 },
  joinInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#D8E0EA',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: TEXT_PRIMARY,
    backgroundColor: '#F8FAFC',
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: PRIMARY,
  },
  joinButtonDisabled: { backgroundColor: '#94A3B8' },
  joinButtonText: { marginLeft: 4, fontSize: 15, fontWeight: '700', color: '#FFFFFF' },

  inviteCodeCard: {
    backgroundColor: '#F0FDFA',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1.5,
    borderColor: PRIMARY + '30',
  },
  inviteCodeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 6 },
  inviteCodeLabel: { fontSize: 13, fontWeight: '700', color: TEXT_SECONDARY, textTransform: 'uppercase', letterSpacing: 0.5 },
  inviteCodeValue: {
    fontSize: 28,
    fontWeight: '800',
    color: PRIMARY,
    letterSpacing: 2,
    marginBottom: 6,
    textAlign: 'center',
  },
  inviteCodeHint: { fontSize: 13, color: TEXT_SECONDARY, textAlign: 'center', marginBottom: 14, lineHeight: 18 },
  inviteCodeActions: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  inviteCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    backgroundColor: CARD,
    gap: 6,
  },
  inviteCodeShareButton: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  inviteCodeAddButton: { borderColor: PRIMARY },
  inviteCodeButtonText: { fontSize: 14, fontWeight: '600', color: PRIMARY },

  checkInSection: {
    marginTop: 16,
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5ECF4',
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  sectionTitle: { fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 14 },
  statusRow: { flexDirection: 'row', gap: 10 },
  statusButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5ECF4',
  },
  statusLabel: { fontSize: 13, fontWeight: '600', marginTop: 6 },
  statusLabelActive: { fontWeight: '700' },
  lastUpdated: { fontSize: 12, color: TEXT_SECONDARY, textAlign: 'center', marginTop: 10 },

  mapSection: {
    marginTop: 16,
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5ECF4',
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  mapContainer: {
    height: 200,
    backgroundColor: '#E8F4F0',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#D1DCE8',
  },
  mapGridLines: { ...StyleSheet.absoluteFillObject },
  mapGridH1: { position: 'absolute', top: '33%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(15,118,110,0.1)' },
  mapGridH2: { position: 'absolute', top: '66%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(15,118,110,0.1)' },
  mapGridV1: { position: 'absolute', left: '33%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(15,118,110,0.1)' },
  mapGridV2: { position: 'absolute', left: '66%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(15,118,110,0.1)' },
  mapPin: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  mapPinSelected: { transform: [{ scale: 1.2 }], borderWidth: 3 },
  mapSelfDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  mapLegend: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    gap: 10,
  },
  mapLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mapLegendDot: { width: 8, height: 8, borderRadius: 4 },
  mapLegendText: { fontSize: 10, fontWeight: '600', color: TEXT_SECONDARY },

  memberListSection: { marginTop: 16 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5ECF4',
    ...Platform.select({
      ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6 },
      android: { elevation: 1 },
    }),
  },
  memberAvatarContainer: { position: 'relative' },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  memberInfo: { flex: 1, marginLeft: 12 },
  memberNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  memberName: { fontWeight: '700', color: TEXT_PRIMARY, flexShrink: 1 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 4,
  },
  statusBadgeDot: { width: 6, height: 6, borderRadius: 3 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  memberMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 12 },
  memberMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  memberMetaText: { fontSize: 12, color: TEXT_SECONDARY },
  memberMapButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0FDFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});
