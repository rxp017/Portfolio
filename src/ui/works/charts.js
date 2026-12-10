let chartReadyPromise = null;

async function getChartClass() {
  if (!chartReadyPromise) {
    chartReadyPromise = import('chart.js').then((mod) => {
      const {
        Chart,
        BarController,
        LineController,
        DoughnutController,
        RadarController,
        BarElement,
        LineElement,
        PointElement,
        ArcElement,
        CategoryScale,
        LinearScale,
        RadialLinearScale,
        Tooltip,
        Legend,
        Filler
      } = mod;

      Chart.register(
        BarController,
        LineController,
        DoughnutController,
        RadarController,
        BarElement,
        LineElement,
        PointElement,
        ArcElement,
        CategoryScale,
        LinearScale,
        RadialLinearScale,
        Tooltip,
        Legend,
        Filler
      );
      return Chart;
    });
  }
  return chartReadyPromise;
}

/* Ink + Amber Paper Theme (Zero blue, square corners) */
const SERIES_COLORS = [
  '#FFB21A',
  'rgba(14, 14, 12, 0.78)',
  'rgba(14, 14, 12, 0.42)',
  'rgba(14, 14, 12, 0.22)'
];

const SERIES_FILLS = [
  'rgba(255, 178, 26, 0.24)',
  'rgba(14, 14, 12, 0.12)',
  'rgba(14, 14, 12, 0.08)',
  'rgba(14, 14, 12, 0.05)'
];

export async function renderProjectChart(canvas, spec) {
  if (!canvas || !spec) return null;
  const Chart = await getChartClass();

  const isDoughnut = spec.type === 'doughnut';
  const isRadar = spec.type === 'radar';
  const isLine = spec.type === 'line';

  const datasets = spec.datasets.map((ds, i) => {
    const color = SERIES_COLORS[i % SERIES_COLORS.length];
    const fill = SERIES_FILLS[i % SERIES_FILLS.length];

    if (isDoughnut) {
      return {
        label: ds.label,
        data: ds.data,
        backgroundColor: ['#FFB21A', '#0E0E0C', 'rgba(14, 14, 12, 0.38)'],
        borderColor: '#EDEBE4',
        borderWidth: 2,
        hoverOffset: 4
      };
    }

    if (isRadar) {
      return {
        label: ds.label,
        data: ds.data,
        borderColor: i === 0 ? '#0E0E0C' : 'rgba(14, 14, 12, 0.45)',
        backgroundColor: i === 0 ? 'rgba(255, 178, 26, 0.34)' : 'rgba(14, 14, 12, 0.08)',
        borderWidth: 2,
        pointBackgroundColor: i === 0 ? '#FFB21A' : '#0E0E0C',
        pointBorderColor: '#0E0E0C',
        pointRadius: 3
      };
    }

    if (isLine) {
      return {
        label: ds.label,
        data: ds.data,
        borderColor: i === 0 ? '#0E0E0C' : '#FFB21A',
        backgroundColor: fill,
        borderWidth: 2.2,
        pointRadius: 3.5,
        pointBackgroundColor: i === 0 ? '#0E0E0C' : '#FFB21A',
        tension: 0.2,
        fill: i === 1
      };
    }

    return {
      label: ds.label,
      data: ds.data,
      backgroundColor: color,
      borderColor: '#0E0E0C',
      borderWidth: i === 0 ? 1 : 0,
      borderRadius: 0,
      maxBarThickness: 34
    };
  });

  const monoFont = {
    family: '"Geist Mono Variable", monospace',
    size: 11
  };

  const scales = isDoughnut
    ? {}
    : isRadar
      ? {
          r: {
            angleLines: { color: 'rgba(14, 14, 12, 0.14)' },
            grid: { color: 'rgba(14, 14, 12, 0.14)' },
            pointLabels: { color: '#0E0E0C', font: monoFont },
            ticks: {
              backdropColor: 'transparent',
              color: 'rgba(14, 14, 12, 0.58)',
              font: { ...monoFont, size: 10 },
              stepSize: 25
            },
            suggestedMin: 0,
            suggestedMax: 100
          }
        }
      : {
          x: {
            stacked: Boolean(spec.stacked),
            border: { color: 'rgba(14, 14, 12, 0.3)' },
            grid: { display: false },
            ticks: { color: '#0E0E0C', font: monoFont }
          },
          y: {
            stacked: Boolean(spec.stacked),
            border: { display: false },
            grid: { color: 'rgba(14, 14, 12, 0.1)' },
            ticks: {
              color: 'rgba(14, 14, 12, 0.72)',
              font: monoFont,
              callback: (v) => (spec.unit ? `${v} ${spec.unit}` : v)
            }
          }
        };

  return new Chart(canvas, {
    type: spec.type,
    data: {
      labels: spec.labels,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 700 },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#0E0E0C',
            font: monoFont,
            boxWidth: 10,
            boxHeight: 10,
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: '#0E0E0C',
          titleColor: '#FFB21A',
          bodyColor: '#EDEBE4',
          borderColor: '#FFB21A',
          borderWidth: 1,
          cornerRadius: 0,
          padding: 10,
          titleFont: { ...monoFont, weight: '600' },
          bodyFont: monoFont,
          callbacks: {
            label: (ctx) => {
              const val = ctx.formattedValue;
              return `${ctx.dataset.label}: ${val}${spec.unit ? ` ${spec.unit}` : ''}`;
            }
          }
        }
      },
      scales
    }
  });
}
