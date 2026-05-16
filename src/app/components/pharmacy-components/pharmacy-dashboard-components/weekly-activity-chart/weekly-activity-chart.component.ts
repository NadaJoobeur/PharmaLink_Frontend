import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnChanges,
  ViewChild,
  computed,
  input
} from '@angular/core';

export interface DayStats {
  day: string;
  recuperees: number;
  expireesAnnulees: number;
}

@Component({
  selector: 'app-weekly-activity-chart',
  standalone: true,
  templateUrl: './weekly-activity-chart.component.html',
  styleUrl: './weekly-activity-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeeklyActivityChartComponent implements AfterViewInit, OnChanges {
  @ViewChild('barCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly stats = input.required<DayStats[]>();

  private chart: any = null;

  readonly weekTotal = computed(() =>
    this.stats().reduce((sum, day) => sum + day.recuperees + day.expireesAnnulees, 0)
  );

  readonly weekRetrieved = computed(() =>
    this.stats().reduce((sum, day) => sum + day.recuperees, 0)
  );

  readonly weekLost = computed(() =>
    this.stats().reduce((sum, day) => sum + day.expireesAnnulees, 0)
  );

  readonly weekRate = computed(() => {
    const total = this.weekTotal();
    return total > 0 ? Math.round((this.weekRetrieved() / total) * 100) : 0;
  });

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(): void {
    if (this.chart) {
      this.updateChart();
    }
  }

  private renderChart(): void {
    const Chart = (window as any).Chart;
    if (Chart) {
      this.buildChart();
      return;
    }

    const existing = document.getElementById('chartjs-cdn') as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener('load', () => this.buildChart(), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'chartjs-cdn';
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
    script.onload = () => this.buildChart();
    document.head.appendChild(script);
  }

  private buildChart(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const Chart = (window as any).Chart;
    if (!Chart) return;

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.stats().map((day) => day.day),
        datasets: [
          {
            label: 'Récupérées',
            data: this.stats().map((day) => day.recuperees),
            backgroundColor: '#10B981',
            borderSkipped: false,
            borderRadius: 3,
            stack: 'weekly'
          },
          {
            label: 'Expirées + annulées',
            data: this.stats().map((day) => day.expireesAnnulees),
            backgroundColor: '#F87171',
            borderSkipped: false,
            borderRadius: 3,
            stack: 'weekly'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 350
        },
        barPercentage: 0.28,
        categoryPercentage: 0.56,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#ffffff',
            borderColor: '#e5e7eb',
            borderWidth: 1,
            titleColor: '#111827',
            bodyColor: '#4b5563',
            titleFont: { size: 11, weight: '600' },
            bodyFont: { size: 11 },
            padding: 9,
            displayColors: false,
            callbacks: {
              title: (items: any[]) => items[0]?.label ?? '',
              label: (ctx: any) => `${ctx.dataset.label} : ${ctx.parsed.y}`
            }
          }
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            border: { display: false },
            ticks: {
              font: { size: 10, weight: '500' },
              color: '#94a3b8'
            }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            grid: {
              color: '#eef2f7',
              drawTicks: false,
              lineWidth: 0.8
            },
            border: { display: false },
            ticks: {
              font: { size: 10 },
              color: '#94a3b8',
              maxTicksLimit: 5
            }
          }
        }
      }
    });
  }

  private updateChart(): void {
    if (!this.chart) return;

    this.chart.data.labels = this.stats().map((day) => day.day);
    this.chart.data.datasets[0].data = this.stats().map((day) => day.recuperees);
    this.chart.data.datasets[1].data = this.stats().map((day) => day.expireesAnnulees);
    this.chart.update();
  }
}

