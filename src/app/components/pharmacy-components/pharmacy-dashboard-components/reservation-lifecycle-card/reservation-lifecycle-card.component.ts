import {
  AfterViewInit, ChangeDetectionStrategy, Component,
  ElementRef, OnChanges, ViewChild, computed, input, signal
} from '@angular/core';

export interface LifecycleSlice {
  name:  string;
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

  readonly slices       = input.required<LifecycleSlice[]>();
  readonly pendingCount = input<number>(0);
  readonly total        = input<number>(0);

  private chart: any = null;

  readonly allSlices = computed(() => [
    ...this.slices(),
    { name: 'En attente', value: this.pendingCount(), color: '#2dd4bf' },
  ]);

  pct(value: number): number {
    const t = this.total();
    return t > 0 ? Math.round((value / t) * 100) : 0;
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(): void {
    if (this.chart) {
      this.updateChart();
    }
  }

  private renderChart(): void {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
    script.onload = () => this.buildChart();
    document.head.appendChild(script);
  }

  private buildChart(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const Chart = (window as any).Chart;
    if (!Chart) return;

    const slices = this.allSlices();

    this.chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels:   slices.map(s => s.name),
        datasets: [{
          data:            slices.map(s => s.value),
          backgroundColor: slices.map(s => s.color),
          borderWidth:     2,
          borderColor:     '#ffffff',
          hoverOffset:     4,
        }],
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        cutout:              '62%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx: any) => ` ${ctx.label} : ${ctx.parsed}`,
            },
          },
        },
      },
    });
  }

  private updateChart(): void {
    if (!this.chart) return;
    const slices = this.allSlices();
    this.chart.data.labels                      = slices.map(s => s.name);
    this.chart.data.datasets[0].data            = slices.map(s => s.value);
    this.chart.data.datasets[0].backgroundColor = slices.map(s => s.color);
    this.chart.update();
  }
}