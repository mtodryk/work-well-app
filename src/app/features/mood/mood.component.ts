import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';

import { MoodSelectorComponent } from './components/mood-selector/mood-selector.component';
import { MoodHistoryComponent } from './components/mood-history/mood-history.component';
import { MoodService } from './services/mood.service';
import {
  moodEntries,
  todayMoodEntry,
  loading,
  error,
  moodStats,
} from './store/mood.signals';
import { MoodLevel } from './models/mood.interface';

@Component({
  selector: 'app-mood',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MoodSelectorComponent,
    MoodHistoryComponent,
  ],
  templateUrl: './mood.component.html',
  styleUrls: ['./mood.component.css'],
})
export class MoodComponent implements OnInit, OnDestroy {
  private moodService = inject(MoodService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  // Signals
  readonly moodEntries = moodEntries;
  readonly todayMoodEntry = todayMoodEntry;
  readonly loading = loading;
  readonly error = error;
  readonly moodStats = moodStats;

  // Local state
  readonly selectedMood = signal<MoodLevel | null>(null);
  readonly isSubmittingNote = signal(false);

  noteForm: FormGroup;

  constructor() {
    this.noteForm = this.fb.group({
      note: [this.moodService.getTodayMoodNote()],
    });
  }

  ngOnInit(): void {
    this.loadMoodEntries();

    const todayEntry = this.todayMoodEntry();
    if (todayEntry) {
      this.selectedMood.set(todayEntry.mood);
    }
  }

  ngOnDestroy(): void {
    console.log('MoodComponent destroyed');
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadMoodEntries(): void {
    this.moodService
      .loadEntries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Data is automatically updated in the store
        },
        error: (error) => {
          this.snackBar.open(
            'Błąd podczas ładowania danych nastroju',
            'Zamknij',
            {
              duration: 5000,
            }
          );
        },
      });
  }

  onMoodSelected(mood: MoodLevel): void {
    this.selectedMood.set(mood);

    const note = this.noteForm.get('note')?.value || '';

    this.moodService.addEntry(mood, note).subscribe({
      next: (entry) => {
        this.snackBar.open('Nastrój zapisany!', 'Zamknij', {
          duration: 3000,
        });
      },
      error: () => {
        this.snackBar.open('Błąd podczas zapisywania nastroju', 'Zamknij', {
          duration: 5000,
        });
      },
    });
  }

  saveMoodNote(): void {
    const note = this.noteForm.get('note')?.value || '';
    this.isSubmittingNote.set(true);

    this.moodService.saveMoodNote(note).subscribe({
      next: () => {
        this.isSubmittingNote.set(false);
        this.snackBar.open('Notatka zapisana!', 'Zamknij', {
          duration: 2000,
        });
      },
      error: () => {
        this.isSubmittingNote.set(false);
        this.snackBar.open('Błąd podczas zapisywania notatki', 'Zamknij', {
          duration: 5000,
        });
      },
    });
  }

  getTrendClass(): string {
    const trend = this.moodStats().moodTrend;
    return trend; // 'improving', 'declining', or 'stable'
  }

  getTrendIcon(): string {
    const trend = this.moodStats().moodTrend;
    switch (trend) {
      case 'improving':
        return '📈';
      case 'declining':
        return '📉';
      default:
        return '📊';
    }
  }

  getTrendLabel(): string {
    const trend = this.moodStats().moodTrend;
    switch (trend) {
      case 'improving':
        return 'Poprawia się';
      case 'declining':
        return 'Pogarsza się';
      default:
        return 'Stabilny';
    }
  }

  getBestDayIcon(): string {
    const bestDay = this.moodStats().bestDay;
    if (!bestDay) return '😊';

    switch (bestDay.mood) {
      case 5:
        return '🤩';
      case 4:
        return '😊';
      case 3:
        return '😐';
      case 2:
        return '😔';
      default:
        return '😢';
    }
  }

  getBestDayLabel(): string {
    const bestDay = this.moodStats().bestDay;
    if (!bestDay) return '-';

    const date = new Date(bestDay.date);
    return date.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: 'short',
    });
  }
}
