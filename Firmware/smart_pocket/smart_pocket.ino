
#include <Arduino.h>

// Project Files
#include "Config.h"
#include "Sensors.h"
#include "WiFimanager.h"

// =====================================
// Global Variables
// =====================================

unsigned long lastSensorRead = 0;

// =====================================
// Setup Function
// =====================================

void setup() {

  Serial.begin(SERIAL_BAUD);
  delay(1000);

  Serial.println();
  Serial.println("==========================");
  Serial.println("SMART POCKET STARTING...");
  Serial.println("==========================");

  // Initialize LED
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  // Initialize Push Button
  pinMode(BUTTON_PIN, INPUT_PULLUP);

  // Initialize Sensors
  initSensors();

  // Initialize WiFi
  initWiFi();

  Serial.println();
  Serial.println("System Ready!");
}

// =====================================
// Main Loop
// =====================================

void loop() {

  // Check WiFi connection
  checkWiFi();

  // Current time
  unsigned long currentMillis = millis();

  // Read sensors every 2 seconds
  if (currentMillis - lastSensorRead >=
      SENSOR_INTERVAL) {

    lastSensorRead = currentMillis;

    // Get sensor readings
    SensorData data = readSensors();

    // Print readings
    printSensorData(data);
  }
}
