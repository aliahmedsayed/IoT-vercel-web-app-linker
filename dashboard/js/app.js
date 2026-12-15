/**
 * Smart Pocket Health Companion — Main Dashboard Controller
 * Role: Integrates Mock Engine, API Service, Validator, and Charts.
 * Controls mode switching (MOCK vs LIVE), polling loop, and UI DOM bindings.
 */

(function () {
  'use strict';

  // Application State
  const state = {
    mode: 'MOCK',           // 'MOCK' or 'LIVE'
    isPaused: false,
    pollIntervalMs: 3000,   // 3s for mock, 5s for live
    pollTimer: null,
    deviceOnline: true,
    backendOnline: false,
    lastValidReading: null,
    lastLivePointKey: null,
    consecutiveFailures: 0
  };

  // DOM Elements
  const dom = {
    // Header & Meta
    dataSourceBadge: document.getElementById('data-source-badge'),
    deviceStatusBadge: document.getElementById('device-status-badge'),
    backendStatusBadge: document.getElementById('backend-status-badge'),
    deviceIdText: document.getElementById('device-id-text'),
    lastUpdatedText: document.getElementById('last-updated-text'),
    alertBanner: document.getElementById('alert-banner'),
    alertText: document.getElementById('alert-text'),

    // Mode Buttons
    btnModeMock: document.getElementById('btn-mode-mock'),
    btnModeLive: document.getElementById('btn-mode-live'),
    btnPause: document.getElementById('btn-pause'),
    btnPauseText: document.getElementById('btn-pause-text'),
    btnPauseIcon: document.getElementById('btn-pause-icon'),
    apiUrlInput: document.getElementById('api-url-input'),

    // Vitals Cards
    hrValue: document.getElementById('val-heart-rate'),
    hrPill: document.getElementById('pill-heart-rate'),
    hrPulse: document.getElementById('heart-pulse-icon'),
    spo2Value: document.getElementById('val-spo2'),
    spo2Pill: document.getElementById('pill-spo2'),
    spo2Progress: document.getElementById('bar-spo2'),

    // Environment Cards
    tempValue: document.getElementById('val-temperature'),
    tempPill: document.getElementById('pill-temperature'),
    humValue: document.getElementById('val-humidity'),
    humPill: document.getElementById('pill-humidity'),
    airValue: document.getElementById('val-air-quality'),
    airRawValue: document.getElementById('val-air-raw'),
    airBar: document.getElementById('bar-air-quality'),
    airPill: document.getElementById('pill-air-quality'),

    // Motion & Tilt Cards
    motionValue: document.getElementById('val-motion'),
    motionPill: document.getElementById('pill-motion'),
    tiltPill: document.getElementById('pill-tilt'),
    tiltHorizon: document.getElementById('tilt-horizon'),
    tiltRoll: document.getElementById('val-tilt-roll'),
    tiltPitch: document.getElementById('val-tilt-pitch'),
    tiltMag: document.getElementById('val-accel-mag')
  };

  /**
   * Initializes Application on DOM ready
   */
  function init() {
    console.log('[App] Initializing Smart Pocket Dashboard...');

    // Initialize charts
    DashboardCharts.initCharts('chart-vitals', 'chart-environment');

    // Populate charts with initial mock historical data
    const initialHistory = MockDataEngine.generateHistory(25, 6);
    DashboardCharts.loadHistory(initialHistory);

    // Setup Event Listeners
    setupEvents();

    // Populate API URL from storage
    if (dom.apiUrlInput) {
      dom.apiUrlInput.value = ApiService.getBaseUrl();
    }

    // Start Telemetry Stream
    setMode('MOCK');
  }

  /**
   * Event Listeners Registration
   */
  const statusButton = document.getElementById('btn-send-status');
  const statusResult = document.getElementById('send-status-result');
  let sendingStatus = false;

  function updateStatusButton() {
    const project = window.APP_CONFIG?.SUPABASE_URL;
    statusButton.disabled = sendingStatus || state.mode !== 'LIVE' ||
      !project || ApiService.getBaseUrl().replace(/\/$/, '') !== project.replace(/\/$/, '');
  }

  async function sendStatus() {
    if (statusButton.disabled) return;
    let hook = localStorage.getItem('smart_pocket_shared_status_hook');
    if (!hook) {
      hook = window.prompt('Paste the webhook URL from Smart Pocket - Dashboard Send Status in Make (the same webhook used by ThingSpeak).')?.trim();
      if (!hook) return;
      if (!/^https:\/\/hook\.eu1\.make\.com\/[a-zA-Z0-9]+$/.test(hook)) {
        statusResult.textContent = 'Enter the EU1 Make webhook URL.';
        return;
      }
      localStorage.setItem('smart_pocket_shared_status_hook', hook);
    }
    sendingStatus = true;
    updateStatusButton();
    statusResult.textContent = 'Requesting status…';
    try {
      const response = await fetch(hook, {method: 'POST', body: new URLSearchParams({source: 'supabase'}), signal: AbortSignal.timeout(45000)});
      if (response.status === 404 || response.status === 410) {
        localStorage.removeItem('smart_pocket_shared_status_hook');
      }
      statusResult.textContent = response.ok && (await response.text()).trim() === 'status-submitted'
        ? 'Status submitted to WhatsApp.'
        : 'Submission unconfirmed. Check the Make scenario history.';
    } catch {
      statusResult.textContent = 'Submission unconfirmed. Check Make before retrying.';
    } finally {
      sendingStatus = false;
      updateStatusButton();
    }
  }

  function setupEvents() {
    statusButton.addEventListener('click', sendStatus);
    dom.btnModeMock?.addEventListener('click', () => setMode('MOCK'));
    dom.btnModeLive?.addEventListener('click', () => setMode('LIVE'));

    dom.btnPause?.addEventListener('click', togglePause);

    dom.apiUrlInput?.addEventListener('change', (e) => {
      ApiService.setBaseUrl(e.target.value);
      updateStatusButton();
      if (state.mode === 'LIVE') {
        tick();
      }

    });
  }

  /**
   * Toggles Telemetry Pause / Resume state and updates button icon and color
   */
  function togglePause() {
    state.isPaused = !state.isPaused;
    updatePauseButtonUI();
    if (!state.isPaused) {
      tick();
    }
  }

  function updatePauseButtonUI() {
    if (!dom.btnPause) return;

    if (state.isPaused) {
      dom.btnPause.classList.add('is-paused');
      if (dom.btnPauseText) dom.btnPauseText.textContent = 'Resume';
      if (dom.btnPauseIcon) {
        dom.btnPauseIcon.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6 4 20 12 6 20"></polygon>
          </svg>
        `;
      }
    } else {
      dom.btnPause.classList.remove('is-paused');
      if (dom.btnPauseText) dom.btnPauseText.textContent = 'Pause';
      if (dom.btnPauseIcon) {
        dom.btnPauseIcon.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="4" width="4.5" height="16" rx="1.5"></rect>
            <rect x="14.5" y="4" width="4.5" height="16" rx="1.5"></rect>
          </svg>
        `;
      }
    }
  }

  /**
   * Switches Between MOCK and LIVE Mode
   */
  function setMode(newMode) {
    state.mode = newMode;
    updateStatusButton();
    console.log(`[App] Switched to mode: ${newMode}`);

    if (newMode === 'MOCK') {
      dom.btnModeMock.classList.add('active');
      dom.btnModeLive.classList.remove('active');
      dom.dataSourceBadge.textContent = 'MOCK DATA';
      dom.dataSourceBadge.className = 'badge badge-mock';
      dom.backendStatusBadge.style.display = 'none';
      hideAlert();
      state.pollIntervalMs = 3000;
      DashboardCharts.loadHistory(MockDataEngine.generateHistory(25, 6));
    } else {
      dom.btnModeLive.classList.add('active');
      dom.btnModeMock.classList.remove('active');
      dom.dataSourceBadge.textContent = 'LIVE API';
      dom.dataSourceBadge.className = 'badge badge-live';
      dom.backendStatusBadge.style.display = 'inline-flex';
      state.pollIntervalMs = 5000;
      state.lastLivePointKey = null;
      loadLiveHistory();
    }

    resetTimer();
    tick();
  }

  /**
   * Loads recent cloud telemetry history when switching into LIVE mode
   */
  async function loadLiveHistory() {
    const res = await ApiService.fetchHistory(25);
    if (state.mode !== 'LIVE') return;

    if (res.success && Array.isArray(res.data) && res.data.length > 0) {
      DashboardCharts.loadHistory(res.data);
      const latest = res.data[res.data.length - 1];
      state.lastLivePointKey = latest.id ?? latest.created_at ?? latest.timestamp ?? null;
    }
  }

  /**
   * Resets Polling Timer
   */
  function resetTimer() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
    }
    state.pollTimer = setInterval(tick, state.pollIntervalMs);
  }

  /**
   * Main Polling Tick Loop
   */
  async function tick() {
    if (state.isPaused) return;

    if (state.mode === 'MOCK') {
      handleMockTick();
    } else {
      await handleLiveTick();
    }
  }

  /**
   * Processes a single Mock Stream Tick
   */
  function handleMockTick() {
    const rawPayload = MockDataEngine.generateReading();
    const normalized = TelemetryValidator.normalize(rawPayload);

    updateUI(normalized, true);
    DashboardCharts.addDataPoint(normalized);
  }

  /**
   * Processes a single Live REST API Stream Tick
   */
  async function handleLiveTick() {
    const res = await ApiService.fetchLatestReading();

    if (res.success && res.data) {
      state.consecutiveFailures = 0;
      state.backendOnline = true;
      hideAlert();
      updateBackendStatus(true);

      const normalized = TelemetryValidator.normalize(res.data);
      updateUI(normalized, false);

      const pointKey = res.data.id ?? normalized.timestamp;
      if (pointKey !== state.lastLivePointKey) {
        state.lastLivePointKey = pointKey;
        DashboardCharts.addDataPoint(normalized);
      }
    } else if (res.success && !res.data) {
      state.consecutiveFailures = 0;
      state.backendOnline = true;
      updateBackendStatus(true);
      showAlert('Connected to Supabase — waiting for the first sensor reading.');
    } else if (!res.skipped) {
      state.consecutiveFailures++;
      state.backendOnline = false;
      updateBackendStatus(false);

      showAlert(`Backend connection failure: ${res.error || 'Server unreachable'}`);

      // If backend is down, keep showing last valid reading marked stale
      if (state.lastValidReading) {
        state.lastValidReading.isStale = true;
        updateUI(state.lastValidReading, false);
      }
    }
  }

  /**
   * Updates all DOM elements with normalized telemetry
   */
  function updateUI(data, isMock) {
    state.lastValidReading = data;

    // Header updates
    if (dom.deviceIdText) dom.deviceIdText.textContent = data.deviceId;

    const timeStr = new Date(data.timestamp).toLocaleTimeString();
    if (dom.lastUpdatedText) {
      dom.lastUpdatedText.textContent = `${timeStr} ${data.isStale ? '(Stale)' : ''}`;
    }

    // Device status: Online if fresh, Offline if stale or errors
    if (data.isStale) {
      dom.deviceStatusBadge.textContent = 'STALE / OFFLINE';
      dom.deviceStatusBadge.className = 'badge badge-offline';
    } else {
      dom.deviceStatusBadge.textContent = 'ONLINE';
      dom.deviceStatusBadge.className = 'badge badge-online';
    }

    // Vital Signs: Heart Rate
    if (dom.hrValue) {
      dom.hrValue.textContent = data.heartRate.display;
      dom.hrValue.className = data.heartRate.isAvailable ? 'card-value' : 'card-value unavailable';
    }
    if (dom.hrPill) {
      dom.hrPill.textContent = data.heartRate.label;
      dom.hrPill.className = `status-pill ${data.heartRate.status}`;
    }
    if (dom.hrPulse) {
      dom.hrPulse.style.display = data.heartRate.isAvailable ? 'inline-block' : 'none';
    }

    // Vital Signs: SpO2
    if (dom.spo2Value) {
      dom.spo2Value.textContent = data.spo2.display;
      dom.spo2Value.className = data.spo2.isAvailable ? 'card-value' : 'card-value unavailable';
    }
    if (dom.spo2Pill) {
      dom.spo2Pill.textContent = data.spo2.label;
      dom.spo2Pill.className = `status-pill ${data.spo2.status}`;
    }
    if (dom.spo2Progress) {
      dom.spo2Progress.style.width = data.spo2.isAvailable ? `${data.spo2.value}%` : '0%';
      dom.spo2Progress.style.backgroundColor = data.spo2.status === 'normal' ? 'var(--color-blue)' : 'var(--color-crimson)';
    }

    // Environmental: Temperature
    if (dom.tempValue) {
      dom.tempValue.textContent = data.temperature.display;
      dom.tempValue.className = data.temperature.isAvailable ? 'card-value' : 'card-value unavailable';
    }
    if (dom.tempPill) {
      dom.tempPill.textContent = data.temperature.label;
      dom.tempPill.className = `status-pill ${data.temperature.status}`;
    }

    // Environmental: Humidity
    if (dom.humValue) {
      dom.humValue.textContent = data.humidity.display;
      dom.humValue.className = data.humidity.isAvailable ? 'card-value' : 'card-value unavailable';
    }
    if (dom.humPill) {
      dom.humPill.textContent = data.humidity.label;
      dom.humPill.className = `status-pill ${data.humidity.status}`;
    }

    // Environmental: Air Quality (% + Raw ADC)
    if (dom.airValue) {
      dom.airValue.textContent = data.airQuality.display;
      dom.airValue.className = data.airQuality.isAvailable ? 'card-value' : 'card-value unavailable';
    }
    if (dom.airRawValue) {
      dom.airRawValue.textContent = data.airQuality.rawDisplay || '--';
    }
    if (dom.airBar) {
      dom.airBar.style.width = data.airQuality.isAvailable ? `${data.airQuality.value}%` : '0%';
      dom.airBar.style.backgroundColor = data.airQuality.status === 'alert' ? 'var(--color-crimson)' : 'var(--color-yellow)';
    }
    if (dom.airPill) {
      dom.airPill.textContent = data.airQuality.label;
      dom.airPill.className = `status-pill ${data.airQuality.status}`;
    }

    // Fall Detection Status
    if (dom.motionValue) {
      dom.motionValue.textContent = data.activity.display;
    }
    if (dom.motionPill) {
      dom.motionPill.textContent = data.activity.pillLabel || 'Safe';
      dom.motionPill.className = `status-pill ${data.activity.status}`;
    }

    // Estimated Tilt (Horizon Gauge + Roll, Pitch, |a|)
    if (data.tilt) {
      if (dom.tiltPill) {
        dom.tiltPill.textContent = data.tilt.label;
        dom.tiltPill.className = `status-pill ${data.tilt.status}`;
      }
      if (dom.tiltRoll) dom.tiltRoll.textContent = data.tilt.rollDisplay;
      if (dom.tiltPitch) dom.tiltPitch.textContent = data.tilt.pitchDisplay;
      if (dom.tiltMag) dom.tiltMag.textContent = data.tilt.magDisplay;
      if (dom.tiltHorizon) {
        const clampedPitch = Math.max(-45, Math.min(45, data.tilt.pitchDeg));
        const pitchOffset = Number((clampedPitch * 0.65).toFixed(1));
        dom.tiltHorizon.setAttribute(
          'transform',
          `translate(50, 50) rotate(${data.tilt.rollDeg}) translate(0, ${pitchOffset})`
        );
      }
    }
  }

  /**
   * Updates Backend status pill
   */
  function updateBackendStatus(isOnline) {
    if (!dom.backendStatusBadge) return;
    if (isOnline) {
      dom.backendStatusBadge.textContent = 'API CONNECTED';
      dom.backendStatusBadge.className = 'badge badge-online';
    } else {
      dom.backendStatusBadge.textContent = 'API DISCONNECTED';
      dom.backendStatusBadge.className = 'badge badge-offline';
    }
  }

  function showAlert(message) {
    if (dom.alertBanner && dom.alertText) {
      dom.alertText.textContent = message;
      dom.alertBanner.classList.add('show');
    }
  }

  function hideAlert() {
    if (dom.alertBanner) {
      dom.alertBanner.classList.remove('show');
    }
  }

  // Self-start when DOM loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
