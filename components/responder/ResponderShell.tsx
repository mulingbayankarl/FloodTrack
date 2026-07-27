import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ResponderProfile, ResponderTab } from '@/types/responder';

const tabs: { label: ResponderTab; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Dashboard', icon: 'grid-outline' },
  { label: 'Incidents', icon: 'alert-circle-outline' },
  { label: 'Live Map', icon: 'map-outline' },
  { label: 'History', icon: 'time-outline' },
  { label: 'Notifications', icon: 'notifications-outline' },
  { label: 'Profile', icon: 'person-outline' },
  { label: 'Settings', icon: 'settings-outline' },
];

export function ResponderHeader({
  profile,
  unreadCount,
  onLogout,
}: {
  profile: ResponderProfile | null;
  unreadCount: number;
  onLogout: () => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <View style={styles.logoBox}>
          <Ionicons name="water-outline" size={22} color="#FFFFFF" />
        </View>
        <View>
          <Text style={styles.brand}>FloodTrack</Text>
          <Text style={styles.subBrand}>Responder Operations</Text>
        </View>
      </View>

      <View style={styles.headerActions}>
        <View style={styles.badge}>
          <Ionicons name="notifications-outline" size={18} color="#0F766E" />
          {unreadCount > 0 ? <Text style={styles.badgeText}>{unreadCount}</Text> : null}
        </View>
        <View style={styles.profileMini}>
          <Text style={styles.profileName}>{profile?.name ?? 'Responder'}</Text>
          <Text style={styles.profileStatus}>{profile?.availability ?? 'Loading'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8} onPress={onLogout}>
          <Ionicons name="log-out-outline" size={18} color="#475569" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export function ResponderTabs({
  activeTab,
  onSelect,
}: {
  activeTab: ResponderTab;
  onSelect: (tab: ResponderTab) => void;
}) {
  return (
    <View style={styles.tabs}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.label;

        return (
          <TouchableOpacity
            key={tab.label}
            style={[styles.tabButton, isActive && styles.tabButtonActive]}
            activeOpacity={0.8}
            onPress={() => onSelect(tab.label)}>
            <Ionicons name={tab.icon} size={18} color={isActive ? '#FFFFFF' : '#475569'} />
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 18,
    paddingBottom: 14,
    paddingTop: 18,
    gap: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: '#0F172A',
    fontSize: 24,
    fontWeight: '900',
  },
  subBrand: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    position: 'absolute',
    right: 5,
    top: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  profileMini: {
    flex: 1,
  },
  profileName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '800',
  },
  profileStatus: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  logoutButton: {
    width: 42,
    height: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tabButton: {
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  tabButtonActive: {
    backgroundColor: '#0F766E',
    borderColor: '#0F766E',
  },
  tabText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '800',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
});
