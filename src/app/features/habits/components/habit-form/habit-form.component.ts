import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { CreateHabitDTO, HabitCategory } from '../../models/habit.interface';

@Component({
  selector: 'app-habit-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
  templateUrl: './habit-form.component.html',
  styleUrls: ['./habit-form.component.css'],
})
export class HabitFormComponent implements OnInit {
  @Input() isEditing = false;
  @Input() isSubmitting = false;
  @Output() onSubmit = new EventEmitter<CreateHabitDTO>();
  @Output() onCancel = new EventEmitter<void>();

  habitForm!: FormGroup;

  categories = [
    { value: HabitCategory.HEALTH, label: 'Zdrowie', icon: 'favorite' },
    {
      value: HabitCategory.PRODUCTIVITY,
      label: 'Produktywność',
      icon: 'work',
    },
    { value: HabitCategory.WELLNESS, label: 'Dobrostan', icon: 'spa' },
    { value: HabitCategory.SOCIAL, label: 'Relacje', icon: 'people' },
    { value: HabitCategory.LEARNING, label: 'Nauka', icon: 'school' },
  ];

  icons = [
    { value: 'local_drink', label: 'Woda' },
    { value: 'coffee', label: 'Kawa' },
    { value: 'psychology', label: 'Medytacja' },
    { value: 'fitness_center', label: 'Sport' },
    { value: 'schedule', label: 'Planowanie' },
    { value: 'book', label: 'Czytanie' },
    { value: 'phone', label: 'Połączenia' },
    { value: 'email', label: 'Email' },
    { value: 'star', label: 'Cel' },
  ];

  colors = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#06b6d4',
    '#84cc16',
    '#f97316',
    '#ec4899',
    '#6366f1',
    '#14b8a6',
    '#a3a3a3',
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.habitForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      category: [HabitCategory.HEALTH, Validators.required],
      icon: ['star', Validators.required],
      color: ['#3b82f6', Validators.required],
    });
  }

  selectColor(color: string): void {
    this.habitForm.patchValue({ color });
  }

  submitForm(): void {
    if (this.habitForm.valid) {
      this.onSubmit.emit(this.habitForm.value as CreateHabitDTO);
    }
  }
}
