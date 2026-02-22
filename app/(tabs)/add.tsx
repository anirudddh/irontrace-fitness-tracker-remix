import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { Container, Button } from '@/components/ui';
import { colors, spacing, typography, borderRadius, iconSize, shadows } from '@/constants/design';
import { Plus, Minus, X, Droplets, Dumbbell, Scale, Timer } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import Animated, { useAnimatedStyle, withSpring, FadeInDown, FadeInUp } from 'react-native-reanimated';
import LogWeight from '@/components/LogWeight';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const BOTTLE_HEIGHT = 300;
const GOAL = 2500;

export default function QuickAddScreen() {
  const router = useRouter();
  const themedColors = useThemeColors();
  const { waterIntake, addWater, startWorkout } = useStore();
  const requireAuth = useRequireAuth();
  const [showWaterTracker, setShowWaterTracker] = useState(false);
  const [showWeightLogger, setShowWeightLogger] = useState(false);
  const [localIntake, setLocalIntake] = useState(waterIntake);

  const fillPercentage = Math.min((localIntake / GOAL) * 100, 100);

  const animatedFillStyle = useAnimatedStyle(() => ({
    height: withSpring(`${fillPercentage}%`),
  }));

  const handleAdd = (amount: number) => {
    setLocalIntake(prev => prev + amount);
  };

  const handleSubtract = (amount: number) => {
    setLocalIntake(prev => Math.max(0, prev - amount));
  };

  const handleSave = () => {
    addWater(localIntake - waterIntake);
    setShowWaterTracker(false);
  };

  const handleStartWorkout = () => {
    requireAuth(() => {
      startWorkout('Quick Workout');
      router.push('/workout/active');
    });
  };

  const handleQuickHIIT = () => {
    requireAuth(() => {
      router.push('/workout/hiit');
    });
  };

  if (showWeightLogger) {
    return (
      <Container safeArea padding="none" style={{ backgroundColor: themedColors.background }}>
        <LogWeight onClose={() => setShowWeightLogger(false)} />
      </Container>
    );
  }

  if (showWaterTracker) {
    return (
      <Container safeArea padding="none" style={{ backgroundColor: themedColors.background }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setShowWaterTracker(false)} style={styles.closeButton}>
            <X size={24} color={themedColors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: themedColors.text }]}>Add Water</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.bottleContainer}>
            <View style={[styles.bottle, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
              <Animated.View style={[styles.bottleFill, animatedFillStyle, { backgroundColor: themedColors.primary }]} />
              
              {/* Markers */}
              {[2000, 1500, 1000, 500].map((marker) => (
                <View 
                  key={marker} 
                  style={[styles.marker, { bottom: (marker / GOAL) * BOTTLE_HEIGHT }]}
                >
                  <View style={[styles.markerLine, { backgroundColor: themedColors.border }]} />
                  <Text style={[styles.markerText, { color: themedColors.textTertiary }]}>{marker}ml</Text>
                </View>
              ))}
            </View>
            
            <View style={styles.controls}>
              <TouchableOpacity 
                style={[styles.controlButton, { backgroundColor: themedColors.backgroundSecondary }]} 
                onPress={() => handleSubtract(100)}
              >
                <Minus size={24} color={themedColors.text} />
              </TouchableOpacity>
              
              <View style={styles.currentDisplay}>
                <Text style={[styles.currentValue, { color: themedColors.text }]}>{localIntake}</Text>
                <Text style={[styles.currentUnit, { color: themedColors.textSecondary }]}>ml</Text>
              </View>

              <TouchableOpacity 
                style={[styles.controlButton, { backgroundColor: themedColors.backgroundSecondary }]} 
                onPress={() => handleAdd(100)}
              >
                <Plus size={24} color={themedColors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.quickAddRow}>
            {[
              { label: '200 ml', value: 200 },
              { label: '300 ml', value: 300 },
              { label: '500 ml', value: 500 },
            ].map((item) => (
              <TouchableOpacity 
                key={item.value} 
                style={[styles.quickAddButton, { backgroundColor: themedColors.backgroundSecondary }]}
                onPress={() => handleAdd(item.value)}
              >
                <Droplets size={20} color={themedColors.primary} />
                <Text style={[styles.quickAddText, { color: themedColors.text }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <Button 
            variant="primary" 
            onPress={handleSave}
            style={styles.saveButton}
          >
            Save Intake
          </Button>
        </View>
      </Container>
    );
  }

  return (
    <Container safeArea style={{ backgroundColor: themedColors.background }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color={themedColors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: themedColors.text }]}>Quick Actions</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.menuContent}>
        <Animated.View entering={FadeInUp.delay(100)} style={styles.menuGrid}>
          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
            onPress={handleStartWorkout}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: themedColors.primaryTint }]}>
              <Dumbbell size={32} color={themedColors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: themedColors.text }]}>Start Workout</Text>
            <Text style={[styles.menuDesc, { color: themedColors.textSecondary }]}>Log your exercises</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
            onPress={() => requireAuth(() => setShowWaterTracker(true))}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: 'rgba(64, 224, 208, 0.1)' }]}>
              <Droplets size={32} color={themedColors.success || colors.success} />
            </View>
            <Text style={[styles.menuLabel, { color: themedColors.text }]}>Add Water</Text>
            <Text style={[styles.menuDesc, { color: themedColors.textSecondary }]}>Track hydration</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
            onPress={() => requireAuth(() => setShowWeightLogger(true))}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: themedColors.backgroundTertiary }]}>
              <Scale size={32} color={themedColors.textSecondary} />
            </View>
            <Text style={[styles.menuLabel, { color: themedColors.text }]}>Log Weight</Text>
            <Text style={[styles.menuDesc, { color: themedColors.textSecondary }]}>Track your progress</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
            onPress={handleQuickHIIT}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
              <Timer size={32} color="#FF6B6B" />
            </View>
            <Text style={[styles.menuLabel, { color: themedColors.text }]}>Quick HIIT</Text>
            <Text style={[styles.menuDesc, { color: themedColors.textSecondary }]}>15 min burn</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h3,
    color: colors.text,
  },
  menuContent: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuItem: {
    width: '48%',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderDark,
    ...shadows.sm,
  },
  menuIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  menuLabel: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: 4,
  },
  menuDesc: {
    ...typography.tiny,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  bottleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: BOTTLE_HEIGHT,
  },
  bottle: {
    width: 60,
    height: BOTTLE_HEIGHT,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  bottleFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
  },
  marker: {
    position: 'absolute',
    left: -10,
    right: -10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  markerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  markerText: {
    ...typography.tiny,
    color: colors.textTertiary,
    position: 'absolute',
    right: -45,
  },
  controls: {
    marginLeft: spacing.xxl,
    alignItems: 'center',
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  currentDisplay: {
    marginVertical: spacing.xl,
    alignItems: 'center',
  },
  currentValue: {
    ...typography.display,
    color: colors.text,
    fontSize: 48,
  },
  currentUnit: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: -4,
  },
  quickAddRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: spacing.xxxl,
  },
  quickAddButton: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    padding: spacing.md,
    borderRadius: borderRadius.xl,
    marginHorizontal: 4,
    alignItems: 'center',
    ...shadows.sm,
  },
  quickAddText: {
    ...typography.smallBold,
    color: colors.text,
    marginTop: 4,
  },
  footer: {
    padding: spacing.xl,
    paddingBottom: 40,
  },
  saveButton: {
    height: 56,
  },
});
