import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ImageBackground } from 'react-native';
import { Container, Card, Button, Avatar } from '@/components/ui';
import { colors, spacing, typography, borderRadius, iconSize, shadows } from '@/constants/design';
import { Play, Plus, Search, Timer, Dumbbell, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useRequireAuth } from '@/hooks/useRequireAuth';

const RECENT_WORKOUTS = [
  { id: '1', name: 'Upper Body Strength', time: 'Today', duration: '45 min', image: 'https://v3b.fal.media/files/b/0a8e35a6/en4lzMcZUez0gQQr6PG3C_zAbJW0vE.png' },
  { id: '2', name: 'HIIT Cardio Burn', time: 'Yesterday', duration: '30 min', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80' },
  { id: '3', name: 'Yoga Flow', time: '2 days ago', duration: '60 min', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80' },
];

const AVAILABLE_WORKOUTS = [
  { id: '1', name: 'Upper Body Strength', duration: '45 min', exercises: 8, level: 'Intermediate', category: 'Strength' },
  { id: '2', name: 'Lower Body Power', duration: '50 min', exercises: 10, level: 'Advanced', category: 'Strength' },
  { id: '3', name: 'Full Body Circuit', duration: '40 min', exercises: 12, level: 'Beginner', category: 'HIIT' },
  { id: '4', name: 'Core & Abs Blast', duration: '25 min', exercises: 6, level: 'Intermediate', category: 'Core' },
];

export default function WorkoutsScreen() {
  const router = useRouter();
  const { startWorkout } = useStore();
  const themedColors = useThemeColors();
  const requireAuth = useRequireAuth();

  const handleStartWorkout = (name: string) => {
    requireAuth(() => {
      startWorkout(name);
      router.push('/workout/active');
    });
  };

  return (
    <Container safeArea padding="none" style={[styles.container, { backgroundColor: themedColors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: themedColors.text }]}>Workouts</Text>
            <Text style={[styles.subtitle, { color: themedColors.textSecondary }]}>5 Workouts this week</Text>
          </View>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: themedColors.backgroundSecondary }]}
            onPress={() => requireAuth(() => router.push('/add'))}
          >
            <Plus size={24} color={themedColors.text} />
          </TouchableOpacity>
        </View>

        {/* Search Bar Placeholder */}
        <TouchableOpacity style={[styles.searchBar, { backgroundColor: themedColors.backgroundSecondary }]}>
          <Search size={20} color={themedColors.textSecondary} />
          <Text style={[styles.searchText, { color: themedColors.textSecondary }]}>Search workouts...</Text>
        </TouchableOpacity>

        {/* Recent Workouts */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Recent Workouts</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recentScroll} contentContainerStyle={styles.recentContent}>
          {RECENT_WORKOUTS.map((item) => (
            <TouchableOpacity key={item.id} onPress={() => handleStartWorkout(item.name)}>
              <ImageBackground
                source={{ uri: item.image }}
                style={styles.recentCard}
                imageStyle={{ borderRadius: borderRadius.xxl }}
              >
                <View style={styles.recentOverlay}>
                  <Text style={styles.recentName}>{item.name}</Text>
                  <View style={styles.recentMeta}>
                    <Text style={styles.recentTime}>{item.time} • </Text>
                    <Text style={styles.recentTime}>{item.duration}</Text>
                  </View>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Available Workouts */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themedColors.text }]}>Available Workouts</Text>
        </View>
        
        {AVAILABLE_WORKOUTS.map((item) => (
          <Card key={item.id} variant="elevated" style={styles.workoutCard} onPress={() => handleStartWorkout(item.name)}>
            <View style={styles.workoutContent}>
              <View style={styles.workoutInfo}>
                <Text style={[styles.workoutName, { color: themedColors.text }]}>{item.name}</Text>
                <View style={styles.workoutMeta}>
                  <View style={styles.metaItem}>
                    <Timer size={14} color={themedColors.textSecondary} />
                    <Text style={[styles.metaText, { color: themedColors.textSecondary }]}>{item.duration}</Text>
                  </View>
                  <View style={[styles.metaItem, { marginLeft: spacing.md }]}>
                    <Dumbbell size={14} color={themedColors.textSecondary} />
                    <Text style={[styles.metaText, { color: themedColors.textSecondary }]}>{item.exercises} exercises</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.playButton, { backgroundColor: themedColors.primaryTint }]}>
                <Play size={20} color={themedColors.primary} fill={themedColors.primary} />
              </View>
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
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    padding: spacing.md,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.xl,
  },
  searchText: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  sectionHeader: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  recentScroll: {
    marginHorizontal: -spacing.lg,
    marginBottom: spacing.xl,
  },
  recentContent: {
    paddingHorizontal: spacing.lg,
  },
  recentCard: {
    width: 200,
    height: 250,
    marginRight: spacing.md,
    justifyContent: 'flex-end',
    ...shadows.md,
  },
  recentOverlay: {
    padding: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderBottomLeftRadius: borderRadius.xxl,
    borderBottomRightRadius: borderRadius.xxl,
  },
  recentName: {
    ...typography.h4,
    color: colors.white,
    marginBottom: 4,
  },
  recentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentTime: {
    ...typography.tiny,
    color: 'rgba(255,255,255,0.7)',
  },
  workoutCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  workoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    ...typography.h4,
    color: colors.text,
    marginBottom: 8,
  },
  workoutMeta: {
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
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryTint,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.md,
  },
});