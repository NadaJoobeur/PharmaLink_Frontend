import {
  AfterViewInit, ChangeDetectionStrategy, Component,
  ElementRef, OnChanges, ViewChild, computed, input
} from '@angular/core';

export interface DayStats {
  day:        string;
  confirmees: number;
  refusees:   number;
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
  private chartjsLoaded = false;

  readonly weekTotal = computed(() =>
    this.stats().reduce((s, d) => s + d.confirmees + d.refusees, 0)
  );

  readonly weekConfirmed = computed(() =>
    this.stats().reduce((s, d) => s + d.confirmees, 0)
  );

  readonly weekRate = computed(() => {
    const total = this.weekTotal();
    return total > 0 ? Math.round((this.weekConfirmed() / total) * 100) : 0;
  });

  ngAfterViewInit(): void {
    const existing = document.getElementById('chartjs-cdn');
    if (existing) {
      this.chartjsLoaded = true;
      this.buildChart();
      return;
    }
    const script = document.createElement('script');
    script.id  = 'chartjs-cdn';
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
    script.onload = () => {
      this.chartjsLoaded = true;
      this.buildChart();
    };
    document.head.appendChild(script);
  }

  ngOnChanges(): void {
    if (this.chart) this.updateChart();
  }

  private buildChart(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const Chart = (window as any).Chart;
    if (!Chart) return;

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels:   this.stats().map(d => d.day),
        datasets: [
          {
            label:           'Confirmées',
            data:            this.stats().map(d => d.confirmees),
            backgroundColor: '#219ca3',
            borderRadius:    { topLeft: 0, topRight: 0, bottomLeft: 0, bottomRight: 0 },
            stack:           'a',
          },
          {
            label:           'Refusées',
            data:            this.stats().map(d => d.refusees),
            backgroundColor: '#7bbfcc',
            borderRadius:    { topLeft: 3, topRight: 3, bottomLeft: 0, bottomRight: 0 },
            stack:           'a',
          },
        ],
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        barPercentage:       0.55,
        categoryPercentage:  0.8,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#ffffff',
            borderColor:     '#e5e7eb',
            borderWidth:     1,
            titleColor:      '#111827',
            bodyColor:       '#6b7280',
            titleFont:       { size: 11, weight: '500' },
            bodyFont:        { size: 11 },
            padding:         8,
            callbacks: {
              title: (items: any[]) => items[0]?.label ?? '',
              label: (ctx: any) => ` ${ctx.dataset.label} : ${ctx.parsed.y}`,
            },
          },
        },
        scales: {
          x: {
            stacked:   true,
            grid:      { display: false },
            border:    { display: false },
            ticks:     { font: { size: 10 }, color: '#94a3b8' },
          },
          y: {
            stacked:   true,
            grid:      { color: '#f1f5f9', drawTicks: false },
            border:    { display: false, dash: [3, 3] },
            ticks:     { font: { size: 10 }, color: '#94a3b8', maxTicksLimit: 5 },
          },
        },
      },
    });
  }

  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.labels                   = this.stats().map(d => d.day);
    this.chart.data.datasets[0].data         = this.stats().map(d => d.confirmees);
    this.chart.data.datasets[1].data         = this.stats().map(d => d.refusees);
    this.chart.update();
  }
}