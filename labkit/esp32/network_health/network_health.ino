// Arduino-ESP32 teaching sketch. Select your actual board and record core version.
// No GPIO wiring. Plain HTTP is only for non-sensitive data on an isolated lab SSID.
#include <WiFi.h>
#include <WebServer.h>
#include "secrets.h"

WebServer server(80);
uint32_t lastReconnect = 0;
bool wasConnected = false;

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(LAB_WIFI_SSID, LAB_WIFI_PASSWORD);
  server.on("/health", HTTP_GET, []() {
    String body = "{\"status\":\"victorious-course-ok\",\"device\":\"esp32-lab\",\"uptime_seconds\":";
    body += String(millis() / 1000);
    body += "}";
    server.sendHeader("Cache-Control", "no-store");
    server.send(200, "application/json", body);
  });
  server.onNotFound([]() { server.send(404, "text/plain", "practice-route-not-found"); });
  server.begin();
  Serial.println("Connecting to the configured practice network; password is not logged.");
}

void loop() {
  const bool connected = WiFi.status() == WL_CONNECTED;
  if (connected && !wasConnected) {
    Serial.print("Practice address: ");
    Serial.println(WiFi.localIP());
  }
  if (!connected && wasConnected) Serial.println("Practice link disconnected.");
  wasConnected = connected;
  const uint32_t now = millis();
  if (!connected && uint32_t(now - lastReconnect) >= 10000) {
    lastReconnect = now;
    Serial.println("Requesting reconnect.");
    WiFi.reconnect();
  }
  server.handleClient();
  delay(2);
}
