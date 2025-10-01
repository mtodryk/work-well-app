import { computed, signal } from '@angular/core';
import { MoodEntry, MoodStats, MoodLevel } from '../models/mood.interface';

export interface MoodState {
  entries: MoodEntry[];
  todayEntry: MoodEntry | null;
  loading: boolean;
  error: string | null;
  selectedEntry: MoodEntry | null;
}

const initialState: MoodState = {
  entries: [],
  todayEntry: null,
  loading: false,
  error: null,
  selectedEntry: null,
};

// State signals
export const moodState = signal<MoodState>(initialState);

// Selectors
export const moodEntries = computed(() => moodState().entries);
export const todayMoodEntry = computed(() => moodState().todayEntry);
export const loading = computed(() => moodState().loading);
export const error = computed(() => moodState().error);
export const selectedEntry = computed(() => moodState().selectedEntry);

// Derived data
export const recentEntries = computed(() =>
  moodEntries()
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 7)
);

export const moodStats = computed((): MoodStats => {
  const entries = moodEntries();

  if (entries.length === 0) {
    return {
      averageMood: 0,
      moodTrend: 'stable',
      bestDay: null,
      worstDay: null,
      totalEntries: 0,
    };
  }

  const averageMood =
    entries.reduce((sum, entry) => sum + entry.mood, 0) / entries.length;

  const sortedByMood = [...entries].sort((a, b) => b.mood - a.mood);
  const bestDay = sortedByMood[0];
  const worstDay = sortedByMood[sortedByMood.length - 1];

  const recent = entries.slice(-3);
  const previous = entries.slice(-6, -3);

  let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
  if (recent.length >= 2 && previous.length >= 2) {
    const recentAvg =
      recent.reduce((sum, e) => sum + e.mood, 0) / recent.length;
    const previousAvg =
      previous.reduce((sum, e) => sum + e.mood, 0) / previous.length;

    if (recentAvg > previousAvg + 0.3) moodTrend = 'improving';
    else if (recentAvg < previousAvg - 0.3) moodTrend = 'declining';
  }

  return {
    averageMood: Math.round(averageMood * 10) / 10,
    moodTrend,
    bestDay,
    worstDay,
    totalEntries: entries.length,
  };
});

// Actions
export const moodActions = {
  setLoading: (loading: boolean) => {
    moodState.update((state) => ({ ...state, loading }));
  },

  setError: (error: string | null) => {
    moodState.update((state) => ({ ...state, error }));
  },

  setEntries: (entries: MoodEntry[]) => {
    moodState.update((state) => ({
      ...state,
      entries,
      loading: false,
      error: null,
    }));
  },

  addEntry: (entry: MoodEntry) => {
    moodState.update((state) => ({
      ...state,
      entries: [...state.entries, entry],
      todayEntry: isToday(entry.date) ? entry : state.todayEntry,
    }));
  },

  updateEntry: (updatedEntry: MoodEntry) => {
    moodState.update((state) => ({
      ...state,
      entries: state.entries.map((entry) =>
        entry.id === updatedEntry.id ? updatedEntry : entry
      ),
      todayEntry:
        state.todayEntry?.id === updatedEntry.id
          ? updatedEntry
          : state.todayEntry,
    }));
  },

  setTodayEntry: (entry: MoodEntry | null) => {
    moodState.update((state) => ({ ...state, todayEntry: entry }));
  },

  selectEntry: (entry: MoodEntry | null) => {
    moodState.update((state) => ({ ...state, selectedEntry: entry }));
  },

  moodEntries: (): MoodEntry[] => moodState().entries,
};

function isToday(date: Date): boolean {
  const today = new Date();
  const compareDate = new Date(date);
  return compareDate.toDateString() === today.toDateString();
}
