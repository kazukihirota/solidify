import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Check current user on mount
  useState(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
  });

  const handleSendOtp = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
      });

      if (error) throw error;

      setShowOtpInput(true);
      Alert.alert('Check your email', 'We sent you a verification code.');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      Alert.alert('Error', 'Please enter the verification code');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp.trim(),
        type: 'email',
      });

      if (error) throw error;

      setUser(data.user);
      setShowOtpInput(false);
      setEmail('');
      setOtp('');
      Alert.alert('Success', 'You are now signed in!');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const styles = createStyles(isDark);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        {user ? (
          <View style={styles.card}>
            <Text style={styles.label}>Signed in as</Text>
            <Text style={styles.email}>{user.email}</Text>
            <TouchableOpacity
              style={styles.signOutButton}
              onPress={handleSignOut}
              disabled={loading}
            >
              <Text style={styles.signOutText}>
                {loading ? 'Signing out...' : 'Sign Out'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.label}>Sign in to sync your data</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!showOtpInput}
            />

            {showOtpInput && (
              <TextInput
                style={styles.input}
                placeholder="Enter verification code"
                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
              />
            )}

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={showOtpInput ? handleVerifyOtp : handleSendOtp}
              disabled={loading}
            >
              <Text style={styles.primaryButtonText}>
                {loading
                  ? 'Loading...'
                  : showOtpInput
                  ? 'Verify Code'
                  : 'Send Verification Code'}
              </Text>
            </TouchableOpacity>

            {showOtpInput && (
              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => {
                  setShowOtpInput(false);
                  setOtp('');
                }}
              >
                <Text style={styles.linkText}>Use different email</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <Text style={styles.appName}>Solidify</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            Capture your learnings in your own words. Review them with spaced repetition.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
    },
    content: {
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: isDark ? '#6b7280' : '#9ca3af',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 8,
    },
    card: {
      backgroundColor: isDark ? '#1a1a2e' : '#ffffff',
      borderRadius: 12,
      padding: 16,
    },
    label: {
      fontSize: 14,
      color: isDark ? '#9ca3af' : '#6b7280',
      marginBottom: 8,
    },
    email: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#ffffff' : '#1f2937',
      marginBottom: 16,
    },
    input: {
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
      borderRadius: 8,
      padding: 12,
      fontSize: 14,
      color: isDark ? '#ffffff' : '#1f2937',
      marginBottom: 12,
    },
    primaryButton: {
      backgroundColor: '#6366f1',
      borderRadius: 8,
      padding: 14,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
    signOutButton: {
      backgroundColor: isDark ? '#0f0f23' : '#f5f5f7',
      borderRadius: 8,
      padding: 14,
      alignItems: 'center',
    },
    signOutText: {
      color: '#ef4444',
      fontSize: 14,
      fontWeight: '500',
    },
    linkButton: {
      marginTop: 12,
      alignItems: 'center',
    },
    linkText: {
      color: '#6366f1',
      fontSize: 14,
    },
    appName: {
      fontSize: 20,
      fontWeight: '700',
      color: isDark ? '#ffffff' : '#1f2937',
    },
    appVersion: {
      fontSize: 12,
      color: isDark ? '#6b7280' : '#9ca3af',
      marginTop: 4,
    },
    appDescription: {
      fontSize: 14,
      color: isDark ? '#9ca3af' : '#6b7280',
      marginTop: 12,
      lineHeight: 20,
    },
  });
