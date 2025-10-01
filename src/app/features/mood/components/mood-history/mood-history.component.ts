import { Component, Input, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { Chart, ChartDataset, registerables } from 'chart.js';
import { MoodEntry } from '../../models/mood.interface';

Chart.register(...registerables);

@Component({
  selector: 'app-mood-history',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  templateUrl: './mood-history.component.html',
  styleUrls: ['./mood-history.component.css'],
})
export class MoodHistoryComponent implements OnInit {
  @Input() entries: MoodEntry[] = [];
  @ViewChild('moodChart') chartRef!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;

  ngOnInit(): void {
    setTimeout(() => this.initChart(), 100);
  }

  ngOnChanges(): void {
    if (this.chart && this.entries.length > 0) {
      this.updateChart();
    }
  }

  private initChart(): void {
    if (!this.chartRef?.nativeElement) return;

    const ctx = this.chartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const sortedEntries = [...this.entries]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14); // last 14 days

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedEntries.map((entry) => this.formatDate(entry.date)),
        datasets: [
          {
            label: 'Nastrój',
            data: sortedEntries.map((entry) => entry.mood),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: sortedEntries.map((entry) =>
              this.getMoodColor(entry.mood)
            ),
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            min: 1,
            max: 5,
            ticks: {
              stepSize: 1,
              callback: (value) => this.getMoodLabel(value as number),
            },
          },
          x: {
            ticks: {
              maxRotation: 45,
            },
          },
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              title: (context) => {
                const index = context[0].dataIndex;
                const entry = sortedEntries[index];
                return this.formatDate(entry.date);
              },
              label: (context) => {
                const mood = context.parsed.y;
                return `Nastrój: ${this.getMoodLabel(mood)}`;
              },
              afterLabel: (context) => {
                const index = context.dataIndex;
                const entry = sortedEntries[index];
                return entry.note ? `Notatka: ${entry.note}` : '';
              },
            },
          },
        },
      },
    });
  }

  private updateChart(): void {
    if (!this.chart) return;

    const sortedEntries = [...this.entries]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14);

    this.chart.data.labels = sortedEntries.map((entry) =>
      this.formatDate(entry.date)
    );

    const dataset = this.chart.data.datasets[0] as ChartDataset<
      'line',
      number[]
    >;

    dataset.data = sortedEntries.map((entry) => entry.mood);
    dataset.pointBackgroundColor = sortedEntries.map((entry) =>
      this.getMoodColor(entry.mood)
    );

    this.chart.update();
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Dziś';
    } else if (d.toDateString() === yesterday.toDateString()) {
      return 'Wczoraj';
    } else {
      return d.toLocaleDateString('pl-PL', {
        day: '2-digit',
        month: 'short',
      });
    }
  }

  getMoodLabel(mood: number): string {
    const labels: Record<number, string> = {
      1: 'Okropnie',
      2: 'Źle',
      3: 'Normalnie',
      4: 'Dobrze',
      5: 'Świetnie',
    };
    return labels[mood] || '';
  }

  getMoodColor(mood: number): string {
    const colors: Record<number, string> = {
      1: '#ef4444',
      2: '#f97316',
      3: '#eab308',
      4: '#3b82f6',
      5: '#10b981',
    };
    return colors[mood] || '#6b7280';
  }
}
