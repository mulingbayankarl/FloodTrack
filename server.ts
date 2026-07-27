import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'floodtrack',
  waitForConnections: true,
  connectionLimit: 10,
});

async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

// ── GET routes (action via query param) ──────────────────────────────────────
app.get('/', async (req, res) => {
  try {
    const action = req.query.action as string;
    switch (action) {
      case 'get-admin-stats': return await getAdminStats(res);
      case 'get-reports': return await getReports(req, res);
      case 'get-report': return await getReport(req, res);
      case 'get-incidents': return await getIncidents(req, res);
      case 'get-hazards': return await getHazards(res);
      case 'get-alerts': return await getAlerts(res);
      case 'get-evacuation-centers': return await getEvacCenters(res);
      case 'get-user-counts': return await getUserCounts(res);
      case 'get-all-users': return await getAllUsers(req, res);
      case 'get-all-chat-messages': return await getAllChatMessages(res);
      case 'get-all-incident-notes': return await getAllIncidentNotes(res);
      default: return res.status(400).json({ success: false, message: `Unknown action: ${action}` });
    }
  } catch (err: any) {
    console.error('GET error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── Forgot password (called via POST to /forgot-password) ────────────────────
app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.json({ success: false, message: 'Email required' });
    const rows = await query<any[]>('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.json({ success: false, message: 'No account found with that email' });
    return res.json({ success: true, message: 'Password reset link sent' });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST routes (action in body) ─────────────────────────────────────────────
app.post('/', async (req, res) => {
  try {
    const { action, ...body } = req.body;
    switch (action) {
      case 'login': return await login(body, res);
      case 'signup': return await signup(body, res);
      case 'approve-report': return await approveReport(body, res);
      case 'reject-report': return await rejectReport(body, res);
      case 'update-incident-status': return await updateIncidentStatus(body, res);
      case 'create-hazard': return await createHazard(body, res);
      case 'update-hazard': return await updateHazard(body, res);
      case 'delete-hazard': return await deleteHazard(body, res);
      case 'update-processing-status': return await updateProcessingStatus(body, res);
      case 'update-profile': return await updateProfile(body, res);
      case 'change-password': return await changePassword(body, res);
      default: return res.status(400).json({ success: false, message: `Unknown action: ${action}` });
    }
  } catch (err: any) {
    console.error('POST error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── Handlers ─────────────────────────────────────────────────────────────────

async function login(body: any, res: express.Response) {
  const { email, password } = body;
  if (!email || !password) return res.json({ success: false, message: 'Email and password required' });
  const rows = await query<any[]>('SELECT id, full_name, email, role FROM users WHERE email = ? AND password = ?', [email, password]);
  if (rows.length === 0) return res.json({ success: false, message: 'Invalid credentials' });
  return res.json({ success: true, user: rows[0] });
}

async function signup(body: any, res: express.Response) {
  const { fullName, email, address, zipCode, password, role } = body;
  if (!email || !password || !fullName) return res.json({ success: false, message: 'Missing required fields' });
  const existing = await query<any[]>('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) return res.json({ success: false, message: 'Email already registered' });
  const result = await query<any>('INSERT INTO users (full_name, email, address, zip_code, password, role) VALUES (?, ?, ?, ?, ?, ?)', [fullName, email, address || '', zipCode || '', password, role || 'resident']);
  return res.json({ success: true, user: { id: result.insertId, full_name: fullName, email, role: role || 'resident' } });
}

async function getAdminStats(res: express.Response) {
  const totalReports = (await query<any[]>('SELECT COUNT(*) as c FROM reports'))[0].c;
  const pendingReview = (await query<any[]>("SELECT COUNT(*) as c FROM reports WHERE status = 'pending'"))[0].c;
  const activeIncidents = (await query<any[]>("SELECT COUNT(*) as c FROM reports WHERE status IN ('verified','assigned')"))[0].c;
  const resolvedToday = (await query<any[]>("SELECT COUNT(*) as c FROM reports WHERE status = 'resolved' AND DATE(updated_at) = CURDATE()"))[0].c;
  const totalUsers = (await query<any[]>("SELECT COUNT(*) as c FROM users WHERE role = 'resident'"))[0].c;
  const totalResponders = (await query<any[]>("SELECT COUNT(*) as c FROM users WHERE role = 'responder'"))[0].c;

  const severityBreakdown = await query<any[]>('SELECT severity, COUNT(*) as count FROM reports GROUP BY severity');
  const statusBreakdown = await query<any[]>('SELECT status, COUNT(*) as count FROM reports GROUP BY status');
  const recentReports = await query<any[]>('SELECT r.*, u.full_name as reporter_name FROM reports r LEFT JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC LIMIT 5');

  return res.json({
    success: true,
    stats: { total_reports: totalReports, pending_review: pendingReview, active_incidents: activeIncidents, resolved_today: resolvedToday, total_users: totalUsers, total_responders: totalResponders, severity_breakdown: severityBreakdown, status_breakdown: statusBreakdown, recent_reports: recentReports },
  });
}

async function getReports(req: express.Request, res: express.Response) {
  let sql = 'SELECT r.*, u.full_name as reporter_name, u.email as reporter_email FROM reports r LEFT JOIN users u ON r.user_id = u.id WHERE 1=1';
  const params: any[] = [];
  if (req.query.user_id) { sql += ' AND r.user_id = ?'; params.push(req.query.user_id); }
  if (req.query.status) { sql += ' AND r.status = ?'; params.push(req.query.status); }
  if (req.query.search) { sql += ' AND (r.title LIKE ? OR r.ref_number LIKE ? OR u.full_name LIKE ?)'; const s = `%${req.query.search}%`; params.push(s, s, s); }
  sql += ' ORDER BY r.created_at DESC';
  const reports = await query<any[]>(sql, params);
  return res.json({ success: true, reports });
}

async function getReport(req: express.Request, res: express.Response) {
  const id = req.query.report_id;
  if (!id) return res.json({ success: false, message: 'report_id required' });
  const rows = await query<any[]>('SELECT r.*, u.full_name as reporter_name, u.email as reporter_email FROM reports r LEFT JOIN users u ON r.user_id = u.id WHERE r.id = ?', [id]);
  if (rows.length === 0) return res.json({ success: false, message: 'Report not found' });
  return res.json({ success: true, report: rows[0] });
}

async function approveReport(body: any, res: express.Response) {
  const { report_id, notes } = body;
  if (!report_id) return res.json({ success: false, message: 'report_id required' });
  await query("UPDATE reports SET status = 'verified', updated_at = NOW() WHERE id = ?", [report_id]);
  if (notes) await query('INSERT INTO incident_notes (incident_id, notes, created_at) VALUES (?, ?, NOW())', [report_id, notes]);
  return res.json({ success: true });
}

async function rejectReport(body: any, res: express.Response) {
  const { report_id, notes } = body;
  if (!report_id) return res.json({ success: false, message: 'report_id required' });
  await query("UPDATE reports SET status = 'rejected', updated_at = NOW() WHERE id = ?", [report_id]);
  if (notes) await query('INSERT INTO incident_notes (incident_id, notes, created_at) VALUES (?, ?, NOW())', [report_id, notes]);
  return res.json({ success: true });
}

async function getIncidents(req: express.Request, res: express.Response) {
  let sql = 'SELECT r.*, u.full_name as reporter_name FROM reports r LEFT JOIN users u ON r.user_id = u.id WHERE 1=1';
  const params: any[] = [];
  if (req.query.status) { sql += ' AND r.status = ?'; params.push(req.query.status); }
  if (req.query.search) { sql += ' AND (r.title LIKE ? OR r.address LIKE ?)'; const s = `%${req.query.search}%`; params.push(s, s); }
  sql += ' ORDER BY r.created_at DESC';
  const incidents = await query<any[]>(sql, params);
  return res.json({ success: true, incidents });
}

async function updateIncidentStatus(body: any, res: express.Response) {
  const { incident_id, status, notes, user_id } = body;
  if (!incident_id || !status) return res.json({ success: false, message: 'incident_id and status required' });
  await query('UPDATE reports SET status = ?, updated_at = NOW() WHERE id = ?', [status, incident_id]);
  if (notes) await query('INSERT INTO incident_notes (incident_id, notes, updated_by, created_at) VALUES (?, ?, ?, NOW())', [incident_id, notes, user_id || null]);
  return res.json({ success: true });
}

async function getHazards(res: express.Response) {
  const hazards = await query<any[]>('SELECT * FROM hazards ORDER BY created_at DESC');
  return res.json({ success: true, hazards });
}

async function createHazard(body: any, res: express.Response) {
  const { type, severity, title, description, latitude, longitude, address } = body;
  if (!title) return res.json({ success: false, message: 'title required' });
  const result = await query<any>('INSERT INTO hazards (type, severity, title, description, latitude, longitude, address, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())', [type || 'flash_flood', severity || 'moderate', title, description || '', latitude || 0, longitude || 0, address || '']);
  return res.json({ success: true, id: result.insertId });
}

async function updateHazard(body: any, res: express.Response) {
  const { hazard_id, ...fields } = body;
  if (!hazard_id) return res.json({ success: false, message: 'hazard_id required' });
  const allowed = ['type', 'severity', 'title', 'description', 'latitude', 'longitude', 'address', 'active'];
  const sets: string[] = [];
  const vals: any[] = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) { sets.push(`${key} = ?`); vals.push(fields[key]); }
  }
  if (sets.length > 0) { sets.push('updated_at = NOW()'); vals.push(hazard_id); await query(`UPDATE hazards SET ${sets.join(', ')} WHERE id = ?`, vals); }
  return res.json({ success: true });
}

async function deleteHazard(body: any, res: express.Response) {
  const { hazard_id } = body;
  if (!hazard_id) return res.json({ success: false, message: 'hazard_id required' });
  await query('DELETE FROM hazards WHERE id = ?', [hazard_id]);
  return res.json({ success: true });
}

async function getAlerts(res: express.Response) {
  const alerts = await query<any[]>('SELECT * FROM alerts ORDER BY created_at DESC');
  return res.json({ success: true, alerts });
}

async function getEvacCenters(res: express.Response) {
  const centers = await query<any[]>('SELECT * FROM evacuation_centers ORDER BY created_at DESC');
  return res.json({ success: true, centers });
}

async function getUserCounts(res: express.Response) {
  const totalUsers = (await query<any[]>("SELECT COUNT(*) as c FROM users WHERE role = 'resident'"))[0].c;
  const totalResponders = (await query<any[]>("SELECT COUNT(*) as c FROM users WHERE role = 'responder'"))[0].c;
  const activeResponders = (await query<any[]>("SELECT COUNT(*) as c FROM users WHERE role = 'responder' AND is_active = 1"))[0].c;
  return res.json({ success: true, counts: { total_users: totalUsers, total_responders: totalResponders, active_responders: activeResponders } });
}

async function getAllUsers(req: express.Request, res: express.Response) {
  let sql = 'SELECT id, full_name, email, role, is_active, created_at FROM users WHERE 1=1';
  const params: any[] = [];
  if (req.query.search) { sql += ' AND (full_name LIKE ? OR email LIKE ?)'; const s = `%${req.query.search}%`; params.push(s, s); }
  sql += ' ORDER BY created_at DESC';
  const users = await query<any[]>(sql, params);
  return res.json({ success: true, users });
}

async function getAllChatMessages(res: express.Response) {
  const conversations = await query<any[]>('SELECT DISTINCT sender_id, recipient_id FROM chat_messages LIMIT 50');
  const messages = await query<any[]>('SELECT cm.*, u.full_name as sender_name, u.role as sender_role FROM chat_messages cm LEFT JOIN users u ON cm.sender_id = u.id ORDER BY cm.created_at DESC LIMIT 200');
  return res.json({ success: true, conversations, messages });
}

async function getAllIncidentNotes(res: express.Response) {
  const notes = await query<any[]>('SELECT * FROM incident_notes ORDER BY created_at DESC LIMIT 100');
  return res.json({ success: true, notes });
}

async function updateProcessingStatus(body: any, res: express.Response) {
  const { report_id, processing_status, notes, user_id } = body;
  if (!report_id || !processing_status) return res.json({ success: false, message: 'report_id and processing_status required' });
  await query('UPDATE reports SET processing_status = ?, updated_at = NOW() WHERE id = ?', [processing_status, report_id]);
  if (notes) await query('INSERT INTO incident_notes (incident_id, notes, updated_by, created_at) VALUES (?, ?, ?, NOW())', [report_id, notes, user_id || null]);
  return res.json({ success: true });
}

async function updateProfile(body: any, res: express.Response) {
  const { user_id, full_name, email, address } = body;
  if (!user_id) return res.json({ success: false, message: 'user_id required' });
  await query('UPDATE users SET full_name = ?, email = ?, address = ? WHERE id = ?', [full_name || '', email || '', address || '', user_id]);
  return res.json({ success: true });
}

async function changePassword(body: any, res: express.Response) {
  const { user_id, current_password, new_password } = body;
  if (!user_id || !new_password) return res.json({ success: false, message: 'user_id and new_password required' });
  if (current_password) {
    const rows = await query<any[]>('SELECT id FROM users WHERE id = ? AND password = ?', [user_id, current_password]);
    if (rows.length === 0) return res.json({ success: false, message: 'Current password is incorrect' });
  }
  await query('UPDATE users SET password = ? WHERE id = ?', [new_password, user_id]);
  return res.json({ success: true });
}

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`FloodTrack API server running on http://0.0.0.0:${PORT}`);
  console.log(`Local:  http://localhost:${PORT}`);
});
