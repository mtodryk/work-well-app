import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StorageService } from './services/storage.service';
import { ThemeService } from './services/theme.service';
import { NotificationService } from './services/notification.service';

@NgModule({
  imports: [CommonModule],
  providers: [StorageService, ThemeService, NotificationService],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error(
        'CoreModule is already loaded. Import it only once in AppModule.'
      );
    }
  }
}
