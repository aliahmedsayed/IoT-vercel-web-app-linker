/**
 * Smart Pocket Health Companion — Mock Data Engine
 * Role: Generates realistic, clearly simulated telemetry streams according to
 * the shared JSON contract, enabling parallel UI development without hardware.
 */

const MockDataEngine = (function () {
  'use strict';

  let currentHeartRate = 74;
  let currentSpO2 = 98;
  let currentTemp = 24.5;
  let currentHumidity = 48;
  let currentAirQuality = 1120;
  let currentRollDeg = 8;
  let currentPitchDeg = -14;
  let isFingerPresent = true;
  let cycleCount = 0;

  // Static sample payload for baseline deterministic testing
  const BASELINE_PAYLOAD = Object.freeze({
    device_id: "smart-pocket-01",
    heart_rate_bpm: 76,
    spo2_percent: 97,
    temperature_c: 24.8,
    humidity_percent: 49,
    air_quality_raw: 1180,
    accel_x: 2.37,
    accel_y: 1.32,
    accel_z: 9.43,
    activity_level: "Resting",
    timestamp: new Date().toISOString()
  });

  /**
   * Generates a random delta within a bounded range
   */
  function randomWalk(val, min, max, maxDelta) {
    const delta = (Math.random() * 2 - 1) * maxDelta;
    let next = val + delta;
    if (next < min) next = min + Math.abs(delta);
    if (next > max) next = max - Math.abs(delta);
    return next;
  }

  /**
   * Generates a single live simulated reading
   */
  function generateReading(options = {}) {
    cycleCount++;

    // Every 12 cycles (~36s), simulate user lifting their finger for 2 cycles
    if (options.forceFingerOff || (cycleCount % 12 === 0 || cycleCount % 12 === 1)) {
      isFingerPresent = false;
    } else {
      isFingerPresent = true;
    }

    if (isFingerPresent) {
      currentHeartRate = Math.round(randomWalk(currentHeartRate, 62, 92, 2.5));
      currentSpO2 = Math.round(randomWalk(currentSpO2, 95, 99, 0.4));
    }

    currentTemp = Number(randomWalk(currentTemp, 22.0, 27.5, 0.15).toFixed(1));
    currentHumidity = Math.round(randomWalk(currentHumidity, 40, 65, 0.8));
    currentAirQuality = Math.round(randomWalk(currentAirQuality, 850, 1600, 35));

    const activities = ['Resting', 'Resting', 'Resting', 'Walking', 'Resting'];
    const currentActivity = activities[Math.floor(Math.random() * activities.length)];

    currentRollDeg = randomWalk(currentRollDeg, -28, 28, 6);
    currentPitchDeg = randomWalk(currentPitchDeg, -35, 25, 6);
    const rollRad = (currentRollDeg * Math.PI) / 180;
    const pitchRad = (currentPitchDeg * Math.PI) / 180;
    const gMag = currentActivity === 'Walking' ? 10.15 : 9.81;
    const accelX = Number((-gMag * Math.sin(pitchRad)).toFixed(2));
    const accelY = Number((gMag * Math.cos(pitchRad) * Math.sin(rollRad)).toFixed(2));
    const accelZ = Number((gMag * Math.cos(pitchRad) * Math.cos(rollRad)).toFixed(2));

    return {
      device_id: "smart-pocket-01",
      heart_rate_bpm: isFingerPresent ? currentHeartRate : null,
      spo2_percent: isFingerPresent ? currentSpO2 : null,
      temperature_c: currentTemp,
      humidity_percent: currentHumidity,
      air_quality_raw: currentAirQuality,
      accel_x: accelX,
      accel_y: accelY,
      accel_z: accelZ,
      activity_level: currentActivity,
      timestamp: new Date().toISOString(),
      _mock: true // Flag clearly labeling simulated data
    };
  }

  /**
   * Generates historical dataset of readings over the past N minutes
   * Useful for initializing historical trend charts.
   */
  function generateHistory(count = 30, intervalSeconds = 10) {
    const history = [];
    const now = Date.now();
    let hr = 72;
    let spo2 = 98;
    let temp = 24.2;
    let hum = 46;
    let air = 1050;

    for (let i = count - 1; i >= 0; i--) {
      const timestamp = new Date(now - i * intervalSeconds * 1000).toISOString();
      const fingerOn = (i % 8 !== 0); // Occasional null reading

      hr = Math.round(randomWalk(hr, 64, 88, 2));
      spo2 = Math.round(randomWalk(spo2, 95, 99, 0.5));
      temp = Number(randomWalk(temp, 23.5, 25.5, 0.1).toFixed(1));
      hum = Math.round(randomWalk(hum, 44, 52, 0.6));
      air = Math.round(randomWalk(air, 900, 1300, 20));

      history.push({
        device_id: "smart-pocket-01",
        heart_rate_bpm: fingerOn ? hr : null,
        spo2_percent: fingerOn ? spo2 : null,
        temperature_c: temp,
        humidity_percent: hum,
        air_quality_raw: air,
        activity_level: "Resting",
        timestamp: timestamp,
        _mock: true
      });
    }

    return history;
  }

  /**
   * Returns deterministic baseline payload
   */
  function getBaselinePayload() {
    return { ...BASELINE_PAYLOAD, timestamp: new Date().toISOString() };
  }

  /**
   * Triggers a simulated 20-second spot-check measurement
   */
  function simulateSpotCheck(onUpdate, onComplete) {
    let secondsLeft = 15;
    isFingerPresent = true;
    currentHeartRate = 72;
    currentSpO2 = 98;

    const timer = setInterval(() => {
      secondsLeft--;
      const reading = generateReading();
      if (typeof onUpdate === 'function') {
        onUpdate(reading, secondsLeft);
      }
      if (secondsLeft <= 0) {
        clearInterval(timer);
        if (typeof onComplete === 'function') {
          onComplete(reading);
        }
      }
    }, 1000);

    return timer;
  }

  return {
    generateReading,
    generateHistory,
    getBaselinePayload,
    simulateSpotCheck
  };
})();

// Export for module systems or attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MockDataEngine;
} else {
  window.MockDataEngine = MockDataEngine;
}
