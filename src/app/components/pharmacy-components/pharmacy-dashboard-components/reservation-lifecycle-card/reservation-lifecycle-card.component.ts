import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnChanges,
  ViewChild,
  computed,
  input,
  output,
  signal
} from '@angular/core';

export interface LifecycleSlice {
  name: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-reservation-lifecycle-card',
  standalone: true,
  templateUrl: './reservation-lifecycle-card.component.html',
  styleUrl: './reservation-lifecycle-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservationLifecycleCardComponent implements AfterViewInit, OnChanges {
  @ViewChild('donutCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('dateInput') dateInputRef!: ElementRef<HTMLInputElement>;

  readonly slices = input.required<LifecycleSlice[]>();
  readonly total = input<number>(0);
  readonly title = input<string>('Activite de la journee');
  readonly subtitle = input<string>('Repartition des mouvements de statut');
  readonly periodLabel = input<string>('Aujourd hui');
  readonly dateInputValue = input<string>('');
  readonly centerLabel = input<string>('mouvements');

  readonly dateSelected = output<string>();

  readonly tooltipActive = signal(false);

  private chart: any = null;

  readonly chartSlices = computed<LifecycleSlice[]>(() =>
    this.total() > 0
      ? this.slices()
      : [{ name: 'Aucune activite', value: 1, color: '#E5E7EB' }]
  );

  readonly isEmpty = computed(() => this.total() === 0);

  pct(value: number): number {
    const total = this.total();
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(): void {
    if (this.chart) {
      this.updateChart();
    }
  }

  openDatePicker(): void {
    const input = this.dateInputRef?.nativeElement;

    if (!input) {
      return;
    }

    if (typeof input.showPicker === 'function') {
      input.showPicker();
      return;
    }

    input.focus();
    input.click();
  }

  onDateChange(value: string): void {
    this.dateSelected.emit(value);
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

    const slices = this.chartSlices();

    this.chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: slices.map((slice) => slice.name),
        datasets: [
          {
            data: slices.map((slice) => slice.value),
            backgroundColor: slices.map((slice) => slice.color),
            borderWidth: 1.5,
            borderColor: '#ffffff',
            hoverOffset: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        onHover: (_event: unknown, elements: unknown[]) => {
          const isHovering = elements.length > 0;
          this.tooltipActive.set(isHovering);
          canvas.style.cursor = isHovering ? 'pointer' : 'default';
        },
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
              label: (ctx: any) =>
                this.isEmpty()
                  ? 'Aucun mouvement sur cette journee'
                  : `${ctx.label} : ${ctx.parsed}`
            }
          }
        }
      }
    });
  }

  private updateChart(): void {
    if (!this.chart) {
      return;
    }

    const slices = this.chartSlices();

    this.chart.data.labels = slices.map((slice) => slice.name);
    this.chart.data.datasets[0].data = slices.map((slice) => slice.value);
    this.chart.data.datasets[0].backgroundColor = slices.map((slice) => slice.color);
    this.chart.update();
  }
}
