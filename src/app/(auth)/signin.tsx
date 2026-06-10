import { Text, View, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image, Modal, Pressable, ActivityIndicator } from 'react-native';
import { Link, router } from 'expo-router';
import { useState, useEffect } from 'react';
import { images } from '../../constants/images';
import { useSignIn, useAuth } from '@clerk/expo';

const PURPLE = '#5B4FE8';
const GRAY_LABEL = '#999';
const GRAY_BORDER = '#E8E8F0';
const TEXT_DARK = '#1a1a2e';

export default function SignInScreen() {
  const { signIn, setActive, isLoaded: signInLoaded } = useSignIn();
  const { isSignedIn } = useAuth();
  const [email, setEmail] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isSignedIn) {
      router.replace('/');
    }
  }, [isSignedIn]);

  const handleSignIn = async () => {
    if (!signInLoaded || !email) return;

    try {
      setIsLoading(true);
      const signInAttempt = await signIn.create({
        identifier: email,
        strategy: 'email_code',
      });

      if (signInAttempt.status === 'needs_first_factor') {
        setShowVerification(true);
      }
    } catch (err) {
      console.error('Sign in error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!signInLoaded || code.length !== 6) return;

    try {
      setIsLoading(true);
      const signInAttempt = await signIn.attemptFirstFactor({
        strategy: 'email_code',
        code,
      });

      if (signInAttempt.status === 'complete') {
        await setActive({ session: signInAttempt.createdSessionId });
        setShowVerification(false);
        router.replace('/');
      }
    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (text: string) => {
    const numericText = text.replace(/[^0-9]/g, '');
    setCode(numericText);
    if (numericText.length === 6) {
      handleVerifyCode();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Back button */}
      <Link href="/onboarding" asChild>
        <TouchableOpacity style={styles.backBtn} activeOpacity={0.7}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
      </Link>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to continue learning ✨</Text>
      </View>

      {/* Mascot illustration */}
      <View style={styles.mascotContainer}>
        <Image source={images.mascotAuth} style={styles.mascotImage} resizeMode="contain" />
      </View>

      {/* Form */}
      <View style={styles.form}>
        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="alex@gmail.com"
            placeholderTextColor="#bbb"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Sign In button */}
        <TouchableOpacity style={styles.signInBtn} activeOpacity={0.85} onPress={handleSignIn} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.signInText}>Sign In</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or continue with</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Social buttons */}
      <View style={styles.socialContainer}>
        <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
          <View style={styles.socialIconArea}>
            <Text style={styles.googleG}>G</Text>
          </View>
          <Text style={styles.socialBtnText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
          <View style={[styles.socialIconArea, styles.fbIconArea]}>
            <Text style={styles.fbF}>f</Text>
          </View>
          <Text style={styles.socialBtnText}>Continue with Facebook</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
          <View style={styles.socialIconArea}>
            <Text style={styles.appleA}></Text>
          </View>
          <Text style={styles.socialBtnText}>Continue with Apple</Text>
        </TouchableOpacity>
      </View>

      {/* Sign up link */}
      <View style={styles.signupRow}>
        <Text style={styles.signupText}>Do not have an account? </Text>
        <Link href="/(auth)/signup" asChild>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.signupLink}>Sign up</Text>
          </TouchableOpacity>
        </Link>
      </View>

      {/* Verification Modal */}
      <Modal visible={showVerification} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setShowVerification(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Check your email</Text>
            <Text style={styles.modalSubtitle}>We sent a verification code to your inbox</Text>
            <TextInput
              style={styles.codeInput}
              value={code}
              onChangeText={handleCodeChange}
              placeholder="Enter 6-digit code"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
            />
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },

  backBtn: {
    marginTop: 8,
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  backArrow: {
    fontSize: 28,
    color: TEXT_DARK,
    lineHeight: 32,
  },

  header: {
    marginTop: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: TEXT_DARK,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 15,
    color: PURPLE,
    marginTop: 6,
    fontWeight: '400',
  },

  mascotContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 4,
  },
  mascotImage: {
    width: 160,
    height: 120,
  },

  form: {
    marginTop: 8,
    gap: 12,
  },
  inputGroup: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: GRAY_BORDER,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    color: GRAY_LABEL,
    fontWeight: '500',
    marginBottom: 2,
  },
  input: {
    fontSize: 15,
    color: TEXT_DARK,
    padding: 0,
    margin: 0,
  },

  signInBtn: {
    backgroundColor: PURPLE,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    marginTop: 4,
  },
  signInText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: GRAY_BORDER,
  },
  dividerText: {
    fontSize: 13,
    color: GRAY_LABEL,
  },

  socialContainer: {
    marginTop: 14,
    gap: 10,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: GRAY_BORDER,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 14,
  },
  socialIconArea: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fbIconArea: {
    backgroundColor: '#1877F2',
  },
  socialBtnText: {
    fontSize: 15,
    fontWeight: '500',
    color: TEXT_DARK,
  },
  googleG: {
    fontSize: 17,
    fontWeight: '700',
    color: '#4285F4',
  },
  fbF: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  appleA: {
    fontSize: 20,
    color: TEXT_DARK,
    lineHeight: 24,
  },

  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
    paddingVertical: 24,
  },
  signupText: {
    fontSize: 14,
    color: GRAY_LABEL,
  },
  signupLink: {
    fontSize: 14,
    color: PURPLE,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: TEXT_DARK,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: GRAY_LABEL,
    marginBottom: 24,
    textAlign: 'center',
  },
  codeInput: {
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 8,
    color: TEXT_DARK,
    padding: 10,
    borderWidth: 1.5,
    borderColor: GRAY_BORDER,
    borderRadius: 12,
    minWidth: 200,
    textAlign: 'center',
  },
});