
#include <Arduino.h>
#include <math.h>

#include "Config.h"
#include "Sensors.h"

// Initialize Sensors
void initSensors() {

  Serial.println("Initializing Sensors...");

  if (TEST_MODE) {
    Serial.println("Simulation Mode Active");
  } else {
    Serial.println("Hardware Mode Active");
  }
}

// Read Sensor Data
SensorData readSensors() {

  SensorData data = {};

  if (TEST_MODE) {

    float t = millis() / 1000.0f;

    // DHT11 Simulation
    data.temperature = 26.0f + sin(t * 0.1f);
    data.humidity = 50.0f + 5.0f * sin(t * 0.05f);

    // MAX30102 Simulation
    data.heartRate = 75.0f + 5.0f * sin(t * 0.2f);
    data.spo2 = 98.0f;

    // MPU6050 Simulation
    data.accelX = 0.1f * sin(t);
    data.accelY = 0.1f * cos(t);
    data.accelZ = 9.81f;

    data.gyroX = 0.01f;
    data.gyroY = 0.02f;
    data.gyroZ = 0.0f;

    // MQ135 Simulation
    data.airQualityRaw =
        1200 + (int)(100 * sin(t * 0.1f));

  } else {

    // Real sensor code will be added later
    data.temperature = NAN;
    data.humidity = NAN;

    data.heartRate = NAN;
    data.spo2 = NAN;

    data.accelX = NAN;
    data.accelY = NAN;
    data.accelZ = NAN;

    data.gyroX = NAN;
    data.gyroY = NAN;
    data.gyroZ = NAN;

    data.airQualityRaw = -1;
  }

  return data;
}

// Print Sensor Data
void printSensorData(const SensorData& data) {

  Serial.println();
  Serial.println("===== SMART POCKET =====");

  // DHT11
  Serial.print("Temperature: ");
  Serial.print(data.temperature);
  Serial.println(" C");

  Serial.print("Humidity: ");
  Serial.print(data.humidity);
  Serial.println(" %");

  // MAX30102
  Serial.print("Heart Rate: ");
  Serial.print(data.heartRate);
  Serial.println(" BPM");

  Serial.print("SpO2: ");
  Serial.print(data.spo2);
  Serial.println(" %");

  // MPU6050
  Serial.print("Accel X: ");
  Serial.println(data.accelX);

  Serial.print("Accel Y: ");
  Serial.println(data.accelY);

  Serial.print("Accel Z: ");
  Serial.println(data.accelZ);

  Serial.print("Gyro X: ");
  Serial.println(data.gyroX);

  Serial.print("Gyro Y: ");
  Serial.println(data.gyroY);

  Serial.print("Gyro Z: ");
  Serial.println(data.gyroZ);

  // MQ135
  Serial.print("MQ135 Raw ADC: ");
  Serial.println(data.airQualityRaw);

  Serial.println("========================");
}
