/**
 * Smart Pocket Health Companion — Real-time Historical Charting Module
 * Bright Theme Edition: #ADD0FF, #F0FA73, and Black
 * No emojis • High-contrast clean data visualization
 */

const DashboardCharts = (function () {
  'use strict';

  let vitalsChart = null;
  let envChart = null;
  const MAX_DATA_POINTS = 30;

  const THEME = {
    textColor: '#000000',
    gridColor: 'rgba(0, 0, 0, 0.08)',
    borderBlack: '#000000',
    blueAccent: '#ADD0FF',
    blueDark: '#1d4ed8',
    yellowAccent: '#e3f08e',
    crimsonAccent: '#a60321',
    tooltipBg: '#ffffff'
  };

  /**
   * Initializes both vital signs and environmental trend charts
   */
  function initCharts(vitalsCanvasId, envCanvasId) {
    const vitalsCtx = document.getElementById(vitalsCanvasId)?.getContext('2d');
    const envCtx = document.getElementById(envCanvasId)?.getContext('2d');

    if (!vitalsCtx || !envCtx) {
      console.warn('[Charts] Canvas context missing');
      return;
    }

    // Chart.js global defaults for clean bright theme
    Chart.defaults.color = THEME.textColor;
    Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    Chart.defaults.font.size = 11;
    Chart.defaults.font.weight = '600';

    // 1. Vital Signs Chart (Heart Rate & SpO2)
    vitalsChart = new Chart(vitalsCtx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Heart Rate (BPM)',
            data: [],
            borderColor: THEME.crimsonAccent,
            backgroundColor: THEME.crimsonAccent,
            borderWidth: 2.5,
            tension: 0.25,
            fill: false,
            spanGaps: false, // Critical: shows breaks/gaps when finger is removed
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: THEME.crimsonAccent,
            pointBorderColor: THEME.borderBlack,
            pointBorderWidth: 1.5,
            yAxisID: 'yHR'
          },
          {
            label: 'SpO₂ (%)',
            data: [],
            borderColor: THEME.blueDark,
            backgroundColor: THEME.blueAccent,
            borderWidth: 2.5,
            tension: 0.25,
            fill: false,
            spanGaps: false, // Critical: breaks when null
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: THEME.blueAccent,
            pointBorderColor: THEME.borderBlack,
            pointBorderWidth: 1.5,
            yAxisID: 'ySpO2'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              color: THEME.textColor,
              font: { weight: '700' }
            }
          },
          tooltip: {
            backgroundColor: THEME.tooltipBg,
            titleColor: THEME.textColor,
            bodyColor: THEME.textColor,
            borderColor: THEME.borderBlack,
            borderWidth: 2,
            padding: 10,
            boxShadow: '2px 2px 0px #000000'
          }
        },
        scales: {
          x: {
            grid: { color: THEME.gridColor },
            ticks: { maxTicksLimit: 4, autoSkip: true, maxRotation: 0, color: THEME.textColor, font: { size: 9.5 } }
          },
          yHR: {
            type: 'linear',
            position: 'left',
            min: 40,
            max: 140,
            grid: { color: THEME.gridColor },
            title: { display: true, text: 'BPM', color: THEME.crimsonAccent, font: { weight: '800' } },
            ticks: { color: THEME.crimsonAccent }
          },
          ySpO2: {
            type: 'linear',
            position: 'right',
            min: 85,
            max: 100,
            grid: { drawOnChartArea: false },
            title: { display: true, text: '% SpO₂', color: THEME.blueDark, font: { weight: '800' } },
            ticks: { color: THEME.blueDark }
          }
        }
      }
    });

    // 2. Environmental Trends Chart (Temp & Humidity - Clear Visual Separation)
    envChart = new Chart(envCtx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Temperature (°C)',
            data: [],
            borderColor: THEME.borderBlack,
            backgroundColor: THEME.yellowAccent,
            borderWidth: 2.5,
            tension: 0.25,
            fill: false,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: THEME.yellowAccent,
            pointBorderColor: THEME.borderBlack,
            pointBorderWidth: 1.5,
            order: 1, // Draw on top of humidity area
            yAxisID: 'yTemp'
          },
          {
            label: 'Humidity (% RH)',
            data: [],
            borderColor: THEME.blueDark,
            backgroundColor: 'rgba(173, 208, 255, 0.3)', // Distinct soft blue area fill
            borderWidth: 2,
            tension: 0.25,
            fill: 'origin', // Soft wave area chart
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: THEME.blueDark,
            pointBorderColor: THEME.blueAccent,
            order: 2,
            yAxisID: 'yHum'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 350 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 14,
              usePointStyle: true,
              color: THEME.textColor,
              font: { weight: '700' }
            }
          },
          tooltip: {
            backgroundColor: THEME.tooltipBg,
            titleColor: THEME.textColor,
            bodyColor: THEME.textColor,
            borderColor: THEME.borderBlack,
            borderWidth: 2,
            padding: 10
          }
        },
        scales: {
          x: {
            grid: { color: THEME.gridColor },
            ticks: { maxTicksLimit: 4, autoSkip: true, maxRotation: 0, color: THEME.textColor, font: { size: 9.5 } }
          },
          yTemp: {
            type: 'linear',
            position: 'left',
            min: 15,
            max: 45, // Scales ~24.5°C to the lower third (~31% height)
            grid: { color: THEME.gridColor },
            title: { display: true, text: 'Temp (°C)', color: THEME.textColor, font: { weight: '800' } },
            ticks: { color: THEME.textColor, stepSize: 5 }
          },
          yHum: {
            type: 'linear',
            position: 'right',
            min: 0,
            max: 80, // Scales ~50% RH to the upper third (~62% height)
            grid: { drawOnChartArea: false },
            title: { display: true, text: 'Humidity (% RH)', color: THEME.blueDark, font: { weight: '800' } },
            ticks: { color: THEME.blueDark, stepSize: 20 }
          }
        }
      }
    });
  }

  /**
   * Adds a single telemetry data point to charts
   */
  function addDataPoint(normData) {
    if (!vitalsChart || !envChart || !normData) return;

    const timeLabel = new Date(normData.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    // Update Vitals Chart
    vitalsChart.data.labels.push(timeLabel);
    vitalsChart.data.datasets[0].data.push(normData.heartRate.value); // null if finger off
    vitalsChart.data.datasets[1].data.push(normData.spo2.value);      // null if finger off

    if (vitalsChart.data.labels.length > MAX_DATA_POINTS) {
      vitalsChart.data.labels.shift();
      vitalsChart.data.datasets[0].data.shift();
      vitalsChart.data.datasets[1].data.shift();
    }
    vitalsChart.update('none');

    // Update Environmental Chart
    envChart.data.labels.push(timeLabel);
    envChart.data.datasets[0].data.push(normData.temperature.value);
    envChart.data.datasets[1].data.push(normData.humidity.value);

    if (envChart.data.labels.length > MAX_DATA_POINTS) {
      envChart.data.labels.shift();
      envChart.data.datasets[0].data.shift();
      envChart.data.datasets[1].data.shift();
    }
    envChart.update('none');
  }

  /**
   * Hydrates charts from historical dataset array
   */
  function loadHistory(historyArray) {
    if (!vitalsChart || !envChart || !Array.isArray(historyArray)) return;

    // Sort by timestamp ascending to ensure correct time order
    const sorted = [...historyArray].sort((a, b) => {
      const ta = new Date(a.timestamp || a.created_at || a.time || 0).getTime();
      const tb = new Date(b.timestamp || b.created_at || b.time || 0).getTime();
      return ta - tb;
    });

    const labels = [];
    const hrData = [];
    const spo2Data = [];
    const tempData = [];
    const humData = [];

    sorted.slice(-MAX_DATA_POINTS).forEach(item => {
      const timeStr = item.timestamp || item.created_at || item.time || new Date().toISOString();
      const timeLabel = new Date(timeStr).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      labels.push(timeLabel);
      hrData.push(item.heart_rate_bpm ?? item.heart_rate ?? item.hr ?? null);
      spo2Data.push(item.spo2_percent ?? item.spo2 ?? null);
      tempData.push(item.temperature_c ?? item.temperature ?? item.temp ?? null);
      humData.push(item.humidity_percent ?? item.humidity ?? item.hum ?? null);
    });

    vitalsChart.data.labels = labels;
    vitalsChart.data.datasets[0].data = hrData;
    vitalsChart.data.datasets[1].data = spo2Data;
    vitalsChart.update();

    envChart.data.labels = labels;
    envChart.data.datasets[0].data = tempData;
    envChart.data.datasets[1].data = humData;
    envChart.update();
  }

  return {
    initCharts,
    addDataPoint,
    loadHistory
  };
})();

// Export for module systems or attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DashboardCharts;
} else {
  window.DashboardCharts = DashboardCharts;
}
