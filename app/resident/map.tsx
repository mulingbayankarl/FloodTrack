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
  useWindowDimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { detectLocation } from '../../services/locationService';
import api from '../../api/axiosConfig';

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

interface EvacuationCenter {
  id: string;
  name: string;
  address: string;
  capacity: number;
  occupied: number;
  distance: string;
  distanceValue: number;
  status: 'open' | 'full' | 'limited';
  coordinates: { lat: number; lng: number };
}

interface SearchResult {
  id: string;
  name: string;
  address: string;
  type: 'place' | 'evacuation';
  icon: string;
}

interface RouteInfo {
  duration: string;
  distance: string;
  arrivalTime: string;
  steps: string[];
}


const MOCK_WEATHER = {
  temperature: 27,
  feelsLike: 31,
  condition: 'Heavy Rain',
  conditionIcon: 'rainy' as const,
  humidity: 92,
  windSpeed: '25 km/h',
  rainfall: '18.5 mm',
  visibility: '4 km',
  alertLevel: 'red',
  alertMessage: 'Severe Flooding Warning — Evacuate low-lying areas immediately',
  hourlyForecast: [
    { time: 'Now', icon: 'rainy' as const, temp: 27 },
    { time: '1PM', icon: 'thunderstorm' as const, temp: 26 },
    { time: '2PM', icon: 'thunderstorm' as const, temp: 25 },
    { time: '3PM', icon: 'cloudy' as const, temp: 26 },
    { time: '4PM', icon: 'partly-sunny' as const, temp: 28 },
    { time: '5PM', icon: 'sunny' as const, temp: 29 },
  ],
};

const MAP_TYPES = ['Default', 'Satellite', 'Hybrid', 'Terrain'] as const;
type MapType = (typeof MAP_TYPES)[number];

export default function MapScreen() {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 375;

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedMapType, setSelectedMapType] = useState<MapType>('Default');
  const [showMapTypes, setShowMapTypes] = useState(false);
  const [showDirections, setShowDirections] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [selectedCenter, setSelectedCenter] = useState<EvacuationCenter | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [evacuationCenters, setEvacuationCenters] = useState<EvacuationCenter[]>([]);
  const [isLoadingCenters, setIsLoadingCenters] = useState(true);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [showWeather, setShowWeather] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'nearby' | 'capacity'>('all');
  const lastScrollY = useRef(0);

  const bottomSheetAnim = useRef(new Animated.Value(0)).current;
  const routeBannerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (bottomSheetOpen) {
      Animated.spring(bottomSheetAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.spring(bottomSheetAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    }
  }, [bottomSheetOpen, bottomSheetAnim]);

  useEffect(() => {
    if (showDirections && routeInfo) {
      Animated.spring(routeBannerAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }).start();
    } else {
      Animated.spring(routeBannerAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }).start();
    }
  }, [showDirections, routeBannerAnim, routeInfo]);

  useEffect(() => {
    const fetchCenters = async () => {
      setIsLoadingCenters(true);
      try {
        const response = await api.get('', { params: { action: 'get-evacuation-centers' } });
        const data = response.data;
        if (data.success && data.centers) {
          const mapped: EvacuationCenter[] = data.centers.map((c: any) => ({
            id: String(c.id),
            name: c.name,
            address: c.address,
            capacity: c.capacity,
            occupied: c.current_occupancy ?? 0,
            distance: '',
            distanceValue: 0,
            status: c.status ?? 'open',
            coordinates: { lat: parseFloat(c.latitude) || 0, lng: parseFloat(c.longitude) || 0 },
          }));
          setEvacuationCenters(mapped);
        }
      } catch {}
      setIsLoadingCenters(false);
    };
    fetchCenters();
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = evacuationCenters
      .filter(
        (c) =>
          c.name.toLowerCase().includes(lowerQuery) ||
          c.address.toLowerCase().includes(lowerQuery)
      )
      .map((c) => ({
        id: c.id,
        name: c.name,
        address: c.address,
        type: 'evacuation' as const,
        icon: 'shield-checkmark',
      }));

    const placeResults = [
      { id: 'p1', name: 'Nasugbu Public Market', address: `${query} — Nasugbu, Batangas`, type: 'place' as const, icon: 'location' },
      { id: 'p2', name: 'Nasugbu Town Proper', address: `${query} — Nasugbu, Batangas`, type: 'place' as const, icon: 'location' },
    ].filter((p) => p.name.toLowerCase().includes(lowerQuery));

    setSearchResults([...filtered, ...placeResults].slice(0, 6));
  }, [evacuationCenters]);

  const handleGetDirections = useCallback((center: EvacuationCenter) => {
    setSelectedCenter(center);
    const durationMinutes = Math.round(center.distanceValue * 4);
    const now = new Date();
    now.setMinutes(now.getMinutes() + durationMinutes);
    const arrivalTime = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    setRouteInfo({
      duration: `${durationMinutes} min`,
      distance: center.distance,
      arrivalTime,
      steps: [
        `Head south on ${center.address.split(',')[0]}`,
        `Continue for ${center.distance}`,
        `Arrive at ${center.name}`,
      ],
    });
    setShowDirections(true);
    setBottomSheetOpen(false);
  }, []);

  const handleCurrentLocation = useCallback(async () => {
    setIsLoadingLocation(true);
    const result = await detectLocation();
    if (result.success) {
      setCurrentLocation({
        latitude: result.data.latitude,
        longitude: result.data.longitude,
      });
    } else {
      setCurrentLocation({ latitude: 14.0698, longitude: 120.6288 });
    }
    setIsLoadingLocation(false);
  }, []);

  const handleSelectResult = useCallback((result: SearchResult) => {
    const center = evacuationCenters.find((c) => c.id === result.id);
    if (center) {
      handleGetDirections(center);
    }
    setSearchQuery('');
    setSearchResults([]);
  }, [handleGetDirections]);

  const getStatusColor = (status: EvacuationCenter['status']) => {
    switch (status) {
      case 'open':
        return COLORS.success;
      case 'limited':
        return COLORS.warning;
      case 'full':
        return COLORS.danger;
    }
  };

  const getStatusLabel = (status: EvacuationCenter['status']) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'limited':
        return 'Limited Space';
      case 'full':
        return 'Full';
    }
  };

  const getWeatherIconName = (icon: string): keyof typeof Ionicons.glyphMap => {
    const map: Record<string, keyof typeof Ionicons.glyphMap> = {
      rainy: 'rainy',
      thunderstorm: 'thunderstorm',
      cloudy: 'cloudy',
      'partly-sunny': 'partly-sunny',
      sunny: 'sunny',
    };
    return map[icon] || 'cloud';
  };

  const filteredCenters = evacuationCenters.filter((c) => {
    if (activeFilter === 'open') return c.status === 'open';
    return true;
  }).sort((a, b) => {
    if (activeFilter === 'nearby') return a.distanceValue - b.distanceValue;
    if (activeFilter === 'capacity') return b.capacity - a.capacity;
    return 0;
  });

  const filterOptions = [
    { key: 'all' as const, label: 'All' },
    { key: 'open' as const, label: 'Open' },
    { key: 'nearby' as const, label: 'Nearby' },
    { key: 'capacity' as const, label: 'Capacity' },
  ];

  const handleCenterScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = e.nativeEvent.contentOffset.y;
    if (currentY > lastScrollY.current + 20 && bottomSheetOpen) {
      setBottomSheetOpen(false);
    }
    lastScrollY.current = currentY;
  }, [bottomSheetOpen]);

  const renderEvacuationCenter = ({ item }: { item: EvacuationCenter }) => {
    const occupancyPercent = Math.round((item.occupied / item.capacity) * 100);
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={styles.centerCard}
        activeOpacity={0.7}
        onPress={() => handleGetDirections(item)}
      >
        <View style={styles.centerHeader}>
          <View style={[styles.centerIconContainer, { backgroundColor: statusColor + '15' }]}>
            <Ionicons name="shield-checkmark" size={20} color={statusColor} />
          </View>
          <View style={styles.centerInfo}>
            <Text style={styles.centerName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.centerAddress} numberOfLines={1}>
              {item.address}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.centerDetails}>
          <View style={styles.centerDetailItem}>
            <Ionicons name="walk-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.centerDetailText}>{item.distance}</Text>
          </View>
          <View style={styles.centerDetailItem}>
            <Ionicons name="people-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.centerDetailText}>
              {item.occupied}/{item.capacity}
            </Text>
          </View>
          <View style={styles.capacityBarContainer}>
            <View style={styles.capacityBar}>
              <View
                style={[
                  styles.capacityBarFill,
                  {
                    width: `${occupancyPercent}%`,
                    backgroundColor: statusColor,
                  },
                ]}
              />
            </View>
            <Text style={[styles.capacityPercent, { color: statusColor }]}>
              {occupancyPercent}%
            </Text>
          </View>
        </View>

        <View style={styles.centerActions}>
          <TouchableOpacity
            style={styles.directionsButton}
            onPress={() => handleGetDirections(item)}
          >
            <Ionicons name="navigate" size={16} color="#FFFFFF" />
            <Text style={styles.directionsButtonText}>Get Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.detailsButton}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.primary} />
            <Text style={styles.detailsButtonText}>Details</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const getMapBgColor = () => {
    switch (selectedMapType) {
      case 'Satellite':
        return '#1a2332';
      case 'Hybrid':
        return '#1e2d1e';
      case 'Terrain':
        return '#d4e4c8';
      default:
        return '#dce8f0';
    }
  };

  const mapPlaceholderContent = () => (
    <View style={[styles.mapPlaceholder, { backgroundColor: getMapBgColor() }]}>
      <View style={styles.mapGridContainer}>
        {Array.from({ length: 5 }).map((_, rowIdx) => (
          <View key={rowIdx} style={styles.mapGridRow}>
            {Array.from({ length: 5 }).map((_, colIdx) => (
              <View
                key={colIdx}
                style={[
                  styles.mapGridCell,
                  {
                    backgroundColor:
                      (rowIdx + colIdx) % 3 === 0
                        ? 'rgba(15,118,110,0.08)'
                        : 'rgba(0,0,0,0.03)',
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      <View>
        <View style={[styles.mapPin, { top: '20%', left: '25%' } as any]}>
          <Ionicons name="location" size={28} color={COLORS.danger} />
        </View>
        <Text style={[styles.mapPinLabel, { top: '15%', left: '22%' } as any]}>Flood Zone</Text>
      </View>

      {currentLocation && (
        <View style={[styles.mapPin, { top: '50%', left: '50%', transform: [{ translateX: -8 }, { translateY: -8 }] } as any]}>
          <View style={styles.currentLocationDot}>
            <View style={styles.currentLocationPulse} />
            <View style={styles.currentLocationInner} />
          </View>
        </View>
      )}

      <View style={styles.mapWatermark}>
        <Ionicons name="map" size={18} color="rgba(0,0,0,0.12)" />
        <Text style={styles.mapWatermarkText}>Map View — Nasugbu, Batangas</Text>
      </View>

      <View style={[styles.mapOverlay, { top: 70, right: 12 }]}>
        <View style={styles.mapScaleBar} />
        <Text style={styles.mapScaleText}>500m</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Search Bar */}
          <View style={[styles.searchContainer, { top: Platform.OS === 'ios' ? 45 : 45 }]}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search places & evacuation centers..."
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
                      onPress={() => handleSelectResult(result)}
                    >
                      <View style={styles.searchResultIcon}>
                        <Ionicons
                          name={result.icon as keyof typeof Ionicons.glyphMap}
                          size={16}
                          color={result.type === 'evacuation' ? COLORS.primary : COLORS.textSecondary}
                        />
                      </View>
                      <View style={styles.searchResultText}>
                        <Text style={styles.searchResultName} numberOfLines={1}>
                          {result.name}
                        </Text>
                        <Text style={styles.searchResultAddress} numberOfLines={1}>
                          {result.address}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={14} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Map Area */}
          <View style={styles.mapContainer}>
            {mapPlaceholderContent()}

            {/* Map Type Selector */}
            <View style={styles.mapTypeContainer}>
              <TouchableOpacity
                style={styles.mapTypeButton}
                onPress={() => setShowMapTypes(!showMapTypes)}
              >
                <Ionicons name="layers-outline" size={16} color={COLORS.textPrimary} />
                <Text style={styles.mapTypeButtonText}>{selectedMapType}</Text>
                <Ionicons
                  name={showMapTypes ? 'chevron-up' : 'chevron-down'}
                  size={12}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
              {showMapTypes && (
                <View style={styles.mapTypeDropdown}>
                  {MAP_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.mapTypeOption,
                        selectedMapType === type && styles.mapTypeOptionActive,
                      ]}
                      onPress={() => {
                        setSelectedMapType(type);
                        setShowMapTypes(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.mapTypeOptionText,
                          selectedMapType === type && styles.mapTypeOptionTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                      {selectedMapType === type && (
                        <Ionicons name="checkmark" size={14} color={COLORS.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Current Location Button */}
            <TouchableOpacity
              style={styles.locationButton}
              onPress={handleCurrentLocation}
              disabled={isLoadingLocation}
            >
              {isLoadingLocation ? (
                <ActivityIndicator size={18} color={COLORS.primary} />
              ) : (
                <Ionicons name="locate" size={20} color={COLORS.primary} />
              )}
            </TouchableOpacity>

            {/* Weather Card */}
            {showWeather && (
              <View style={[styles.weatherCard, isSmallScreen && styles.weatherCardSmall]}>
                <View style={styles.weatherCardHeader}>
                  <View style={styles.weatherTempContainer}>
                    <Ionicons
                      name={getWeatherIconName(MOCK_WEATHER.conditionIcon)}
                      size={28}
                      color={COLORS.primary}
                    />
                    <Text style={styles.weatherTemp}>{MOCK_WEATHER.temperature}°C</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.weatherCloseButton}
                    onPress={() => setShowWeather(false)}
                  >
                    <Ionicons name="close" size={14} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.weatherCondition}>{MOCK_WEATHER.condition}</Text>
                <Text style={styles.weatherFeelsLike}>Feels like {MOCK_WEATHER.feelsLike}°C</Text>

                <View style={styles.weatherDetailsRow}>
                  <View style={styles.weatherDetailItem}>
                    <Ionicons name="water" size={12} color={COLORS.info} />
                    <Text style={styles.weatherDetailText}>{MOCK_WEATHER.rainfall}</Text>
                  </View>
                  <View style={styles.weatherDetailDivider} />
                  <View style={styles.weatherDetailItem}>
                    <Ionicons name="speedometer" size={12} color={COLORS.info} />
                    <Text style={styles.weatherDetailText}>{MOCK_WEATHER.windSpeed}</Text>
                  </View>
                  <View style={styles.weatherDetailDivider} />
                  <View style={styles.weatherDetailItem}>
                    <Ionicons name="eye" size={12} color={COLORS.info} />
                    <Text style={styles.weatherDetailText}>{MOCK_WEATHER.visibility}</Text>
                  </View>
                </View>

                <View style={styles.weatherForecast}>
                  {MOCK_WEATHER.hourlyForecast.map((hour, idx) => (
                    <View key={idx} style={styles.forecastItem}>
                      <Text style={styles.forecastTime}>{hour.time}</Text>
                      <Ionicons
                        name={getWeatherIconName(hour.icon)}
                        size={16}
                        color={COLORS.primary}
                      />
                      <Text style={styles.forecastTemp}>{hour.temp}°</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.alertBanner}>
                  <Ionicons name="warning" size={14} color="#FFFFFF" />
                  <Text style={styles.alertBannerText} numberOfLines={2}>
                    {MOCK_WEATHER.alertMessage}
                  </Text>
                </View>
              </View>
            )}

            {!showWeather && (
              <TouchableOpacity
                style={styles.weatherReopenButton}
                onPress={() => setShowWeather(true)}
              >
                <Ionicons name="cloudy" size={16} color={COLORS.primary} />
                <Text style={styles.weatherReopenText}>
                  {MOCK_WEATHER.temperature}°C — Tap for weather
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Route Banner */}
          {showDirections && routeInfo && (
            <Animated.View
              style={[
                styles.routeBanner,
                {
                  opacity: routeBannerAnim,
                  transform: [
                    {
                      translateY: routeBannerAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-80, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.routeBannerHeader}>
                <View style={styles.routeBannerIcon}>
                  <Ionicons name="navigate" size={16} color="#FFFFFF" />
                </View>
                <View style={styles.routeBannerInfo}>
                  <Text style={styles.routeBannerTitle}>
                    Route to {selectedCenter?.name}
                  </Text>
                  <Text style={styles.routeBannerSubtitle} numberOfLines={1}>
                    {routeInfo.distance} — {routeInfo.duration}
                  </Text>
                </View>
                <Text style={styles.routeBannerArrival}>
                  ETA {routeInfo.arrivalTime}
                </Text>
              </View>

              <View style={styles.routeSteps}>
                {routeInfo.steps.map((step, idx) => (
                  <View key={idx} style={styles.routeStep}>
                    <View style={[styles.routeStepDot, idx === routeInfo.steps.length - 1 && styles.routeStepDotLast]}>
                      <Text style={styles.routeStepNumber}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.routeStepText}>{step}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.routeBannerActions}>
                <TouchableOpacity
                  style={styles.routeActionPrimary}
                  onPress={() => alert('Opening navigation...')}
                >
                  <Ionicons name="navigate" size={16} color="#FFFFFF" />
                  <Text style={styles.routeActionPrimaryText}>Start Navigation</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.routeActionSecondary}
                  onPress={() => {
                    setShowDirections(false);
                    setRouteInfo(null);
                  }}
                >
                  <Text style={styles.routeActionSecondaryText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* Bottom Sheet Toggle */}
          <TouchableOpacity
            style={styles.bottomSheetToggle}
            onPress={() => setBottomSheetOpen(!bottomSheetOpen)}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
            <Text style={styles.bottomSheetToggleText}>
              {evacuationCenters.length} Evacuation Centers Nearby
            </Text>
            <Ionicons
              name={bottomSheetOpen ? 'chevron-down' : 'chevron-up'}
              size={18}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          {/* Bottom Sheet */}
          <Animated.View
            style={[
              styles.bottomSheet,
              {
                transform: [
                  {
                    translateY: bottomSheetAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [height * 0.46, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Evacuation Centers</Text>
              <View style={styles.bottomSheetFilters}>
                {filterOptions.map((f) => (
                  <TouchableOpacity
                    key={f.key}
                    style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
                    onPress={() => setActiveFilter(f.key)}
                  >
                    <Text style={[styles.filterChipText, activeFilter === f.key && styles.filterChipTextActive]}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {isLoadingCenters ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Finding nearby evacuation centers...</Text>
              </View>
            ) : (
              <FlatList
                data={filteredCenters}
                renderItem={renderEvacuationCenter}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.centersList}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                ListFooterComponent={<View style={{ height: 40 }} />}
                onScroll={handleCenterScroll}
                scrollEventThrottle={16}
              />
            )}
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

  // Search
  searchContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 8 : 16,
    left: 20,
    right: 20,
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchResultIcon: {
    width: 32,
    height: 32,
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
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  searchResultAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },

  // Map
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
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
  mapPin: {
    position: 'absolute',
    zIndex: 10,
  },
  mapPinGroup: {
    position: 'relative',
    width: '100%',
    height: '100%',
  },
  mapPinLabel: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.danger,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    overflow: 'hidden',
  },
  evacPin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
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
    fontSize: 11,
    color: 'rgba(0,0,0,0.25)',
    fontWeight: '500',
  },
  mapOverlay: {
    position: 'absolute',
    alignItems: 'flex-end',
  },
  mapScaleBar: {
    width: 60,
    height: 3,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 2,
  },
  mapScaleText: {
    fontSize: 9,
    color: 'rgba(0,0,0,0.35)',
    marginTop: 2,
    fontWeight: '500',
  },

  // Map Type Selector
  mapTypeContainer: {
    position: 'absolute',
    top: 100,
    right: 20,
    zIndex: 50,
  },
  mapTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    gap: 5,
  },
  mapTypeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  mapTypeDropdown: {
    marginTop: 4,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    minWidth: 130,
  },
  mapTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  mapTypeOptionActive: {
    backgroundColor: COLORS.primary + '08',
  },
  mapTypeOptionText: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  mapTypeOptionTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },

  // Location Button
  locationButton: {
    position: 'absolute',
    right: 20,
    bottom: 100,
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

  // Weather
  weatherCard: {
    position: 'absolute',
    top: 100,
    left: 20,
    width: 180,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 40,
  },
  weatherCardSmall: {
    width: 150,
  },
  weatherCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  weatherTempContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weatherTemp: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  weatherCloseButton: {
    padding: 2,
  },
  weatherCondition: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  weatherFeelsLike: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  weatherDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  weatherDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flex: 1,
  },
  weatherDetailText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  weatherDetailDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.border,
    marginHorizontal: 4,
  },
  weatherForecast: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  forecastItem: {
    alignItems: 'center',
    gap: 3,
  },
  forecastTime: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  forecastTemp: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    borderRadius: 8,
    padding: 8,
    marginTop: 10,
    gap: 6,
  },
  alertBannerText: {
    flex: 1,
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 14,
  },
  weatherReopenButton: {
    position: 'absolute',
    top: 84,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    gap: 6,
    zIndex: 40,
  },
  weatherReopenText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  // Route Banner
  routeBanner: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 80 : 88,
    left: 16,
    right: 16,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    zIndex: 90,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  routeBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  routeBannerIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  routeBannerInfo: {
    flex: 1,
  },
  routeBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  routeBannerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  routeBannerArrival: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  routeSteps: {
    marginBottom: 12,
  },
  routeStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  routeStepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 1,
  },
  routeStepDotLast: {
    backgroundColor: COLORS.primary,
  },
  routeStepNumber: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  routeStepText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  routeBannerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  routeActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    gap: 6,
  },
  routeActionPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  routeActionSecondary: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.searchBg,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  routeActionSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },

  // Bottom Sheet
  bottomSheetToggle: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    gap: 8,
    zIndex: 85,
  },
  bottomSheetToggleHandle: {
    display: 'none',
  },
  bottomSheetToggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 52,
    left: 0,
    right: 0,
    height: '52%',
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    zIndex: 80,
    overflow: 'hidden',
  },
  bottomSheetHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  bottomSheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  bottomSheetFilters: {
    flexDirection: 'row',
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.searchBg,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  centersList: {
    padding: 16,
  },

  // Center Card
  centerCard: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  centerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  centerIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  centerInfo: {
    flex: 1,
  },
  centerName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  centerAddress: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  centerDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  centerDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  centerDetailText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  capacityBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  capacityBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  capacityBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  capacityPercent: {
    fontSize: 11,
    fontWeight: '700',
  },
  centerActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  directionsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 9,
    gap: 5,
  },
  directionsButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 4,
  },
  detailsButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
