import React, { useContext, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Modal, Switch, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, SEV, HAZARD_ICONS } from '../../components/admin/theme';
import { AdminDataContext } from './_layout';
import type { Hazard } from '../../types/admin';
import adminApi from '../../services/adminApi';

const HAZARD_TYPES = [
  { value: 'flash_flood', label: 'Flash Flood' },
  { value: 'river', label: 'River Flood' },
  { value: 'coastal', label: 'Coastal' },
  { value: 'urban', label: 'Urban' },
  { value: 'road_closed', label: 'Road Closed' },
  { value: 'debris', label: 'Debris' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'flooded', label: 'Flooded' },
  { value: 'slow', label: 'Slow Rising' },
] as const;

const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Low', color: C.success },
  { value: 'moderate', label: 'Moderate', color: C.warn },
  { value: 'high', label: 'High', color: C.orange },
  { value: 'critical', label: 'Critical', color: C.danger },
] as const;

function AddHazardModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [type, setType] = useState<string>('flash_flood');
  const [severity, setSeverity] = useState<string>('moderate');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [address, setAddress] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSave = async () => {
    if (!title.trim()) { setErr('Title is required.'); return; }
    setSaving(true); setErr('');
    const res = await adminApi.createHazard({
      type,
      severity,
      title: title.trim(),
      description: description.trim(),
      latitude: parseFloat(latitude) || 0,
      longitude: parseFloat(longitude) || 0,
      address: address.trim(),
      active,
    });
    setSaving(false);
    if (res.success) { onCreated(); onClose(); }
    else { setErr(res.message || 'Failed to create hazard.'); }
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={m.overlay}>
        <View style={m.modal}>
          <View style={m.header}>
            <View>
              <Text style={m.title}>Add New Hazard</Text>
              <Text style={m.subtitle}>Report a new hazard or danger zone</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={m.closeBtn}>
              <Ionicons name="close" size={20} color={C.sub} />
            </TouchableOpacity>
          </View>

          <ScrollView style={m.body} showsVerticalScrollIndicator={false}>
            <Text style={m.label}>Title *</Text>
            <TextInput style={m.input} value={title} onChangeText={setTitle} placeholder="e.g. Flash Flood Warning at Rizal St." placeholderTextColor={C.muted} />

            <Text style={m.label}>Hazard Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={m.chipScroll}>
              {HAZARD_TYPES.map(t => {
                const isActive = type === t.value;
                return (
                  <TouchableOpacity key={t.value} style={[m.chip, isActive && m.chipActive]} onPress={() => setType(t.value)} activeOpacity={0.7}>
                    <Ionicons name={(HAZARD_ICONS[t.value] || 'help-circle') as any} size={14} color={isActive ? '#fff' : C.sub} />
                    <Text style={[m.chipText, isActive && m.chipTextActive]}>{t.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={m.label}>Severity</Text>
            <View style={m.sevRow}>
              {SEVERITY_OPTIONS.map(s => {
                const isActive = severity === s.value;
                const sev = SEV[s.value];
                return (
                  <TouchableOpacity key={s.value} style={[m.sevBtn, { backgroundColor: sev.bg, borderColor: isActive ? s.color : 'transparent' }, isActive && { borderWidth: 2 }]} onPress={() => setSeverity(s.value)} activeOpacity={0.7}>
                    <View style={[m.sevDot, { backgroundColor: sev.dot }]} />
                    <Text style={[m.sevBtnText, { color: sev.fg }]}>{s.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={m.label}>Description</Text>
            <TextInput style={[m.input, m.textArea]} value={description} onChangeText={setDescription} placeholder="Describe the hazard..." placeholderTextColor={C.muted} multiline numberOfLines={3} textAlignVertical="top" />

            <Text style={m.label}>Address</Text>
            <TextInput style={m.input} value={address} onChangeText={setAddress} placeholder="e.g. Rizal Street, Nasugbu, Batangas" placeholderTextColor={C.muted} />

            <View style={m.coordRow}>
              <View style={m.coordCol}>
                <Text style={m.label}>Latitude</Text>
                <TextInput style={m.input} value={latitude} onChangeText={setLatitude} placeholder="14.0723" placeholderTextColor={C.muted} keyboardType="decimal-pad" />
              </View>
              <View style={m.coordCol}>
                <Text style={m.label}>Longitude</Text>
                <TextInput style={m.input} value={longitude} onChangeText={setLongitude} placeholder="120.6283" placeholderTextColor={C.muted} keyboardType="decimal-pad" />
              </View>
            </View>

            <View style={m.toggleRow}>
              <View>
                <Text style={m.label}>Active</Text>
                <Text style={m.toggleSub}>Show this hazard on maps and alerts</Text>
              </View>
              <Switch value={active} onValueChange={setActive} trackColor={{ false: C.border, true: C.primaryLight }} thumbColor="#fff" />
            </View>

            {err ? (
              <View style={m.errBox}>
                <Ionicons name="alert-circle" size={16} color={C.danger} />
                <Text style={m.err}>{err}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={m.footer}>
            <TouchableOpacity style={m.cancelBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={m.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[m.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.7}>
              {saving ? <Text style={m.saveBtnText}>Saving...</Text> : (
                <>
                  <Ionicons name="add-circle-outline" size={18} color="#fff" />
                  <Text style={m.saveBtnText}>Create Hazard</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminHazards() {
  const { hazards, loadData } = useContext(AdminDataContext);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [toggling, setToggling] = useState<number | null>(null);

  const handleToggleActive = async (h: Hazard) => {
    setToggling(h.id);
    await adminApi.updateHazard(h.id, { active: !h.active ? 1 : 0 } as any);
    await loadData();
    setToggling(null);
  };

  const filtered = hazards.filter((h) => {
    if (activeFilter === 'active' && !h.active) return false;
    if (activeFilter === 'inactive' && h.active) return false;
    if (search) {
      const q = search.toLowerCase();
      return h.title.toLowerCase().includes(q) || h.address.toLowerCase().includes(q) || h.type.toLowerCase().includes(q);
    }
    return true;
  });

  const activeCount = hazards.filter(h => h.active).length;
  const inactiveCount = hazards.filter(h => !h.active).length;

  return (
    <View style={s.container}>
      <View style={s.statsRow}>
        <View style={[s.miniStat, { borderLeftColor: C.primary }]}>
          <Text style={s.miniStatVal}>{hazards.length}</Text>
          <Text style={s.miniStatLabel}>Total Hazards</Text>
        </View>
        <View style={[s.miniStat, { borderLeftColor: C.success }]}>
          <Text style={s.miniStatVal}>{activeCount}</Text>
          <Text style={s.miniStatLabel}>Active</Text>
        </View>
        <View style={[s.miniStat, { borderLeftColor: C.muted }]}>
          <Text style={s.miniStatVal}>{inactiveCount}</Text>
          <Text style={s.miniStatLabel}>Inactive</Text>
        </View>
      </View>

      <View style={s.toolbar}>
        <View style={s.toolbarTop}>
          <View style={s.searchBox}>
            <Ionicons name="search-outline" size={18} color={C.muted} />
            <TextInput style={s.searchInput} placeholder="Search hazards..." value={search} onChangeText={setSearch} placeholderTextColor={C.muted} />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color={C.muted} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={s.addBtn} onPress={() => setShowAdd(true)} activeOpacity={0.7}>
            <Ionicons name="add-circle-outline" size={18} color="#fff" />
            <Text style={s.addBtnText}>Add Hazard</Text>
          </TouchableOpacity>
        </View>
        <View style={s.filterRow}>
          {(['all', 'active', 'inactive'] as const).map((f) => {
            const count = f === 'all' ? hazards.length : f === 'active' ? activeCount : inactiveCount;
            return (
              <TouchableOpacity key={f} style={[s.filterBtn, activeFilter === f && s.filterActive]} onPress={() => setActiveFilter(f)} activeOpacity={0.7}>
                <Text style={[s.filterText, activeFilter === f && s.filterTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
                <Text style={[s.filterCount, activeFilter === f && s.filterCountActive]}>{count}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={s.grid}>
          {filtered.map((h) => {
            const sev = SEV[h.severity] || { bg: C.borderLight, fg: C.muted, dot: C.muted };
            const iconName = HAZARD_ICONS[h.type] || 'help-circle';
            return (
              <View key={h.id} style={s.card}>
                <View style={s.cardHeader}>
                  <View style={[s.typeIcon, { backgroundColor: sev.bg }]}>
                    <Ionicons name={iconName as any} size={20} color={sev.fg} />
                  </View>
                  <View style={s.cardHeaderRight}>
                    <View style={[s.sevBadge, { backgroundColor: sev.bg }]}>
                      <View style={[s.sevDot, { backgroundColor: sev.dot }]} />
                      <Text style={[s.sevText, { color: sev.fg }]}>{h.severity}</Text>
                    </View>
                    <TouchableOpacity
                      style={[s.activeBadge, { backgroundColor: h.active ? C.successBg : C.borderLight }]}
                      onPress={() => handleToggleActive(h)}
                      disabled={toggling === h.id}
                      activeOpacity={0.7}
                    >
                      {toggling === h.id ? (
                        <ActivityIndicator size="small" color={C.primary} />
                      ) : (
                        <View style={[s.activeDot, { backgroundColor: h.active ? C.success : C.muted }]} />
                      )}
                      <Text style={[s.activeText, { color: h.active ? C.success : C.muted }]}>{h.active ? 'Active' : 'Off'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Text style={s.cardType}>{(h.type || '').replace(/_/g, ' ')}</Text>
                <Text style={s.cardTitle} numberOfLines={1}>{h.title}</Text>
                <Text style={s.cardDesc} numberOfLines={2}>{h.description || 'No description provided'}</Text>

                <View style={s.cardFooter}>
                  <View style={s.addrRow}>
                    <Ionicons name="location-outline" size={14} color={C.muted} />
                    <Text style={s.addrText} numberOfLines={1}>{h.address || 'No address'}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        {filtered.length === 0 && (
          <View style={s.empty}>
            <Ionicons name="warning-outline" size={40} color={C.muted} />
            <Text style={s.emptyTitle}>No hazards found</Text>
            <Text style={s.emptySub}>{search ? 'Try adjusting your search' : 'Click "Add Hazard" to report one'}</Text>
          </View>
        )}
      </ScrollView>

      {showAdd && <AddHazardModal onClose={() => setShowAdd(false)} onCreated={loadData} />}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  miniStat: { flex: 1, backgroundColor: C.card, borderRadius: C.borderRadius.lg, padding: 16, borderLeftWidth: 4, ...C.shadowSm },
  miniStatVal: { fontSize: 24, fontWeight: '800', color: C.text, letterSpacing: -0.5 },
  miniStatLabel: { fontSize: 12, color: C.sub, marginTop: 2, fontWeight: '500' },

  toolbar: { marginBottom: 20 },
  toolbarTop: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: C.borderRadius.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, height: 48, ...C.shadowSm },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: C.text },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primary, paddingHorizontal: 20, height: 48, borderRadius: C.borderRadius.md, ...C.shadowSm },
  addBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  filterRow: { flexDirection: 'row', gap: 8 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: C.borderRadius.sm, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  filterActive: { backgroundColor: C.primary, borderColor: C.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: C.sub },
  filterTextActive: { color: '#fff' },
  filterCount: { fontSize: 11, fontWeight: '700', color: C.sub, backgroundColor: C.bg, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1 },
  filterCountActive: { color: '#fff', backgroundColor: 'rgba(255,255,255,0.25)' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: { flexBasis: '48%', flexGrow: 0, backgroundColor: C.card, borderRadius: C.borderRadius.lg, padding: 20, borderWidth: 1, borderColor: C.border, ...C.shadowSm },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  typeIcon: { width: 44, height: 44, borderRadius: C.borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  cardHeaderRight: { flexDirection: 'row', gap: 6 },
  sevBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  sevDot: { width: 6, height: 6, borderRadius: 3 },
  sevText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  activeDot: { width: 6, height: 6, borderRadius: 3 },
  activeText: { fontSize: 11, fontWeight: '600' },

  cardType: { fontSize: 11, fontWeight: '600', color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 6 },
  cardDesc: { fontSize: 13, color: C.sub, lineHeight: 19, marginBottom: 14 },

  cardFooter: { borderTopWidth: 1, borderTopColor: C.borderLight, paddingTop: 12 },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addrText: { fontSize: 12, color: C.muted, flex: 1 },

  empty: { padding: 60, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: C.sub },
  emptySub: { fontSize: 13, color: C.muted },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modal: { backgroundColor: C.card, borderRadius: C.borderRadius.xl, width: '100%', maxWidth: 560, maxHeight: '90%', ...C.shadowLg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 24, paddingBottom: 12 },
  title: { fontSize: 18, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 13, color: C.sub, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },

  body: { paddingHorizontal: 24, maxHeight: 480 },
  label: { fontSize: 13, fontWeight: '600', color: C.text, marginBottom: 6, marginTop: 14 },
  input: { height: 46, borderWidth: 1.5, borderColor: C.border, borderRadius: C.borderRadius.sm, paddingHorizontal: 14, fontSize: 14, color: C.text, backgroundColor: C.bg, marginBottom: 4 },
  textArea: { height: 90, paddingTop: 12 },

  chipScroll: { marginBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, marginRight: 8 },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: C.sub },
  chipTextActive: { color: '#fff' },

  sevRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  sevBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: C.borderRadius.sm, borderWidth: 2, borderColor: 'transparent' },
  sevDot: { width: 8, height: 8, borderRadius: 4 },
  sevBtnText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },

  coordRow: { flexDirection: 'row', gap: 12 },
  coordCol: { flex: 1 },

  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderTopWidth: 1, borderTopColor: C.border, marginTop: 14 },
  toggleSub: { fontSize: 12, color: C.sub, marginTop: 2 },

  errBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: C.borderRadius.sm, backgroundColor: C.dangerBg },
  err: { color: C.danger, fontSize: 13, fontWeight: '500' },

  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: C.borderRadius.sm, backgroundColor: C.bg },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: C.sub },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 10, borderRadius: C.borderRadius.sm, backgroundColor: C.primary },
  saveBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
