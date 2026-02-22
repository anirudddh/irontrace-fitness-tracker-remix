import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WorkoutSet {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
}

interface Exercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

interface WorkoutSession {
  id: string;
  name: string;
  date: string;
  duration: number; // in seconds
  exercises: Exercise[];
  caloriesBurned: number;
}

interface WeightEntry {
  id: string;
  weight: number; // in kg
  date: string; // ISO string
}

interface UserStats {
  gender: 'male' | 'female' | null;
  birthday: string | null;
  height: number | null; // in cm
  weight: number | null; // in kg
  activityLevel: number | null; // 0-7+
}

interface AppState {
  // Appearance
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;

  // Onboarding
  hasCompletedOnboarding: boolean;
  userStats: UserStats;
  setUserStats: (stats: Partial<UserStats>) => void;
  setHasCompletedOnboarding: (value: boolean) => void;

  // Workout
  activeWorkout: WorkoutSession | null;
  isTimerRunning: boolean;
  startWorkout: (name: string) => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  finishWorkout: () => void;
  addExercise: (exercise: Exercise) => void;
  addSet: (exerciseId: string, set: WorkoutSet) => void;
  updateSet: (exerciseId: string, setIndex: number, set: Partial<WorkoutSet>) => void;
  
  // Water
  waterIntake: number; // in ml
  addWater: (amount: number) => void;
  resetWater: () => void;

  // Weight Log
  weightLog: WeightEntry[];
  logWeight: (weight: number) => void;
  deleteWeightEntry: (id: string) => void;

  // Rest Timer
  restTimerDuration: number; // default rest duration in seconds
  setRestTimerDuration: (seconds: number) => void;

  // History
  workoutHistory: WorkoutSession[];
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      setTheme: (theme) => set({ theme }),

      hasCompletedOnboarding: false,
      userStats: {
        gender: null,
        birthday: null,
        height: null,
        weight: null,
        activityLevel: null,
      },
      setUserStats: (stats) =>
        set((state) => ({ userStats: { ...state.userStats, ...stats } })),
      setHasCompletedOnboarding: (value) => set({ hasCompletedOnboarding: value }),

      activeWorkout: null,
      isTimerRunning: false,
      startWorkout: (name) =>
        set({
          activeWorkout: {
            id: Math.random().toString(36).substr(2, 9),
            name,
            date: new Date().toISOString(),
            duration: 0,
            exercises: [],
            caloriesBurned: 0,
          },
          isTimerRunning: true,
        }),
      pauseWorkout: () => set({ isTimerRunning: false }),
      resumeWorkout: () => set({ isTimerRunning: true }),
      finishWorkout: () =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            workoutHistory: [state.activeWorkout, ...state.workoutHistory],
            activeWorkout: null,
            isTimerRunning: false,
          };
        }),
      addExercise: (exercise) =>
        set((state) => ({
          activeWorkout: state.activeWorkout
            ? {
                ...state.activeWorkout,
                exercises: [...state.activeWorkout.exercises, exercise],
              }
            : null,
        })),
      addSet: (exerciseId, newSet) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const exercises = state.activeWorkout.exercises.map((ex) => {
            if (ex.id === exerciseId) {
              return { ...ex, sets: [...ex.sets, newSet] };
            }
            return ex;
          });
          return { activeWorkout: { ...state.activeWorkout, exercises } };
        }),
      updateSet: (exerciseId, setIndex, updatedSet) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const exercises = state.activeWorkout.exercises.map((ex) => {
            if (ex.id === exerciseId) {
              const sets = [...ex.sets];
              sets[setIndex] = { ...sets[setIndex], ...updatedSet };
              return { ...ex, sets };
            }
            return ex;
          });
          return { activeWorkout: { ...state.activeWorkout, exercises } };
        }),

      waterIntake: 0,
      addWater: (amount) => set((state) => ({ waterIntake: state.waterIntake + amount })),
      resetWater: () => set({ waterIntake: 0 }),

      weightLog: [],
      logWeight: (weight) =>
        set((state) => ({
          weightLog: [
            {
              id: Math.random().toString(36).substr(2, 9),
              weight,
              date: new Date().toISOString(),
            },
            ...state.weightLog,
          ],
          userStats: { ...state.userStats, weight },
        })),
      deleteWeightEntry: (id) =>
        set((state) => ({
          weightLog: state.weightLog.filter((entry) => entry.id !== id),
        })),

      restTimerDuration: 60,
      setRestTimerDuration: (seconds) => set({ restTimerDuration: seconds }),

      workoutHistory: [],
    }),
    {
      name: 'irontrace-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
