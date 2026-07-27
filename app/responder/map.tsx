import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Animated,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { detectLocation } from '../../services/locationService';

const COLORS = {
  primary: '#0F766E',
  primaryLight: '#14B8A6',
  primaryDark: '#0D5C56',
  background: '#F4F7FB',
  card: '#FFFFFF',
  textPrimary: '#172033',
  textSecondary: '#64748B',
  border: '#E5ECF4',
  danger: '#DC2626',
  warning: '#F59E0B',
  success: '#16A34A',
  info: '#2563EB',
  overlay: 'rgba(0,0,0,0.5)',
  searchBg: '#F1F5F9',
};

type Severity = 'critical' | 'high' | 'medium' | 'low';
type HazardType = 'flood' | 'landslide' | 'road-closure' | 'dam';

interface IncidentMarker {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  reportedBy: string;
  timeAgo: string;
  status: 'active' | 'responding' | 'resolved';
  type: 'incident';
  coordinates: { top: string; left: string };
}

interface HazardMarker {
  id: string;
  title: string;
  description: string;
  hazardType: HazardType;
  reportedBy: string;
  timeAgo: string;
  active: boolean;
  type: 'hazard';
  coordinates: { top: string; left: string };
}

interface EvacCenter {
  id: string;
  name: string;
  status: 'open' | 'limited' | 'full';
  coordinates: { top: string; left: string };
  distance: string;
}

type FilterType = 'all' | 'incidents' | 'hazards' | 'evacuation';

const SEVERITY_CONFIG: Record<Severity, { color: string; label: string }> = {
  critical: { color: '#DC2626', label: 'Critical' },
  high: { color: '#EA580C', label: 'High' },
  medium: { color: '#F59E0B', label: 'Medium' },
  low: { color: '#2563EB', label: 'Low' },
};

const HAZARD_CONFIG: Record<HazardType, { color: string; icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  flood: { color: '#2563EB', icon: 'water', label: 'Flood Zone' },
  landslide: { color: '#92400E', icon: 'triangle', label: 'Landslide Risk' },
  'road-closure': { color: '#DC2626', icon: 'ban', label: 'Road Closure' },
  dam: { color: '#7C3AED', icon: 'alert-circle', label: 'Dam Advisory' },
};

const MOCK_INCIDENTS: IncidentMarker[] = [
  {
    id: 'i1',
    title: 'Severe Flooding — Brgy. Poblacion',
    description: 'Chest-high water reported. 12 families trapped in low-lying area near the river.',
    severity: 'critical',
    reportedBy: 'Brgy. Capt. Reyes',
    timeAgo: '18m ago',
    status: 'responding',
    type: 'incident',
    coordinates: { top: '18%', left: '22%' },
  },
  {
    id: 'i2',
    title: 'Flash Flood — Wawa Bridge',
    description: 'Fast-moving water over the bridge. Road impassable to vehicles.',
    severity: 'critical',
    reportedBy: 'Resident Report',
    timeAgo: '32m ago',
    status: 'active',
    type: 'incident',
    coordinates: { top: '30%', left: '58%' },
  },
  {
    id: 'i3',
    title: 'Rising Water — Sitio Maligaya',
    description: 'Water level rising steadily. Residents advised to prepare for evacuation.',
    severity: 'high',
    reportedBy: 'Team Alpha',
    timeAgo: '45m ago',
    status: 'responding',
    type: 'incident',
    coordinates: { top: '52%', left: '30%' },
  },
  {
    id: 'i4',
    title: 'Trapped Residents — Brgy. Papaya',
    description: '5 individuals stranded on rooftop. Requesting immediate boat rescue.',
    severity: 'critical',
    reportedBy: 'Brgy. Hall',
    timeAgo: '1h ago',
    status: 'active',
    type: 'incident',
    coordinates: { top: '68%', left: '42%' },
  },
  {
    id: 'i5',
    title: 'Minor Flooding — Town Proper',
    description: 'Ankle-deep water on main road. Traffic moving slowly.',
    severity: 'low',
    reportedBy: 'Resident Report',
    timeAgo: '1.5h ago',
    status: 'active',
    type: 'incident',
    coordinates: { top: '40%', left: '15%' },
  },
  {
    id: 'i6',
    title: 'Bridge Damage — Kaylaway Creek',
    description: 'Partial collapse of footbridge. Pedestrian access cut off.',
    severity: 'high',
    reportedBy: 'Team Bravo',
    timeAgo: '2h ago',
    status: 'responding',
    type: 'incident',
    coordinates: { top: '75%', left: '65%' },
  },
  {
    id: 'i7',
    title: 'Power Outage — Brgy. Looc',
    description: 'Electrical posts submerged. Area-wide blackout affecting 200 households.',
    severity: 'medium',
    reportedBy: 'Utility Report',
    timeAgo: '2.5h ago',
    status: 'active',
    type: 'incident',
    coordinates: { top: '25%', left: '72%' },
  },
  {
    id: 'i8',
    title: 'Debris Blockage — National Road',
    description: 'Fallen tree and mudslide debris blocking lane. One lane passable.',
    severity: 'medium',
    reportedBy: 'Team Charlie',
    timeAgo: '3h ago',
    status: 'responding',
    type: 'incident',
    coordinates: { top: '60%', left: '75%' },
  },
];

const MOCK_HAZARDS: HazardMarker[] = [
  {
    id: 'h1',
    title: 'High Flood Risk Zone',
    description: 'Low-lying area near Nasugbu River. Historically first to flood during heavy rain.',
    hazardType: 'flood',
    reportedBy: 'Municipal DRRMO',
    timeAgo: '4h ago',
    active: true,
    type: 'hazard',
    coordinates: { top: '35%', left: '45%' },
  },
  {
    id: 'h2',
    title: 'Landslide Prone — Ridge Trail',
    description: 'Steep terrain with saturated soil. High risk during continuous rainfall.',
    hazardType: 'landslide',
    reportedBy: 'Municipal DRRMO',
    timeAgo: '6h ago',
    active: true,
    type: 'hazard',
    coordinates: { top: '15%', left: '68%' },
  },
  {
    id: 'h3',
    title: 'Road Closure — Brgy. Kaylaway',
    description: 'Underpass prone to sudden flooding. Closed during red rainfall warning.',
    hazardType: 'road-closure',
    reportedBy: 'DPWH Alert',
    timeAgo: '8h ago',
    active: true,
    type: 'hazard',
    coordinates: { top: '82%', left: '35%' },
  },
  {
    id: 'h4',
    title: 'Angat Dam Water Release',
    description: 'Intermittent water release. Downstream communities on standby.',
    hazardType: 'dam',
    reportedBy: 'PAGASA Bulletin',
    timeAgo: '5h ago',
    active: true,
    type: 'hazard',
    coordinates: { top: '45%', left: '80%' },
  },
];

const MOCK_EVAC_CENTERS: EvacCenter[] = [
  { id: 'e1', name: 'Nasugbu Central Elementary School', status: 'limited', coordinates: { top: '22%', left: '38%' }, distance: '1.2 km' },
  { id: 'e2', name: 'Nasugbu Municipal Gymnasium', status: 'open', coordinates: { top: '48%', left: '55%' }, distance: '1.8 km' },
  { id: 'e3', name: 'Wawa National High School', status: 'full', coordinates: { top: '62%', left: '20%' }, distance: '2.5 km' },
];

const FILTERS: { key: FilterType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'all', label: 'All', icon: 'apps' },
  { key: 'incidents', label: 'Incidents', icon: 'warning' },
  { key: 'hazards', label: 'Hazards', icon: 'warning' as any },
  { key: 'evacuation', label: 'Evacuation', icon: 'shield-checkmark' },
];

export default function ResponderMapScreen() {

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ id: string; name: string; address: string; icon: string }[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedMarker, setSelectedMarker] = useState<IncidentMarker | HazardMarker | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  const bottomSheetAnim = useRef(new Animated.Value(0)).current;
  const detailAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (bottomSheetOpen) {
      Animated.spring(bottomSheetAnim, { toValue: 1, useNativeDriver: true, tension: 65, friction: 11 }).start();
    } else {
      Animated.spring(bottomSheetAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
    }
  }, [bottomSheetOpen, bottomSheetAnim]);

  useEffect(() => {
    if (showDetail) {
      Animated.spring(detailAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 10 }).start();
    } else {
      Animated.spring(detailAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }).start();
    }
  }, [showDetail, detailAnim]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const allMarkers = [
      ...MOCK_INCIDENTS.map((m) => ({ id: m.id, name: m.title, address: m.description.slice(0, 60), icon: 'warning' })),
      ...MOCK_HAZARDS.map((m) => ({ id: m.id, name: m.title, address: m.description.slice(0, 60), icon: HAZARD_CONFIG[m.hazardType].icon })),
      ...MOCK_EVAC_CENTERS.map((m) => ({ id: m.id, name: m.name, address: `Status: ${m.status}`, icon: 'shield-checkmark' })),
    ];
    const filtered = allMarkers.filter(
      (m) => m.name.toLowerCase().includes(lowerQuery) || m.address.toLowerCase().includes(lowerQuery)
    );
    setSearchResults(filtered.slice(0, 6));
  }, []);

  const handleMarkerTap = useCallback((marker: IncidentMarker | HazardMarker) => {
    setSelectedMarker(marker);
    setShowDetail(true);
  }, []);

  const handleCurrentLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    const result = await detectLocation();
    if (result.success) {
      setCurrentLocation({ latitude: result.data.latitude, longitude: result.data.longitude });
    } else {
      setCurrentLocation({ latitude: 14.0698, longitude: 120.6288 });
    }
    setIsLoadingLocation(false);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(prev + 0.25, 3));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
  }, []);

  const markerSize = (base: number) => Math.round(base * zoomLevel);

  const getSeverityColor = (severity: Severity) => SEVERITY_CONFIG[severity].color;

  const filteredIncidents = MOCK_INCIDENTS.filter((m) => activeFilter === 'all' || activeFilter === 'incidents');
  const filteredHazards = MOCK_HAZARDS.filter((m) => activeFilter === 'all' || activeFilter === 'hazards');
  const filteredEvac = MOCK_EVAC_CENTERS.filter((m) => activeFilter === 'all' || activeFilter === 'evacuation');
  const allNearby = [...filteredIncidents, ...filteredHazards];

  const renderIncidentCard = ({ item }: { item: IncidentMarker | HazardMarker }) => {
    const isHazard = item.type === 'hazard';
    const hazardItem = isHazard ? (item as HazardMarker) : null;
    const incidentItem = !isHazard ? (item as IncidentMarker) : null;
    const color = isHazard ? HAZARD_CONFIG[hazardItem!.hazardType].color : getSeverityColor(incidentItem!.severity);
    const statusLabel = incidentItem ? incidentItem.status.charAt(0).toUpperCase() + incidentItem.status.slice(1) : hazardItem!.active ? 'Active' : 'Inactive';
    const statusColor = incidentItem
      ? incidentItem.status === 'active' ? COLORS.danger : incidentItem.status === 'responding' ? COLORS.warning : COLORS.success
      : COLORS.warning;

    return (
      <TouchableOpacity
        style={styles.incidentCard}
        activeOpacity={0.7}
        onPress={() => handleMarkerTap(item)}
      >
        <View style={styles.incidentCardHeader}>
          <View style={[styles.incidentCardIcon, { backgroundColor: color + '18' }]}>
            <Ionicons
              name={isHazard ? HAZARD_CONFIG[hazardItem!.hazardType].icon : 'warning'}
              size={18}
              color={color}
            />
          </View>
          <View style={styles.incidentCardInfo}>
            <Text style={styles.incidentCardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.incidentCardDesc} numberOfLines={1}>{item.description}</Text>
          </View>
          <View style={[styles.incidentStatusBadge, { backgroundColor: statusColor + '15' }]}>
            <View style={[styles.incidentStatusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.incidentStatusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>
        <View style={styles.incidentCardFooter}>
          <View style={styles.incidentCardMeta}>
            <Ionicons name="person-outline" size={11} color={COLORS.textSecondary} />
            <Text style={styles.incidentCardMetaText}>{item.reportedBy}</Text>
          </View>
          <Text style={styles.incidentCardTime}>{item.timeAgo}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search incidents, hazards, places..."
                placeholderTextColor={COLORS.textSecondary}
                value={searchQuery}
                onChangeText={handleSearch}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => { setSearchQuery(''); setSearchResults([]); }}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
            {searchResults.length > 0 && (
              <View style={styles.searchResultsDropdown}>
                <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                  {searchResults.map((result) => (
                    <TouchableOpacity
                      key={result.id}
                      style={styles.searchResultItem}
                      onPress={() => { setSearchQuery(''); setSearchResults([]); }}
                    >
                      <View style={styles.searchResultIcon}>
                        <Ionicons name={result.icon as keyof typeof Ionicons.glyphMap} size={14} color={COLORS.primary} />
                      </View>
                      <View style={styles.searchResultText}>
                        <Text style={styles.searchResultName} numberOfLines={1}>{result.name}</Text>
                        <Text style={styles.searchResultAddress} numberOfLines={1}>{result.address}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={12} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          <View style={styles.mapContainer}>
            <View style={styles.mapPlaceholder}>
              <View style={styles.mapGridContainer}>
                {Array.from({ length: 5 }).map((_, rowIdx) => (
                  <View key={rowIdx} style={styles.mapGridRow}>
                    {Array.from({ length: 5 }).map((_, colIdx) => (
                      <View
                        key={colIdx}
                        style={[styles.mapGridCell, { backgroundColor: (rowIdx + colIdx) % 3 === 0 ? 'rgba(15,118,110,0.06)' : 'rgba(0,0,0,0.02)' }]}
                      />
                    ))}
                  </View>
                ))}
              </View>

              {filteredEvac.map((center) => {
                const statusColor = center.status === 'open' ? COLORS.success : center.status === 'limited' ? COLORS.warning : COLORS.danger;
                return (
                  <TouchableOpacity
                    key={center.id}
                    style={[styles.mapMarker, center.coordinates as any]}
                    activeOpacity={0.7}
                    onPress={() => alert(`Evacuation Center: ${center.name}\nStatus: ${center.status}\nDistance: ${center.distance}`)}
                  >
                    <View style={[styles.evacMarker, { backgroundColor: statusColor, width: markerSize(26), height: markerSize(26), borderRadius: markerSize(13) }]}>
                      <Ionicons name="shield-checkmark" size={markerSize(12)} color="#FFFFFF" />
                    </View>
                    {zoomLevel >= 1.5 && (
                      <View style={styles.markerLabel}>
                        <Text style={styles.markerLabelText} numberOfLines={1}>{center.name}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}

              {filteredHazards.map((hazard) => {
                const config = HAZARD_CONFIG[hazard.hazardType];
                return (
                  <TouchableOpacity
                    key={hazard.id}
                    style={[styles.mapMarker, hazard.coordinates as any]}
                    activeOpacity={0.7}
                    onPress={() => handleMarkerTap(hazard)}
                  >
                    <View style={[styles.hazardMarker, { backgroundColor: config.color, width: markerSize(30), height: markerSize(30), borderRadius: markerSize(6) }]}>
                      <Ionicons name={config.icon} size={markerSize(14)} color="#FFFFFF" />
                    </View>
                    {zoomLevel >= 1.5 && (
                      <View style={styles.markerLabel}>
                        <Text style={[styles.markerLabelText, { color: config.color }]} numberOfLines={1}>{config.label}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}

              {filteredIncidents.map((incident) => {
                const color = getSeverityColor(incident.severity);
                return (
                  <TouchableOpacity
                    key={incident.id}
                    style={[styles.mapMarker, incident.coordinates as any]}
                    activeOpacity={0.7}
                    onPress={() => handleMarkerTap(incident)}
                  >
                    <View style={[styles.incidentMarker, { backgroundColor: color, width: markerSize(34), height: markerSize(34), borderRadius: markerSize(17) }]}>
                      <Ionicons name="warning" size={markerSize(16)} color="#FFFFFF" />
                    </View>
                    {zoomLevel >= 1.5 && (
                      <View style={styles.markerLabel}>
                        <Text style={[styles.markerLabelText, { color }]} numberOfLines={1}>{incident.title.split('—')[0].trim()}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}

              {currentLocation && (
                <View style={[styles.mapMarker, { top: '45%', left: '48%' } as any]}>
                  <View style={styles.currentLocationDot}>
                    <View style={styles.currentLocationPulse} />
                    <View style={styles.currentLocationInner} />
                  </View>
                </View>
              )}

              <View style={styles.mapWatermark}>
                <Ionicons name="map" size={16} color="rgba(0,0,0,0.12)" />
                <Text style={styles.mapWatermarkText}>Responder Map — Nasugbu, Batangas</Text>
              </View>
            </View>

            <View style={styles.zoomControls}>
              <TouchableOpacity style={styles.zoomButton} onPress={handleZoomIn}>
                <Ionicons name="add" size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
              <View style={styles.zoomDivider} />
              <TouchableOpacity style={styles.zoomButton} onPress={handleZoomOut}>
                <Ionicons name="remove" size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.locationButton} onPress={handleCurrentLocation} disabled={isLoadingLocation}>
              {isLoadingLocation ? (
                <ActivityIndicator size={18} color={COLORS.primary} />
              ) : (
                <Ionicons name="locate" size={20} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.filterBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBarContent}>
              {FILTERS.map((f) => {
                const isActive = activeFilter === f.key;
                return (
                  <TouchableOpacity
                    key={f.key}
                    style={[styles.filterChip, isActive && styles.filterChipActive]}
                    onPress={() => setActiveFilter(f.key)}
                  >
                    <Ionicons name={f.icon} size={13} color={isActive ? '#FFFFFF' : COLORS.textSecondary} />
                    <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>{f.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {showDetail && selectedMarker && (
            <Animated.View
              style={[
                styles.detailPopup,
                {
                  opacity: detailAnim,
                  transform: [{ translateY: detailAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
                },
              ]}
            >
              <View style={styles.detailPopupHandle} />
              <View style={styles.detailPopupHeader}>
                <View style={[styles.detailPopupIcon, { backgroundColor: (selectedMarker.type === 'hazard' ? HAZARD_CONFIG[(selectedMarker as HazardMarker).hazardType].color : getSeverityColor((selectedMarker as IncidentMarker).severity)) + '18' }]}>
                  <Ionicons
                    name={selectedMarker.type === 'hazard' ? HAZARD_CONFIG[(selectedMarker as HazardMarker).hazardType].icon : 'warning'}
                    size={22}
                    color={selectedMarker.type === 'hazard' ? HAZARD_CONFIG[(selectedMarker as HazardMarker).hazardType].color : getSeverityColor((selectedMarker as IncidentMarker).severity)}
                  />
                </View>
                <View style={styles.detailPopupTitleContainer}>
                  <Text style={styles.detailPopupTitle} numberOfLines={2}>{selectedMarker.title}</Text>
                  <Text style={styles.detailPopupSubtitle}>
                    {selectedMarker.type === 'incident'
                      ? `${SEVERITY_CONFIG[(selectedMarker as IncidentMarker).severity].label} Severity`
                      : HAZARD_CONFIG[(selectedMarker as HazardMarker).hazardType].label}
                  </Text>
                </View>
                <TouchableOpacity style={styles.detailCloseButton} onPress={() => setShowDetail(false)}>
                  <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.detailPopupDescription}>{selectedMarker.description}</Text>
              <View style={styles.detailPopupMeta}>
                <View style={styles.detailMetaItem}>
                  <Ionicons name="person-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={styles.detailMetaText}>{selectedMarker.reportedBy}</Text>
                </View>
                <View style={styles.detailMetaItem}>
                  <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={styles.detailMetaText}>{selectedMarker.timeAgo}</Text>
                </View>
              </View>
              {selectedMarker.type === 'incident' && (
                <View style={styles.detailPopupActions}>
                  <TouchableOpacity
                    style={styles.detailActionPrimary}
                    onPress={() => alert('Navigating to incident location...')}
                  >
                    <Ionicons name="navigate" size={15} color="#FFFFFF" />
                    <Text style={styles.detailActionPrimaryText}>Navigate</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.detailActionSecondary}
                    onPress={() => alert('Opening incident details...')}
                  >
                    <Ionicons name="open-outline" size={15} color={COLORS.primary} />
                    <Text style={styles.detailActionSecondaryText}>View Full Report</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Animated.View>
          )}

          <TouchableOpacity style={styles.bottomSheetToggle} onPress={() => setBottomSheetOpen(!bottomSheetOpen)}>
            <View style={styles.bottomSheetToggleHandle} />
            <Text style={styles.bottomSheetToggleText}>
              {allNearby.length} Nearby Items
            </Text>
            <Ionicons name={bottomSheetOpen ? 'chevron-down' : 'chevron-up'} size={18} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.bottomSheet,
              { transform: [{ translateY: bottomSheetAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -300] }) }] },
            ]}
          >
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Nearby Incidents & Hazards</Text>
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.danger }]} />
                  <Text style={styles.legendText}>Critical</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.warning }]} />
                  <Text style={styles.legendText}>Medium</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: COLORS.info }]} />
                  <Text style={styles.legendText}>Low</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendSquare, { backgroundColor: '#2563EB' }]} />
                  <Text style={styles.legendText}>Hazard</Text>
                </View>
              </View>
            </View>

            <FlatList
              data={allNearby}
              renderItem={renderIncidentCard}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.incidentsList}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
              ListFooterComponent={<View style={{ height: 20 }} />}
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  searchContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 8 : 16,
    left: 16,
    right: 16,
    zIndex: 100,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  searchResultsDropdown: {
    marginTop: 6,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    maxHeight: 260,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchResultIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.searchBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  searchResultText: {
    flex: 1,
  },
  searchResultName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  searchResultAddress: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },

  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#dce8f0',
    overflow: 'hidden',
  },
  mapGridContainer: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: 2,
    opacity: 0.6,
  },
  mapGridRow: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    gap: 2,
  },
  mapGridCell: {
    flex: 1,
    borderRadius: 4,
  },
  mapMarker: {
    position: 'absolute',
    zIndex: 10,
    alignItems: 'center',
  },
  evacMarker: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  hazardMarker: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  incidentMarker: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  markerLabel: {
    position: 'absolute',
    top: '100%',
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 50,
    alignItems: 'center',
  },
  markerLabelText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  currentLocationDot: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentLocationPulse: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(15,118,110,0.15)',
  },
  currentLocationInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  mapWatermark: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mapWatermarkText: {
    fontSize: 10,
    color: 'rgba(0,0,0,0.25)',
    fontWeight: '500',
  },

  zoomControls: {
    position: 'absolute',
    right: 12,
    top: 12,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  zoomButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  locationButton: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },

  filterBar: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 10,
  },
  filterBarContent: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.searchBg,
    gap: 5,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },

  detailPopup: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 90,
  },
  detailPopupHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  detailPopupHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 10,
  },
  detailPopupIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailPopupTitleContainer: {
    flex: 1,
  },
  detailPopupTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  detailPopupSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  detailCloseButton: {
    padding: 4,
  },
  detailPopupDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginBottom: 10,
  },
  detailPopupMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  detailMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailMetaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  detailPopupActions: {
    flexDirection: 'row',
    gap: 10,
  },
  detailActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 11,
    gap: 6,
  },
  detailActionPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  detailActionSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 10,
    paddingVertical: 11,
    gap: 6,
  },
  detailActionSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },

  bottomSheetToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    gap: 8,
  },
  bottomSheetToggleHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    position: 'absolute',
    top: 6,
  },
  bottomSheetToggleText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 80,
    overflow: 'hidden',
  },
  bottomSheetHeader: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bottomSheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendSquare: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  incidentsList: {
    padding: 16,
  },

  incidentCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  incidentCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  incidentCardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  incidentCardInfo: {
    flex: 1,
  },
  incidentCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  incidentCardDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  incidentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  incidentStatusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  incidentStatusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  incidentCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incidentCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  incidentCardMetaText: {
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  incidentCardTime: {
    fontSize: 10,
    color: '#94A3B8',
  },
});
