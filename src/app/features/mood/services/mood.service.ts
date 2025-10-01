import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { StorageService } from '../../../core/services/storage.service';
import { MoodEntry, MoodLevel } from '../models/mood.interface';
import { moodActions } from '../store/mood.signals';

@Injectable({
  providedIn: 'root',
})
export class MoodService {
  private readonly MOOD_STORAGE_KEY = 'wellbeing-mood-entries';
  private readonly MOOD_NOTE_KEY = 'wellbeing-mood-note';
  private readonly storageService = inject(StorageService);

  loadEntries(): Observable<MoodEntry[]> {
    moodActions.setLoading(true);

    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          const savedEntries = this.storageService.get<MoodEntry[]>(
            this.MOOD_STORAGE_KEY
          );
          const entries = savedEntries || this.getDefaultEntries();

          const today = new Date();
          const todayEntry = entries.find(
            (entry) =>
              new Date(entry.date).toDateString() === today.toDateString()
          );

          moodActions.setEntries(entries);
          if (todayEntry) {
            moodActions.setTodayEntry(todayEntry);
          }

          observer.next(entries);
          observer.complete();
        } catch (error) {
          const errorMessage = 'Failed to load mood entries';
          moodActions.setError(errorMessage);
          observer.error(error);
        } finally {
          moodActions.setLoading(false);
        }
      }, 300);

      return () => {
        clearTimeout(timeoutId);
      };
    });
  }

  addEntry(mood: MoodLevel, note?: string): Observable<MoodEntry> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          const newEntry: MoodEntry = {
            id: this.generateId(),
            date: new Date(),
            mood,
            note,
            createdAt: new Date(),
          };

          moodActions.addEntry(newEntry);
          this.saveToStorage();

          observer.next(newEntry);
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    });
  }

  updateEntry(entry: MoodEntry): Observable<MoodEntry> {
    return new Observable((observer) => {
      const timeoutId = setTimeout(() => {
        try {
          moodActions.updateEntry(entry);
          this.saveToStorage();

          observer.next(entry);
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 200);

      return () => clearTimeout(timeoutId);
    });
  }

  getTodayMoodNote(): string {
    return this.storageService.get<string>(this.MOOD_NOTE_KEY) || '';
  }

  saveMoodNote(note: string): Observable<void> {
    return new Observable((observer) => {
      setTimeout(() => {
        try {
          this.storageService.set(this.MOOD_NOTE_KEY, note);
          observer.next();
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      }, 100);
    });
  }

  private saveToStorage(): void {
    const currentEntries = moodActions.moodEntries();
    this.storageService.set(this.MOOD_STORAGE_KEY, currentEntries);
  }

  private getDefaultEntries(): MoodEntry[] {
    const entries: MoodEntry[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const moodValues = [3, 4, 2, 5, 3, 4, 4];
      const mood = moodValues[6 - i] as MoodLevel;

      entries.push({
        id: this.generateId(),
        date,
        mood,
        note: i === 0 ? 'Dzisiaj czuję się dobrze!' : undefined,
        createdAt: date,
      });
    }

    return entries;
  }

  private generateId(): string {
    return `mood-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
