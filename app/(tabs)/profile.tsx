import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { Container, Avatar, Card, Button, ThemeToggle } from '@/components/ui';
import { colors, spacing, typography, borderRadius, iconSize, shadows } from '@/constants/design';
import { Settings, CreditCard, Watch, HelpCircle, FileText, LogOut, LogIn, ChevronRight, Smartphone } from 'lucide-react-native';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthContext } from '@/contexts/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';

export default function ProfileScreen() {
  const router = useRouter();
  const themedColors = useThemeColors();
  const { userStats, setHasCompletedOnboarding } = useStore();
  const { isAuthenticated, signOut, user } = useAuthContext();
  const requireAuth = useRequireAuth();
  const [deviceSync, setDeviceSync] = useState({
    appleWatch: true,
    garmin: false,
    fitbit: false,
  });

  const handleLogout = async () => {
    await signOut();
    setHasCompletedOnboarding(false);
    router.replace('/');
  };

  const SettingItem = ({ icon: Icon, label, value, onPress, hasSwitch, switchValue, onSwitchChange }: any) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      disabled={hasSwitch}
    >
      <View style={[styles.settingIconContainer, { backgroundColor: themedColors.backgroundTertiary }]}>
        <Icon size={20} color={themedColors.textSecondary} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingLabel, { color: themedColors.text }]}>{label}</Text>
        {value && <Text style={[styles.settingValue, { color: themedColors.textTertiary }]}>{value}</Text>}
      </View>
      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: themedColors.backgroundTertiary, true: themedColors.primary }}
          thumbColor="white"
        />
      ) : (
        <ChevronRight size={20} color={themedColors.textTertiary} />
      )}
    </TouchableOpacity>
  );

  return (
    <Container safeArea padding="none" style={{ backgroundColor: themedColors.background }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: themedColors.text }]}>Profile</Text>
          <ThemeToggle />
        </View>

        {/* User Card */}
        <Card variant="elevated" style={styles.userCard}>
          <View style={styles.userRow}>
            <Avatar 
              source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }} 
              size="xl" 
            />
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: themedColors.text }]}>{user?.displayName || 'Guest User'}</Text>
              <Text style={[styles.userEmail, { color: themedColors.textSecondary }]}>{user?.email || 'Not signed in'}</Text>
            </View>
          </View>
          <View style={[styles.statsRow, { borderTopColor: themedColors.border }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: themedColors.text }]}>{userStats.weight || 74}kg</Text>
              <Text style={[styles.statLabel, { color: themedColors.textSecondary }]}>Current weight</Text>
            </View>
            <View style={[styles.statItem, styles.statBorder, { borderLeftColor: themedColors.border }]}>
              <Text style={[styles.statValue, { color: themedColors.text }]}>2400</Text>
              <Text style={[styles.statLabel, { color: themedColors.textSecondary }]}>Daily calories</Text>
            </View>
          </View>
        </Card>

        {/* Premium Banner */}
        <TouchableOpacity activeOpacity={0.9}>
          <LinearGradient
            colors={['#FF4B2B', '#2563EB']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.premiumCard}
          >
            <View style={styles.premiumContent}>
              <View>
                <Text style={styles.premiumTitle}>Go premium</Text>
                <Text style={styles.premiumSubtitle}>Unlock all features</Text>
              </View>
              <Button 
                variant="outline" 
                size="sm" 
                style={styles.premiumButton}
                onPress={() => {}}
              >
                Upgrade now
              </Button>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Settings Sections */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Settings</Text>
          <Card variant="elevated" style={styles.settingsCard}>
            <SettingItem icon={Settings} label="Account Settings" onPress={() => {}} />
            <SettingItem icon={CreditCard} label="Subscription" value="Renews July 25, 2025" onPress={() => {}} />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Devices</Text>
          <Card variant="elevated" style={styles.settingsCard}>
            <SettingItem 
              icon={Watch} 
              label="Apple Watch" 
              hasSwitch 
              switchValue={deviceSync.appleWatch}
              onSwitchChange={(v: boolean) => setDeviceSync(prev => ({ ...prev, appleWatch: v }))}
            />
            <SettingItem 
              icon={Smartphone} 
              label="Garmin" 
              hasSwitch 
              switchValue={deviceSync.garmin}
              onSwitchChange={(v: boolean) => setDeviceSync(prev => ({ ...prev, garmin: v }))}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Support</Text>
          <Card variant="elevated" style={styles.settingsCard}>
            <SettingItem icon={HelpCircle} label="Help & Support" onPress={() => {}} />
            <SettingItem icon={FileText} label="Terms & Conditions" onPress={() => {}} />
            <SettingItem icon={Watch} label="Onboarding" onPress={() => setHasCompletedOnboarding(false)} />
          </Card>
        </View>

        {isAuthenticated ? (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color={themedColors.error} />
            <Text style={[styles.logoutText, { color: themedColors.error }]}>Logout</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.logoutButton} onPress={() => router.push('/auth/sign-in')}>
            <LogIn size={20} color={themedColors.primary} />
            <Text style={[styles.logoutText, { color: themedColors.primary }]}>Sign In</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    padding: 4,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userCard: {
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  userInfo: {
    marginLeft: spacing.lg,
  },
  userName: {
    ...typography.h2,
    color: colors.text,
  },
  userEmail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statBorder: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.05)',
  },
  statValue: {
    ...typography.h3,
    color: colors.text,
  },
  statLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginTop: 2,
  },
  premiumCard: {
    borderRadius: borderRadius.xxl,
    marginBottom: spacing.xl,
    padding: spacing.lg,
    ...shadows.md,
  },
  premiumContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  premiumTitle: {
    ...typography.h3,
    color: colors.white,
  },
  premiumSubtitle: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  premiumButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'transparent',
    paddingHorizontal: spacing.md,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
    marginLeft: 4,
  },
  settingsCard: {
    paddingVertical: spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  settingIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    ...typography.body,
    color: colors.text,
  },
  settingValue: {
    ...typography.tiny,
    color: colors.textTertiary,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  logoutText: {
    ...typography.bodyBold,
    color: colors.error,
    marginLeft: spacing.sm,
  },
});