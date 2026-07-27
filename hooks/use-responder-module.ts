import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { getResponderDashboard, updateIncidentStatus } from '@/services/responderService';
import {
  AssignedIncident,
  DashboardStat,
  IncidentSeverity,
  IncidentStatus,
  NotificationItem,
  ResponderProfile,
  ResponseHistoryItem,
} from '@/types/responder';

const workflow: IncidentStatus[] = [
  'Assigned',
  'Accepted',
  'En Route',
  'Arrived',
  'Responding',
  'Resolved',
  'Closed',
];

export function useResponderModule() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStat[]>([]);
  const [incidents, setIncidents] = useState<AssignedIncident[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [history, setHistory] = useState<ResponseHistoryItem[]>([]);
  const [profile, setProfile] = useState<ResponderProfile | null>(null);
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'All'>('All');

  useEffect(() => {
    let isMounted = true;

    getResponderDashboard()
      .then((data) => {
        if (!isMounted) {
          return;
        }

        setStats(data.stats);
        setIncidents(data.incidents);
        setNotifications(data.notifications);
        setHistory(data.history);
        setProfile(data.profile);
      })
      .catch(() => {
        Alert.alert('Unable to load responder module', 'Please check your connection and try again.');
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredIncidents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return incidents.filter((incident) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        incident.id.toLowerCase().includes(normalizedQuery) ||
        incident.barangay.toLowerCase().includes(normalizedQuery) ||
        incident.reporterName.toLowerCase().includes(normalizedQuery);
      const matchesSeverity = severityFilter === 'All' || incident.severity === severityFilter;
      const matchesStatus = statusFilter === 'All' || incident.status === statusFilter;

      return matchesQuery && matchesSeverity && matchesStatus;
    });
  }, [incidents, query, severityFilter, statusFilter]);

  const markNotificationsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        unread: false,
      })),
    );
  };

  const moveIncidentForward = async (incident: AssignedIncident) => {
    const currentIndex = workflow.indexOf(incident.status);
    const nextStatus = workflow[Math.min(currentIndex + 1, workflow.length - 1)];

    if (nextStatus === incident.status) {
      Alert.alert('Already complete', `${incident.id} is already ${incident.status.toLowerCase()}.`);
      return;
    }

    const result = await updateIncidentStatus(incident.id, nextStatus);
    setIncidents((current) =>
      current.map((item) =>
        item.id === result.incidentId
          ? {
              ...item,
              status: result.status,
            }
          : item,
      ),
    );
    Alert.alert('Status updated', `${incident.id} is now ${nextStatus}.`);
  };

  const rejectIncident = (incidentId: string) => {
    setIncidents((current) => current.filter((incident) => incident.id !== incidentId));
    Alert.alert('Assignment rejected', `${incidentId} was removed from your queue.`);
  };

  return {
    loading,
    stats,
    incidents,
    filteredIncidents,
    notifications,
    history,
    profile,
    query,
    severityFilter,
    statusFilter,
    setQuery,
    setSeverityFilter,
    setStatusFilter,
    markNotificationsRead,
    moveIncidentForward,
    rejectIncident,
  };
}
