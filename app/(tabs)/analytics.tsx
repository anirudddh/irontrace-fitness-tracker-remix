import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Container, Card, Button } from '@/components/ui';
import { colors, spacing, typography, borderRadius, iconSize } from '@/constants/design';
import { Calendar, ChevronRight, TrendingDown, Timer, Dumbbell, Flame } from 'lucide-react-native';
import AnimatedBarChart from '@/components/charts/AnimatedBarChart';
import AnimatedLineChart from '@/components/charts/AnimatedLineChart';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';

const MOCK_WORKOUTS_WEEK = [
  { label: 'M', value: 60 }, { label: 'T', value: 40 }, { label: 'W', value: 0 },
  { label: 'T', value: 45 }, { label: 'F', value: 55 }, { label: 'S', value: 80 },
  { label: 'S', value: 0 },
];

const MOCK_LINE_DATA = [
  { label: 'D1', value: 75.2 }, { label: 'D5', value: 74.8 }, { label: 'D10', value: 74.9 },
  { label: 'D15', value: 74.4 }, { label: 'D20', value: 74.0 }, { label: 'D25', value: 73.8 },
  { label: 'D30', value: 73.6 },
];

const MOCK_HISTORY = [
  { id: '1', name: 'Upper Body Strength', date: 'Wednesday, 18 June', duration: '45 min', calories: 350, image: 'https://v3b.fal.media/files/b/0a8e35a6/en4lzMcZUez0gQQr6PG3C_zAbJW0vE.png' },
  { id: '2', name: 'HIIT Cardio Burn', date: 'Tuesday, 17 June', duration: '30 min', calories: 280, image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80' },
  { id: '3', name: 'Yoga Flow', date: 'Sunday, 15 June', duration: '60 min', calories: 150, image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80' },
];

export default function AnalyticsScreen() {
  const { workoutHistory } = useStore();
  const themedColors = useThemeColors();

  return (
    <Container safeArea padding="none" style={[styles.container, { backgroundColor: themedColors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.title, { color: themedColors.text }]}>Progress</Text>

        {/* Weight Progress Chart */}
        <Card variant="elevated" style={styles.chartCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={[styles.cardTitle, { color: themedColors.text }]}>Weight progress</Text>
              <Text style={[styles.cardSubtitle, { color: themedColors.textSecondary }]}>Past 30 days</Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statLabel, { color: themedColors.textSecondary }]}>Current Weight</Text>
                <Text style={[styles.statValue, { color: themedColors.text }]}>73.6 <Text style={[styles.unitText, { color: themedColors.textSecondary }]}>kg</Text></Text>
              </View>
              <View style={[styles.statBox, { marginLeft: spacing.xl }]}>
                <Text style={[styles.statLabel, { color: themedColors.textSecondary }]}>Weight Lost</Text>
                <View style={styles.trendRow}>
                  <TrendingDown size={14} color={themedColors.primary} />
                  <Text style={[styles.statValue, { color: themedColors.primary, marginLeft: 4 }]}>1.6 <Text style={[styles.unitText, { color: themedColors.textSecondary }]}>kg</Text></Text>
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.mainChartContainer}>
            <AnimatedLineChart
              data={MOCK_LINE_DATA}
              height={200}
              lineColor={themedColors.primary}
              showDots
              showArea
              showLabels
            />
          </View>
        </Card>

        {/* Workouts Histogram */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Workouts</Text>
          <Text style={[styles.sectionSubtitle, { color: themedColors.textSecondary }]}>5 Workouts this week</Text>
        </View>

        <Card variant="elevated" style={styles.barChartCard}>
          <AnimatedBarChart
            data={MOCK_WORKOUTS_WEEK}
            height={160}
            barColor={themedColors.primary}
            barActiveColor={themedColors.primaryLight}
            showValues
          />
        </Card>

        {/* History List */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Recent Workouts</Text>
          <TouchableOpacity>
            <Text style={[styles.viewAll, { color: themedColors.primary }]}>View All</Text>
          </TouchableOpacity>
        </View>

        {MOCK_HISTORY.map((item) => (
          <Card key={item.id} variant="elevated" style={styles.historyCard}>
            <View style={styles.historyContent}>
              <View style={styles.historyInfo}>
                <Text style={[styles.historyDate, { color: themedColors.textSecondary }]}>{item.date}</Text>
                <Text style={[styles.historyName, { color: themedColors.text }]}>{item.name}</Text>
                <View style={styles.historyMeta}>
                  <View style={styles.metaItem}>
                    <Timer size={14} color={themedColors.textSecondary} />
                    <Text style={[styles.metaText, { color: themedColors.textSecondary }]}>{item.duration}</Text>
                  </View>
                  <View style={[styles.metaItem, { marginLeft: spacing.md }]}>
                    <Flame size={14} color={themedColors.textSecondary} />
                    <Text style={[styles.metaText, { color: themedColors.textSecondary }]}>{item.calories} cal</Text>
                  </View>
                </View>
              </View>
              <ChevronRight size={20} color={themedColors.textTertiary} />
            </View>
          </Card>
        ))}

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
  title: {
    ...typography.display,
    color: colors.text,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  chartCard: {
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },
  cardHeader: {
    marginBottom: spacing.xl,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: spacing.xl,
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    ...typography.h3,
    color: colors.text,
  },
  unitText: {
    ...typography.caption,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainChartContainer: {
    height: 200,
    width: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  viewAll: {
    ...typography.captionBold,
    color: colors.primary,
    marginBottom: 2,
  },
  barChartCard: {
    padding: spacing.lg,
    marginBottom: spacing.xxl,
  },

  historyCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  historyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyInfo: {
    flex: 1,
  },
  historyDate: {
    ...typography.tiny,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  historyName: {
    ...typography.h4,
    color: colors.text,
    marginBottom: 8,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },

});
