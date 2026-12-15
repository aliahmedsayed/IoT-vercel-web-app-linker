/**
 * Smart Pocket Health Companion — Telemetry Normalization & Validation Module
 * Role: Validates incoming payloads, bounds-checks readings, handles nulls,
 * and formats values for consistent UI consumption.
 */

const TelemetryValidator = (function () {
  'use strict';

  // Configured validation thresholds
  const BOUNDS = {
    heart_rate_bpm: { min: 35, max: 220, warnLow: 50, warnHigh: 110, unit: 'BPM' },
    spo2_percent: { min: 65, max: 100, warnLow: 92, unit: '%' },
    temperature_c: { min: 0, max: 60, comfortMin: 20, comfortMax: 26, unit: '°C' },
    humidity_percent: { min: 0, max: 100, optimalMin: 30, optimalMax: 60, unit: '%' },
    air_quality_raw: { min: 0, max: 4095, goodMax: 1000, moderateMax: 2000, unit: 'raw' }
  };

  /**
   * Validates whether a value is a finite number
   */
  function isNumeric(val) {
    return typeof val === 'number' && !isNaN(val) && isFinite(val);
  }

  /**
   * Evaluates vital sign: Heart Rate
   */
  function processHeartRate(rawVal) {
    if (rawVal === null || rawVal === undefined) {
      return { value: null, isAvailable: false, display: '--', status: 'dim', label: 'Place finger' };
    }
    if (!isNumeric(rawVal) || rawVal < BOUNDS.heart_rate_bpm.min || rawVal > BOUNDS.heart_rate_bpm.max) {
      return { value: null, isAvailable: false, display: 'ERR', status: 'alert', label: 'Out of bounds' };
    }
    const bpm = Math.round(rawVal);
    let status = 'normal';
    let label = 'Normal';
    if (bpm < BOUNDS.heart_rate_bpm.warnLow) {
      status = 'warning';
      label = 'Low (Bradycardia)';
    } else if (bpm > BOUNDS.heart_rate_bpm.warnHigh) {
      status = 'alert';
      label = 'High (Tachycardia)';
    }
    return { value: bpm, isAvailable: true, display: bpm.toString(), status, label, unit: 'BPM' };
  }

  /**
   * Evaluates vital sign: SpO2
   */
  function processSpO2(rawVal) {
    if (rawVal === null || rawVal === undefined) {
      return { value: null, isAvailable: false, display: '--', status: 'dim', label: 'Place finger' };
    }
    if (!isNumeric(rawVal) || rawVal < BOUNDS.spo2_percent.min || rawVal > BOUNDS.spo2_percent.max) {
      return { value: null, isAvailable: false, display: 'ERR', status: 'alert', label: 'Out of bounds' };
    }
    const spo2 = Math.round(rawVal);
    let status = 'normal';
    let label = 'Optimal';
    if (spo2 < 90) {
      status = 'alert';
      label = 'Critically Low';
    } else if (spo2 < BOUNDS.spo2_percent.warnLow) {
      status = 'warning';
      label = 'Low';
    }
    return { value: spo2, isAvailable: true, display: spo2.toString(), status, label, unit: '%' };
  }

  /**
   * Evaluates environmental: Temperature
   */
  function processTemperature(rawVal) {
    if (rawVal === null || rawVal === undefined) {
      return { value: null, isAvailable: false, display: '--', status: 'dim', label: 'Unavailable' };
    }
    if (!isNumeric(rawVal) || rawVal < BOUNDS.temperature_c.min || rawVal > BOUNDS.temperature_c.max) {
      return { value: null, isAvailable: false, display: 'ERR', status: 'alert', label: 'Out of bounds' };
    }
    const temp = Number(rawVal.toFixed(1));
    let status = 'normal';
    let label = 'Normal';
    if (temp < BOUNDS.temperature_c.comfortMin) {
      status = 'dim';
      label = 'Cool';
    } else if (temp > BOUNDS.temperature_c.comfortMax) {
      status = 'warning';
      label = 'Warm';
    }
    return { value: temp, isAvailable: true, display: temp.toFixed(1), status, label, unit: '°C' };
  }

  /**
   * Evaluates environmental: Humidity
   */
  function processHumidity(rawVal) {
    if (rawVal === null || rawVal === undefined) {
      return { value: null, isAvailable: false, display: '--', status: 'dim', label: 'Unavailable' };
    }
    if (!isNumeric(rawVal) || rawVal < BOUNDS.humidity_percent.min || rawVal > BOUNDS.humidity_percent.max) {
      return { value: null, isAvailable: false, display: 'ERR', status: 'alert', label: 'Out of bounds' };
    }
    const hum = Math.round(rawVal);
    let status = 'normal';
    let label = 'Optimal';
    if (hum < BOUNDS.humidity_percent.optimalMin) {
      status = 'dim';
      label = 'Dry';
    } else if (hum > BOUNDS.humidity_percent.optimalMax) {
      status = 'warning';
      label = 'Humid';
    }
    return { value: hum, isAvailable: true, display: hum.toString(), status, label, unit: '%' };
  }

  /**
   * Evaluates environmental: MQ-135 Air Quality (Percentage + Raw ADC)
   */
  function processAirQuality(rawVal, rawPercent) {
    const hasRaw = isNumeric(rawVal) && rawVal >= BOUNDS.air_quality_raw.min && rawVal <= BOUNDS.air_quality_raw.max;
    const hasPct = isNumeric(rawPercent) && rawPercent >= 0 && rawPercent <= 100;

    if ((rawVal === null || rawVal === undefined) && !hasPct) {
      return { value: null, raw: null, isAvailable: false, display: '--', rawDisplay: '--', status: 'dim', label: 'Unavailable' };
    }
    if (!hasRaw && !hasPct) {
      return { value: null, raw: null, isAvailable: false, display: 'ERR', rawDisplay: 'ERR', status: 'alert', label: 'Out of bounds' };
    }

    const raw = hasRaw ? Math.round(rawVal) : Math.round((100 - rawPercent) * 4095 / 100);
    const computedPct = hasPct
      ? Math.round(rawPercent)
      : Math.round(Math.min(100, Math.max(0, 100 - (raw / 4095) * 100)));

    let status = 'normal';
    let label = 'Clean';
    if (raw > BOUNDS.air_quality_raw.moderateMax) {
      status = 'alert';
      label = 'Poor';
    } else if (raw > BOUNDS.air_quality_raw.goodMax) {
      status = 'warning';
      label = 'Moderate';
    }
    return {
      value: computedPct,
      raw: raw,
      isAvailable: true,
      display: computedPct.toString(),
      rawDisplay: raw.toString(),
      status,
      label,
      unit: '%'
    };
  }

  /**
   * Evaluates motion / orientation: Roll, Pitch, and Acceleration Magnitude from accel X/Y/Z
   */
  function processTilt(ax, ay, az) {
    if (!isNumeric(ax) || !isNumeric(ay) || !isNumeric(az)) {
      return {
        isAvailable: false,
        rollDeg: 0,
        pitchDeg: 0,
        mag: null,
        rollDisplay: '--°',
        pitchDisplay: '--°',
        magDisplay: '-- m/s²',
        status: 'dim',
        label: 'No IMU'
      };
    }

    const mag = Math.sqrt(ax * ax + ay * ay + az * az);
    const rollDeg = Math.round(Math.atan2(ay, az) * (180 / Math.PI));
    const pitchDeg = Math.round(Math.atan2(-ax, Math.sqrt(ay * ay + az * az)) * (180 / Math.PI));

    let status = 'blue';
    let label = 'Level';
    if (Math.abs(mag - 9.81) > 3.5) {
      status = 'warning';
      label = 'Moving';
    } else if (Math.abs(rollDeg) > 45 || Math.abs(pitchDeg) > 45) {
      status = 'warning';
      label = 'Tilted';
    }

    return {
      isAvailable: true,
      rollDeg,
      pitchDeg,
      mag: Number(mag.toFixed(2)),
      rollDisplay: `${rollDeg}°`,
      pitchDisplay: `${pitchDeg}°`,
      magDisplay: `${mag.toFixed(2)} m/s²`,
      status,
      label
    };
  }

  /**
   * Evaluates fall detection / motion state
   */
  function processActivity(rawVal, rawFallBool) {
    const isFallFlag = rawFallBool === true || rawFallBool === 1;
    const str = typeof rawVal === 'string' ? rawVal.trim().toLowerCase() : '';
    const isFallText = str === 'fall detected' || str === 'fall' || str === 'true' || str === '1';

    if (isFallFlag || isFallText) {
      return {
        value: 'Fall Detected',
        display: 'Fall Detected',
        status: 'alert',
        pillLabel: 'Alert'
      };
    }

    return {
      value: 'No Fall Detected',
      display: 'No Fall Detected',
      status: 'normal',
      pillLabel: 'Safe'
    };
  }

  /**
   * Normalizes an entire incoming payload according to the shared Data Contract.
   * Gracefully tolerates malformed or partial objects without crashing.
   */
  function normalize(payload) {
    if (!payload || typeof payload !== 'object') {
      return {
        isValid: false,
        error: 'Payload is null or not an object',
        deviceId: 'unknown',
        timestamp: new Date().toISOString(),
        isStale: true
      };
    }

    // Flexible column mapping: seamlessly handles whatever Amr names his columns in Supabase!
    const rawHR = payload.heart_rate_bpm !== undefined ? payload.heart_rate_bpm : (payload.heart_rate !== undefined ? payload.heart_rate : payload.hr);
    const rawSpO2 = payload.spo2_percent !== undefined ? payload.spo2_percent : (payload.spo2 !== undefined ? payload.spo2 : null);
    const rawTemp = payload.temperature_c !== undefined ? payload.temperature_c : (payload.temperature !== undefined ? payload.temperature : payload.temp);
    const rawHum = payload.humidity_percent !== undefined ? payload.humidity_percent : (payload.humidity !== undefined ? payload.humidity : payload.hum);
    const rawAir = payload.air_quality_raw !== undefined ? payload.air_quality_raw : (payload.air_quality !== undefined ? payload.air_quality : payload.air);
    const rawAirPct = payload.air_quality_percent !== undefined ? payload.air_quality_percent : payload.airQualityPercent;
    const rawAx = payload.accel_x !== undefined ? payload.accel_x : payload.accelX;
    const rawAy = payload.accel_y !== undefined ? payload.accel_y : payload.accelY;
    const rawAz = payload.accel_z !== undefined ? payload.accel_z : payload.accelZ;
    const rawActivity = payload.activity_level || payload.activity || payload.motion || payload.status || 'No Fall Detected';
    const rawFallBool = payload.fall_detected !== undefined ? payload.fall_detected : payload.fallDetected;
    const rawTime = payload.timestamp || payload.created_at || payload.time;
    const rawDevice = payload.device_id || payload.device || 'smart-pocket-01';

    const timestamp = rawTime ? new Date(rawTime) : new Date();
    const isTimestampValid = !isNaN(timestamp.getTime());
    const now = Date.now();
    // Marked stale if reading is older than 60 seconds
    const isStale = isTimestampValid ? (now - timestamp.getTime() > 60000) : true;

    return {
      isValid: true,
      deviceId: rawDevice,
      timestamp: isTimestampValid ? timestamp.toISOString() : new Date().toISOString(),
      timestampDate: isTimestampValid ? timestamp : new Date(),
      isStale: isStale,
      heartRate: processHeartRate(rawHR),
      spo2: processSpO2(rawSpO2),
      temperature: processTemperature(rawTemp),
      humidity: processHumidity(rawHum),
      airQuality: processAirQuality(rawAir, rawAirPct),
      activity: processActivity(rawActivity, rawFallBool),
      tilt: processTilt(rawAx, rawAy, rawAz)
    };
  }

  return {
    normalize,
    BOUNDS
  };
})();

// Export for module systems or attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TelemetryValidator;
} else {
  window.TelemetryValidator = TelemetryValidator;
}
