import {
  AssignedIncident,
  DashboardStat,
  NotificationItem,
  ResponderProfile,
  ResponseHistoryItem,
} from '@/types/responder';

const assignedIncidents: AssignedIncident[] = [
  {
    id: 'FT-2026-071',
    reporterName: 'Maria Santos',
    contactNumber: '0917 441 2388',
    barangay: 'Barangay Wawa',
    address: 'Sitio Balaytigue Road, near Wawa Elementary School',
    coordinates: { latitude: 14.0741, longitude: 120.6327 },
    reportedAt: 'Jul 2, 2026 12:38 PM',
    category: 'Street Flooding',
    severity: 'Critical',
    description: 'Waist-deep floodwater blocking evacuation access for several homes.',
    status: 'Assigned',
    assignedTeam: 'Rescue Team Alpha',
    etaMinutes: 11,
    distanceKm: 2.7,
    images: ['front-yard.jpg', 'road-level.jpg'],
  },
  {
    id: 'FT-2026-068',
    reporterName: 'Joel Mendoza',
    contactNumber: '0998 110 4421',
    barangay: 'Barangay Bucana',
    address: 'Riverside compound beside Bucana covered court',
    coordinates: { latitude: 14.0618, longitude: 120.6273 },
    reportedAt: 'Jul 2, 2026 11:12 AM',
    category: 'Evacuation Request',
    severity: 'High',
    description: 'Family with two senior citizens needs assisted evacuation.',
    status: 'Accepted',
    assignedTeam: 'Rescue Team Alpha',
    etaMinutes: 18,
    distanceKm: 4.1,
    images: ['riverside.jpg'],
  },
  {
    id: 'FT-2026-064',
    reporterName: 'Andrea Reyes',
    contactNumber: '0921 778 6401',
    barangay: 'Barangay Lumbangan',
    address: 'Purok 3, behind the barangay hall',
    coordinates: { latitude: 14.0855, longitude: 120.6536 },
    reportedAt: 'Jul 2, 2026 9:46 AM',
    category: 'Drainage Overflow',
    severity: 'Moderate',
    description: 'Drainage canal overflow causing knee-deep water along a residential lane.',
    status: 'En Route',
    assignedTeam: 'Rescue Team Bravo',
    etaMinutes: 7,
    distanceKm: 1.3,
    images: [],
  },
];

const notifications: NotificationItem[] = [
  {
    id: 'N-102',
    title: 'New critical assignment',
    message: 'FT-2026-071 requires immediate assessment in Barangay Wawa.',
    createdAt: '2 min ago',
    unread: true,
    type: 'assignment',
  },
  {
    id: 'N-101',
    title: 'Weather alert',
    message: 'Heavy rainfall expected over Nasugbu for the next 2 hours.',
    createdAt: '16 min ago',
    unread: true,
    type: 'weather',
  },
  {
    id: 'N-099',
    title: 'Status confirmed',
    message: 'Barangay Lumbangan dispatch marked en route.',
    createdAt: '48 min ago',
    unread: false,
    type: 'status',
  },
];

const history: ResponseHistoryItem[] = [
  {
    id: 'RH-044',
    date: 'Jul 1, 2026',
    barangay: 'Barangay Talangan',
    incidentType: 'Road Flooding',
    duration: '1h 15m',
    responseTime: '13m',
    status: 'Closed',
    evidenceCount: 4,
  },
  {
    id: 'RH-043',
    date: 'Jun 30, 2026',
    barangay: 'Barangay Wawa',
    incidentType: 'Rescue Assistance',
    duration: '2h 05m',
    responseTime: '9m',
    status: 'Resolved',
    evidenceCount: 7,
  },
];

const profile: ResponderProfile = {
  name: 'Juan Dela Cruz',
  employeeId: 'RSP-1048',
  contactNumber: '0918 555 0199',
  assignedUnit: 'Nasugbu Rescue Team Alpha',
  availability: 'Available',
  email: 'juan.responder@floodtrack.ph',
};

const wait = (milliseconds = 450) =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

export async function getResponderDashboard(): Promise<{
  stats: DashboardStat[];
  incidents: AssignedIncident[];
  notifications: NotificationItem[];
  history: ResponseHistoryItem[];
  profile: ResponderProfile;
}> {
  await wait();

  return {
    stats: [
      { label: 'Assigned Incidents', value: '12', detail: '+3 today', icon: 'alert-circle-outline' },
      { label: 'Active Responses', value: '3', detail: '2 high priority', icon: 'radio-outline' },
      { label: 'Resolved Incidents', value: '48', detail: 'This month', icon: 'checkmark-done-outline' },
      { label: 'Avg Response Time', value: '14m', detail: 'Nasugbu area', icon: 'time-outline' },
    ],
    incidents: assignedIncidents,
    notifications,
    history,
    profile,
  };
}

export async function updateIncidentStatus(
  incidentId: string,
  status: AssignedIncident['status'],
): Promise<{ incidentId: string; status: AssignedIncident['status'] }> {
  await wait(300);
  return { incidentId, status };
}
