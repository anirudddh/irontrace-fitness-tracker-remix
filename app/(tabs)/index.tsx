import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { Container, Card, Avatar } from '@/components/ui';
import { colors, spacing, typography, shadows, borderRadius, iconSize } from '@/constants/design';
import { CaloriesRing } from '@/components/dashboard/CaloriesRing';
import { Bell, ChevronRight, Droplets, TrendingDown, Flame } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CartesianChart, Line } from 'victory-native';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';

const MOCK_WEIGHT_DATA = [
  { day: 1, weight: 75.2 },
  { day: 2, weight: 74.8 },
  { day: 3, weight: 74.9 },
  { day: 4, weight: 74.5 },
  { day: 5, weight: 74.2 },
  { day: 6, weight: 74.0 },
  { day: 7, weight: 73.6 },
];

const MOCK_CALORIES_DATA = [
  { day: 1, cal: 2100 },
  { day: 2, cal: 2300 },
  { day: 3, cal: 1850 },
  { day: 4, cal: 2400 },
  { day: 5, cal: 2200 },
  { day: 6, cal: 1900 },
  { day: 7, cal: 2200 },
];

export default function DashboardScreen() {
  const { waterIntake, userStats } = useStore();
  const themedColors = useThemeColors();
  const router = useRouter();
  const requireAuth = useRequireAuth();

  return (
    <Container safeArea padding="none" style={[styles.container, { backgroundColor: themedColors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: themedColors.text }]}>Good morning!</Text>
            <Text style={[styles.date, { color: themedColors.textSecondary }]}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: themedColors.backgroundSecondary }]}>
              <Bell size={iconSize.lg} color={themedColors.text} />
              <View style={[styles.notificationDot, { borderColor: themedColors.backgroundSecondary }]} />
            </TouchableOpacity>
            <Avatar source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80' }} size="md" />
          </View>
        </View>

        {/* Calories Progress */}
        <View style={styles.caloriesSection}>
          <CaloriesRing current={1850} total={2200} size={220} />
          
          <View style={[styles.macroStrip, { backgroundColor: themedColors.backgroundSecondary }]}>
            <View style={styles.macroItem}>
              <Text style={[styles.macroValue, { color: themedColors.text }]}>1,850</Text>
              <Text style={[styles.macroLabel, { color: themedColors.textSecondary }]}>Consumed</Text>
            </View>
            <View style={[styles.macroItem, styles.macroBorder, { borderColor: themedColors.border }]}>
              <Text style={[styles.macroValue, { color: themedColors.text }]}>450</Text>
              <Text style={[styles.macroLabel, { color: themedColors.textSecondary }]}>Burned</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={[styles.macroValue, { color: themedColors.text }]}>350</Text>
              <Text style={[styles.macroLabel, { color: themedColors.textSecondary }]}>Remaining</Text>
            </View>
          </View>
        </View>

        {/* Trend Cards */}
        <View style={styles.grid}>
          <Card variant="elevated" style={[styles.trendCard, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: themedColors.text }]}>Weight Trend</Text>
                <Text style={[styles.cardSubtitle, { color: themedColors.textSecondary }]}>Last 7 days</Text>
              </View>
              <TrendingDown size={20} color={themedColors.primary} />
            </View>
            <View style={styles.chartContainer}>
              {Platform.OS !== 'web' ? (
                <CartesianChart data={MOCK_WEIGHT_DATA} xKey="day" yKeys={["weight"]}>
                  {({ points }) => (
                    <Line points={points.weight} color={themedColors.primary} strokeWidth={3} animate={{ type: 'timing', duration: 1000 }} />
                  )}
                </CartesianChart>
              ) : (
                <View style={styles.webChartPlaceholder}>
                  <View style={[styles.placeholderLine, { backgroundColor: themedColors.primary }]} />
                </View>
              )}
            </View>
            <View style={styles.cardFooter}>
              <Text style={[styles.currentValue, { color: themedColors.text }]}>{userStats.weight || 73.6} <Text style={styles.unitText}>kg</Text></Text>
              <ChevronRight size={16} color={themedColors.textTertiary} />
            </View>
          </Card>

          <Card variant="elevated" style={[styles.trendCard, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: themedColors.text }]}>Calories</Text>
                <Text style={[styles.cardSubtitle, { color: themedColors.textSecondary }]}>This week</Text>
              </View>
              <Flame size={20} color={themedColors.primary} />
            </View>
            <View style={styles.chartContainer}>
              {Platform.OS !== 'web' ? (
                <CartesianChart data={MOCK_CALORIES_DATA} xKey="day" yKeys={["cal"]}>
                  {({ points }) => (
                    <Line points={points.cal} color={themedColors.primary} strokeWidth={3} animate={{ type: 'timing', duration: 1000 }} />
                  )}
                </CartesianChart>
              ) : (
                <View style={styles.webChartPlaceholder}>
                  <View style={[styles.placeholderLine, { backgroundColor: themedColors.primary }]} />
                </View>
              )}
            </View>
            <View style={styles.cardFooter}>
              <Text style={[styles.currentValue, { color: themedColors.text }]}>1800 <Text style={styles.unitText}>cal</Text></Text>
              <ChevronRight size={16} color={themedColors.textTertiary} />
            </View>
          </Card>
        </View>

        {/* Water Intake Card */}
        <Card 
          variant="elevated" 
          style={[styles.waterCard, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
          onPress={() => requireAuth(() => router.push('/add'))}
        >
          <View style={styles.waterHeader}>
            <View style={[styles.waterIconContainer, { backgroundColor: themedColors.primaryTint }]}>
              <Droplets size={24} color={themedColors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[styles.cardTitle, { color: themedColors.text }]}>Water Intake</Text>
              <Text style={[styles.cardSubtitle, { color: themedColors.textSecondary }]}>Target: 2,500 ml</Text>
            </View>
            <Text style={[styles.waterProgressText, { color: themedColors.text }]}>{waterIntake} <Text style={styles.unitText}>ml</Text></Text>
          </View>
          <View style={[styles.progressBarBackground, { backgroundColor: themedColors.backgroundTertiary }]}>
            <View style={[styles.progressBarFill, { backgroundColor: themedColors.primary, width: `${Math.min((waterIntake / 2500) * 100, 100)}%` }]} />
          </View>
        </Card>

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
    marginBottom: spacing.xxl,
    marginTop: spacing.md,
  },
  greeting: {
    ...typography.h1,
    fontSize: 24,
    color: colors.text,
  },
  date: {
    ...typography.caption,
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.backgroundSecondary,
  },
  caloriesSection: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  macroStrip: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    marginTop: spacing.xl,
    width: '100%',
  },
  macroItem: {
    flex: 1,
    alignItems: 'center',
  },
  macroBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  macroValue: {
    ...typography.h4,
    fontSize: 18,
    color: colors.text,
  },
  macroLabel: {
    ...typography.tiny,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  trendCard: {
    width: '48%',
    padding: spacing.md,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderDark,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.smallBold,
    fontSize: 13,
    color: colors.text,
  },
  cardSubtitle: {
    ...typography.tiny,
    fontSize: 11,
    color: colors.textSecondary,
  },
  chartContainer: {
    height: 60,
    width: '100%',
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  currentValue: {
    ...typography.h4,
    fontSize: 18,
    color: colors.text,
  },
  unitText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  waterCard: {
    padding: spacing.lg,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.borderDark,
  },
  waterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  waterIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 191, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  waterProgressText: {
    ...typography.h3,
    fontSize: 20,
    color: colors.text,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  webChartPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  placeholderLine: {
    height: 3,
    borderRadius: 1.5,
    width: '100%',
    opacity: 0.5,
  },
});
