import { Text, View, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '@clerk/expo';
import { images } from '../constants/images';

const PURPLE = '#5B4FE8';

export default function OnboardingScreen() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) {
    return null;
  }

  if (isSignedIn) {
    return <Redirect href="/" />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Logo */}
      <View style={styles.logoRow}>
        <Image source={images.mascotLogo} style={styles.logoIcon} resizeMode="contain" />
        <Text style={styles.logoText}>muolingo</Text>
      </View>

      {/* Headline */}
      <View style={styles.headlineContainer}>
        <Text style={styles.headline}>
          Your AI language{'\n'}
          <Text style={styles.headlineAccent}>teacher.</Text>
        </Text>
        <Text style={styles.subheadline}>
          Real conversations, personalized{'\n'}lessons, anytime, anywhere.
        </Text>
      </View>

      {/* Mascot illustration area with speech bubbles */}
      <View style={styles.illustrationArea}>
        {/* Speech bubble: Hello */}
        <View style={[styles.bubble, styles.bubbleLeft]}>
          <Text style={styles.bubbleTextDark}>Hello!</Text>
        </View>

        {/* Speech bubble: ¡Hola! */}
        <View style={[styles.bubble, styles.bubbleTopRight]}>
          <Text style={styles.bubbleTextPurple}>¡Hola!</Text>
        </View>

        {/* Speech bubble: 你好 */}
        <View style={[styles.bubble, styles.bubbleBottomRight]}>
          <Text style={styles.bubbleTextRed}>你好！</Text>
        </View>

        {/* Mascot illustration */}
        <View style={styles.mascotPlaceholder}>
          <Image source={images.mascotWelcome} style={styles.mascotImage} resizeMode="contain" />
        </View>
      </View>

      {/* CTA Button */}
      <View style={styles.buttonContainer}>
        <Link href="/(auth)/signup" asChild>
          <TouchableOpacity style={styles.ctaButton} activeOpacity={0.85}>
            <Text style={styles.ctaText}>Get Started</Text>
            <Text style={styles.ctaArrow}>›</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  logoIcon: {
    width: 36,
    height: 36,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a2e',
    letterSpacing: -0.5,
  },

  headlineContainer: {
    paddingHorizontal: 28,
    marginTop: 28,
  },
  headline: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1a1a2e',
    lineHeight: 40,
  },
  headlineAccent: {
    color: PURPLE,
  },
  subheadline: {
    fontSize: 15,
    color: '#888',
    marginTop: 12,
    lineHeight: 22,
  },

  illustrationArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 16,
  },

  mascotPlaceholder: {
    width: 220,
    height: 240,
    backgroundColor: '#F5F4FF',
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#C4BFEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotImage: {
    width: 220,
    height: 240,
  },

  bubble: {
    position: 'absolute',
    backgroundColor: '#EEF0FF',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  bubbleLeft: {
    left: 24,
    top: '20%',
    borderBottomLeftRadius: 2,
  },
  bubbleTopRight: {
    right: 24,
    top: '8%',
    backgroundColor: '#F0EEFF',
    borderBottomRightRadius: 2,
  },
  bubbleBottomRight: {
    right: 20,
    top: '42%',
    backgroundColor: '#FFF0F0',
    borderBottomRightRadius: 2,
  },
  bubbleTextDark: {
    fontSize: 15,
    fontWeight: '500',
    color: '#3a3a6e',
  },
  bubbleTextPurple: {
    fontSize: 15,
    fontWeight: '500',
    color: PURPLE,
  },
  bubbleTextRed: {
    fontSize: 15,
    fontWeight: '500',
    color: '#D85A30',
  },

  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  ctaButton: {
    backgroundColor: PURPLE,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  ctaText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  ctaArrow: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '400',
    lineHeight: 22,
  },
});