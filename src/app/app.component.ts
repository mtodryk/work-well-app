import { Component, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';

// Layout components
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';

// Services
import { ThemeService } from './core/services/theme.service';
import { NotificationService } from './core/services/notification.service';
import { NotificationsComponent } from './shared/components/notifications/notifications.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    NotificationsComponent,
  ],
  templateUrl: `./app.component.html`,
  styleUrls: [`./app.component.css`],
})
export class AppComponent implements OnInit {
  title = 'WorkWell - Zdrowie psychiczne w pracy';
  isNavigating = false;

  private router = inject(Router);
  private themeService = inject(ThemeService);
  private notificationService = inject(NotificationService);

  // Theme signal
  readonly isDarkTheme = this.themeService.isDark;

  constructor() {
    // React to theme changes
    effect(() => {
      const isDark = this.isDarkTheme();
      console.log('Theme changed to:', isDark ? 'dark' : 'light');
    });
  }

  ngOnInit(): void {
    this.setupNavigationLoader();
    this.setupGlobalErrorHandling();
  }

  private setupNavigationLoader(): void {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.isNavigating = false;
        // Scroll to top on route change
        window.scrollTo(0, 0);
      });

    // Show loading on navigation start
    this.router.events.subscribe((event) => {
      if (event.constructor.name === 'NavigationStart') {
        this.isNavigating = true;
      }
    });
  }

  private setupGlobalErrorHandling(): void {
    // Global error handler could be implemented here
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      this.notificationService.error(
        'Wystąpił błąd',
        'Proszę odświeżyć stronę'
      );
    });
  }
}
