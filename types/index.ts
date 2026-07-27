export type UserRole = 'resident' | 'responder' | 'admin';

export interface User {
  id: number;
  full_name: string;
  email: string;
  address?: string;
  zip_code?: string;
  role: UserRole;
  avatar?: string;
}

export type FloodSeverity = 'low' | 'moderate' | 'high' | 'critical';

export type ReportStatus = 'pending' | 'verified' | 'assigned' | 'resolved' | 'rejected';

export interface FloodReport {
  id: number;
  user_id: number;
  title: string;
  description: string;
  severity: FloodSeverity;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  address: string;
  photos: string[];
  created_at: string;
  updated_at: string;
}

export interface AlertItem {
  id: number;
  type: 'critical' | 'advisory' | 'status';
  title: string;
  message: string;
  report_id?: number;
  read: boolean;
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
  status: 'open' | 'full' | 'closed';
  distance?: number;
}

export interface ChatMessage {
  id: number;
  sender_id: number;
  sender_name: string;
  sender_role: UserRole;
  message: string;
  report_id?: number;
  created_at: string;
}

export interface FamilyMember {
  id: number;
  user_id: number;
  full_name: string;
  status: 'safe' | 'needs_help' | 'unknown';
  latitude?: number;
  longitude?: number;
  last_updated: string;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  rainfall: number;
  humidity: number;
  alerts: string[];
}

export interface ResponderDashboard {
  resolved_count: number;
  avg_response_time: string;
  active_incidents: number;
  resolve_rate: number;
}

export interface IncidentItem {
  id: number;
  title: string;
  severity: FloodSeverity;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  address: string;
  description: string;
  reporter_name: string;
  reporter_phone?: string;
  created_at: string;
}

export interface HazardMarker {
  id: number;
  type: 'flash_flood' | 'river' | 'coastal' | 'urban' | 'road_closed' | 'debris' | 'landslide' | 'flooded' | 'slow';
  severity: FloodSeverity;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  active: boolean;
  created_at: string;
}

export interface Protocol {
  id: number;
  hazard_type: string;
  title: string;
  description: string;
  steps: string[];
  safety_reminders: string[];
}
