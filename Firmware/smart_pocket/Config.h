
#pragma once

// ==================================
// Smart Pocket Health Companion
// Configuration File
// ==================================

// Simulation Mode
// true  = Test without hardware
// false = Use real sensors
#define TEST_MODE true

// WiFi Settings
// false = WiFi disabled
// true  = WiFi enabled
#define ENABLE_WIFI false

// ==================================
// GPIO Pins
// ==================================

// DHT11 Sensor
#define DHT_PIN 4

// MQ135 Air Quality Sensor
#define MQ135_PIN 34

// LED
#define LED_PIN 2

// Push Button
#define BUTTON_PIN 27

// ==================================
// I2C Pins (MAX30102 + MPU6050)
// ==================================

#define SDA_PIN 21
#define SCL_PIN 22

// ==================================
// Serial Monitor
// ==================================

#define SERIAL_BAUD 115200

// ==================================
// Sensor Reading Interval
// ==================================

// Read sensors every 2000 milliseconds
#define SENSOR_INTERVAL 2000
