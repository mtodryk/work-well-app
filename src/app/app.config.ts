import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import {
  provideRouter,
  withEnabledBlockingInitialNavigation,
  withInMemoryScrolling,
} from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideClientHydration } from '@angular/platform-browser';

// Angular Material
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';

// App imports
import { routes } from './app.routes';
import { CoreModule } from './core/core.module';

export const appConfig: ApplicationConfig = {
  providers: [
    // Router with optimizations
    provideRouter(
      routes,
      // withEnabledBlockingInitialNavigation(), //FIXED
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled',
        anchorScrolling: 'enabled',
      })
    ),

    // HTTP Client with fetch API
    provideHttpClient(withFetch()),

    // Animations for Angular Material
    provideAnimations(),

    // SSR support
    // provideClientHydration(),

    // Angular Material modules
    importProvidersFrom(MatSnackBarModule, MatDialogModule, CoreModule),
  ],
};
