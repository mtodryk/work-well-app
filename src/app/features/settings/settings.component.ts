import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { ThemeService } from '../../core/services/theme.service';
import { StorageService } from '../../core/services/storage.service';
import { NotificationService } from '../../core/services/notification.service';

interface AppData {
  habits?: any[];
  mood?: any[];
  moodNote?: string;
  theme?: string;
  exportDate: string;
  version: string;
}

interface StorageInfo {
  used: number;
  available: number;
  percentage: number;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatDialogModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressBarModule,
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent {
  private themeService = inject(ThemeService);
  private storageService = inject(StorageService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private notificationService = inject(NotificationService);

  readonly isDark = this.themeService.isDark;
  notificationsEnabled = true;

  toggleTheme(): void {
    this.themeService.toggleTheme();
    const theme = this.isDark() ? 'ciemny' : 'jasny';

    this.notificationService.success(
      'Motyw zmieniony',
      `Ustawiono ${theme} motyw`
    );
  }

  toggleNotifications(): void {
    this.notificationsEnabled = !this.notificationsEnabled;

    if (this.notificationsEnabled) {
      this.notificationService.success(
        'Powiadomienia włączone',
        'Będziesz otrzymywać przypomnienia o nawykach'
      );
    } else {
      this.notificationService.info(
        'Powiadomienia wyłączone',
        'Przypomnienia nie będą już wyświetlane'
      );
    }
  }

  testNotification(): void {
    this.notificationService.info(
      '🎯 Powiadomienie testowe',
      'System powiadomień działa poprawnie!'
    );
  }

  exportData(): void {
    try {
      const data: AppData = {
        habits: this.storageService.get('wellbeing-habits') ?? undefined,
        mood: this.storageService.get('wellbeing-mood-entries') ?? undefined,
        moodNote: this.storageService.get('wellbeing-mood-note') ?? undefined,
        theme: this.storageService.get('app-theme') ?? undefined,
        exportDate: new Date().toISOString(),
        version: '1.0.0',
      };

      // Remove null/undefined values
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value != null)
      );

      const blob = new Blob([JSON.stringify(cleanData, null, 2)], {
        type: 'application/json',
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const today = new Date().toISOString().split('T')[0];

      a.href = url;
      a.download = `workwell-backup-${today}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.notificationService.success(
        'Dane wyeksportowane',
        'Kopia zapasowa została pomyślnie utworzona i pobrana'
      );
    } catch (error) {
      console.error('Export error:', error);
      this.notificationService.error(
        'Błąd eksportu',
        'Nie udało się utworzyć kopii zapasowej'
      );
    }
  }

  importData(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.multiple = false;

    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (!file) return;

      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        this.notificationService.error(
          'Plik jest zbyt duży',
          'Maksymalny rozmiar pliku: 10MB'
        );
        return;
      }

      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          const data = JSON.parse(e.target.result) as AppData;

          if (!this.validateImportData(data)) {
            throw new Error('Nieprawidłowy format pliku');
          }

          // Show confirmation dialog
          const confirmImport = confirm(
            'Import danych zastąpi wszystkie bieżące dane. Czy na pewno chcesz kontynuować?'
          );

          if (!confirmImport) return;

          // Import data with validation
          let importedItems = 0;

          if (data.habits && Array.isArray(data.habits)) {
            this.storageService.set('wellbeing-habits', data.habits);
            importedItems++;
          }

          if (data.mood && Array.isArray(data.mood)) {
            this.storageService.set('wellbeing-mood-entries', data.mood);
            importedItems++;
          }

          if (data.moodNote && typeof data.moodNote === 'string') {
            this.storageService.set('wellbeing-mood-note', data.moodNote);
            importedItems++;
          }

          if (data.theme && typeof data.theme === 'string') {
            this.storageService.set('app-theme', data.theme);
            importedItems++;
          }

          this.notificationService.success(
            'Dane zaimportowane',
            `Przywrócono ${importedItems} kategorii danych. Strona zostanie odświeżona.`
          );

          // Reload page after delay
          setTimeout(() => {
            window.location.reload();
          }, 2000);
        } catch (error) {
          console.error('Import error:', error);
          this.notificationService.error(
            'Błąd importu',
            'Nieprawidłowy format pliku lub uszkodzone dane'
          );
        }
      };

      reader.onerror = () => {
        this.notificationService.error(
          'Błąd odczytu pliku',
          'Nie udało się odczytać wybranego pliku'
        );
      };

      reader.readAsText(file);
    };

    input.click();
  }

  clearHabitsData(): void {
    const confirm = window.confirm(
      'Czy na pewno chcesz usunąć wszystkie dane o nawykach? Tej operacji nie można cofnąć.'
    );

    if (confirm) {
      try {
        this.storageService.remove('wellbeing-habits');
        this.notificationService.success(
          'Dane o nawykach usunięte',
          'Wszystkie nawyki zostały pomyślnie wyczyszczone'
        );
      } catch (error) {
        this.notificationService.error(
          'Błąd czyszczenia',
          'Nie udało się usunąć danych o nawykach'
        );
      }
    }
  }

  clearMoodData(): void {
    const confirm = window.confirm(
      'Czy na pewno chcesz usunąć wszystkie dane o nastroju? Tej operacji nie można cofnąć.'
    );

    if (confirm) {
      try {
        this.storageService.remove('wellbeing-mood-entries');
        this.storageService.remove('wellbeing-mood-note');
        this.notificationService.success(
          'Dane o nastroju usunięte',
          'Cała historia nastrojów została wyczyszczona'
        );
      } catch (error) {
        this.notificationService.error(
          'Błąd czyszczenia',
          'Nie udało się usunąć danych o nastroju'
        );
      }
    }
  }

  clearAllData(): void {
    const confirm = window.confirm(
      '⚠️ UWAGA! Zamierzasz usunąć WSZYSTKIE dane aplikacji.\n\nTej operacji nie można cofnąć. Zaleca się utworzenie kopii zapasowej przed czyszczeniem.\n\nCzy na pewno chcesz kontynuować?'
    );

    if (confirm) {
      const doubleConfirm = window.confirm(
        'Ostatnie ostrzeżenie! Wszystkie dane zostaną bezpowrotnie usunięte. Kontynuować?'
      );

      if (doubleConfirm) {
        try {
          // Clear all application data except theme
          this.storageService.remove('wellbeing-habits');
          this.storageService.remove('wellbeing-mood-entries');
          this.storageService.remove('wellbeing-mood-note');

          this.notificationService.success(
            'Wszystkie dane wyczyszczone',
            'Aplikacja zostanie odświeżona za 3 sekundy'
          );

          // Reload page to reset application state
          setTimeout(() => {
            window.location.reload();
          }, 3000);
        } catch (error) {
          this.notificationService.error(
            'Błąd czyszczenia',
            'Nie udało się wyczyścić wszystkich danych'
          );
        }
      }
    }
  }

  getStorageInfo(): StorageInfo {
    try {
      // Estimate localStorage usage
      let totalSize = 0;

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage[key].length + key.length;
        }
      }

      const sizeInKB = Math.round(totalSize / 1024);
      const maxSize = 10240; // 10MB typical limit
      const percentage = Math.min((sizeInKB / maxSize) * 100, 100);

      return {
        used: sizeInKB,
        available: maxSize - sizeInKB,
        percentage: percentage,
      };
    } catch {
      return { used: 0, available: 10240, percentage: 0 };
    }
  }

  getHabitsCount(): number {
    const habits = this.storageService.get('wellbeing-habits');
    return Array.isArray(habits) ? habits.length : 0;
  }

  getMoodEntriesCount(): number {
    const entries = this.storageService.get('wellbeing-mood-entries');
    return Array.isArray(entries) ? entries.length : 0;
  }

  getMoodNotesCount(): number {
    const note = this.storageService.get('wellbeing-mood-note');
    return typeof note === 'string' ? note.length : 0;
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('pl-PL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  getTotalInteractions(): number {
    // Calculate based on data entries
    const habits = this.getHabitsCount();
    const moods = this.getMoodEntriesCount();
    return habits + moods + (this.getMoodNotesCount() > 0 ? 1 : 0);
  }

  getDaysUsed(): number {
    // Estimate based on mood entries dates
    const entries = this.storageService.get('wellbeing-mood-entries');
    if (!Array.isArray(entries) || entries.length === 0) return 0;

    const dates = new Set(
      entries.map((entry) => new Date(entry.date).toDateString())
    );

    return dates.size;
  }

  getDataEntries(): number {
    return this.getHabitsCount() + this.getMoodEntriesCount();
  }

  showAppDetails(): void {
    this.notificationService.info(
      'WorkWell v1.0.0',
      'Nowoczesna aplikacja Angular do śledzenia zdrowia psychicznego'
    );
  }

  checkForUpdates(): void {
    // Simulate update check
    setTimeout(() => {
      this.notificationService.success(
        'Nie znaleziono aktualizacji',
        'Masz zainstalowaną najnowszą wersję aplikacji'
      );
    }, 1000);
  }

  private validateImportData(data: any): boolean {
    if (!data || typeof data !== 'object') {
      return false;
    }

    // Check if it has at least one expected property
    const expectedProps = [
      'habits',
      'mood',
      'moodNote',
      'theme',
      'exportDate',
      'version',
    ];
    const hasValidProp = expectedProps.some((prop) =>
      data.hasOwnProperty(prop)
    );

    if (!hasValidProp) {
      return false;
    }

    // Validate data types
    if (data.habits && !Array.isArray(data.habits)) return false;
    if (data.mood && !Array.isArray(data.mood)) return false;
    if (data.moodNote && typeof data.moodNote !== 'string') return false;
    if (data.theme && typeof data.theme !== 'string') return false;

    return true;
  }
}
