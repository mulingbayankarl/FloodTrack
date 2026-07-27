import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, SafeAreaView, KeyboardAvoidingView, ScrollView, ActivityIndicator } from 'react-native';
import { usePathname, router, Slot } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import adminApi from '../../services/adminApi';
import type { AdminUser, FloodReport, Hazard, AdminStats } from '../../types/admin';
import { C } from '../../components/admin/theme';
import { useAuth } from '../../context/AuthContext';

export const AdminDataContext = React.createContext<{
  user: AdminUser | null;
  stats: AdminStats | null;
  reports: FloodReport[];
  hazards: Hazard[];
  alerts: any[];
  evacCenters: any[];
  allUsers: any[];
  chatConversations: any[];
  responders: any[];
  directConversations: any[];
  loading: boolean;
  loadData: () => Promise<void>;
  setUser: (u: AdminUser | null) => void;
}>({
  user: null, stats: null, reports: [], hazards: [], alerts: [], evacCenters: [], allUsers: [], chatConversations: [], responders: [], directConversations: [], loading: true, loadData: async () => {}, setUser: () => {},
});

type NavItem = { id: string; label: string; icon: string; route: string };
const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid-outline', route: '/admin' },
  { id: 'reports', label: 'Reports', icon: 'document-text-outline', route: '/admin/reports' },
  { id: 'hazards', label: 'Hazards', icon: 'warning-outline', route: '/admin/hazards' },
  { id: 'users', label: 'Users', icon: 'people-outline', route: '/admin/users' },
  { id: 'messages', label: 'Messages', icon: 'chatbubbles-outline', route: '/admin/messages' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline', route: '/admin/settings' },
];

function Sidebar({ activeRoute, onNavigate, expanded }: { activeRoute: string; onNavigate: (route: string) => void; expanded: boolean }) {
  const getActive = () => {
    if (activeRoute === '/admin' || activeRoute === '/admin/') return 'dashboard';
    const item = NAV_ITEMS.find(i => i.route === activeRoute);
    return item?.id || 'dashboard';
  };
  const activeId = getActive();

  return (
    <View style={[sb.container, !expanded && sb.collapsed]}>
      <View style={sb.logoRow}>
        <View style={sb.logoIcon}>
          <Ionicons name="shield-checkmark" size={22} color="#fff" />
        </View>
        {expanded && (
          <View>
            <Text style={sb.logoTitle}>FloodTrack</Text>
            <Text style={sb.logoSub}>Admin Panel</Text>
          </View>
        )}
      </View>

      <View style={sb.navSection}>
        <Text style={[sb.sectionLabel, !expanded && { display: 'none' }]}>MAIN MENU</Text>
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[sb.navItem, isActive && sb.navItemActive]}
              onPress={() => onNavigate(item.route)}
              activeOpacity={0.7}>
              <View style={[sb.navIconWrap, isActive && sb.navIconWrapActive]}>
                <Ionicons name={item.icon as any} size={20} color={isActive ? '#fff' : '#94A3B8'} />
              </View>
              {expanded && (
                <Text style={[sb.navLabel, isActive && sb.navLabelActive]}>{item.label}</Text>
              )}
              {isActive && expanded && <View style={sb.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {expanded && (
        <View style={sb.sidebarFooter}>
          <View style={sb.versionBox}>
            <Text style={sb.versionText}>v1.0.0</Text>
          </View>
        </View>
      )}
    </View>
  );
}

function LoginScreen({ onLogin, authLogin }: { onLogin: (u: AdminUser) => void; authLogin: (email: string, pw: string) => Promise<{ success: boolean; message: string; user?: any }> }) {
  const [email, setEmail] = useState('admin@floodtrack.ph');
  const [pw, setPw] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [pwVisible, setPwVisible] = useState(false);

  const isReady = email.trim().length > 0 && pw.length > 0;

  const submit = async () => {
    if (!isReady) { setErr('Enter email and password.'); return; }
    setLoading(true); setErr('');
    const result = await authLogin(email, pw);
    if (result.success && result.user?.role === 'admin') {
      onLogin({ id: result.user.id, full_name: result.user.full_name, email: result.user.email, role: 'admin' as const });
    } else {
      setErr(result.message || 'Invalid admin credentials.');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={ls.outer}>
      <View style={ls.left}>
        <View style={ls.branding}>
          <View style={ls.brandIcon}>
            <Ionicons name="shield-checkmark" size={40} color="#fff" />
          </View>
          <Text style={ls.brandTitle}>FloodTrack PH</Text>
          <Text style={ls.brandSub}>Flood Emergency Response System</Text>
          <View style={ls.features}>
            <View style={ls.featureRow}>
              <Ionicons name="checkmark-circle" size={18} color="#86EFAC" />
              <Text style={ls.featureText}>Real-time flood monitoring</Text>
            </View>
            <View style={ls.featureRow}>
              <Ionicons name="checkmark-circle" size={18} color="#86EFAC" />
              <Text style={ls.featureText}>AI-powered report analysis</Text>
            </View>
            <View style={ls.featureRow}>
              <Ionicons name="checkmark-circle" size={18} color="#86EFAC" />
              <Text style={ls.featureText}>Responder coordination</Text>
            </View>
            <View style={ls.featureRow}>
              <Ionicons name="checkmark-circle" size={18} color="#86EFAC" />
              <Text style={ls.featureText}>Emergency alerts & notifications</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={ls.right}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={ls.formScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={ls.formCard}>
              <View style={ls.formHeader}>
                <Text style={ls.formTitle}>Welcome back</Text>
                <Text style={ls.formSub}>Sign in to your admin account</Text>
              </View>

              <Text style={ls.label}>Email address</Text>
              <TextInput
                style={ls.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="admin@floodtrack.ph"
                placeholderTextColor="#94A3B8"
                returnKeyType="next"
              />

              <Text style={ls.label}>Password</Text>
              <View style={ls.pwRow}>
                <TextInput
                  style={ls.pwInput}
                  value={pw}
                  onChangeText={setPw}
                  secureTextEntry={!pwVisible}
                  placeholder="Enter password"
                  placeholderTextColor="#94A3B8"
                  returnKeyType="done"
                />
                <TouchableOpacity hitSlop={10} onPress={() => setPwVisible(!pwVisible)} style={ls.pwToggle}>
                  <Ionicons name={pwVisible ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {err ? (
                <View style={ls.errBox}>
                  <Ionicons name="alert-circle" size={16} color={C.danger} />
                  <Text style={ls.err}>{err}</Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[ls.btn, (!isReady || loading) && ls.btnDisabled]}
                activeOpacity={0.85}
                disabled={!isReady || loading}
                onPress={submit}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={ls.btnText}>Sign In</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

export default function AdminLayout() {
  const auth = useAuth();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<FloodReport[]>([]);
  const [hazards, setHazards] = useState<Hazard[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [evacCenters, setEvacCenters] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [chatConversations, setChatConversations] = useState<any[]>([]);
  const [responders, setResponders] = useState<any[]>([]);
  const [directConversations, setDirectConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (auth.user?.role === 'admin' && !user) {
      setUser({ id: auth.user.id, full_name: auth.user.full_name, email: auth.user.email, role: 'admin' });
    }
  }, [auth.user]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [sr, rr, hr, ar, ecr, ur, crr, rtr, dcr] = await Promise.all([
      adminApi.getAdminStats(), adminApi.getReports(), adminApi.getHazards(),
      adminApi.getAlerts(), adminApi.getEvacuationCenters(), adminApi.getAllUsers(), adminApi.getAllChatMessages(),
      adminApi.getResponders(), user ? adminApi.getDirectConversations(user.id) : Promise.resolve({ success: false, conversations: [] }),
    ]);
    if (sr.success && sr.stats) setStats(sr.stats);
    if (rr.success && rr.reports) setReports(rr.reports);
    if (hr.success && hr.hazards) setHazards(hr.hazards.map(h => ({ ...h, active: !!h.active })));
    if (ar.success && ar.alerts) setAlerts(ar.alerts);
    if (ecr.success && ecr.centers) setEvacCenters(ecr.centers);
    if (ur.success && ur.users) setAllUsers(ur.users);
    if (crr.success && crr.conversations) setChatConversations(crr.conversations);
    if (rtr.success && rtr.responders) setResponders(rtr.responders);
    if (dcr.success && dcr.conversations) setDirectConversations(dcr.conversations);
    setLoading(false);
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [user, loadData]);

  const handleLogout = useCallback(() => {
    setUser(null);
    auth.logout();
  }, [auth]);

  const navigateTo = useCallback((route: string) => {
    router.push(route as any);
  }, []);

  if (!user) return <LoginScreen onLogin={setUser} authLogin={auth.login} />;

  return (
    <AdminDataContext.Provider value={{ user, stats, reports, hazards, alerts, evacCenters, allUsers, chatConversations, responders, directConversations, loading, loadData, setUser }}>
      <SafeAreaView style={layout.outer}>
        <Sidebar activeRoute={pathname} onNavigate={navigateTo} expanded={true} />
        <View style={layout.main}>
          <View style={layout.topbar}>
            <View style={layout.topbarLeft}>
              <Text style={layout.pageTitle}>{NAV_ITEMS.find(i => i.route === pathname)?.label || 'Dashboard'}</Text>
            </View>
            <View style={layout.topbarRight}>
              <TouchableOpacity style={layout.topbarBtn} onPress={loadData}>
                <Ionicons name="refresh-outline" size={20} color={C.sub} />
              </TouchableOpacity>
              <View style={layout.topbarDivider} />
              <View style={layout.userBadge}>
                <View style={layout.userAvatar}>
                  <Text style={layout.userAvatarT}>{user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}</Text>
                </View>
                <View style={layout.userInfo}>
                  <Text style={layout.userName}>{user.full_name}</Text>
                  <Text style={layout.userRole}>Administrator</Text>
                </View>
              </View>
              <TouchableOpacity style={layout.logoutBtn} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={18} color={C.danger} />
              </TouchableOpacity>
            </View>
          </View>
          <View style={layout.content}>
            <Slot />
          </View>
        </View>
      </SafeAreaView>
    </AdminDataContext.Provider>
  );
}

const layout = StyleSheet.create({
  outer: { flex: 1, flexDirection: 'row', backgroundColor: C.bg },
  main: { flex: 1, flexDirection: 'column' },
  topbar: { height: C.topbarHeight, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, ...C.shadowSm },
  topbarLeft: { flexDirection: 'row', alignItems: 'center' },
  pageTitle: { fontSize: 20, fontWeight: '700', color: C.text },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topbarBtn: { width: 38, height: 38, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center', backgroundColor: C.bg },
  topbarDivider: { width: 1, height: 24, backgroundColor: C.border, marginHorizontal: 4 },
  userBadge: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, paddingHorizontal: 12, borderRadius: C.borderRadius.sm, backgroundColor: C.bg },
  userAvatar: { width: 34, height: 34, borderRadius: C.borderRadius.sm, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },
  userAvatarT: { color: '#fff', fontSize: 12, fontWeight: '700' },
  userInfo: {},
  userName: { fontSize: 13, fontWeight: '600', color: C.text },
  userRole: { fontSize: 11, color: C.muted },
  logoutBtn: { width: 38, height: 38, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center', backgroundColor: C.dangerBg },
  content: { flex: 1, padding: 24, overflow: 'hidden' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

const sb = StyleSheet.create({
  container: { width: C.sidebarWidth, backgroundColor: C.sidebar, flexDirection: 'column', paddingTop: 0, ...Platform.select({ web: { position: 'sticky' as any, top: 0, height: '100vh' as any }, default: {} }) },
  collapsed: { width: 72 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, height: C.topbarHeight, borderBottomWidth: 1, borderBottomColor: '#1E293B' },
  logoIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },
  logoTitle: { fontSize: 17, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  logoSub: { fontSize: 11, color: '#64748B', marginTop: 1 },
  navSection: { flex: 1, paddingTop: 16, paddingHorizontal: 12 },
  sectionLabel: { fontSize: 10, fontWeight: '700', color: '#475569', letterSpacing: 1.2, marginBottom: 8, paddingLeft: 12 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: C.borderRadius.sm, marginBottom: 2, position: 'relative' },
  navItemActive: { backgroundColor: C.primary },
  navIconWrap: { width: 32, height: 32, borderRadius: C.borderRadius.sm, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
  navIconWrapActive: { backgroundColor: 'rgba(255,255,255,0.15)' },
  navLabel: { fontSize: 14, fontWeight: '500', color: '#94A3B8' },
  navLabelActive: { color: '#fff', fontWeight: '600' },
  activeIndicator: { position: 'absolute', right: -12, width: 3, height: 20, borderRadius: 2, backgroundColor: '#fff' },
  sidebarFooter: { padding: 16, borderTopWidth: 1, borderTopColor: '#1E293B' },
  versionBox: { paddingHorizontal: 12, paddingVertical: 6 },
  versionText: { fontSize: 11, color: '#475569' },
});

const ls = StyleSheet.create({
  outer: { flex: 1, flexDirection: 'row' },
  left: { flex: 1, backgroundColor: C.primaryDark, justifyContent: 'center', alignItems: 'center', padding: 40 },
  right: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', padding: 40 },
  branding: { maxWidth: 400 },
  brandIcon: { width: 72, height: 72, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  brandTitle: { fontSize: 36, fontWeight: '800', color: '#fff', marginBottom: 8 },
  brandSub: { fontSize: 16, color: 'rgba(255,255,255,0.7)', marginBottom: 40, lineHeight: 24 },
  features: { gap: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureText: { fontSize: 15, color: 'rgba(255,255,255,0.85)' },
  formScroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  formCard: { backgroundColor: C.card, borderRadius: C.borderRadius.xl, padding: 40, maxWidth: 420, width: '100%', ...C.shadowLg },
  formHeader: { marginBottom: 28 },
  formTitle: { fontSize: 28, fontWeight: '800', color: C.text, marginBottom: 6 },
  formSub: { fontSize: 15, color: C.sub },
  label: { fontSize: 14, fontWeight: '600', color: C.text, marginBottom: 8 },
  input: { height: 50, borderWidth: 1.5, borderColor: C.border, borderRadius: C.borderRadius.sm, paddingHorizontal: 16, fontSize: 15, color: C.text, marginBottom: 16, backgroundColor: C.bg },
  pwRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.border, borderRadius: C.borderRadius.sm, backgroundColor: C.bg, paddingHorizontal: 16, height: 50, marginBottom: 16 },
  pwInput: { flex: 1, fontSize: 15, color: C.text },
  pwToggle: { padding: 4 },
  errBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, paddingVertical: 10, paddingHorizontal: 14, borderRadius: C.borderRadius.sm, backgroundColor: C.dangerBg },
  err: { color: C.danger, fontSize: 13, fontWeight: '500' },
  btn: { backgroundColor: C.primary, borderRadius: C.borderRadius.sm, height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 8, ...C.shadowMd },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
