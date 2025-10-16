import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil, forkJoin, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { habits, habitStats } from '../habits/store/habit.signals';
import { moodStats, recentEntries } from '../mood/store/mood.signals';
import { HabitService } from '../habits/services/habit.service';
import { MoodService } from '../mood/services/mood.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  Math = Math;

  private habitService = inject(HabitService);
  private moodService = inject(MoodService);
  private destroy$ = new Subject<void>();

  readonly habits = habits;
  readonly habitStats = habitStats;
  readonly moodStats = moodStats;
  readonly recentMoodEntries = recentEntries;

  readonly wellnessScore = computed(() => {
    const habitScore = this.habitStats()?.completionRate ?? 0;
    const moodScore = (this.moodStats()?.averageMood ?? 0) * 20;
    const score = Math.round((habitScore + moodScore) / 2);
    console.log('Wellness score computed:', score, { habitScore, moodScore });
    return score;
  });

  readonly streakDays = computed(() => {
    const days = [];
    const currentStreak = this.habitStats()?.currentStreak ?? 0;

    for (let i = 0; i < 7; i++) {
      days.push({
        completed: i < currentStreak,
      });
    }
    return days;
  });

  readonly topHabits = computed(() => this.habits().slice(0, 5));

  readonly recentMoods = computed(() => this.recentMoodEntries().slice(0, 7));

  ngOnInit(): void {
    this.loadDashboardData();
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  private loadDashboardData(): void {
    forkJoin({
      habits: this.habitService.loadHabits(),
      moods: this.moodService.loadEntries(),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('Dashboard data loaded:', data);
        },
        error: (error) => {
          console.error('Error loading dashboard data:', error);
        },
      });
  }

  getCompletedHabitsToday(): number {
    return this.habitStats()?.completedToday ?? 0;
  }

  getTotalHabits(): number {
    return this.habitStats()?.totalHabits ?? 0;
  }

  getTopHabits() {
    return this.topHabits();
  }

  getRecentMoodEntries() {
    return this.recentMoods();
  }

  formatMoodDate(date: Date): string {
    const d = new Date(date);
    return d.toLocaleDateString('pl-PL', { weekday: 'short' });
  }

  getMoodColor(mood: number): string {
    const colors: Record<number, string> = {
      1: '#ef4444',
      2: '#f97316',
      3: '#eab308',
      4: '#3b82f6',
      5: '#10b981',
    };
    return colors[mood] || '#6b7280';
  }

  getMoodEmoji(mood: number): string {
    const emojis: Record<number, string> = {
      1: '😢',
      2: '😔',
      3: '😐',
      4: '😊',
      5: '🤩',
    };
    return emojis[mood] || '😐';
  }

  getMoodTrendClass(): string {
    return this.moodStats()?.moodTrend ?? 'stable';
  }

  getMoodTrendIcon(): string {
    const trend = this.moodStats()?.moodTrend ?? 'stable';
    switch (trend) {
      case 'improving':
        return 'trending_up';
      case 'declining':
        return 'trending_down';
      default:
        return 'trending_flat';
    }
  }

  getMoodTrendLabel(): string {
    const trend = this.moodStats()?.moodTrend ?? 'stable';
    switch (trend) {
      case 'improving':
        return 'Poprawia się';
      case 'declining':
        return 'Pogarsza się';
      default:
        return 'Stabilny';
    }
  }

  getStreakDays() {
    return this.streakDays();
  }

  getWellnessScore(): number {
    return this.wellnessScore();
  }

  getMotivationalMessage(): string {
    const score = this.wellnessScore();

    if (score >= 80) return 'Świetna robota! Jesteś na dobrej drodze! 🌟';
    if (score >= 60) return 'Dobre wyniki! Tak trzymaj! 💪';
    if (score >= 40) return 'Jest postęp! Każdy krok się liczy! 🎯';
    return 'Zacznij od małych rzeczy - każdy nawyk ma znaczenie! 🌱';
  }

  getMotivationalSubtitle(): string {
    const completedToday = this.habitStats()?.completedToday ?? 0;
    const totalHabits = this.habitStats()?.totalHabits ?? 0;

    if (completedToday === totalHabits && totalHabits > 0) {
      return 'Wszystkie nawyki wykonane na dziś! Brawo Ty!';
    }

    if (completedToday > 0) {
      return `Wykonano ${completedToday} z ${totalHabits} nawyków. Zostało już niewiele!`;
    }

    return 'Zacznij dzień od wykonania jednego małego nawyku!';
  }
}
