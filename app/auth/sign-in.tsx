import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Container, Button } from '@/components/ui';
import { spacing, typography, borderRadius, shadows } from '@/constants/design';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useAuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { LogIn, Dumbbell, Shield, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';

export default function SignInScreen() {
  const router = useRouter();
  const themedColors = useThemeColors();
  const { signIn, isLoading } = useAuthContext();

  const handleSignIn = async () => {
    await signIn();
  };

  return (
    <Container safeArea padding="none" style={{ backgroundColor: themedColors.background }}>
      <View style={styles.content}>
        {/* Logo / Brand */}
        <Animated.View entering={FadeInUp.delay(100)} style={styles.logoSection}>
          <LinearGradient
            colors={[themedColors.primary, themedColors.primaryDark]}
            style={styles.logoCircle}
          >
            <Dumbbell size={48} color="white" strokeWidth={2.5} />
          </LinearGradient>
          <Text style={[styles.appName, { color: themedColors.text }]}>IronTrace</Text>
          <Text style={[styles.tagline, { color: themedColors.textSecondary }]}>
            Your premium fitness companion
          </Text>
        </Animated.View>

        {/* Features */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.features}>
          <FeatureItem
            icon={<Zap size={20} color={themedColors.primary} />}
            title="Track Workouts"
            subtitle="Log exercises, sets & reps"
            themedColors={themedColors}
          />
          <FeatureItem
            icon={<Shield size={20} color={themedColors.primary} />}
            title="Sync & Backup"
            subtitle="Your data, always safe"
            themedColors={themedColors}
          />
        </Animated.View>

        {/* Sign In Button */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.buttonSection}>
          <TouchableOpacity
            style={[styles.googleButton, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
            onPress={handleSignIn}
            activeOpacity={0.8}
          >
            <LogIn size={22} color={themedColors.text} />
            <Text style={[styles.googleButtonText, { color: themedColors.text }]}>
              Sign in with Google
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()}>
            <Text style={[styles.backText, { color: themedColors.textTertiary }]}>
              Go back
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Container>
  );
}

function FeatureItem({ icon, title, subtitle, themedColors }: any) {
  return (
    <View style={[styles.featureRow, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
      <View style={[styles.featureIcon, { backgroundColor: themedColors.primaryTint }]}>
        {icon}
      </View>
      <View style={styles.featureText}>
        <Text style={[styles.featureTitle, { color: themedColors.text }]}>{title}</Text>
        <Text style={[styles.featureSubtitle, { color: themedColors.textSecondary }]}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  appName: {
    ...typography.display,
    fontSize: 36,
    letterSpacing: -1,
  },
  tagline: {
    ...typography.body,
    marginTop: spacing.xs,
  },
  features: {
    marginBottom: spacing.xxxl,
    gap: spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    ...typography.bodyBold,
  },
  featureSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  buttonSection: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 56,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.md,
    ...shadows.sm,
  },
  googleButtonText: {
    ...typography.bodyBold,
    fontSize: 16,
  },
  backText: {
    ...typography.body,
    marginTop: spacing.sm,
  },
});
