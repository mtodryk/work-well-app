import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { HabitsComponent } from './habits.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([
      {
        path: '',
        component: HabitsComponent,
      },
    ]),
    HabitsComponent,
  ],
})
export class HabitsModule {}
