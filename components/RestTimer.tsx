import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/design';
import { X, Plus, Minus, RotateCcw } from 'lucide-react-native';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, FadeIn, FadeOut } from 'react-native-reanimated';

interface RestTimerProps {
  onClose: () => void;
}

const PRESETS = [30, 60, 90, 120, 180];

export default function RestTimer({ onClose }: RestTimerProps) {
  const themedColors = useThemeColors();
  const { restTimerDuration, setRestTimerDuration } = useStore();
  const [timeLeft, setTimeLeft] = useState(restTimerDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const progress = useSharedValue(1);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          const next = prev - 1;
          progress.value = withTiming(next / restTimerDuration, { duration: 950 });
          return next;
        });
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      // Timer finished - could trigger haptics on native
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, restTimerDuration, progress]);

  const handleStart = () => {
    setIsRunning(true);
    setHasStarted(true);
    progress.value = withTiming(timeLeft / restTimerDuration, { duration: 300 });
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    setTimeLeft(restTimerDuration);
    progress.value = withTiming(1, { duration: 300 });
  };

  const adjustTime = (delta: number) => {
    if (hasStarted) return;
    const newDuration = Math.max(10, Math.min(600, restTimerDuration + delta));
    setRestTimerDuration(newDuration);
    setTimeLeft(newDuration);
    progress.value = 1;
  };

  const selectPreset = (seconds: number) => {
    if (hasStarted) return;
    setRestTimerDuration(seconds);
    setTimeLeft(seconds);
    progress.value = 1;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const animatedRingStyle = useAnimatedStyle(() => ({
    opacity: progress.value < 0.1 ? 0.3 : 1,
  }));

  const isFinished = timeLeft === 0 && hasStarted;
  const circumference = 2 * Math.PI * 100;
  const strokeDashoffset = circumference * (1 - (timeLeft / restTimerDuration));

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.container, { backgroundColor: themedColors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={themedColors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: themedColors.text }]}>Rest Timer</Text>
        <TouchableOpacity onPress={handleReset} style={styles.closeButton}>
          <RotateCcw size={20} color={themedColors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Timer Circle */}
        <View style={styles.timerContainer}>
          <View style={[styles.timerRing, { borderColor: themedColors.backgroundTertiary }]}>
            {/* Progress ring using a simple overlay approach */}
            <View style={[styles.progressRing, {
              borderColor: isFinished ? themedColors.success : themedColors.primary,
              borderTopColor: isFinished ? themedColors.success : themedColors.primary,
              borderRightColor: timeLeft / restTimerDuration > 0.25 ? (isFinished ? themedColors.success : themedColors.primary) : 'transparent',
              borderBottomColor: timeLeft / restTimerDuration > 0.5 ? (isFinished ? themedColors.success : themedColors.primary) : 'transparent',
              borderLeftColor: timeLeft / restTimerDuration > 0.75 ? (isFinished ? themedColors.success : themedColors.primary) : 'transparent',
            }]} />
            <View style={styles.timerInner}>
              <Text style={[styles.timerDisplay, { color: isFinished ? themedColors.success : themedColors.text }]}>
                {isFinished ? 'Done!' : formatTime(timeLeft)}
              </Text>
              {!isFinished && (
                <Text style={[styles.timerLabel, { color: themedColors.textSecondary }]}>
                  {isRunning ? 'Resting...' : hasStarted ? 'Paused' : 'Ready'}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Adjust Controls (only before starting) */}
        {!hasStarted && (
          <View style={styles.adjustRow}>
            <TouchableOpacity
              style={[styles.adjustButton, { backgroundColor: themedColors.backgroundSecondary }]}
              onPress={() => adjustTime(-10)}
            >
              <Minus size={24} color={themedColors.text} />
            </TouchableOpacity>
            <View style={styles.durationDisplay}>
              <Text style={[styles.durationText, { color: themedColors.text }]}>{formatTime(restTimerDuration)}</Text>
            </View>
            <TouchableOpacity
              style={[styles.adjustButton, { backgroundColor: themedColors.backgroundSecondary }]}
              onPress={() => adjustTime(10)}
            >
              <Plus size={24} color={themedColors.text} />
            </TouchableOpacity>
          </View>
        )}

        {/* Presets */}
        {!hasStarted && (
          <View style={styles.presetsRow}>
            {PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.presetButton,
                  { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border },
                  restTimerDuration === preset && { backgroundColor: themedColors.primaryTint, borderColor: themedColors.primary },
                ]}
                onPress={() => selectPreset(preset)}
              >
                <Text style={[
                  styles.presetText,
                  { color: themedColors.textSecondary },
                  restTimerDuration === preset && { color: themedColors.primary },
                ]}>
                  {preset >= 60 ? `${preset / 60}m` : `${preset}s`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          {!hasStarted ? (
            <TouchableOpacity
              style={[styles.startButton, { backgroundColor: themedColors.primary }]}
              onPress={handleStart}
            >
              <Text style={styles.startButtonText}>Start Rest</Text>
            </TouchableOpacity>
          ) : isFinished ? (
            <TouchableOpacity
              style={[styles.startButton, { backgroundColor: themedColors.success }]}
              onPress={onClose}
            >
              <Text style={styles.startButtonText}>Continue Workout</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.controlsRow}>
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: themedColors.backgroundSecondary }]}
                onPress={handleReset}
              >
                <Text style={[styles.controlButtonText, { color: themedColors.text }]}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: isRunning ? themedColors.warning : themedColors.primary }]}
                onPress={isRunning ? handlePause : handleStart}
              >
                <Text style={styles.controlButtonTextWhite}>{isRunning ? 'Pause' : 'Resume'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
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
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  timerContainer: {
    marginBottom: spacing.xxl,
  },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressRing: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 4,
  },
  timerInner: {
    alignItems: 'center',
  },
  timerDisplay: {
    fontSize: 56,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: -1,
  },
  timerLabel: {
    ...typography.caption,
    marginTop: 4,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  adjustButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  durationDisplay: {
    marginHorizontal: spacing.xxl,
  },
  durationText: {
    ...typography.h2,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  presetsRow: {
    flexDirection: 'row',
    marginBottom: spacing.xxl,
  },
  presetButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    marginHorizontal: 4,
    borderWidth: 1,
  },
  presetText: {
    ...typography.smallBold,
  },
  actionRow: {
    width: '100%',
    paddingHorizontal: spacing.xl,
  },
  startButton: {
    width: '100%',
    height: 56,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  startButtonText: {
    ...typography.bodyBold,
    color: '#FFFFFF',
  },
  controlsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.md,
  },
  controlButton: {
    flex: 1,
    height: 56,
    borderRadius: borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    ...typography.bodyBold,
  },
  controlButtonTextWhite: {
    ...typography.bodyBold,
    color: '#FFFFFF',
  },
});
