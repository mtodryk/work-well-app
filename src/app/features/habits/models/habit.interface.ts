export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  completed: boolean;
  createdAt: Date;
  completedAt?: Date;
  streak: number;
  category: HabitCategory;
}

export interface HabitStats {
  totalHabits: number;
  completedToday: number;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
}

export enum HabitCategory {
  HEALTH = 'health',
  PRODUCTIVITY = 'productivity',
  WELLNESS = 'wellness',
  SOCIAL = 'social',
  LEARNING = 'learning',
}

export interface CreateHabitDTO {
  name: string;
  description: string;
  icon: string;
  color: string;
  category: HabitCategory;
}
