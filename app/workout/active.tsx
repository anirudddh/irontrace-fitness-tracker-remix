import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Button, Card } from '@/components/ui';
import { colors, spacing, typography, borderRadius, iconSize } from '@/constants/design';
import { Timer as TimerIcon, Play, Pause, X, Plus, CheckCircle2, Clock } from 'lucide-react-native';
import { useStore } from '@/hooks/useStore';
import { useThemeColors } from '@/hooks/useThemeColors';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';
import RestTimer from '@/components/RestTimer';

export default function ActiveWorkoutScreen() {
  const router = useRouter();
  const { activeWorkout, isTimerRunning, pauseWorkout, resumeWorkout, finishWorkout, updateSet, addSet, addExercise } = useStore();
  const [timer, setTimer] = useState(0);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const themedColors = useThemeColors();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Seed demo exercises into the store if empty
  useEffect(() => {
    if (activeWorkout && activeWorkout.exercises.length === 0) {
      const demoExercises = [
        {
          id: 'demo-1',
          name: 'Bench Press',
          sets: [
            { id: 's1', reps: 10, weight: 60, completed: true },
            { id: 's2', reps: 10, weight: 60, completed: false },
            { id: 's3', reps: 8, weight: 60, completed: false },
          ]
        },
        {
          id: 'demo-2',
          name: 'Push Up',
          sets: [
            { id: 's4', reps: 15, weight: 0, completed: true },
            { id: 's5', reps: 12, weight: 0, completed: false },
          ]
        }
      ];
      demoExercises.forEach((ex) => addExercise(ex));
    }
  }, [activeWorkout, addExercise]);

  const handleFinish = () => {
    finishWorkout();
    router.replace('/(tabs)/analytics');
  };

  if (!activeWorkout) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: themedColors.background }]}>
        <Text style={[styles.emptyText, { color: themedColors.text }]}>No active workout</Text>
        <Button variant="primary" onPress={() => router.back()}>Go Back</Button>
      </View>
    );
  }

  const exercises = activeWorkout.exercises;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: themedColors.background }]}
    >
      <Container safeArea padding="none" style={[styles.container, { backgroundColor: themedColors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: themedColors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
            <X size={24} color={themedColors.text} />
          </TouchableOpacity>
          <View style={[styles.timerCircle, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}>
            <TimerIcon size={20} color={themedColors.primary} />
            <Text style={[styles.timerText, { color: themedColors.primary }]}>{formatTime(timer)}</Text>
          </View>
          <TouchableOpacity
            onPress={isTimerRunning ? pauseWorkout : resumeWorkout}
            style={styles.playPauseButton}
          >
            {isTimerRunning ? (
              <Pause size={24} color={themedColors.text} />
            ) : (
              <Play size={24} color={themedColors.primary} fill={themedColors.primary} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.workoutName, { color: themedColors.text }]}>{activeWorkout.name}</Text>
          
          {exercises.map((exercise, exIndex) => (
            <Animated.View key={exercise.id} entering={FadeInUp.delay(exIndex * 100)}>
              <View style={styles.exerciseHeader}>
                <Text style={[styles.exerciseName, { color: themedColors.primary }]}>{exercise.name}</Text>
                <TouchableOpacity onPress={() => {
                  addSet(exercise.id, { 
                    id: Math.random().toString(36).substr(2, 9), 
                    reps: 0, 
                    weight: 0, 
                    completed: false 
                  });
                }}>
                  <Plus size={20} color={themedColors.primary} />
                </TouchableOpacity>
              </View>

              <View style={styles.setsTable}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerText, { width: 40, color: themedColors.textTertiary }]}>Set</Text>
                  <Text style={[styles.headerText, { flex: 1, color: themedColors.textTertiary }]}>Previous</Text>
                  <Text style={[styles.headerText, { width: 70, color: themedColors.textTertiary }]}>kg</Text>
                  <Text style={[styles.headerText, { width: 70, color: themedColors.textTertiary }]}>Reps</Text>
                  <View style={{ width: 40 }} />
                </View>

                {exercise.sets.map((set, setIndex) => (
                  <View key={set.id} style={[styles.setRow, { borderBottomColor: themedColors.border }, set.completed && styles.setRowCompleted]}>
                    <Text style={[styles.setText, { width: 40, color: themedColors.text }]}>{setIndex + 1}</Text>
                    <Text style={[styles.setText, { flex: 1, color: themedColors.textTertiary }]}>60kg x 10</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: themedColors.backgroundSecondary, color: themedColors.text }]}
                      value={set.weight.toString()}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={themedColors.textTertiary}
                      onChangeText={(val) => {
                        const num = parseInt(val, 10);
                        updateSet(exercise.id, setIndex, { weight: isNaN(num) ? 0 : num });
                      }}
                    />
                    <TextInput
                      style={[styles.input, { backgroundColor: themedColors.backgroundSecondary, color: themedColors.text }]}
                      value={set.reps.toString()}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={themedColors.textTertiary}
                      onChangeText={(val) => {
                        const num = parseInt(val, 10);
                        updateSet(exercise.id, setIndex, { reps: isNaN(num) ? 0 : num });
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => updateSet(exercise.id, setIndex, { completed: !set.completed })}
                      style={styles.checkButton}
                    >
                      <CheckCircle2
                        size={24}
                        color={set.completed ? themedColors.success : themedColors.textTertiary}
                      />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </Animated.View>
          ))}
          
          <View style={styles.actionButtonsRow}>
            <Button
              variant="outline"
              onPress={() => {
                addExercise({
                  id: Math.random().toString(36).substr(2, 9),
                  name: 'New Exercise',
                  sets: [{ id: Math.random().toString(36).substr(2, 9), reps: 0, weight: 0, completed: false }]
                });
              }}
              style={styles.addExerciseButton}
              leftIcon={<Plus size={20} color={themedColors.primary} />}
            >
              Add Exercise
            </Button>

            <TouchableOpacity
              style={[styles.restTimerButton, { backgroundColor: themedColors.backgroundSecondary, borderColor: themedColors.border }]}
              onPress={() => setShowRestTimer(true)}
            >
              <Clock size={20} color={themedColors.warning} />
              <Text style={[styles.restTimerButtonText, { color: themedColors.text }]}>Rest Timer</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: themedColors.background, borderTopColor: themedColors.border }]}>
          <Button
            variant="primary"
            onPress={handleFinish}
            style={styles.finishButton}
          >
            Finish Workout
          </Button>
        </View>
      </Container>

      {/* Rest Timer Modal */}
      <Modal
        visible={showRestTimer}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <View style={[styles.modalContainer, { backgroundColor: themedColors.background }]}>
          <RestTimer onClose={() => setShowRestTimer(false)} />
        </View>
      </Modal>
    </KeyboardAvoidingView>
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerCircle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timerText: {
    ...typography.bodyBold,
    color: colors.primary,
    marginLeft: 6,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  playPauseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: spacing.lg,
  },
  workoutName: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.xxl,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  exerciseName: {
    ...typography.h3,
    color: colors.primary,
  },
  setsTable: {
    marginBottom: spacing.xxl,
  },
  tableHeader: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  headerText: {
    ...typography.tiny,
    color: colors.textTertiary,
    textTransform: 'uppercase',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  setRowCompleted: {
    backgroundColor: 'rgba(64, 224, 208, 0.05)',
  },
  setText: {
    ...typography.body,
    color: colors.text,
  },
  input: {
    width: 70,
    height: 36,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 8,
    color: colors.text,
    textAlign: 'center',
    ...typography.body,
    marginRight: spacing.sm,
  },
  checkButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonsRow: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  addExerciseButton: {
  },
  restTimerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.sm,
  },
  restTimerButtonText: {
    ...typography.bodyBold,
  },
  modalContainer: {
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : spacing.xl,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  finishButton: {
    height: 56,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xl,
  },
});
