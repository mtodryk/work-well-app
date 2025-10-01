import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      ),
    title: 'Dashboard - WorkWell',
  },
  {
    path: 'habits',
    loadComponent: () =>
      import('./features/habits/habits.component').then(
        (m) => m.HabitsComponent
      ),
    title: 'Nawyki - WorkWell',
  },
  {
    path: 'mood',
    loadComponent: () =>
      import('./features/mood/mood.component').then((m) => m.MoodComponent),
    title: 'Nastrój - WorkWell',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings.component').then(
        (m) => m.SettingsComponent
      ),
    title: 'Ustawienia - WorkWell',
  },
  {
    path: '**',
    redirectTo: '/dashboard',
  },
];
