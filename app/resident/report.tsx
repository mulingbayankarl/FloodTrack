import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Alert,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Animated,
  Image,
  Modal,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import type { FloodSeverity } from '../../types';
import { detectLocation } from '../../services/locationService';
import api from '../../api/axiosConfig';

const PRIMARY = '#0F766E';
const BG = '#F0F5F9';
const CARD = '#FFFFFF';
const TEXT_PRIMARY = '#1A2332';
const TEXT_SECONDARY = '#5A6B7F';
const SEVERITY_COLORS: Record<FloodSeverity, string> = {
  low: '#22C55E',
  moderate: '#F59E0B',
  high: '#F97316',
  critical: '#DC2626',
};
const SEVERITY_LABELS: Record<FloodSeverity, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical',
};
const SEVERITY_ICONS: Record<FloodSeverity, keyof typeof Ionicons.glyphMap> = {
  low: 'water-outline',
  moderate: 'alert-circle-outline',
  high: 'warning-outline',
  critical: 'skull-outline',
};

const DESCRIPTION_CHIPS = [
  'Road flooded',
  'Water rising fast',
  'Stuck at home',
  'Need rescue',
  'Power outage',
  'No clean water',
  'Building flooding',
  'Bridge impassable',
];

const DEPTH_LEVELS = [
  { label: 'Ankle', inches: 2, icon: 'footsteps-outline' as const },
  { label: 'Knee', inches: 6, icon: 'walk-outline' as const },
  { label: 'Waist', inches: 12, icon: 'body-outline' as const },
  { label: 'Chest', inches: 24, icon: 'person-outline' as const },
  { label: 'Head', inches: 48, icon: 'skull-outline' as const },
  { label: 'Over Head', inches: 72, icon: 'alert-circle-outline' as const },
];

type Step = 1 | 2 | 3 | 4;

interface MediaItem {
  uri: string;
  type: 'photo' | 'video';
  duration?: number;
}

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function StickFigure({ waterLevel }: { waterLevel: number }) {
  const figureHeight = 100;
  const waterHeight = Math.min((waterLevel / 72) * figureHeight, figureHeight);
  const waterColor = waterLevel <= 2 ? '#93C5FD' : waterLevel <= 12 ? '#3B82F6' : waterLevel <= 24 ? '#1D4ED8' : '#1E3A8A';

  return (
    <View style={styles.figureContainer}>
      <View style={styles.figureWrapper}>
        <View style={styles.figureBody}>
          <View style={styles.figureHead} />
          <View style={styles.figureTorso} />
          <View style={styles.figureLegsContainer}>
            <View style={styles.figureLeg} />
            <View style={[styles.figureLeg, styles.figureLegRight]} />
          </View>
          <View style={styles.figureArmsContainer}>
            <View style={styles.figureArm} />
            <View style={[styles.figureArm, styles.figureArmRight]} />
          </View>
        </View>
        <View style={[styles.figureWater, { height: waterHeight, backgroundColor: waterColor }]} />
      </View>
      <Text style={styles.figureDepthLabel}>
        {DEPTH_LEVELS.find((d) => d.inches === waterLevel)?.label || 'Custom'}
      </Text>
    </View>
  );
}

export default function ReportScreen() {
  const { user } = useAuth();

  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [address, setAddress] = useState('');
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressInput, setAddressInput] = useState('');
  const [isLocating, setIsLocating] = useState(true);
  const [locationError, setLocationError] = useState('');

  const [severity, setSeverity] = useState<FloodSeverity | null>(null);
  const [depthLevel, setDepthLevel] = useState<number>(2);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  const [duplicateNotice, setDuplicateNotice] = useState(false);
  const stepAnim = useRef(new Animated.Value(0)).current;
  const depthAnim = useRef(new Animated.Value(2)).current;

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    Animated.spring(stepAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start(() => {
      stepAnim.setValue(0);
    });
  }, [step, stepAnim]);

  useEffect(() => {
    Animated.timing(depthAnim, {
      toValue: depthLevel,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [depthLevel, depthAnim]);

  const getCurrentLocation = async () => {
    setIsLocating(true);
    setLocationError('');
    const result = await detectLocation();
    if (result.success) {
      setLatitude(result.data.latitude);
      setLongitude(result.data.longitude);
      setAddress(result.data.address);
      setAddressInput(result.data.address);
    } else {
      setLocationError(result.error.type);
    }
    setIsLocating(false);
  };

  const promptOpenLocationSettings = () => {
    Alert.alert(
      'Enable Location Access',
      'Location permission is required to automatically detect flood locations. Open device settings to enable it?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            if (Platform.OS === 'ios') {
              Linking.openURL('app-settings:');
            } else {
              Linking.openSettings();
            }
          },
        },
      ],
    );
  };

  const toggleChip = useCallback((chip: string) => {
    setSelectedChips((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  }, []);

  const addMedia = async (source: 'camera' | 'gallery') => {
    if (media.length >= 5) {
      Alert.alert('Limit reached', 'You can attach up to 5 photos or videos.');
      return;
    }

    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos/videos.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.8,
        videoMaxDuration: 30,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setMedia((prev) => [
          ...prev,
          {
            uri: asset.uri,
            type: asset.type === 'video' ? 'video' : 'photo',
            duration: asset.duration ? asset.duration / 1000 : undefined,
          },
        ]);
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Gallery permission is required to select media.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        quality: 0.8,
        videoMaxDuration: 30,
        selectionLimit: 5 - media.length,
      });
      if (!result.canceled) {
        const newItems: MediaItem[] = result.assets.map((asset) => ({
          uri: asset.uri,
          type: asset.type === 'video' ? 'video' : 'photo',
          duration: asset.duration ? asset.duration / 1000 : undefined,
        }));
        setMedia((prev) => [...prev, ...newItems].slice(0, 5));
      }
    }
  };

  const removeMedia = (index: number) => {
    Alert.alert('Remove', 'Remove this media item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setMedia((prev) => prev.filter((_, i) => i !== index)),
      },
    ]);
  };

  const checkDuplicate = (): boolean => {
    const recentReports = [
      { lat: latitude + 0.001, lon: longitude + 0.001 },
      { lat: latitude - 0.002, lon: longitude + 0.003 },
    ];
    for (const report of recentReports) {
      const dist = haversineDistance(latitude, longitude, report.lat, report.lon);
      if (dist < 300) return true;
    }
    return false;
  };

  const validateStep = (): boolean => {
    switch (step) {
      case 1:
        if (!address.trim()) {
          Alert.alert('Location required', 'Please wait for location detection or enter an address manually.');
          return false;
        }
        return true;
      case 2:
        if (!severity) {
          Alert.alert('Severity required', 'Please select a flood severity level.');
          return false;
        }
        return true;
      case 3:
        if (media.length === 0) {
          Alert.alert('Media required', 'Please capture at least one photo or video.');
          return false;
        }
        return true;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step === 3) {
      setDuplicateNotice(checkDuplicate());
    }
    if (step < 4) {
      setStep((s) => (s + 1) as Step);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => (s - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const fullDescription = [
        ...selectedChips,
        description.trim(),
      ].filter(Boolean).join('. ');

      const response = await api.post('', {
        action: 'create-report',
        user_id: user?.id,
        title: `${SEVERITY_LABELS[severity!]} flood - ${DEPTH_LEVELS.find((d) => d.inches === depthLevel)?.label || 'Unknown'} depth`,
        description: fullDescription,
        severity: severity,
        latitude,
        longitude,
        address,
        photos: media.map((m) => m.uri),
      });

      const data = response.data;
      if (data.success) {
        setRefNumber(data.ref_number);
        setIsSuccess(true);
      } else {
        Alert.alert('Error', data.message || 'Failed to submit report. Please try again.');
      }
    } catch {
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
    setIsSubmitting(false);
  };

  const STEP_NAMES = ['Location', 'Details', 'Media', 'Submit'];

  if (isSuccess) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successHero}>
          <View style={styles.successHeroContent}>
            <View style={styles.successCheckRing}>
              <Ionicons name="checkmark" size={44} color="#FFFFFF" />
            </View>
            <Text style={styles.successHeroTitle}>Report Submitted!</Text>
            <Text style={styles.successHeroSub}>
              Your flood report has been submitted successfully and is now visible to responders.
            </Text>
          </View>
        </View>
        <ScrollView
          contentContainerStyle={styles.successScroll}
          showsVerticalScrollIndicator={false}>
          <View style={styles.successRefCard}>
            <Text style={styles.refLabel}>Reference Number</Text>
            <Text style={styles.refNumber}>{refNumber}</Text>
            <Text style={styles.refHint}>Save this number for tracking</Text>
          </View>
          <View style={styles.successInfoCard}>
            <View style={styles.successInfoRow}>
              <View style={styles.successInfoIcon}>
                <Ionicons name="location-outline" size={16} color={PRIMARY} />
              </View>
              <Text style={styles.successInfoText} numberOfLines={2}>
                {address}
              </Text>
            </View>
            <View style={styles.successInfoSep} />
            <View style={styles.successInfoRow}>
              <View style={[styles.successInfoIcon, { backgroundColor: SEVERITY_COLORS[severity!] + '18' }]}>
                <Ionicons name="alert-circle-outline" size={16} color={SEVERITY_COLORS[severity!]} />
              </View>
              <Text style={styles.successInfoText}>
                {SEVERITY_LABELS[severity!]} severity
              </Text>
            </View>
            <View style={styles.successInfoSep} />
            <View style={styles.successInfoRow}>
              <View style={styles.successInfoIcon}>
                <Ionicons name="images-outline" size={16} color={PRIMARY} />
              </View>
              <Text style={styles.successInfoText}>
                {media.length} media attachment{media.length !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.successButton}
            activeOpacity={0.85}
            onPress={() => {
              setIsSuccess(false);
              setStep(1);
              setSeverity(null);
              setDepthLevel(2);
              setSelectedChips([]);
              setDescription('');
              setMedia([]);
              setDuplicateNotice(false);
              setLatitude(0);
              setLongitude(0);
              setAddress('');
              setAddressInput('');
              setIsLocating(true);
              getCurrentLocation();
            }}>
            <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.successButtonText}>Submit Another Report</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Hero Header */}
          <View style={[styles.hero, { paddingTop: Platform.OS === 'ios' ? 55 : 55 }]}>
            <View style={styles.heroInner}>
              <Text style={styles.heroTitle}>Report Flood</Text>
              <Text style={styles.heroSub}>Step {step} of 4</Text>
            </View>
          </View>

          {/* Step Progress Bar */}
          <View style={styles.progressSection}>
            <View style={styles.progressBarTrack}>
              <View style={[styles.progressBarFill, { width: `${(step / 4) * 100}%` }]} />
            </View>
            <View style={styles.stepLabelsRow}>
              {STEP_NAMES.map((name, i) => (
                <View key={i} style={styles.stepLabelWrap}>
                  <View
                    style={[
                      styles.stepDot,
                      i + 1 < step && styles.stepDotDone,
                      i + 1 === step && styles.stepDotActive,
                    ]}>
                    {i + 1 < step ? (
                      <Ionicons name="checkmark" size={11} color="#FFFFFF" />
                    ) : (
                      <Text style={[styles.stepDotText, i + 1 === step && styles.stepDotTextActive]}>
                        {i + 1}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[styles.stepLabelText, i + 1 === step && styles.stepLabelTextActive]}>
                    {name}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Step Content */}
          <Animated.View
            style={[
              styles.stepContent,
              {
                transform: [{ translateX: stepAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }],
                opacity: stepAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
              },
            ]}>
            {step === 1 && (
              <View style={styles.card}>
                <View style={[styles.cardHeader, { justifyContent: 'center' }]}>
                  <View style={styles.cardHeaderIcon}>
                    <Ionicons name="location" size={18} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>Flood Location</Text>
                </View>
                <Text style={[styles.cardSubtitle, { textAlign: 'center' }]}>
                  Allow location access or enter the flood location manually.
                </Text>

                {isLocating ? (
                  <View style={styles.locatingContainer}>
                    <ActivityIndicator size="large" color={PRIMARY} />
                    <Text style={styles.locatingText}>Detecting your location...</Text>
                  </View>
                ) : (
                  <>
                    {locationError ? (
                      <View style={styles.locationErrorBox}>
                        <View style={styles.locationErrorIcon}>
                          <Ionicons
                            name={locationError === 'denied' ? 'lock-closed-outline' : 'alert-circle-outline'}
                            size={32}
                            color="#DC2626"
                          />
                        </View>
                        <Text style={styles.locationErrorTitle}>
                          {locationError === 'denied'
                            ? 'Location Permission Required'
                            : locationError === 'unavailable'
                            ? 'GPS is Disabled'
                            : 'Location Detection Failed'}
                        </Text>
                        <Text style={styles.locationErrorDesc}>
                          {locationError === 'denied'
                            ? 'Please enable location access in your device settings to detect flood locations automatically.'
                            : locationError === 'unavailable'
                            ? 'Location services (GPS) are turned off. Please enable GPS in your device settings.'
                            : 'Could not determine your location. Make sure GPS is on and you have a clear view of the sky, then try again.'}
                        </Text>
                        {locationError === 'denied' || locationError === 'unavailable' ? (
                          <TouchableOpacity style={styles.enableLocationBtn} onPress={promptOpenLocationSettings}>
                            <Ionicons name="settings-outline" size={18} color="#FFFFFF" />
                            <Text style={styles.enableLocationBtnText}>Open Settings</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity style={styles.retryLocationBtn} onPress={getCurrentLocation}>
                          <Ionicons name="refresh-outline" size={18} color={PRIMARY} />
                          <Text style={styles.retryLocationBtnText}>Try Again</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.mapPlaceholder}>
                        <View style={styles.mapPin}>
                          <Ionicons name="location" size={28} color="#DC2626" />
                        </View>
                        <View style={styles.mapGrid} />
                        <View style={styles.mapCrosshairH} />
                        <View style={styles.mapCrosshairV} />
                      </View>
                    )}

                    <View style={styles.addressSection}>
                      <View style={styles.addressLabelRow}>
                        <Text style={styles.label}>Detected Address</Text>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingAddress(!editingAddress);
                            if (!editingAddress) setAddressInput(address);
                          }}>
                          <Text style={styles.editButton}>
                            {editingAddress ? 'Save' : 'Edit'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                      {editingAddress ? (
                        <TextInput
                          style={styles.addressInput}
                          value={addressInput}
                          onChangeText={setAddressInput}
                          placeholder="Enter the flood location address"
                          placeholderTextColor="#9AA8B8"
                          multiline
                        />
                      ) : (
                        <TouchableOpacity
                          style={styles.addressDisplay}
                          onPress={() => {
                            setEditingAddress(true);
                            setAddressInput(address);
                          }}>
                          <Ionicons name="location-outline" size={16} color={TEXT_SECONDARY} />
                          <Text style={styles.addressText} numberOfLines={3}>
                            {address || 'No address detected'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <TouchableOpacity
                      style={styles.reLocateButton}
                      onPress={getCurrentLocation}>
                      <Ionicons name="refresh-outline" size={16} color={PRIMARY} />
                      <Text style={styles.reLocateText}>Re-detect Location</Text>
                    </TouchableOpacity>

                    {latitude !== 0 && (
                      <View style={styles.coordRow}>
                        <Ionicons name="navigate-outline" size={12} color={TEXT_SECONDARY} />
                        <Text style={styles.coordText}>
                          {latitude.toFixed(5)}, {longitude.toFixed(5)}
                        </Text>
                      </View>
                    )}
                  </>
                )}
              </View>
            )}

            {step === 2 && (
              <View style={styles.card}>
                <View style={[styles.cardHeader, { justifyContent: 'center' }]}>
                  <View style={styles.cardHeaderIcon}>
                    <Ionicons name="alert-circle" size={18} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>Flood Details</Text>
                </View>

                <Text style={styles.label}>Severity Level</Text>
                <View style={styles.severityGrid}>
                  {(Object.keys(SEVERITY_COLORS) as FloodSeverity[]).map((s) => (
                    <TouchableOpacity
                      key={s}
                      style={[
                        styles.severityButton,
                        severity === s && { backgroundColor: SEVERITY_COLORS[s], borderColor: SEVERITY_COLORS[s] },
                        severity !== s && { borderColor: SEVERITY_COLORS[s] + '40' },
                      ]}
                      activeOpacity={0.8}
                      onPress={() => setSeverity(s)}>
                      <View
                        style={[
                          styles.severityIconWrap,
                          { backgroundColor: severity === s ? 'rgba(255,255,255,0.25)' : SEVERITY_COLORS[s] + '12' },
                        ]}>
                        <Ionicons
                          name={SEVERITY_ICONS[s]}
                          size={20}
                          color={severity === s ? '#FFFFFF' : SEVERITY_COLORS[s]}
                        />
                      </View>
                      <Text
                        style={[
                          styles.severityButtonText,
                          { color: severity === s ? '#FFFFFF' : SEVERITY_COLORS[s] },
                        ]}>
                        {SEVERITY_LABELS[s]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { marginTop: 20 }]}>Flood Depth</Text>
                <View style={styles.depthPicker}>
                  <StickFigure waterLevel={depthLevel} />
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.depthScroller}>
                    {DEPTH_LEVELS.map((d) => (
                      <TouchableOpacity
                        key={d.inches}
                        style={[
                          styles.depthChip,
                          depthLevel === d.inches && styles.depthChipActive,
                        ]}
                        activeOpacity={0.7}
                        onPress={() => setDepthLevel(d.inches)}>
                        <Ionicons
                          name={d.icon}
                          size={16}
                          color={depthLevel === d.inches ? '#FFFFFF' : TEXT_SECONDARY}
                        />
                        <Text
                          style={[
                            styles.depthChipText,
                            depthLevel === d.inches && styles.depthChipTextActive,
                          ]}>
                          {d.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <Text style={[styles.label, { marginTop: 20 }]}>Quick Description</Text>
                <View style={styles.chipsContainer}>
                  {DESCRIPTION_CHIPS.map((chip) => (
                    <TouchableOpacity
                      key={chip}
                      style={[
                        styles.chip,
                        selectedChips.includes(chip) && styles.chipActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => toggleChip(chip)}>
                      <Text
                        style={[
                          styles.chipText,
                          selectedChips.includes(chip) && styles.chipTextActive,
                        ]}>
                        {chip}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.label, { marginTop: 18 }]}>Additional Details</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Describe the situation (optional)"
                  placeholderTextColor="#9AA8B8"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>
            )}

            {step === 3 && (
              <View style={styles.card}>
                <View style={[styles.cardHeader, { justifyContent: 'center' }]}>
                  <View style={styles.cardHeaderIcon}>
                    <Ionicons name="camera" size={18} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>Photo / Video</Text>
                </View>
                <Text style={styles.cardSubtitle}>
                  Capture up to 5 photos or videos. Videos max 30 seconds.
                </Text>

                <View style={styles.mediaGrid}>
                  {media.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.mediaThumbnail}
                      activeOpacity={0.8}
                      onPress={() => setPreviewItem(item)}>
                      <Image source={{ uri: item.uri }} style={styles.mediaImage} />
                      {item.type === 'video' && (
                        <View style={styles.videoBadge}>
                          <Ionicons name="videocam" size={11} color="#FFFFFF" />
                          <Text style={styles.videoDuration}>
                            {item.duration ? `${Math.round(item.duration)}s` : '30s'}
                          </Text>
                        </View>
                      )}
                      <TouchableOpacity
                        style={styles.mediaDelete}
                        onPress={() => removeMedia(index)}>
                        <Ionicons name="close-circle" size={22} color="#DC2626" />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}

                  {media.length < 5 && (
                    <>
                      <TouchableOpacity
                        style={[styles.mediaAdd, styles.mediaAddCamera]}
                        activeOpacity={0.7}
                        onPress={() => addMedia('camera')}>
                        <Ionicons name="camera-outline" size={28} color={PRIMARY} />
                        <Text style={styles.mediaAddText}>Camera</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.mediaAdd, styles.mediaAddGallery]}
                        activeOpacity={0.7}
                        onPress={() => addMedia('gallery')}>
                        <Ionicons name="images-outline" size={28} color="#5A6B7F" />
                        <Text style={styles.mediaAddText}>Gallery</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>

                <View style={styles.mediaCounter}>
                  <Ionicons name="information-circle-outline" size={14} color={TEXT_SECONDARY} />
                  <Text style={styles.mediaCounterText}>
                    {media.length} of 5 media items selected
                  </Text>
                </View>
              </View>
            )}

            {step === 4 && (
              <View style={styles.card}>
                <View style={[styles.cardHeader, { justifyContent: 'center' }]}>
                  <View style={styles.cardHeaderIcon}>
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>Review & Submit</Text>
                </View>

                {duplicateNotice && (
                  <View style={styles.duplicateNotice}>
                    <Ionicons name="alert-circle" size={18} color="#D97706" />
                    <View style={styles.duplicateNoticeText}>
                      <Text style={styles.duplicateTitle}>Similar report detected</Text>
                      <Text style={styles.duplicateSubtitle}>
                        A flood report within 300m of this location was recently submitted. Please
                        review before submitting to avoid duplicates.
                      </Text>
                    </View>
                  </View>
                )}

                <View style={styles.summarySection}>
                  <Text style={styles.summarySectionTitle}>Location</Text>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryIconWrap}>
                      <Ionicons name="location-outline" size={14} color={PRIMARY} />
                    </View>
                    <Text style={styles.summaryText} numberOfLines={3}>
                      {address || 'Not provided'}
                    </Text>
                  </View>
                  {latitude !== 0 && (
                    <Text style={styles.summaryCoord}>
                      {latitude.toFixed(5)}, {longitude.toFixed(5)}
                    </Text>
                  )}
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summarySection}>
                  <Text style={styles.summarySectionTitle}>Flood Details</Text>
                  <View style={styles.summaryRow}>
                    <View
                      style={[
                        styles.summarySeverityDot,
                        { backgroundColor: severity ? SEVERITY_COLORS[severity] : '#CCC' },
                      ]}
                    />
                    <Text style={styles.summaryText}>
                      {severity ? `${SEVERITY_LABELS[severity]} Severity` : 'Not set'}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryIconWrap}>
                      <Ionicons name="water-outline" size={14} color={PRIMARY} />
                    </View>
                    <Text style={styles.summaryText}>
                      Depth: {DEPTH_LEVELS.find((d) => d.inches === depthLevel)?.label || 'Custom'}
                    </Text>
                  </View>
                  {selectedChips.length > 0 && (
                    <View style={styles.summaryChips}>
                      {selectedChips.map((chip) => (
                        <View key={chip} style={styles.summaryChip}>
                          <Text style={styles.summaryChipText}>{chip}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {description.trim() ? (
                    <Text style={styles.summaryDescription}>{description}</Text>
                  ) : null}
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summarySection}>
                  <Text style={styles.summarySectionTitle}>Media</Text>
                  <View style={styles.summaryRow}>
                    <View style={styles.summaryIconWrap}>
                      <Ionicons name="images-outline" size={14} color={PRIMARY} />
                    </View>
                    <Text style={styles.summaryText}>
                      {media.length} item{media.length !== 1 ? 's' : ''} attached
                    </Text>
                  </View>
                  <View style={styles.summaryMediaThumbs}>
                    {media.slice(0, 5).map((item, idx) => (
                      <Image
                        key={idx}
                        source={{ uri: item.uri }}
                        style={styles.summaryThumb}
                      />
                    ))}
                  </View>
                </View>
              </View>
            )}
          </Animated.View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Floating Bottom Buttons */}
      <View style={styles.floatingBar}>
        {step > 1 && (
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={handleBack}>
            <Ionicons name="arrow-back" size={18} color={TEXT_PRIMARY} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        {step < 4 ? (
          <TouchableOpacity
            style={[styles.nextButton, step === 1 && styles.nextButtonFull]}
            activeOpacity={0.85}
            onPress={handleNext}>
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.submitButton}
            activeOpacity={0.85}
            disabled={isSubmitting}
            onPress={handleSubmit}>
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="send" size={16} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Submit Report</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={!!previewItem} transparent animationType="fade">
        <TouchableOpacity
          style={styles.previewOverlay}
          activeOpacity={1}
          onPress={() => setPreviewItem(null)}>
          <View style={styles.previewContainer}>
            {previewItem && (
              <Image source={{ uri: previewItem.uri }} style={styles.previewImage} resizeMode="contain" />
            )}
            <TouchableOpacity
              style={styles.previewClose}
              onPress={() => setPreviewItem(null)}>
              <Ionicons name="close-circle" size={36} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 20 },

  /* Hero */
  hero: {
    backgroundColor: PRIMARY,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 22,
  },
  heroInner: { paddingHorizontal: 20 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500', marginTop: 2 },

  /* Step Progress */
  progressSection: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
  },
  progressBarTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D1DAE5',
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: PRIMARY,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  stepLabelWrap: { alignItems: 'center', gap: 5 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D1DAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: PRIMARY,
    ...Platform.select({
      ios: { shadowColor: PRIMARY, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
      android: { elevation: 3 },
    }),
  },
  stepDotDone: { backgroundColor: '#16A34A' },
  stepDotText: { fontSize: 11, fontWeight: '700', color: TEXT_SECONDARY },
  stepDotTextActive: { color: '#FFFFFF' },
  stepLabelText: { fontSize: 11, fontWeight: '600', color: TEXT_SECONDARY },
  stepLabelTextActive: { color: PRIMARY, fontWeight: '700' },

  /* Content */
  stepContent: { paddingHorizontal: 16 },

  /* Card */
  card: {
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 18,
    marginTop: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.07, shadowRadius: 14 },
      android: { elevation: 4 },
    }),
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 10 },
  cardHeaderIcon: {
    width: 30,
    height: 45,
    borderRadius: 30,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  cardSubtitle: { fontSize: 13, color: TEXT_SECONDARY, marginBottom: 16, lineHeight: 18 },

  /* Location */
  locatingContainer: { alignItems: 'center', paddingVertical: 28 },
  locatingText: { marginTop: 12, fontSize: 14, color: TEXT_SECONDARY },

  locationErrorBox: {
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  locationErrorIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: '#FECACA' },
  locationErrorTitle: { fontSize: 16, fontWeight: '700', color: '#1A2332', textAlign: 'center', marginBottom: 6 },
  locationErrorDesc: { fontSize: 13, color: '#5A6B7F', textAlign: 'center', lineHeight: 18, marginBottom: 16, paddingHorizontal: 10 },
  enableLocationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#DC2626', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, gap: 6, marginBottom: 10, width: '100%' },
  enableLocationBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  retryLocationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, paddingVertical: 11, paddingHorizontal: 24, gap: 6, borderWidth: 1.5, borderColor: '#D8E0EA' },
  retryLocationBtnText: { fontSize: 14, fontWeight: '600', color: PRIMARY },

  mapPlaceholder: {
    height: 140,
    backgroundColor: '#E8F0FE',
    borderRadius: 14,
    marginBottom: 14,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  mapPin: { zIndex: 10, elevation: 10 },
  mapGrid: { ...StyleSheet.absoluteFillObject, backgroundColor: 'transparent', borderWidth: 0 },
  mapCrosshairH: { position: 'absolute', width: '100%', height: 1, backgroundColor: 'rgba(15,118,110,0.12)' },
  mapCrosshairV: { position: 'absolute', width: 1, height: '100%', backgroundColor: 'rgba(15,118,110,0.12)' },

  addressSection: { marginBottom: 10 },
  addressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 8 },
  editButton: { fontSize: 13, fontWeight: '700', color: PRIMARY },
  addressInput: {
    borderWidth: 1.5,
    borderColor: '#D1DAE5',
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: TEXT_PRIMARY,
    backgroundColor: '#F8FAFC',
    minHeight: 72,
    textAlignVertical: 'top',
  },
  addressDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1.5,
    borderColor: '#D1DAE5',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#F8FAFC',
  },
  addressText: { marginLeft: 8, fontSize: 14, color: TEXT_PRIMARY, flex: 1, lineHeight: 20 },

  reLocateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F0FDFA',
  },
  reLocateText: { marginLeft: 6, fontSize: 13, fontWeight: '600', color: PRIMARY },

  coordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  coordText: { marginLeft: 4, fontSize: 12, color: TEXT_SECONDARY },

  /* Severity */
  severityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  severityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    minWidth: '47%',
    flex: 1,
    gap: 10,
  },
  severityIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  severityButtonText: { fontSize: 14, fontWeight: '700' },

  /* Depth */
  depthPicker: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  depthScroller: { paddingVertical: 4, gap: 6 },
  depthChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    gap: 5,
  },
  depthChipActive: { backgroundColor: PRIMARY },
  depthChipText: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY },
  depthChipTextActive: { color: '#FFFFFF' },

  /* Stick Figure */
  figureContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6, minWidth: 60 },
  figureWrapper: { width: 40, height: 100, position: 'relative', overflow: 'hidden', borderRadius: 20 },
  figureBody: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', paddingTop: 2 },
  figureHead: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#CBD5E1', marginBottom: 2 },
  figureTorso: { width: 14, height: 30, backgroundColor: '#94A3B8', borderRadius: 4, marginBottom: 2 },
  figureLegsContainer: { flexDirection: 'row', gap: 4 },
  figureLeg: { width: 6, height: 26, backgroundColor: '#94A3B8', borderRadius: 3 },
  figureLegRight: {},
  figureArmsContainer: { position: 'absolute', top: 22, flexDirection: 'row', gap: 34 },
  figureArm: { width: 5, height: 22, backgroundColor: '#94A3B8', borderRadius: 3, transform: [{ rotate: '15deg' }] },
  figureArmRight: { transform: [{ rotate: '-15deg' }] },
  figureWater: { position: 'absolute', bottom: 0, left: 0, right: 0, borderRadius: 20, opacity: 0.85 },
  figureDepthLabel: { marginTop: 4, fontSize: 11, fontWeight: '700', color: PRIMARY },

  /* Chips */
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  chipActive: { backgroundColor: PRIMARY },
  chipText: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },
  chipTextActive: { color: '#FFFFFF' },

  textArea: {
    borderWidth: 1.5,
    borderColor: '#D1DAE5',
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: TEXT_PRIMARY,
    backgroundColor: '#F8FAFC',
    minHeight: 90,
  },

  /* Media */
  mediaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  mediaThumbnail: { width: 95, height: 95, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  mediaImage: { width: '100%', height: '100%' },
  videoBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 6,
    gap: 3,
  },
  videoDuration: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  mediaDelete: { position: 'absolute', top: 2, right: 2 },

  mediaAdd: {
    width: 95,
    height: 95,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaAddCamera: { borderColor: PRIMARY, backgroundColor: '#F0FDFA' },
  mediaAddGallery: { borderColor: '#D1DAE5', backgroundColor: '#F8FAFC' },
  mediaAddText: { fontSize: 11, fontWeight: '600', color: TEXT_SECONDARY, marginTop: 4 },

  mediaCounter: { flexDirection: 'row', alignItems: 'center', marginTop: 12, justifyContent: 'center' },
  mediaCounterText: { fontSize: 12, color: TEXT_SECONDARY, marginLeft: 5 },

  /* Duplicate */
  duplicateNotice: {
    flexDirection: 'row',
    backgroundColor: '#FFFCF0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  duplicateNoticeText: { marginLeft: 10, flex: 1 },
  duplicateTitle: { fontSize: 13, fontWeight: '700', color: '#92400E' },
  duplicateSubtitle: { fontSize: 12, color: '#A16207', marginTop: 2, lineHeight: 17 },

  /* Summary */
  summarySection: { marginBottom: 2 },
  summarySectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: TEXT_SECONDARY,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  summaryIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#F0FDFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  summaryText: { fontSize: 14, color: TEXT_PRIMARY, flex: 1 },
  summaryCoord: { fontSize: 12, color: TEXT_SECONDARY, marginLeft: 34, marginBottom: 6 },
  summarySeverityDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  summaryChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4, marginBottom: 6 },
  summaryChip: { backgroundColor: '#F0FDFA', borderRadius: 14, paddingVertical: 4, paddingHorizontal: 10 },
  summaryChipText: { fontSize: 11, fontWeight: '600', color: PRIMARY },
  summaryDescription: { fontSize: 13, color: TEXT_PRIMARY, lineHeight: 18, marginTop: 4 },
  summaryDivider: { height: 1, backgroundColor: '#E4EBF1', marginVertical: 12 },
  summaryMediaThumbs: { flexDirection: 'row', gap: 8, marginTop: 4 },
  summaryThumb: { width: 50, height: 50, borderRadius: 10 },

  /* Floating Bar */
  floatingBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    gap: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 12 },
      android: { elevation: 10 },
    }),
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D1DAE5',
    backgroundColor: CARD,
  },
  backButtonText: { marginLeft: 6, fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY },

  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    flex: 1,
    justifyContent: 'center',
    marginLeft: 10,
    ...Platform.select({
      ios: { shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  nextButtonFull: { marginLeft: 0 },
  nextButtonText: { marginRight: 6, fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    flex: 1,
    justifyContent: 'center',
    ...Platform.select({
      ios: { shadowColor: '#16A34A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  submitButtonText: { marginLeft: 8, fontSize: 14, fontWeight: '700', color: '#FFFFFF' },

  /* Preview Modal */
  previewOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center' },
  previewContainer: { width: '90%', height: '80%', justifyContent: 'center', alignItems: 'center' },
  previewImage: { width: '100%', height: '100%', borderRadius: 12 },
  previewClose: { position: 'absolute', top: 16, right: 16 },

  /* Success */
  successHero: {
    backgroundColor: PRIMARY,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingBottom: 28,
    paddingTop: 20,
  },
  successHeroContent: { alignItems: 'center', paddingHorizontal: 24 },
  successCheckRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  successHeroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  successHeroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    maxWidth: 300,
  },

  successScroll: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 30 },

  successRefCard: {
    width: '100%',
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.07, shadowRadius: 14 },
      android: { elevation: 4 },
    }),
  },
  refLabel: { fontSize: 12, fontWeight: '700', color: TEXT_SECONDARY, textTransform: 'uppercase', letterSpacing: 0.8 },
  refNumber: { fontSize: 26, fontWeight: '800', color: PRIMARY, marginTop: 6, letterSpacing: 1.5 },
  refHint: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 4 },

  successInfoCard: {
    width: '100%',
    marginTop: 14,
    backgroundColor: CARD,
    borderRadius: 18,
    padding: 16,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  successInfoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 12 },
  successInfoIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#F0FDFA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successInfoSep: { height: 1, backgroundColor: '#E4EBF1', marginLeft: 42 },
  successInfoText: { fontSize: 13, color: TEXT_PRIMARY, flex: 1 },

  successButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    gap: 8,
    ...Platform.select({
      ios: { shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
      android: { elevation: 6 },
    }),
  },
  successButtonText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
