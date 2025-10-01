import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MoodLevel } from '../../models/mood.interface';

interface MoodOption {
  value: MoodLevel;
  label: string;
  icon: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-mood-selector',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './mood-selector.component.html',
  styleUrls: ['./mood-selector.component.css'],
})
export class MoodSelectorComponent {
  @Input() selectedMood: MoodLevel | null = null;
  @Output() moodSelected = new EventEmitter<MoodLevel>();

  moodOptions: MoodOption[] = [
    {
      value: MoodLevel.TERRIBLE,
      label: 'Okropnie',
      icon: 'sentiment_very_dissatisfied',
      color: '#ef4444',
      description: 'Bardzo zły dzień',
    },
    {
      value: MoodLevel.BAD,
      label: 'Źle',
      icon: 'sentiment_dissatisfied',
      color: '#f97316',
      description: 'Są problemy',
    },
    {
      value: MoodLevel.NEUTRAL,
      label: 'Normalnie',
      icon: 'sentiment_neutral',
      color: '#eab308',
      description: 'Zwykły dzień',
    },
    {
      value: MoodLevel.GOOD,
      label: 'Dobrze',
      icon: 'sentiment_satisfied',
      color: '#3b82f6',
      description: 'Pozytywny nastrój',
    },
    {
      value: MoodLevel.EXCELLENT,
      label: 'Świetnie',
      icon: 'sentiment_very_satisfied',
      color: '#10b981',
      description: 'Wspaniały dzień!',
    },
  ];

  selectMood(mood: MoodLevel): void {
    this.moodSelected.emit(mood);
  }
}
