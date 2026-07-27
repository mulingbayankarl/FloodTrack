export type Severity = 'low' | 'moderate' | 'high' | 'critical';
export type ReportStatus = 'pending' | 'verified' | 'assigned' | 'resolved' | 'rejected';
export type HazardType = 'flash_flood' | 'river' | 'coastal' | 'urban' | 'road_closed' | 'debris' | 'landslide' | 'flooded' | 'slow';
export type UserRole = 'resident' | 'responder' | 'admin';
export type ProcessingStatus = 'pending' | 'on_route' | 'on_scene' | 'in_progress' | 'resolved';

export type AdminPage = 'dashboard' | 'reports' | 'hazards' | 'users' | 'messages' | 'settings';
export type EvacStatus = 'open' | 'full' | 'closed';

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface FloodReport {
  id: number;
  ref_number: string;
  title: string;
  description: string;
  severity: Severity;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  address: string;
  user_id: number;
  reporter_name?: string;
  reporter_email?: string;
  photos: string | null;
  ai_analysis: string | null;
  ai_confidence: number | null;
  assigned_responder_id: number | null;
  responder_name?: string;
  responder_email?: string;
  processing_status: ProcessingStatus;
  created_at: string;
  updated_at: string;
}

export interface Hazard {
  id: number;
  type: HazardType;
  severity: Severity;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  active: number | boolean;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  id: number;
  type: 'critical' | 'advisory' | 'status';
  title: string;
  message: string;
  report_id: number | null;
  is_read: number;
  created_at: string;
}

export interface EvacuationCenter {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  capacity: number;
  current_occupancy: number;
  status: EvacStatus;
  created_at: string;
}

export interface AdminStats {
  total_reports: number;
  pending_review: number;
  active_incidents: number;
  resolved_today: number;
  total_users: number;
  total_responders: number;
  severity_breakdown: { severity: string; count: number }[];
  status_breakdown: { status: string; count: number }[];
  recent_reports: FloodReport[];
}

export interface AIAnalysis {
  flood_detected: boolean;
  confidence: number;
  detected_water_level: string;
  objects_found: string[];
  risk_assessment: string;
  suggested_severity: Severity;
  suggested_status: ReportStatus;
  suggested_action: string;
}

export interface UserCounts {
  total_users: number;
  total_responders: number;
  active_responders: number;
}

export interface ChatMessage {
  id: number;
  sender_id: number;
  report_id: number;
  message: string;
  created_at: string;
  sender_name?: string;
  sender_role?: string;
}

export interface IncidentNote {
  id: number;
  incident_id: number;
  notes: string;
  updated_by: number | null;
  created_at: string;
}
