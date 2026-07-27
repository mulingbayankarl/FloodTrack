import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import api from '../../api/axiosConfig';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { height, width } = useWindowDimensions();
  const isSmallScreen = height < 720 || width < 380;

  const handleForgotPassword = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      Alert.alert('Missing email', 'Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/forgot-password', { email: trimmedEmail });
      if (response.data.success) {
        Alert.alert('Reset link sent', response.data.message || 'Please check your email for password reset instructions.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Failed', response.data.message || 'Unable to process request.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Unable to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, isSmallScreen && styles.scrollContentCompact]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color="#5B7C88" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <View style={[styles.logoBox, isSmallScreen && styles.logoBoxCompact]}>
              <Ionicons name="mail-outline" size={isSmallScreen ? 28 : 34} color="#5B7C88" />
            </View>

            <Text style={[styles.title, isSmallScreen && styles.titleCompact]}>Forgot Password</Text>
            <Text style={[styles.subtitle, isSmallScreen && styles.subtitleCompact]}>
              Enter your email to receive reset instructions
            </Text>

            <View style={[styles.card, isSmallScreen && styles.cardCompact]}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, isSmallScreen && styles.inputCompact]}
                placeholder="Enter your email"
                placeholderTextColor="#9A8E8E"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <TouchableOpacity
                style={[styles.button, isSmallScreen && styles.buttonCompact, loading && styles.buttonDisabled]}
                onPress={handleForgotPassword}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={[styles.buttonText, isSmallScreen && styles.buttonTextCompact]}>Send Reset Link</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8DCCB' },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 28 },
  scrollContentCompact: { paddingVertical: 18 },
  content: { width: '100%', maxWidth: 460, alignSelf: 'center', alignItems: 'center' },
  backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  backText: { color: '#5B7C88', fontSize: 16, fontWeight: '600' },
  logoBox: { width: 78, height: 78, borderRadius: 22, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 5 } },
  logoBoxCompact: { width: 64, height: 64, borderRadius: 18 },
  title: { color: '#B0A6A6', fontSize: 34, fontWeight: '600', marginTop: 14, textAlign: 'center' },
  titleCompact: { fontSize: 28, marginTop: 10 },
  subtitle: { color: '#4A4A4A', fontSize: 16, lineHeight: 22, marginBottom: 22, marginTop: 8, textAlign: 'center' },
  subtitleCompact: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 26, padding: 24, elevation: 10, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 15, shadowOffset: { width: 0, height: 5 } },
  cardCompact: { borderRadius: 22, padding: 18 },
  label: { color: '#313A4B', fontSize: 15, fontWeight: '600', marginBottom: 8 },
  input: { height: 54, borderWidth: 1.5, borderColor: '#E2E2E2', borderRadius: 16, paddingHorizontal: 16, fontSize: 16, color: '#333', marginBottom: 18, backgroundColor: '#FAFAFA' },
  inputCompact: { height: 48, borderRadius: 14, marginBottom: 14 },
  button: { height: 54, borderRadius: 16, backgroundColor: '#BEB2B2', justifyContent: 'center', alignItems: 'center', elevation: 6, marginTop: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonCompact: { height: 48, borderRadius: 14 },
  buttonText: { color: '#FFFFFF', fontSize: 20, fontWeight: '600' },
  buttonTextCompact: { fontSize: 18 },
});
