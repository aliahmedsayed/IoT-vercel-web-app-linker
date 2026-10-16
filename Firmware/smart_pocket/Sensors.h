
#pragma once

// =====================================
// Smart Pocket Health Companion
// Sensors Header File
// =====================================

// Structure to store sensor readings
struct SensorData {

  // DHT11 - Temperature & Humidity
  float temperature;
  float humidity;

  // MAX30102 - Heart Rate & SpO2
  float heartRate;
  float spo2;

  // MPU6050 - Accelerometer
  float accelX;
  float accelY;
  float accelZ;

  // MPU6050 - Gyroscope
  float gyroX;
  float gyroY;
  float gyroZ;

  // MQ135 - Air Quality
  int airQualityRaw;
};

// =====================================
// Function Declarations
// =====================================

// Initialize all sensors
void initSensors();

// Read data from all sensors
SensorData readSensors();

// Print readings to Serial Monitor
void printSensorData(const SensorData& data);
