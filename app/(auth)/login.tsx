import React, { useState } from 'react';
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
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login, isLoading } = useAuth();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { height, width } = useWindowDimensions();
  const isSmallScreen = height < 720 || width < 380;
  const isLoginReady = email.trim().length > 0 && password.length > 0;

  const handleLogin = async () => {
    if (!isLoginReady) {
      Alert.alert('Almost there', 'Please enter your email and password.');
      return;
    }

    const result = await login(email, password);
    if (result.success && result.user) {
      const roleRoutes: Record<string, string> = {
        admin: '/admin',
        responder: '/responder',
        resident: '/resident',
      };
      router.replace((roleRoutes[result.user.role] ?? '/resident') as any);
    } else {
      Alert.alert('Login Failed', result.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isSmallScreen && styles.scrollContentCompact,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={[styles.logoBox, isSmallScreen && styles.logoBoxCompact]}>
              <Ionicons name="water" size={isSmallScreen ? 30 : 36} color="#5B7C88" />
            </View>

            <Text style={[styles.title, isSmallScreen && styles.titleCompact]}>
              FloodTrack PH
            </Text>

            <View style={[styles.locationContainer, isSmallScreen && styles.locationContainerCompact]}>
              <Ionicons name="location-outline" size={15} color="#B0A6A6" />
              <Text style={[styles.location, isSmallScreen && styles.locationCompact]}>
                Nasugbu, Batangas
              </Text>
            </View>

            <View style={[styles.card, isSmallScreen && styles.cardCompact]}>
              <Text style={[styles.welcome, isSmallScreen && styles.welcomeCompact]}>
                Welcome Back
              </Text>

              <Text style={[styles.subtitle, isSmallScreen && styles.subtitleCompact]}>
                Sign in to access emergency response tools
              </Text>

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

              <Text style={styles.label}>Password</Text>
              <View style={[styles.passwordContainer, isSmallScreen && styles.passwordContainerCompact]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#9A8E8E"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  hitSlop={10}
                  onPress={() => setPasswordVisible(!passwordVisible)}>
                  <Ionicons
                    name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color="#9A9A9A"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.button,
                  isSmallScreen && styles.buttonCompact,
                  (!isLoginReady || isLoading) && styles.buttonDisabled,
                ]}
                activeOpacity={0.85}
                disabled={!isLoginReady || isLoading}
                onPress={handleLogin}>
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="log-in-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
                    <Text style={[styles.buttonText, isSmallScreen && styles.buttonTextCompact]}>
                      Sign In
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                <Text style={[styles.forgot, isSmallScreen && styles.forgotCompact]}>
                  Forgot your password?
                </Text>
              </TouchableOpacity>

              <View style={[styles.divider, isSmallScreen && styles.dividerCompact]} />

              <View style={styles.signupContainer}>
                <Text style={[styles.signupText, isSmallScreen && styles.signupTextCompact]}>
                  {"Don't have an account?"}
                </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                  <Text style={[styles.signup, isSmallScreen && styles.signupTextCompact]}>
                    {' '}Sign Up
                  </Text>
                </TouchableOpacity>
              </View>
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
  logoBox: { width: 76, height: 76, borderRadius: 20, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E5ECF4', elevation: 4, shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  logoBoxCompact: { width: 64, height: 64, borderRadius: 18 },
  title: { fontSize: 34, color: '#172033', fontWeight: '800', marginTop: 14, textAlign: 'center' },
  titleCompact: { fontSize: 28, marginTop: 10 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginBottom: 22 },
  locationContainerCompact: { marginBottom: 14 },
  location: { color: '#64748B', fontSize: 16, marginLeft: 5 },
  locationCompact: { fontSize: 14 },
  card: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 8, padding: 24, borderWidth: 1, borderColor: '#E5ECF4', elevation: 5, shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
  cardCompact: { borderRadius: 8, padding: 18 },
  welcome: { fontSize: 32, color: '#172033', fontWeight: '800', textAlign: 'center' },
  welcomeCompact: { fontSize: 26 },
  subtitle: { marginTop: 8, fontSize: 16, color: '#64748B', lineHeight: 22, marginBottom: 22, textAlign: 'center' },
  subtitleCompact: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  label: { fontSize: 15, fontWeight: '700', color: '#172033', marginBottom: 8 },
  input: { height: 54, borderWidth: 1.5, borderColor: '#D8E0EA', borderRadius: 8, paddingHorizontal: 16, fontSize: 16, color: '#172033', marginBottom: 18, backgroundColor: '#F8FAFC' },
  inputCompact: { height: 48, borderRadius: 8, marginBottom: 14 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#D8E0EA', borderRadius: 8, backgroundColor: '#F8FAFC', paddingHorizontal: 16, height: 54 },
  passwordContainerCompact: { height: 48, borderRadius: 8 },
  passwordInput: { flex: 1, fontSize: 16, color: '#172033' },
  button: { marginTop: 26, height: 54, borderRadius: 8, backgroundColor: '#0F766E', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#0F766E', shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  buttonDisabled: { backgroundColor: '#A7B3C2', shadowOpacity: 0, elevation: 0 },
  buttonCompact: { height: 48, marginTop: 20, borderRadius: 8 },
  buttonIcon: { marginRight: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 20, fontWeight: '600' },
  buttonTextCompact: { fontSize: 18 },
  forgot: { marginTop: 20, textAlign: 'center', color: '#0F766E', fontSize: 16, fontWeight: '700' },
  forgotCompact: { marginTop: 16, fontSize: 14 },
  divider: { marginVertical: 20, borderBottomWidth: 1, borderBottomColor: '#E5E5E5' },
  dividerCompact: { marginVertical: 16 },
  signupContainer: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' },
  signupText: { color: '#4A4A4A', fontSize: 16 },
  signup: { color: '#0F766E', fontSize: 16, fontWeight: '700' },
  signupTextCompact: { fontSize: 14 },
});
