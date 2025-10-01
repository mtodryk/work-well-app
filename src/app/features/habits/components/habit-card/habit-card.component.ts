import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Habit } from '../../models/habit.interface';

@Component({
  selector: 'app-habit-card',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './habit-card.component.html',
  styleUrls: ['./habit-card.component.css'],
})
export class HabitCardComponent {
  @Input() habit!: Habit;
  @Output() onToggle = new EventEmitter<string>();
  @Output() onEdit = new EventEmitter<Habit>();
  @Output() onDelete = new EventEmitter<string>();

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      health: 'Zdrowie',
      productivity: 'Produktywność',
      wellness: 'Dobrostan',
      social: 'Relacje',
      learning: 'Nauka',
    };
    return labels[category] || category;
  }
}
