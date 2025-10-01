import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { HabitCardComponent } from './components/habit-card/habit-card.component';
import { HabitFormComponent } from './components/habit-form/habit-form.component';
import { HabitService } from './services/habit.service';
import { habits, loading, error, habitStats } from './store/habit.signals';
import { Habit, CreateHabitDTO } from './models/habit.interface';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    HabitCardComponent,
    HabitFormComponent,
  ],
  templateUrl: './habits.component.html',
  styleUrls: ['./habits.component.css'],
})
export class HabitsComponent implements OnInit, OnDestroy {
  private habitService = inject(HabitService);
  private snackBar = inject(MatSnackBar);
  private destroy$ = new Subject<void>();

  // Signals
  readonly habits = habits;
  readonly loading = loading;
  readonly error = error;
  readonly habitStats = habitStats;

  // Local component state
  readonly showForm = signal(false);
  readonly isSubmitting = signal(false);

  ngOnInit(): void {
    this.loadHabits();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  editHabit(habit: Habit): void {
    // TODO: Implement edit functionality
    console.log('Edit habit:', habit);
  }
  trackByHabitId(index: number, habit: Habit): string {
    return habit.id;
  }
  loadHabits(): void {
    this.habitService
      .loadHabits()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Habits are automatically updated in the store
        },
        error: (error) => {
          this.snackBar.open('Błąd podczas ładowania nawyków', 'Zamknij', {
            duration: 5000,
          });
        },
      });
  }

  toggleHabit(habitId: string): void {
    this.habitService
      .toggleHabit(habitId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        error: (error) => {
          this.snackBar.open('Błąd podczas aktualizacji nawyku', 'Zamknij', {
            duration: 3000,
          });
        },
      });
  }

  deleteHabit(habitId: string): void {
    this.habitService
      .deleteHabit(habitId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Nawyk został usunięty', 'OK', {
            duration: 2000,
          });
        },
        error: (error) => {
          this.snackBar.open('Błąd podczas usuwania nawyku', 'Zamknij', {
            duration: 3000,
          });
        },
      });
  }

  createHabit(habitData: any): void {
    this.isSubmitting.set(true);

    this.habitService
      .createHabit(habitData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showForm.set(false);
          this.isSubmitting.set(false);
          this.snackBar.open('Nawyk został dodany', 'OK', {
            duration: 2000,
          });
        },
        error: (error) => {
          this.isSubmitting.set(false);
          this.snackBar.open('Błąd podczas tworzenia nawyku', 'Zamknij', {
            duration: 3000,
          });
        },
      });
  }

  updateHabit(habit: any): void {
    this.habitService
      .updateHabit(habit)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Nawyk został zaktualizowany', 'OK', {
            duration: 2000,
          });
        },
        error: (error) => {
          this.snackBar.open('Błąd podczas aktualizacji nawyku', 'Zamknij', {
            duration: 3000,
          });
        },
      });
  }
}
