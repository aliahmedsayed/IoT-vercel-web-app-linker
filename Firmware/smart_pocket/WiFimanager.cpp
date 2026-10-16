
#include <Arduino.h>
#include <WiFi.h>

#include "Config.h"
#include "WiFimanager.h"

// =====================================
// WiFi Credentials
// =====================================

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// =====================================
// Initialize WiFi
// =====================================

void initWiFi() {

  if (!ENABLE_WIFI) {
    Serial.println("WiFi Disabled");
    return;
  }

  Serial.println("Initializing WiFi...");

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long startTime = millis();

  while (WiFi.status() != WL_CONNECTED &&
         millis() - startTime < 10000) {

    Serial.print(".");
    delay(500);
  }

  if (WiFi.status() == WL_CONNECTED) {

    Serial.println();
    Serial.println("WiFi Connected!");

    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());

  } else {

    Serial.println();
    Serial.println("WiFi Connection Failed!");
  }
}

// =====================================
// Check WiFi Connection
// =====================================

void checkWiFi() {

  if (!ENABLE_WIFI) {
    return;
  }

  if (WiFi.status() != WL_CONNECTED) {

    static unsigned long lastRetry = 0;

    if (millis() - lastRetry >= 10000) {

      lastRetry = millis();

      Serial.println("Reconnecting WiFi...");
      WiFi.reconnect();
    }
  }
}
