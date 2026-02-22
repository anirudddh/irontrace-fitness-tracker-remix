import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Button } from '@/components/ui';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/design';
import { X, Play, Pause, SkipForward, RotateCcw, Flame, Timer, Zap } from 'lucide-react-native';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useStore } from '@/hooks/useStore';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface HIITRound {
  id: number;
  type: 'work' | 'rest';
  duration: number;
  label: string;
}

const WORK_DURATION = 30;
const REST_DURATION = 15;
const TOTAL_ROUNDS = 10;

function generateRounds(): HIITRound[] {
  const rounds: HIITRound[] = [];
  const exercises = [
    'Jumping Jacks', 'Burpees', 'High Knees', 'Mountain Climbers',
    'Squat Jumps', 'Push-ups', 'Plank Jacks', 'Tuck Jumps',
    'Speed Skaters', 'Star Jumps',
  ];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    rounds.push({ id: i * 2, type: 'work', duration: WORK_DURATION, label: exercises[i] });
    if (i < TOTAL_ROUNDS - 1) {
      rounds.push({ id: i * 2 + 1, type: 'rest', duration: REST_DURATION, label: 'Rest' });
    }
  }
  return rounds;
}

export default function QuickHIITScreen() {
  const router = useRouter();
  const themedColors = useThemeColors();
  const { startWorkout, finishWorkout } = useStore();

  const [rounds] = useState<HIITRound[]>(generateRounds);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(rounds[0].duration);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);

  const currentRound = rounds[currentRoundIndex];
  const workRoundNumber = Math.floor(currentRoundIndex / 2) + 1;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        setTotalElapsed((prev) => prev + 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      // Move to next round
      if (currentRoundIndex < rounds.length - 1) {
        const nextIndex = currentRoundIndex + 1;
        setCurrentRoundIndex(nextIndex);
        setTimeLeft(rounds[nextIndex].duration);
      } else {
        setIsRunning(false);
        setIsFinished(true);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, currentRoundIndex, rounds]);

  const handleStart = () => {
    if (!hasStarted) {
      startWorkout('Quick HIIT - 15 min');
      setHasStarted(true);
    }
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleSkip = () => {
    if (currentRoundIndex < rounds.length - 1) {
      const nextIndex = currentRoundIndex + 1;
      setCurrentRoundIndex(nextIndex);
      setTimeLeft(rounds[nextIndex].duration);
    } else {
      setIsRunning(false);
      setIsFinished(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    setIsFinished(false);
    setCurrentRoundIndex(0);
    setTimeLeft(rounds[0].duration);
    setTotalElapsed(0);
  };

  const handleFinish = () => {
    finishWorkout();
    router.replace('/(tabs)/analytics');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const estimatedCalories = Math.round(totalElapsed * 0.2);
  const totalDuration = rounds.reduce((acc, r) => acc + r.duration, 0);
  const progressPercent = (totalElapsed / totalDuration) * 100;

  const isWork = currentRound?.type === 'work';
  const accentColor = isWork ? '#FF6B6B' : themedColors.success;

  if (isFinished) {
    return (
      <Container safeArea style={[styles.container, { backgroundColor: themedColors.background }]}>
        <View style={styles.finishedContent}>
          <Animated.View entering={FadeInUp.delay(100)} style={[styles.finishIcon, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
            <Flame size={48} color="#FF6B6B" />
          </Animated.View>
          <Animated.Text entering={FadeInUp.delay(200)} style={[styles.finishTitle, { color: themedColors.text }]}>
            Workout Complete!
          </Animated.Text>
          <Animated.Text entering={FadeInUp.delay(300)} style={[styles.finishSubtitle, { color: themedColors.textSecondary }]}>
            Great job crushing that HIIT session!
          </Animated.Text>

          <Animated.View entering={FadeInUp.delay(400)} style={styles.finishStats}>
            <View style={[styles.finishStatCard, { backgroundColor: themedColors.backgroundSecondary }]}>
              <Timer size={20} color={themedColors.primary} />
              <Text style={[styles.finishStatValue, { color: themedColors.text }]}>{formatTime(totalElapsed)}</Text>
              <Text style={[styles.finishStatLabel, { color: themedColors.textSecondary }]}>Duration</Text>
            </View>
            <View style={[styles.finishStatCard, { backgroundColor: themedColors.backgroundSecondary }]}>
              <Flame size={20} color="#FF6B6B" />
              <Text style={[styles.finishStatValue, { color: themedColors.text }]}>{estimatedCalories}</Text>
              <Text style={[styles.finishStatLabel, { color: themedColors.textSecondary }]}>Calories</Text>
            </View>
            <View style={[styles.finishStatCard, { backgroundColor: themedColors.backgroundSecondary }]}>
              <Zap size={20} color={themedColors.warning} />
              <Text style={[styles.finishStatValue, { color: themedColors.text }]}>{TOTAL_ROUNDS}</Text>
              <Text style={[styles.finishStatLabel, { color: themedColors.textSecondary }]}>Rounds</Text>
            </View>
          </Animated.View>

          <Button variant="primary" onPress={handleFinish} style={styles.doneButton}>
            Done
          </Button>
        </View>
      </Container>
    );
  }

  return (
    <Container safeArea padding="none" style={[styles.container, { backgroundColor: themedColors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: themedColors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color={themedColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themedColors.text }]}>Quick HIIT</Text>
        <TouchableOpacity onPress={handleReset} style={styles.closeButton}>
          <RotateCcw size={20} color={themedColors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressBar, { backgroundColor: themedColors.backgroundTertiary }]}>
        <View style={[styles.progressFill, { backgroundColor: accentColor, width: `${Math.min(progressPercent, 100)}%` }]} />
      </View>

      <View style={styles.mainContent}>
        {/* Round Info */}
        <Text style={[styles.roundLabel, { color: themedColors.textSecondary }]}>
          {isWork ? `Round ${workRoundNumber} of ${TOTAL_ROUNDS}` : 'Rest Period'}
        </Text>

        {/* Exercise Name */}
        <Text style={[styles.exerciseName, { color: accentColor }]}>
          {currentRound?.label}
        </Text>

        {/* Timer */}
        <View style={[styles.timerCircle, { borderColor: accentColor }]}>
          <Text style={[styles.timerText, { color: themedColors.text }]}>
            {formatTime(timeLeft)}
          </Text>
          <Text style={[styles.timerPhase, { color: accentColor }]}>
            {isWork ? 'WORK' : 'REST'}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controlsRow}>
          {!hasStarted ? (
            <TouchableOpacity
              style={[styles.mainButton, { backgroundColor: '#FF6B6B' }]}
              onPress={handleStart}
            >
              <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.mainButtonText}>Start HIIT</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.secondaryButton, { backgroundColor: themedColors.backgroundSecondary }]}
                onPress={handleSkip}
              >
                <SkipForward size={24} color={themedColors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mainButton, { backgroundColor: isRunning ? themedColors.warning : '#FF6B6B' }]}
                onPress={isRunning ? handlePause : handleStart}
              >
                {isRunning ? (
                  <Pause size={28} color="#FFFFFF" />
                ) : (
                  <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
                )}
              </TouchableOpacity>
              <View style={{ width: 56 }} />
            </>
          )}
        </View>

        {/* Upcoming Rounds */}
        <View style={styles.upcomingSection}>
          <Text style={[styles.upcomingTitle, { color: themedColors.textSecondary }]}>Up Next</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {rounds.slice(currentRoundIndex + 1, currentRoundIndex + 5).map((round) => (
              <View
                key={round.id}
                style={[
                  styles.upcomingChip,
                  { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border },
                  round.type === 'work' && { borderColor: 'rgba(255, 107, 107, 0.3)' },
                ]}
              >
                <Text style={[styles.upcomingChipText, {
                  color: round.type === 'work' ? '#FF6B6B' : themedColors.success,
                }]}>
                  {round.label} • {round.duration}s
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.h3,
  },
  progressBar: {
    height: 4,
    width: '100%',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  roundLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  exerciseName: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  timerCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  timerText: {
    fontSize: 56,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: -1,
  },
  timerPhase: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
    gap: spacing.lg,
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
    paddingHorizontal: spacing.xxl,
    borderRadius: borderRadius.full,
    ...shadows.lg,
    gap: spacing.sm,
  },
  mainButtonText: {
    ...typography.bodyBold,
    color: '#FFFFFF',
  },
  secondaryButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  upcomingSection: {
    width: '100%',
    position: 'absolute',
    bottom: spacing.xxl,
  },
  upcomingTitle: {
    ...typography.smallBold,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  upcomingChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.xl,
    marginRight: spacing.sm,
    borderWidth: 1,
  },
  upcomingChipText: {
    ...typography.small,
  },
  // Finish screen
  finishedContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  finishIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  finishTitle: {
    ...typography.h1,
    marginBottom: spacing.sm,
  },
  finishSubtitle: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  finishStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  finishStatCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xxl,
  },
  finishStatValue: {
    ...typography.h3,
    marginTop: spacing.sm,
  },
  finishStatLabel: {
    ...typography.tiny,
    marginTop: 2,
  },
  doneButton: {
    width: '100%',
    height: 56,
  },
});
