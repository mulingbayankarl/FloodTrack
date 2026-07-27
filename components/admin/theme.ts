import { Platform } from 'react-native';

export const C = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  primaryDark: '#1D4ED8',
  primaryBg: '#EFF6FF',
  primaryGradient: ['#2563EB', '#1D4ED8'] as const,

  bg: '#F8FAFC',
  sidebar: '#0F172A',
  sidebarHover: '#1E293B',
  sidebarActive: '#2563EB',
  card: '#FFFFFF',
  text: '#0F172A',
  sub: '#475569',
  muted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  dangerLight: '#FCA5A5',
  warn: '#D97706',
  warnBg: '#FFFBEB',
  warnLight: '#FCD34D',
  success: '#16A34A',
  successBg: '#F0FDF4',
  successLight: '#86EFAC',
  info: '#2563EB',
  infoBg: '#EFF6FF',
  infoLight: '#93C5FD',
  purple: '#7C3AED',
  purpleBg: '#F5F3FF',
  purpleLight: '#C4B5FD',
  orange: '#EA580C',
  orangeBg: '#FFF7ED',
  orangeLight: '#FDBA74',
  cyan: '#0891B2',
  cyanBg: '#ECFEFF',
  cyanLight: '#67E8F9',

  shadowSm: { shadowColor: '#0F172A', shadowOpacity: 0.04, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  shadowMd: { shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  shadowLg: { shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 } },

  sidebarWidth: 240,
  topbarHeight: 64,
  borderRadius: { sm: 8, md: 12, lg: 16, xl: 20 },
};

export const SEV: Record<string, { bg: string; fg: string; dot: string }> = {
  critical: { bg: '#FEF2F2', fg: '#DC2626', dot: '#EF4444' },
  high: { bg: '#FFF7ED', fg: '#EA580C', dot: '#F97316' },
  moderate: { bg: '#FFFBEB', fg: '#D97706', dot: '#F59E0B' },
  low: { bg: '#F0FDF4', fg: '#16A34A', dot: '#22C55E' },
};

export const STAT: Record<string, { bg: string; fg: string; dot: string }> = {
  pending: { bg: '#FEFCE8', fg: '#CA8A04', dot: '#EAB308' },
  verified: { bg: '#EFF6FF', fg: '#2563EB', dot: '#3B82F6' },
  assigned: { bg: '#F5F3FF', fg: '#7C3AED', dot: '#8B5CF6' },
  resolved: { bg: '#F0FDF4', fg: '#16A34A', dot: '#22C55E' },
  rejected: { bg: '#FEF2F2', fg: '#DC2626', dot: '#EF4444' },
};

export const PROC: Record<string, { bg: string; fg: string; icon: string; label: string }> = {
  pending: { bg: '#FEFCE8', fg: '#CA8A04', icon: 'hourglass', label: 'Pending' },
  on_route: { bg: '#EFF6FF', fg: '#2563EB', icon: 'car', label: 'On Route' },
  on_scene: { bg: '#FFF7ED', fg: '#EA580C', icon: 'location', label: 'On Scene' },
  in_progress: { bg: '#F5F3FF', fg: '#7C3AED', icon: 'construct', label: 'In Progress' },
  resolved: { bg: '#F0FDF4', fg: '#16A34A', icon: 'checkmark-circle', label: 'Resolved' },
};

export const HAZARD_ICONS: Record<string, string> = {
  flash_flood: 'flash', river: 'water', coastal: 'boat', urban: 'business',
  road_closed: 'close-circle', debris: 'git-branch', landslide: 'mountain', flooded: 'rainy', slow: 'speedometer',
};

export function timeAgo(d: string) {
  if (!d) return '';
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return Math.floor(diff / 86400) + 'd ago';
}

export const IS_WEB = Platform.OS === 'web';
