export type IncidentSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export type IncidentStatus =
  | 'Assigned'
  | 'Accepted'
  | 'En Route'
  | 'Arrived'
  | 'Responding'
  | 'Resolved'
  | 'Closed';

export type ResponderAvailability = 'Available' | 'On Response' | 'Off Duty';

export type ResponderTab =
  | 'Dashboard'
  | 'Incidents'
  | 'Live Map'
  | 'History'
  | 'Notifications'
  | 'Profile'
  | 'Settings';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface AssignedIncident {
  id: string;
  reporterName: string;
  contactNumber: string;
  barangay: string;
  address: string;
  coordinates: Coordinates;
  reportedAt: string;
  category: string;
  severity: IncidentSeverity;
  description: string;
  status: IncidentStatus;
  assignedTeam: string;
  etaMinutes: number;
  distanceKm: number;
  images: string[];
}

export interface DashboardStat {
  label: string;
  value: string;
  detail: string;
  icon: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  unread: boolean;
  type: 'assignment' | 'weather' | 'status' | 'announcement';
}

export interface ResponseHistoryItem {
  id: string;
  date: string;
  barangay: string;
  incidentType: string;
  duration: string;
  responseTime: string;
  status: 'Resolved' | 'Closed';
  evidenceCount: number;
}

export interface ResponderProfile {
  name: string;
  employeeId: string;
  contactNumber: string;
  assignedUnit: string;
  availability: ResponderAvailability;
  email: string;
}
