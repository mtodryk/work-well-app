import { Injectable, inject } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { StorageService } from '../../../core/services/storage.service';
import {
  Habit,
  CreateHabitDTO,
  HabitCategory,
} from '../models/habit.interface';
import { habitActions, habitState } from '../store/habit.signals';

@Injectable({
  providedIn: 'root',
})
export class HabitService {
  private readonly HABITS_STORAGE_KEY = 'wellbeing-habits';
  private readonly storageService = inject(StorageService);

  loadHabits(): Observable<Habit[]> {
    console.log('HabitService: loadHabits started');
    habitActions.setLoading(true);

    return new Observable((observer) => {
      try {
        console.log('HabitService: getting habits from storage');
        const savedHabits = this.storageService.get<Habit[]>(
          this.HABITS_STORAGE_KEY
        );
        console.log('HabitService: savedHabits', savedHabits);

        const habits = savedHabits || this.getDefaultHabits();
        console.log('HabitService: habits to set', habits);

        habitActions.setHabits(habits);
        habitActions.setLoading(false);

        observer.next(habits);
        observer.complete();
      } catch (error) {
        const errorMessage = 'Failed to load habits';
        console.error('HabitService: error', error);
        habitActions.setError(errorMessage);
        habitActions.setLoading(false);
        observer.error(error);
      }
    });
  }

  createHabit(habitData: CreateHabitDTO): Observable<Habit> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          const newHabit: Habit = {
            id: this.generateId(),
            ...habitData,
            completed: false,
            createdAt: new Date(),
            streak: 0,
          };

          habitActions.addHabit(newHabit);
          this.saveToStorage();

          observer.next(newHabit);
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 300);

      return () => clearTimeout(timeoutId);
    });
  }
  updateHabit(habit: Habit): Observable<Habit> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          habitActions.updateHabit(habit);
          this.saveToStorage();

          observer.next(habit);
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    });
  }

  deleteHabit(habitId: string): Observable<void> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          habitActions.removeHabit(habitId);
          this.saveToStorage();

          observer.next();
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    });
  }

  toggleHabit(habitId: string): Observable<Habit> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          habitActions.toggleHabit(habitId);
          this.saveToStorage();

          const habits =
            this.storageService.get<Habit[]>(this.HABITS_STORAGE_KEY) || [];
          const updatedHabit = habits.find((h) => h.id === habitId);

          if (updatedHabit) {
            observer.next(updatedHabit);
          }
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    });
  }

  private saveToStorage(): void {
    const currentHabits = habitState().habits;
    this.storageService.set(this.HABITS_STORAGE_KEY, currentHabits);
  }

  private getDefaultHabits(): Habit[] {
    return [
      {
        id: '1',
        name: 'Wypij 8 szklanek wody',
        description: 'Utrzymanie nawodnienia w ciągu dnia',
        icon: 'local_drink',
        color: '#3b82f6',
        completed: false,
        createdAt: new Date(),
        streak: 0,
        category: HabitCategory.HEALTH,
      },
      {
        id: '2',
        name: 'Zrób przerwę co 2 godziny',
        description: 'Krótki odpoczynek dla oczu i pleców',
        icon: 'coffee',
        color: '#f59e0b',
        completed: false,
        createdAt: new Date(),
        streak: 0,
        category: HabitCategory.WELLNESS,
      },
      {
        id: '3',
        name: '10 minut medytacji',
        description: 'Poranna praktyka uważności',
        icon: 'psychology',
        color: '#8b5cf6',
        completed: false,
        createdAt: new Date(),
        streak: 0,
        category: HabitCategory.WELLNESS,
      },
      {
        id: '4',
        name: 'Aktywność fizyczna',
        description: '30 minut ćwiczeń lub spaceru',
        icon: 'fitness_center',
        color: '#10b981',
        completed: false,
        createdAt: new Date(),
        streak: 0,
        category: HabitCategory.HEALTH,
      },
      {
        id: '5',
        name: 'Planowanie dnia',
        description: 'Tworzenie listy zadań na dzień',
        icon: 'schedule',
        color: '#ef4444',
        completed: false,
        createdAt: new Date(),
        streak: 0,
        category: HabitCategory.PRODUCTIVITY,
      },
    ];
  }

  private generateId(): string {
    return `habit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
