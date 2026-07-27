import React, { useContext, useState } from 'react';
import { View, Text, ScrollView, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/admin/theme';
import { AdminDataContext } from './_layout';

const roleColors: Record<string, { bg: string; fg: string }> = {
  admin: { bg: C.dangerBg, fg: C.danger },
  responder: { bg: C.orangeBg, fg: C.orange },
  resident: { bg: C.primaryBg, fg: C.primary },
};

export default function AdminUsers() {
  const { allUsers } = useContext(AdminDataContext);
  const [search, setSearch] = useState('');

  const filtered = allUsers.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (u.full_name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q) || (u.role || '').toLowerCase().includes(q);
  });

  const totalResidents = allUsers.filter(u => u.role === 'resident').length;
  const totalResponders = allUsers.filter(u => u.role === 'responder').length;
  const totalAdmins = allUsers.filter(u => u.role === 'admin').length;

  return (
    <View style={s.container}>
      <View style={s.statsRow}>
        <View style={[s.statCard, { borderLeftColor: C.primary }]}>
          <View style={[s.statIcon, { backgroundColor: C.primaryBg }]}>
            <Ionicons name="people-outline" size={20} color={C.primary} />
          </View>
          <View>
            <Text style={s.statVal}>{allUsers.length}</Text>
            <Text style={s.statLabel}>Total Users</Text>
          </View>
        </View>
        <View style={[s.statCard, { borderLeftColor: C.primary }]}>
          <View style={[s.statIcon, { backgroundColor: C.primaryBg }]}>
            <Ionicons name="person-outline" size={20} color={C.primary} />
          </View>
          <View>
            <Text style={s.statVal}>{totalResidents}</Text>
            <Text style={s.statLabel}>Residents</Text>
          </View>
        </View>
        <View style={[s.statCard, { borderLeftColor: C.orange }]}>
          <View style={[s.statIcon, { backgroundColor: C.orangeBg }]}>
            <Ionicons name="shield-outline" size={20} color={C.orange} />
          </View>
          <View>
            <Text style={s.statVal}>{totalResponders}</Text>
            <Text style={s.statLabel}>Responders</Text>
          </View>
        </View>
        <View style={[s.statCard, { borderLeftColor: C.danger }]}>
          <View style={[s.statIcon, { backgroundColor: C.dangerBg }]}>
            <Ionicons name="key-outline" size={20} color={C.danger} />
          </View>
          <View>
            <Text style={s.statVal}>{totalAdmins}</Text>
            <Text style={s.statLabel}>Admins</Text>
          </View>
        </View>
      </View>

      <View style={s.searchBox}>
        <Ionicons name="search-outline" size={18} color={C.muted} />
        <TextInput style={s.searchInput} placeholder="Search by name, email, or role..." value={search} onChangeText={setSearch} placeholderTextColor={C.muted} />
        {search.length > 0 && (
          <Text style={s.resultCount}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</Text>
        )}
      </View>

      <View style={s.tableCard}>
        <View style={s.tableHeader}>
          <Text style={[s.th, { flex: 2.5 }]}>User</Text>
          <Text style={[s.th, { flex: 1 }]}>Role</Text>
          <Text style={[s.th, { flex: 1 }]}>Status</Text>
          <Text style={[s.th, { flex: 1.2, textAlign: 'right' }]}>Joined</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
          {filtered.map((u, idx) => {
            const name = u.full_name || '';
            const role = u.role || 'resident';
            const rc = roleColors[role] || roleColors.resident;
            const initials = name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
            const isActive = u.is_active !== undefined ? !!u.is_active : true;

            return (
              <View key={u.id} style={[s.row, idx === filtered.length - 1 && s.rowLast]}>
                <View style={[s.td, { flex: 2.5 }]}>
                  <View style={[s.avatar, { backgroundColor: rc.fg }]}>
                    <Text style={s.avatarText}>{initials}</Text>
                  </View>
                  <View>
                    <Text style={s.userName}>{name}</Text>
                    <Text style={s.userEmail}>{u.email || ''}</Text>
                  </View>
                </View>
                <View style={[s.td, { flex: 1 }]}>
                  <View style={[s.pill, { backgroundColor: rc.bg }]}>
                    <Text style={[s.pillText, { color: rc.fg }]}>{role}</Text>
                  </View>
                </View>
                <View style={[s.td, { flex: 1 }]}>
                  <View style={s.statusRow}>
                    <View style={[s.statusDot, { backgroundColor: isActive ? C.success : '#CBD5E1' }]} />
                    <Text style={[s.statusText, { color: isActive ? C.success : C.muted }]}>{isActive ? 'Active' : 'Inactive'}</Text>
                  </View>
                </View>
                <Text style={[s.td, { flex: 1.2, textAlign: 'right', fontSize: 12, color: C.sub }]}>
                  {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                </Text>
              </View>
            );
          })}

          {filtered.length === 0 && (
            <View style={s.empty}>
              <Ionicons name="people-outline" size={40} color={C.muted} />
              <Text style={s.emptyTitle}>No users found</Text>
              <Text style={s.emptySub}>{search ? 'Try adjusting your search' : 'Users will appear here'}</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: C.borderRadius.lg, padding: 16, borderLeftWidth: 4, flexDirection: 'row', alignItems: 'center', gap: 14, ...C.shadowSm },
  statIcon: { width: 44, height: 44, borderRadius: C.borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: C.text },
  statLabel: { fontSize: 12, color: C.sub, fontWeight: '500' },

  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: C.borderRadius.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, height: 48, marginBottom: 16, ...C.shadowSm },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: C.text },
  resultCount: { fontSize: 12, color: C.muted, fontWeight: '500' },

  tableCard: { backgroundColor: C.card, borderRadius: C.borderRadius.lg, overflow: 'hidden', flex: 1, ...C.shadowSm },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: '#F8FAFC' },
  th: { fontSize: 11, fontWeight: '700', color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.borderLight },
  rowLast: { borderBottomWidth: 0 },
  td: { justifyContent: 'center', flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 38, height: 38, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  userName: { fontSize: 14, fontWeight: '600', color: C.text },
  userEmail: { fontSize: 12, color: C.sub, marginTop: 1 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },

  empty: { padding: 60, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: C.sub },
  emptySub: { fontSize: 13, color: C.muted },
});
