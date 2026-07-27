import { AdminStats, FloodReport, Hazard, Alert, EvacuationCenter, UserCounts } from '../types/admin';
import api from '../api/axiosConfig';

const BASE = 'http://192.168.1.6/FloodAPI/api.php';

async function post<T = any>(action: string, body: Record<string, any> = {}): Promise<T & { success: boolean; message?: string }> {
  try {
    const r = await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...body }),
    });
    return await r.json();
  } catch { return { success: false, message: 'Network error' } as any; }
}

async function get<T = any>(action: string, params?: Record<string, any>): Promise<T & { success: boolean; message?: string }> {
  try {
    const url = new URL(BASE);
    url.searchParams.set('action', action);
    if (params) Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v)); });
    const r = await fetch(url.toString());
    return await r.json();
  } catch { return { success: false, message: 'Network error' } as any; }
}

const adminApi = {
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('', { action: 'login', email, password });
      return response.data as { success: boolean; message?: string; user?: { id: number; full_name: string; email: string; role: string } };
    } catch {
      return { success: false, message: 'Network error' } as any;
    }
  },

  getAdminStats: () =>
    get<{ stats: AdminStats }>('get-admin-stats'),

  getReports: (params?: { user_id?: number; status?: string; search?: string }) =>
    get<{ reports: FloodReport[] }>('get-reports', params),

  getReport: (id: number) =>
    get<{ report: FloodReport }>('get-report', { report_id: id }),

  approveReport: (id: number, notes?: string) =>
    post('approve-report', { report_id: id, notes }),

  rejectReport: (id: number, notes?: string) =>
    post('reject-report', { report_id: id, notes }),

  getIncidents: (params?: { status?: string; search?: string }) =>
    get<{ incidents: any[] }>('get-incidents', params),

  updateIncidentStatus: (id: number, status: string, notes?: string, userId?: number) =>
    post('update-incident-status', { incident_id: id, status, notes, user_id: userId }),

  getHazards: () =>
    get<{ hazards: Hazard[] }>('get-hazards'),

  createHazard: (data: { type: string; severity: string; title: string; description: string; latitude: number; longitude: number; address: string; active: boolean }) =>
    post('create-hazard', data),

  updateHazard: (id: number, data: Partial<Hazard>) =>
    post('update-hazard', { hazard_id: id, ...data }),

  deleteHazard: (id: number) =>
    post('delete-hazard', { hazard_id: id }),

  getAlerts: () =>
    get<{ alerts: Alert[] }>('get-alerts'),

  getEvacuationCenters: () =>
    get<{ centers: EvacuationCenter[] }>('get-evacuation-centers'),

  getUserCounts: () =>
    get<{ counts: UserCounts }>('get-user-counts'),

  getAllUsers: (search?: string) =>
    get<{ users: any[] }>('get-all-users', search ? { search } : undefined),

  getAllChatMessages: () =>
    get<{ conversations: any[]; messages: any[] }>('get-all-chat-messages'),

  getAllIncidentNotes: () =>
    get<{ notes: any[] }>('get-all-incident-notes'),

  updateProcessingStatus: (reportId: number, processingStatus: string, notes?: string, userId?: number) =>
    post('update-processing-status', { report_id: reportId, processing_status: processingStatus, notes, user_id: userId }),

  assignResponder: (reportId: number, responderId: number | null) =>
    post('assign-responder', { report_id: reportId, responder_id: responderId }),

  updateProfile: (userId: number, data: { full_name: string; email: string; address: string }) =>
    post('update-profile', { user_id: userId, ...data }),

  changePassword: (userId: number, currentPassword: string, newPassword: string) =>
    post('change-password', { user_id: userId, current_password: currentPassword, new_password: newPassword }),

  getResponders: () =>
    get<{ responders: any[] }>('get-responders'),

  getDirectConversations: (userId: number) =>
    post<{ conversations: any[] }>('get-direct-conversations', { user_id: userId }),

  sendDirectMessage: (senderId: number, recipientId: number, message: string) =>
    post('send-direct-message', { sender_id: senderId, recipient_id: recipientId, message }),

  getDirectMessages: (userId1: number, userId2: number) =>
    get<{ messages: any[] }>('get-direct-messages', { user1_id: userId1, user2_id: userId2 }),

  markDirectRead: (senderId: number, recipientId: number) =>
    post('mark-direct-read', { sender_id: senderId, recipient_id: recipientId }),
};

export default adminApi;
