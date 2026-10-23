# Quality Assurance (QA) Test Report & Validation Matrix

**Project:** Smart Pocket — IoT Health Companion  
**Module:** Web Telemetry Dashboard  
**Owner:** Ali Ahmed (Dashboard, Testing & Documentation)  
**Branch:** `feature/dashboard`  
**Date of Testing:** October 23, 2026 (Sprint Day 1 Baseline)  

---

## 1. Executive Summary

This QA report documents verification of the **Smart Pocket Telemetry Dashboard**, testing the mock data simulation engine, normalization & validation module (`telemetry.js`), Chart.js real-time graphing, error handling, and responsive layout behavior.

---

## 2. QA Test Matrix

| ID | Test Scenario | Input / Action | Expected Result | Status | Notes / Evidence |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **TC-01** | **Valid Telemetry Stream** | Standard JSON conforming to Data Contract | All cards update with values, units, and status pills | **PASS** | Verified via `TelemetryValidator.normalize()` and UI display |
| **TC-02** | **Null Vital Signs (Finger Off)** | `heart_rate_bpm: null`, `spo2_percent: null` | Displays `--` and "Place finger"; no misleading zeros | **PASS** | Handled in `telemetry.js` & `app.js` |
| **TC-03** | **Missing / Partial Fields** | Payload missing `temperature_c` or `activity_level` | Gracefully falls back to `--` / "Unavailable" without crashing | **PASS** | Verified with partial object test |
| **TC-04** | **Malformed JSON Payload** | Non-object input (`null`, string, undefined) | Handled safely, marked invalid, logs diagnostic error | **PASS** | `normalize()` checks type and returns `{ isValid: false }` |
| **TC-05** | **Out-of-Bounds Extreme Input** | Heart Rate: 350 BPM, Temperature: 95°C | Marked as `ERR` with alert badge ("Out of bounds") | **PASS** | `BOUNDS` check in `telemetry.js` filters extremes |
| **TC-06** | **Chart Discontinuity (Gaps)** | Stream containing intermittent `null` vital signs | Chart leaves visual gaps rather than plunging to zero line | **PASS** | `spanGaps: false` configured on `vitalsChart` datasets |
| **TC-07** | **Out-of-Order History** | Historical array with unsorted timestamps | Array sorted chronologically prior to chart insertion | **PASS** | `DashboardCharts.loadHistory()` performs timestamp sorting |
| **TC-08** | **Stale Timestamp Detection** | Reading timestamp > 60 seconds old | Marked as `(Stale)` and device badge shows `STALE / OFFLINE` | **PASS** | Freshness calculation implemented in `telemetry.js` |
| **TC-09** | **Mock Mode Transparency** | Default initial startup | Data source badge clearly displays `MOCK DATA` | **PASS** | Verified in `app.js` and header badge |
| **TC-10** | **Live Mode Switch & Error Catch** | Toggle to Live API with no server running | Shows `API DISCONNECTED`, displays connection banner | **PASS** | Tested against unreachable `http://localhost:5000` |
| **TC-11** | **API Timeout Protection** | Backend hung/unresponsive for > 5 seconds | AbortController aborts request; UI does not freeze | **PASS** | `TIMEOUT_MS = 5000` enforced in `apiService.js` |
| **TC-12** | **Overlapping Request Guard** | Rapid consecutive polling triggers | Concurrent requests skipped until previous request finishes | **PASS** | `isFetching` concurrency flag in `apiService.js` |
| **TC-13** | **Mobile Responsive Viewport** | 375px mobile screen simulation | Single-column card stack, no horizontal overflow | **PASS** | Responsive CSS Grid (`minmax(260px, 1fr)`) |
| **TC-14** | **Hardware ESP32 Live Stream** | Real ESP32 sending via Wi-Fi to Backend | Real hardware telemetry displayed on dashboard | **BLOCKED** | Hardware integration pending (scheduled for Sprint Day 4–5) |

---

## 3. Test Evidence & Edge Case Validation Snippets

### A. Edge Case: Null Handling (Finger Lifted)
```javascript
// Test input
const input = { heart_rate_bpm: null, spo2_percent: null, temperature_c: 24.5 };
const result = TelemetryValidator.normalize(input);

// Result:
// result.heartRate.display === '--'
// result.heartRate.isAvailable === false
// result.heartRate.label === 'Place finger'
// (Does not display 0 BPM)
```

### B. Edge Case: Extreme / Corrupted Sensor Reading
```javascript
// Test input
const input = { heart_rate_bpm: 450, spo2_percent: 15 };
const result = TelemetryValidator.normalize(input);

// Result:
// result.heartRate.display === 'ERR'
// result.heartRate.label === 'Out of bounds'
// result.heartRate.status === 'alert'
```

---

## 4. Next Phase Testing (Sprint Day 4–5)

1. End-to-end integration test with **Amr Ramy's Backend API** once the server endpoint is deployed.
2. Verification of live readings from physical ESP32 and MAX30102 hardware under varying finger placement pressure.
