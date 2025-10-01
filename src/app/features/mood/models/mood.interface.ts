export interface MoodEntry {
  id: string;
  date: Date;
  mood: MoodLevel;
  note?: string;
  factors?: MoodFactor[];
  createdAt: Date;
}

export enum MoodLevel {
  TERRIBLE = 1,
  BAD = 2,
  NEUTRAL = 3,
  GOOD = 4,
  EXCELLENT = 5,
}

export interface MoodFactor {
  id: string;
  name: string;
  category: FactorCategory;
  impact: 'positive' | 'negative' | 'neutral';
}

export enum FactorCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  HEALTH = 'health',
  SOCIAL = 'social',
  ENVIRONMENT = 'environment',
}

export interface MoodStats {
  averageMood: number;
  moodTrend: 'improving' | 'declining' | 'stable';
  bestDay: MoodEntry | null;
  worstDay: MoodEntry | null;
  totalEntries: number;
}
