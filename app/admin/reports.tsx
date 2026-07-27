import React, { useContext, useState, useCallback } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, SEV, STAT, PROC } from '../../components/admin/theme';
import { AdminDataContext } from './_layout';
import type { FloodReport } from '../../types/admin';
import adminApi from '../../services/adminApi';

const STATUS_FILTERS = ['all', 'pending', 'verified', 'assigned', 'resolved', 'rejected'] as const;
const PROCESSING_STEPS: { key: string; icon: string }[] = [
  { key: 'pending', icon: 'hourglass-outline' },
  { key: 'on_route', icon: 'car-outline' },
  { key: 'on_scene', icon: 'location-outline' },
  { key: 'in_progress', icon: 'construct-outline' },
  { key: 'resolved', icon: 'checkmark-circle-outline' },
];

function ProcessingTracker({ status }: { status: string }) {
  const currentIdx = PROCESSING_STEPS.findIndex(s => s.key === status);
  return (
    <View style={pt.container}>
      {PROCESSING_STEPS.map((step, idx) => {
        const proc = PROC[step.key] || { bg: C.borderLight, fg: C.muted, label: step.key };
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <React.Fragment key={step.key}>
            <View style={pt.step}>
              <View style={[pt.dot, { backgroundColor: isCompleted ? proc.fg : C.border, borderColor: isCurrent ? proc.fg : 'transparent' }, isCurrent && pt.dotCurrent]}>
                <Ionicons name={step.icon as any} size={10} color={isCompleted ? '#fff' : C.muted} />
              </View>
              <Text style={[pt.label, { color: isCompleted ? proc.fg : C.muted }]} numberOfLines={1}>{proc.label}</Text>
            </View>
            {idx < PROCESSING_STEPS.length - 1 && (
              <View style={[pt.line, { backgroundColor: idx < currentIdx ? PROC[PROCESSING_STEPS[idx + 1].key]?.fg || C.muted : C.border }]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

function AssignModal({ report, responders, onAssign, onClose }: { report: FloodReport; responders: any[]; onAssign: (reportId: number, responderId: number | null) => Promise<void>; onClose: () => void }) {
  const [selectedId, setSelectedId] = useState<number | null>(report.assigned_responder_id);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onAssign(report.id, selectedId);
    setSaving(false);
    onClose();
  };

  const initials = (name: string) => name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={am.overlay}>
        <View style={am.modal}>
          <View style={am.header}>
            <View>
              <Text style={am.title}>Assign Responder</Text>
              <Text style={am.subtitle}>{report.ref_number} — {report.title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={am.closeBtn}>
              <Ionicons name="close" size={20} color={C.sub} />
            </TouchableOpacity>
          </View>

          <ScrollView style={am.list} showsVerticalScrollIndicator={false}>
            <TouchableOpacity
              style={[am.option, selectedId === null && am.optionActive]}
              onPress={() => setSelectedId(null)}
              activeOpacity={0.7}>
              <View style={[am.optionAvatar, { backgroundColor: C.muted }]}>
                <Ionicons name="close-circle-outline" size={20} color="#fff" />
              </View>
              <View style={am.optionInfo}>
                <Text style={am.optionName}>Unassign</Text>
                <Text style={am.optionSub}>Remove responder from this report</Text>
              </View>
              {selectedId === null && <Ionicons name="checkmark-circle" size={20} color={C.primary} />}
            </TouchableOpacity>

            {responders.map((r: any) => (
              <TouchableOpacity
                key={r.id}
                style={[am.option, selectedId === r.id && am.optionActive]}
                onPress={() => setSelectedId(r.id)}
                activeOpacity={0.7}>
                <View style={[am.optionAvatar, { backgroundColor: C.orange }]}>
                  <Text style={am.optionAvatarText}>{initials(r.full_name)}</Text>
                </View>
                <View style={am.optionInfo}>
                  <Text style={am.optionName}>{r.full_name}</Text>
                  <Text style={am.optionSub}>{r.email}</Text>
                </View>
                {selectedId === r.id && <Ionicons name="checkmark-circle" size={20} color={C.primary} />}
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={am.footer}>
            <TouchableOpacity style={am.cancelBtn} onPress={onClose} activeOpacity={0.7}>
              <Text style={am.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[am.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.7}>
              <Text style={am.saveBtnText}>{saving ? 'Saving...' : 'Save Assignment'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminReports() {
  const { reports, responders, loadData } = useContext(AdminDataContext);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [assignModal, setAssignModal] = useState<FloodReport | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filtered = reports.filter((r) => {
    if (filter !== 'all' && r.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.title.toLowerCase().includes(q) || r.ref_number.toLowerCase().includes(q) || (r.reporter_name || '').toLowerCase().includes(q) || (r.address || '').toLowerCase().includes(q) || (r.responder_name || '').toLowerCase().includes(q);
    }
    return true;
  });

  const counts = STATUS_FILTERS.reduce((acc, f) => {
    acc[f] = f === 'all' ? reports.length : reports.filter(r => r.status === f).length;
    return acc;
  }, {} as Record<string, number>);

  const handleAssign = useCallback(async (reportId: number, responderId: number | null) => {
    await adminApi.assignResponder(reportId, responderId);
    await loadData();
  }, [loadData]);

  const handleProcessingUpdate = useCallback(async (reportId: number, status: string) => {
    await adminApi.updateProcessingStatus(reportId, status);
    await loadData();
  }, [loadData]);

  return (
    <View style={s.container}>
      <View style={s.toolbar}>
        <View style={s.searchBox}>
          <Ionicons name="search-outline" size={18} color={C.muted} />
          <TextInput style={s.searchInput} placeholder="Search reports, responders..." value={search} onChangeText={setSearch} placeholderTextColor={C.muted} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={C.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={s.filterRow}>
        {STATUS_FILTERS.map((f) => {
          const isActive = filter === f;
          return (
            <TouchableOpacity key={f} style={[s.filterBtn, isActive && s.filterActive]} onPress={() => setFilter(f)} activeOpacity={0.7}>
              <Text style={[s.filterText, isActive && s.filterTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
              <View style={[s.filterCount, isActive && s.filterCountActive]}>
                <Text style={[s.filterCountText, isActive && s.filterCountTextActive]}>{counts[f]}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {filtered.map((r) => {
          const sev = SEV[r.severity] || { bg: C.borderLight, fg: C.muted, dot: C.muted };
          const stat = STAT[r.status] || { bg: C.borderLight, fg: C.muted };
          const proc = PROC[r.processing_status] || PROC.pending;
          const isExpanded = expandedId === r.id;

          return (
            <View key={r.id} style={s.card}>
              <TouchableOpacity
                style={s.cardMain}
                onPress={() => setExpandedId(isExpanded ? null : r.id)}
                activeOpacity={0.7}>
                <View style={s.cardLeft}>
                  <View style={[s.sevBar, { backgroundColor: sev.dot }]} />
                  <View style={s.cardContent}>
                    <View style={s.cardTopRow}>
                      <Text style={s.refNum}>{r.ref_number}</Text>
                      <Text style={s.cardDate}>{new Date(r.created_at).toLocaleDateString()}</Text>
                    </View>
                    <Text style={s.cardTitle} numberOfLines={1}>{r.title}</Text>
                    <Text style={s.cardMeta} numberOfLines={1}>{r.reporter_name || 'Unknown'} · {r.address || 'No address'}</Text>
                    <View style={s.badges}>
                      <View style={[s.pill, { backgroundColor: sev.bg }]}>
                        <View style={[s.pillDot, { backgroundColor: sev.dot }]} />
                        <Text style={[s.pillText, { color: sev.fg }]}>{r.severity}</Text>
                      </View>
                      <View style={[s.pill, { backgroundColor: stat.bg }]}>
                        <Text style={[s.pillText, { color: stat.fg }]}>{r.status}</Text>
                      </View>
                      {r.ai_analysis && (
                        <View style={[s.pill, { backgroundColor: C.purpleBg }]}>
                          <Ionicons name="sparkles" size={10} color={C.purple} />
                          <Text style={[s.pillText, { color: C.purple, marginLeft: 3 }]}>AI</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>

                <View style={s.cardRight}>
                  <View style={s.responderCol}>
                    {r.responder_name ? (
                      <View style={s.responderBadge}>
                        <View style={[s.miniAvatar, { backgroundColor: C.orange }]}>
                          <Text style={s.miniAvatarText}>{r.responder_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}</Text>
                        </View>
                        <Text style={s.responderName} numberOfLines={1}>{r.responder_name}</Text>
                      </View>
                    ) : (
                      <Text style={s.noResponder}>Unassigned</Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={s.assignBtn}
                    onPress={() => setAssignModal(r)}
                    activeOpacity={0.7}>
                    <Ionicons name="person-add-outline" size={14} color={C.primary} />
                    <Text style={s.assignBtnText}>{r.assigned_responder_id ? 'Reassign' : 'Assign'}</Text>
                  </TouchableOpacity>
                </View>

                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={C.muted} />
              </TouchableOpacity>

              {isExpanded && (
                <View style={s.expanded}>
                  <View style={s.expandedSection}>
                    <Text style={s.expandedLabel}>Processing Status</Text>
                    <ProcessingTracker status={r.processing_status} />
                    <View style={s.procActions}>
                      {PROCESSING_STEPS.map((step) => {
                        const p = PROC[step.key];
                        const isCurrent = r.processing_status === step.key;
                        return (
                          <TouchableOpacity
                            key={step.key}
                            style={[s.procBtn, { backgroundColor: p.bg }, isCurrent && { borderWidth: 2, borderColor: p.fg }]}
                            onPress={() => handleProcessingUpdate(r.id, step.key)}
                            activeOpacity={0.7}>
                            <Ionicons name={p.icon as any} size={14} color={p.fg} />
                            <Text style={[s.procBtnText, { color: p.fg }]}>{p.label}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View style={s.expandedRow}>
                    <View style={s.expandedCol}>
                      <Text style={s.expandedLabel}>Reporter</Text>
                      <Text style={s.expandedValue}>{r.reporter_name || 'Unknown'}</Text>
                    </View>
                    <View style={s.expandedCol}>
                      <Text style={s.expandedLabel}>Location</Text>
                      <Text style={s.expandedValue}>{r.address || 'N/A'}</Text>
                    </View>
                    <View style={s.expandedCol}>
                      <Text style={s.expandedLabel}>Assigned To</Text>
                      <Text style={[s.expandedValue, !r.responder_name && { color: C.muted }]}>{r.responder_name || 'No responder assigned'}</Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        {filtered.length === 0 && (
          <View style={s.empty}>
            <Ionicons name="document-text-outline" size={40} color={C.muted} />
            <Text style={s.emptyTitle}>No reports found</Text>
            <Text style={s.emptySub}>{search ? 'Try adjusting your search' : 'Reports will appear here when submitted'}</Text>
          </View>
        )}
      </ScrollView>

      {assignModal && (
        <AssignModal
          report={assignModal}
          responders={responders}
          onAssign={handleAssign}
          onClose={() => setAssignModal(null)}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },

  toolbar: { marginBottom: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: C.borderRadius.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, height: 48, ...C.shadowSm },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: C.text },

  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: C.borderRadius.sm, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  filterActive: { backgroundColor: C.primary, borderColor: C.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: C.sub },
  filterTextActive: { color: '#fff' },
  filterCount: { backgroundColor: C.bg, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1, minWidth: 22, alignItems: 'center' },
  filterCountActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  filterCountText: { fontSize: 11, fontWeight: '700', color: C.sub },
  filterCountTextActive: { color: '#fff' },

  card: { backgroundColor: C.card, borderRadius: C.borderRadius.lg, marginBottom: 12, borderWidth: 1, borderColor: C.border, overflow: 'hidden', ...C.shadowSm },
  cardMain: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  cardLeft: { flex: 1, flexDirection: 'row', gap: 12 },
  sevBar: { width: 4, borderRadius: 2, alignSelf: 'stretch' },
  cardContent: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  refNum: { fontSize: 12, fontWeight: '700', color: C.primary },
  cardDate: { fontSize: 11, color: C.muted },
  cardTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 3 },
  cardMeta: { fontSize: 12, color: C.sub, marginBottom: 8 },
  badges: { flexDirection: 'row', gap: 6 },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  pillDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },

  cardRight: { alignItems: 'flex-end', gap: 8, minWidth: 140 },
  responderCol: { alignItems: 'flex-end' },
  responderBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniAvatar: { width: 22, height: 22, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  miniAvatarText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  responderName: { fontSize: 12, fontWeight: '600', color: C.text, maxWidth: 100 },
  noResponder: { fontSize: 12, color: C.muted, fontStyle: 'italic' },
  assignBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: C.borderRadius.sm, backgroundColor: C.primaryBg, borderWidth: 1, borderColor: C.primary + '30' },
  assignBtnText: { fontSize: 11, fontWeight: '600', color: C.primary },

  expanded: { borderTopWidth: 1, borderTopColor: C.border, padding: 16, backgroundColor: '#FAFBFC' },
  expandedSection: { marginBottom: 16 },
  expandedLabel: { fontSize: 11, fontWeight: '700', color: C.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  expandedRow: { flexDirection: 'row', gap: 24 },
  expandedCol: { flex: 1 },
  expandedValue: { fontSize: 13, color: C.text, fontWeight: '500' },

  procActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  procBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: C.borderRadius.sm },
  procBtnText: { fontSize: 11, fontWeight: '600' },

  empty: { padding: 60, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: C.sub },
  emptySub: { fontSize: 13, color: C.muted },
});

const pt = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  step: { alignItems: 'center', gap: 4 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.border, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  dotCurrent: { width: 28, height: 28, borderRadius: 14 },
  label: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  line: { flex: 1, height: 2, marginHorizontal: 4, marginBottom: 18, borderRadius: 1 },
});

const am = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modal: { backgroundColor: C.card, borderRadius: C.borderRadius.xl, width: '100%', maxWidth: 480, maxHeight: '80%', ...C.shadowLg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 24, paddingBottom: 16 },
  title: { fontSize: 18, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 13, color: C.sub, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 24, maxHeight: 400 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: C.borderRadius.md, marginBottom: 6, borderWidth: 1.5, borderColor: C.border },
  optionActive: { borderColor: C.primary, backgroundColor: C.primaryBg },
  optionAvatar: { width: 38, height: 38, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center' },
  optionAvatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  optionInfo: { flex: 1 },
  optionName: { fontSize: 14, fontWeight: '600', color: C.text },
  optionSub: { fontSize: 12, color: C.sub, marginTop: 1 },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, padding: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: C.borderRadius.sm, backgroundColor: C.bg },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: C.sub },
  saveBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: C.borderRadius.sm, backgroundColor: C.primary },
  saveBtnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
