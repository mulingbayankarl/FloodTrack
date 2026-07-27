import React, { useState } from 'react';
import {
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
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 16;

export default function SignUpScreen() {
  const { signup, isLoading } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const { height, width } = useWindowDimensions();
  const isSmallScreen = height < 720 || width < 380;
  const isPasswordTooLong = password.length > PASSWORD_MAX_LENGTH;
  const isSignUpReady =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    address.trim().length > 0 &&
    zipCode.trim().length > 0 &&
    password.length > 0 &&
    confirmPassword.length > 0;

  const handleSignUp = async () => {
    if (!isSignUpReady) {
      Alert.alert('Missing details', 'Please fill in all fields.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    if (!/^\d{4}$/.test(zipCode)) {
      Alert.alert('Invalid zip code', 'Please enter a valid 4-digit zip code.');
      return;
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      Alert.alert('Weak password', `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`);
      return;
    }
    if (password.length > PASSWORD_MAX_LENGTH) {
      Alert.alert('Password too long', `Password must not be more than ${PASSWORD_MAX_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    const result = await signup({ fullName, email, address, zipCode, password });
    if (result.success) {
      Alert.alert('Account created', 'You can now sign in.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } else {
      Alert.alert('Failed', result.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, isSmallScreen && styles.scrollContentCompact]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <TouchableOpacity style={styles.backButton} activeOpacity={0.75} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color="#0F766E" />
              <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>

            <View style={[styles.logoBox, isSmallScreen && styles.logoBoxCompact]}>
              <Ionicons name="person-add-outline" size={isSmallScreen ? 28 : 34} color="#5B7C88" />
            </View>

            <Text style={[styles.title, isSmallScreen && styles.titleCompact]}>Create Account</Text>
            <Text style={[styles.subtitle, isSmallScreen && styles.subtitleCompact]}>
              Join FloodTrack PH for emergency response updates
            </Text>

            <View style={[styles.card, isSmallScreen && styles.cardCompact]}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={[styles.input, isSmallScreen && styles.inputCompact]}
                placeholder="Enter your full name"
                placeholderTextColor="#9A8E8E"
                value={fullName}
                onChangeText={setFullName}
                returnKeyType="next"
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, isSmallScreen && styles.inputCompact]}
                placeholder="Enter your email"
                placeholderTextColor="#9A8E8E"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                returnKeyType="next"
              />

              <Text style={styles.label}>Address</Text>
              <TextInput
                style={[styles.input, isSmallScreen && styles.inputCompact]}
                placeholder="Enter your address"
                placeholderTextColor="#9A8E8E"
                value={address}
                onChangeText={setAddress}
                returnKeyType="next"
              />

              <Text style={styles.label}>Zip Code</Text>
              <TextInput
                style={[styles.input, isSmallScreen && styles.inputCompact]}
                placeholder="Enter your zip code"
                placeholderTextColor="#9A8E8E"
                keyboardType="number-pad"
                maxLength={4}
                value={zipCode}
                onChangeText={setZipCode}
                returnKeyType="next"
              />

              <Text style={styles.label}>Password</Text>
              <View style={[styles.passwordContainer, isSmallScreen && styles.passwordContainerCompact]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Create a password"
                  placeholderTextColor="#9A8E8E"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="next"
                />
                <TouchableOpacity hitSlop={10} onPress={() => setPasswordVisible(!passwordVisible)}>
                  <Ionicons name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} size={22} color="#9A9A9A" />
                </TouchableOpacity>
              </View>
              <Text style={[styles.passwordRequirement, isSmallScreen && styles.passwordRequirementCompact, isPasswordTooLong && styles.passwordRequirementError]}>
                Password must be {PASSWORD_MIN_LENGTH}-{PASSWORD_MAX_LENGTH} characters. {password.length}/{PASSWORD_MAX_LENGTH}
              </Text>

              <Text style={styles.label}>Confirm Password</Text>
              <View style={[styles.passwordContainer, isSmallScreen && styles.passwordContainerCompact]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm your password"
                  placeholderTextColor="#9A8E8E"
                  secureTextEntry={!confirmPasswordVisible}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  returnKeyType="done"
                />
                <TouchableOpacity hitSlop={10} onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
                  <Ionicons name={confirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'} size={22} color="#9A9A9A" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.button, isSmallScreen && styles.buttonCompact, (!isSignUpReady || isLoading) && styles.buttonDisabled]}
                activeOpacity={0.85}
                disabled={!isSignUpReady || isLoading}
                onPress={handleSignUp}>
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="person-add-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                    <Text style={[styles.buttonText, isSmallScreen && styles.buttonTextCompact]}>Sign Up</Text>
                  </>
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
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 28 },
  scrollContentCompact: { paddingVertical: 18 },
  content: { width: '100%', maxWidth: 460, alignSelf: 'center', alignItems: 'center' },
  backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginBottom: 16, minHeight: 40 },
  backText: { color: '#0F766E', fontSize: 16, fontWeight: '700' },
  logoBox: { width: 76, height: 76, borderRadius: 20, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E5ECF4', elevation: 4, shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  logoBoxCompact: { width: 64, height: 64, borderRadius: 18 },
  title: { color: '#172033', fontSize: 34, fontWeight: '800', marginTop: 14, textAlign: 'center' },
  titleCompact: { fontSize: 28, marginTop: 10 },
  subtitle: { color: '#64748B', fontSize: 16, lineHeight: 22, marginBottom: 22, marginTop: 8, textAlign: 'center' },
  subtitleCompact: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 8, padding: 24, borderWidth: 1, borderColor: '#E5ECF4', elevation: 5, shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  cardCompact: { borderRadius: 8, padding: 18 },
  label: { color: '#172033', fontSize: 15, fontWeight: '700', marginBottom: 8 },
  input: { height: 54, borderWidth: 1.5, borderColor: '#D8E0EA', borderRadius: 8, paddingHorizontal: 16, fontSize: 16, color: '#172033', marginBottom: 18, backgroundColor: '#F8FAFC' },
  inputCompact: { height: 48, borderRadius: 8, marginBottom: 14 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', height: 54, borderWidth: 1.5, borderColor: '#D8E0EA', borderRadius: 8, paddingHorizontal: 16, marginBottom: 18, backgroundColor: '#F8FAFC' },
  passwordContainerCompact: { height: 48, borderRadius: 8, marginBottom: 14 },
  passwordRequirement: { color: '#64748B', fontSize: 13, marginTop: -8, marginBottom: 14 },
  passwordRequirementCompact: { fontSize: 12, marginTop: -6, marginBottom: 12 },
  passwordRequirementError: { color: '#DC2626', fontWeight: '700' },
  passwordInput: { flex: 1, color: '#172033', fontSize: 16 },
  button: { height: 54, borderRadius: 8, backgroundColor: '#0F766E', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 6, marginTop: 8, shadowColor: '#0F766E', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  buttonDisabled: { backgroundColor: '#A7B3C2', shadowOpacity: 0, elevation: 0 },
  buttonCompact: { height: 48, borderRadius: 8 },
  buttonIcon: { marginRight: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 20, fontWeight: '600' },
  buttonTextCompact: { fontSize: 18 },
});
