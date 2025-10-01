import { computed, signal } from '@angular/core';
import { Habit, HabitStats } from '../models/habit.interface';

export interface HabitState {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  selectedHabit: Habit | null;
}

const initialState: HabitState = {
  habits: [],
  loading: false,
  error: null,
  selectedHabit: null,
};

// State signals
export const habitState = signal<HabitState>(initialState);

// Selectors
export const habits = computed(() => habitState().habits);
export const loading = computed(() => habitState().loading);
export const error = computed(() => habitState().error);
export const selectedHabit = computed(() => habitState().selectedHabit);

// Derived data
export const completedHabits = computed(() =>
  habits().filter((habit) => habit.completed)
);

export const pendingHabits = computed(() =>
  habits().filter((habit) => !habit.completed)
);

export const habitStats = computed((): HabitStats => {
  const allHabits = habits();
  const completed = completedHabits();

  return {
    totalHabits: allHabits.length,
    completedToday: completed.length,
    completionRate:
      allHabits.length > 0
        ? Math.round((completed.length / allHabits.length) * 100)
        : 0,
    currentStreak: calculateCurrentStreak(allHabits),
    longestStreak: calculateLongestStreak(allHabits),
  };
});

function calculateCurrentStreak(habits: Habit[]): number {
  return habits.reduce((max, habit) => Math.max(max, habit.streak), 0);
}

function calculateLongestStreak(habits: Habit[]): number {
  return habits.reduce((max, habit) => Math.max(max, habit.streak), 0);
}

// Actions
export const habitActions = {
  setLoading: (loading: boolean) => {
    habitState.update((state) => ({ ...state, loading }));
  },

  setError: (error: string | null) => {
    habitState.update((state) => ({ ...state, error }));
  },

  setHabits: (habits: Habit[]) => {
    habitState.update((state) => ({
      ...state,
      habits,
      loading: false,
      error: null,
    }));
  },

  addHabit: (habit: Habit) => {
    habitState.update((state) => ({
      ...state,
      habits: [...state.habits, habit],
    }));
  },

  updateHabit: (updatedHabit: Habit) => {
    habitState.update((state) => ({
      ...state,
      habits: state.habits.map((habit) =>
        habit.id === updatedHabit.id ? updatedHabit : habit
      ),
    }));
  },

  removeHabit: (habitId: string) => {
    habitState.update((state) => ({
      ...state,
      habits: state.habits.filter((habit) => habit.id !== habitId),
    }));
  },

  toggleHabit: (habitId: string) => {
    habitState.update((state) => ({
      ...state,
      habits: state.habits.map((habit) => {
        if (habit.id === habitId) {
          const isCompleting = !habit.completed;
          return {
            ...habit,
            completed: isCompleting,
            completedAt: isCompleting ? new Date() : undefined,
            streak: isCompleting
              ? habit.streak + 1
              : Math.max(0, habit.streak - 1),
          };
        }
        return habit;
      }),
    }));
  },

  selectHabit: (habit: Habit | null) => {
    habitState.update((state) => ({ ...state, selectedHabit: habit }));
  },
};
