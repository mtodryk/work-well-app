import { Injectable, signal, computed, effect } from '@angular/core';
import { StorageService } from './storage.service';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly THEME_KEY = 'app-theme';
  private readonly themeSignal = signal<Theme>(this.getInitialTheme());

  readonly currentTheme = this.themeSignal.asReadonly();
  readonly isDark = computed(() => this.currentTheme() === 'dark');

  constructor(private storageService: StorageService) {
    effect(() => {
      this.applyTheme(this.currentTheme());
    });
  }

  private getInitialTheme(): Theme {
    const saved = this.storageService.get<Theme>(this.THEME_KEY);
    if (saved) return saved;

    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;
    return prefersDark ? 'dark' : 'light';
  }

  private applyTheme(theme: Theme): void {
    const htmlElement = document.documentElement;

    if (theme === 'dark') {
      htmlElement.classList.add('dark-theme');
      htmlElement.setAttribute('data-theme', 'dark');
    } else {
      htmlElement.classList.remove('dark-theme');
      htmlElement.setAttribute('data-theme', 'light');
    }

    this.storageService.set(this.THEME_KEY, theme);
  }

  toggleTheme(): void {
    const newTheme: Theme = this.currentTheme() === 'light' ? 'dark' : 'light';
    this.themeSignal.set(newTheme);
  }

  setTheme(theme: Theme): void {
    this.themeSignal.set(theme);
  }
}
