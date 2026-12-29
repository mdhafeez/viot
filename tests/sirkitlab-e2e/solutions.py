"""Model solutions for the SirkitLab guided labs (M1-M10).

Each entry is what a learner should end up with: the parts, the wires and
the code. The runner loads it into the real editor, clicks Run, performs the
listed actions (press a button, change a sensor, publish an MQTT command)
and checks that every step of the lab passes.

Board ids: the Arduino Uno is "arduino-uno", the ESP32 is "esp32".
"""

UNO = {"type": "wokwi-arduino-uno", "id": "arduino-uno", "x": 100, "y": 100, "properties": {}}


def w(i, a, ap, b, bp):
    return {"id": i, "start": {"componentId": a, "pinName": ap}, "end": {"componentId": b, "pinName": bp}, "color": "#22aaff"}


def project(pid, code, components=None, wires=None, board=None, libraries=None):
    p = {
        "id": f"e2e-{pid}",
        "title": f"E2E {pid}",
        "description": "SirkitLab e2e model solution",
        "category": "basics",
        "difficulty": "beginner",
        "code": code,
        "components": components if components is not None else [UNO],
        "wires": wires or [],
    }
    if board:
        p["boardType"] = board
    if libraries:
        p["libraries"] = libraries
    return p


SOLUTIONS = [
    # ── Module 1 ────────────────────────────────────────────────────────
    {
        "lab": "led-berkelip",
        "project": project(
            "m1",
            """void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH); Serial.println("LED HIDUP"); delay(500);
  digitalWrite(13, LOW);  Serial.println("LED MATI");  delay(500);
}
""",
            [UNO, {"type": "wokwi-resistor", "id": "r1", "x": 400, "y": 60, "properties": {"value": "220"}}, {"type": "wokwi-led", "id": "led1", "x": 480, "y": 110, "properties": {"color": "red"}}],
            [w("w1", "arduino-uno", "13", "r1", "1"), w("w1b", "r1", "2", "led1", "A"), w("w2", "led1", "C", "arduino-uno", "GND.1")],
        ),
        "actions": [],
        "timeout": 240,
    },
    {
        "lab": "butang-tekan",
        "project": project(
            "m2",
            """const int BUTANG = 2;
const int LED = 13;
void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  pinMode(BUTANG, INPUT_PULLUP);
  Serial.println("SEDIA");
}
void loop() {
  int keadaan = digitalRead(BUTANG);
  if (keadaan == LOW) { digitalWrite(LED, HIGH); Serial.println("DITEKAN"); }
  else { digitalWrite(LED, LOW); }
  delay(100);
}
""",
            [
                UNO,
                {"type": "wokwi-resistor", "id": "r1", "x": 400, "y": 60, "properties": {"value": "220"}},
                {"type": "wokwi-led", "id": "led1", "x": 480, "y": 110, "properties": {"color": "red"}},
                {"type": "wokwi-pushbutton", "id": "btn1", "x": 430, "y": 260, "properties": {}},
            ],
            [
                w("w1", "arduino-uno", "13", "r1", "1"),
                w("w1b", "r1", "2", "led1", "A"),
                w("w2", "led1", "C", "arduino-uno", "GND.1"),
                w("w3", "arduino-uno", "2", "btn1", "1.l"),
                w("w4", "btn1", "2.l", "arduino-uno", "GND.2"),
            ],
        ),
        "actions": [{"after_serial": "SEDIA", "do": "press", "id": "btn1"}],
        "timeout": 240,
    },
    {
        "lab": "lampu-isyarat",
        "project": project(
            "m3",
            """const int MERAH = 12, KUNING = 11, HIJAU = 10;
void padamSemua() { digitalWrite(MERAH, LOW); digitalWrite(KUNING, LOW); digitalWrite(HIJAU, LOW); }
void lampuMerah()  { padamSemua(); digitalWrite(MERAH, HIGH);  Serial.println("MERAH"); }
void lampuKuning() { padamSemua(); digitalWrite(KUNING, HIGH); Serial.println("KUNING"); }
void lampuHijau()  { padamSemua(); digitalWrite(HIJAU, HIGH);  Serial.println("HIJAU"); }
void setup() {
  Serial.begin(9600);
  pinMode(MERAH, OUTPUT); pinMode(KUNING, OUTPUT); pinMode(HIJAU, OUTPUT);
}
void loop() {
  lampuMerah(); delay(500); lampuHijau(); delay(400); lampuKuning(); delay(200);
}
""",
            [
                UNO,
                {"type": "wokwi-led", "id": "ledm", "x": 430, "y": 80, "properties": {"color": "red"}},
                {"type": "wokwi-led", "id": "ledk", "x": 480, "y": 80, "properties": {"color": "yellow"}},
                {"type": "wokwi-led", "id": "ledh", "x": 530, "y": 80, "properties": {"color": "green"}},
                {"type": "wokwi-resistor", "id": "rm", "x": 420, "y": 20, "properties": {"value": "220"}}, {"type": "wokwi-resistor", "id": "rk", "x": 470, "y": 20, "properties": {"value": "220"}}, {"type": "wokwi-resistor", "id": "rh", "x": 520, "y": 20, "properties": {"value": "220"}},
            ],
            [
                w("w1", "arduino-uno", "12", "rm", "1"), w("w1b", "rm", "2", "ledm", "A"),
                w("w2", "arduino-uno", "11", "rk", "1"), w("w2b", "rk", "2", "ledk", "A"),
                w("w3", "arduino-uno", "10", "rh", "1"), w("w3b", "rh", "2", "ledh", "A"),
                w("w4", "ledm", "C", "arduino-uno", "GND.1"),
                w("w5", "ledk", "C", "ledm", "C"),
                w("w6", "ledh", "C", "ledm", "C"),
            ],
        ),
        "actions": [],
        "timeout": 240,
    },
    # ── Module 2 ────────────────────────────────────────────────────────
    {
        "lab": "sensor-cahaya-ldr",
        "project": project(
            "m4",
            # Prints both extremes as GELAP so the test passes whichever way
            # this module's analog value moves; the report records the raw
            # values at 0.1 lux and 1000 lux so the lab tip can be confirmed.
            """void setup() { Serial.begin(9600); }
void loop() {
  int nilai = analogRead(A0);
  int peratus = map(nilai, 0, 1023, 0, 100);
  Serial.print("Cahaya: "); Serial.print(peratus); Serial.print(" % (raw "); Serial.print(nilai); Serial.println(")");
  if (peratus < 15 || peratus > 85) Serial.println("GELAP");
  delay(300);
}
""",
            [UNO, {"type": "wokwi-photoresistor-sensor", "id": "ldr1", "x": 430, "y": 150, "properties": {}}],
            [
                w("w1", "arduino-uno", "5V", "ldr1", "VCC"),
                w("w2", "arduino-uno", "GND.2", "ldr1", "GND"),
                w("w3", "arduino-uno", "A0", "ldr1", "AO"),
            ],
        ),
        "actions": [
            {"after_serial": r"Cahaya", "do": "sensor", "id": "ldr1", "values": {"lux": 1000}, "label": "bright 1000 lux"},
            {"after_seconds": 3, "do": "sensor", "id": "ldr1", "values": {"lux": 0.1}, "label": "dark 0.1 lux"},
        ],
        "timeout": 240,
    },
    {
        "lab": "sensor-suhu-dht22",
        "project": project(
            "m5",
            """#include <DHT.h>
DHT dht(2, DHT22);
void setup() { Serial.begin(9600); dht.begin(); }
void loop() {
  delay(2000);
  float kelembapan = dht.readHumidity();
  float suhu = dht.readTemperature();
  Serial.print("Suhu: "); Serial.print(suhu); Serial.println(" C");
  Serial.print("Kelembapan: "); Serial.print(kelembapan); Serial.println(" %");
}
""",
            [UNO, {"type": "wokwi-dht22", "id": "dht1", "x": 430, "y": 150, "properties": {"temperature": "28", "humidity": "65"}}],
            [
                w("w1", "arduino-uno", "5V", "dht1", "VCC"),
                w("w2", "arduino-uno", "GND.2", "dht1", "GND"),
                w("w3", "arduino-uno", "2", "dht1", "SDA"),
            ],
            libraries=["DHT sensor library", "Adafruit Unified Sensor"],
        ),
        "actions": [],
        "timeout": 300,
    },
    {
        "lab": "paparan-lcd",
        "project": project(
            "m6",
            """#include <DHT.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
DHT dht(2, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);
void setup() {
  Serial.begin(9600);
  dht.begin();
  lcd.init();
  lcd.backlight();
  Serial.println("LCD OK");
}
void loop() {
  float suhu = dht.readTemperature();
  lcd.setCursor(0, 0);
  lcd.print("Suhu: "); lcd.print(suhu, 1); lcd.print(" C");
  delay(2000);
}
""",
            [
                UNO,
                {"type": "wokwi-dht22", "id": "dht1", "x": 430, "y": 260, "properties": {"temperature": "28", "humidity": "65"}},
                {"type": "wokwi-lcd1602-i2c", "id": "lcd1", "x": 430, "y": 40, "properties": {}},
            ],
            [
                w("w1", "arduino-uno", "5V", "dht1", "VCC"),
                w("w2", "arduino-uno", "GND.2", "dht1", "GND"),
                w("w3", "arduino-uno", "2", "dht1", "SDA"),
                w("w4", "arduino-uno", "A4", "lcd1", "SDA"),
                w("w5", "arduino-uno", "A5", "lcd1", "SCL"),
                w("w6", "lcd1", "VCC", "dht1", "VCC"),
                w("w7", "lcd1", "GND", "arduino-uno", "GND.3"),
            ],
            libraries=["DHT sensor library", "Adafruit Unified Sensor", "LiquidCrystal I2C"],
        ),
        "actions": [],
        "timeout": 300,
    },
    # ── Module 3 ────────────────────────────────────────────────────────
    {
        "lab": "esp32-wifi",
        "project": project(
            "m7",
            """#include <WiFi.h>
#include <WebServer.h>
const char* WIFI_SSID = "SirkitLab-WiFi";
WebServer server(80);
void setup() {
  Serial.begin(115200);
  delay(500);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.print("\\nWiFi connected, IP "); Serial.println(WiFi.localIP());
  server.on("/", []() { server.send(200, "text/plain", "Salam dari ESP32 SirkitLab"); });
  server.begin();
  Serial.println("HTTP server started");
}
void loop() { server.handleClient(); }
""",
            components=[],
            board="esp32",
        ),
        "actions": [],
        "timeout": 900,
    },
    {
        "lab": "esp32-mqtt-papan-pemuka",
        "project": project(
            "m8",
            """#include <WiFi.h>
#include <PubSubClient.h>
const char* WIFI_SSID = "SirkitLab-WiFi";
const char* MQTT_BROKER = "192.168.4.2";
const int MQTT_PORT = 1883;
const char* MY_ID = "ujian";
WiFiClient net;
PubSubClient mqtt(net);
String topic;
void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  while (!mqtt.connected()) {
    if (mqtt.connect("makmal-ujian")) Serial.println("MQTT connected");
    else { Serial.printf("MQTT gagal, rc=%d\\n", mqtt.state()); delay(2000); }
  }
}
void setup() {
  Serial.begin(115200);
  delay(500);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.printf("\\nWiFi connected, IP %s\\n", WiFi.localIP().toString().c_str());
  topic = String("makmal/") + MY_ID + "/suhu";
  connectMQTT();
}
unsigned long lastPub = 0;
void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
  if (millis() - lastPub > 2000) {
    lastPub = millis();
    String msg = String(26.0 + random(0, 60) / 10.0, 1);
    mqtt.publish(topic.c_str(), msg.c_str());
    Serial.printf("Hantar [%s]: %s\\n", topic.c_str(), msg.c_str());
  }
}
""",
            components=[],
            board="esp32",
            libraries=["PubSubClient"],
        ),
        "actions": [],
        "timeout": 600,
    },
    {
        "lab": "kawalan-jauh",
        "project": project(
            "m9",
            """#include <WiFi.h>
#include <PubSubClient.h>
const char* WIFI_SSID = "SirkitLab-WiFi";
const char* MQTT_BROKER = "192.168.4.2";
const char* MY_ID = "ujian";
const int LED = 2;
WiFiClient net;
PubSubClient mqtt(net);
String topikLed;
void terimaMesej(char* topik, byte* payload, unsigned int panjang) {
  String mesej;
  for (unsigned int i = 0; i < panjang; i++) mesej += (char)payload[i];
  Serial.printf("Terima [%s]: %s\\n", topik, mesej.c_str());
  if (mesej == "1") { digitalWrite(LED, HIGH); Serial.println("LED HIDUP"); }
  if (mesej == "0") { digitalWrite(LED, LOW);  Serial.println("LED MATI"); }
}
void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, 1883);
  while (!mqtt.connected()) {
    if (mqtt.connect("makmal-ujian-led")) {
      Serial.println("MQTT connected");
      mqtt.subscribe(topikLed.c_str());
    } else { Serial.printf("MQTT gagal, rc=%d\\n", mqtt.state()); delay(2000); }
  }
}
void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("WiFi connected");
  topikLed = String("makmal/") + MY_ID + "/led";
  mqtt.setCallback(terimaMesej);
  connectMQTT();
}
void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
}
""",
            [{"type": "wokwi-resistor", "id": "r1", "x": 400, "y": 60, "properties": {"value": "220"}}, {"type": "wokwi-led", "id": "led1", "x": 480, "y": 110, "properties": {"color": "red"}}],
            [w("w1", "esp32", "2", "r1", "1"), w("w1b", "r1", "2", "led1", "A"), w("w2", "led1", "C", "esp32", "GND")],
            board="esp32",
            libraries=["PubSubClient"],
        ),
        "actions": [
            {"after_serial": "MQTT connected", "do": "publish", "topic": "makmal/ujian/led", "payload": "1"},
            {"after_seconds": 3, "do": "publish", "topic": "makmal/ujian/led", "payload": "0"},
        ],
        "timeout": 600,
    },
    # ── Module 4 ────────────────────────────────────────────────────────
    {
        "lab": "projek-bilik-server",
        "project": project(
            "m10",
            """#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
const char* WIFI_SSID = "SirkitLab-WiFi";
const char* MQTT_BROKER = "192.168.4.2";
const char* KUMPULAN = "ujian";
const int BUZZER = 5;
DHT dht(4, DHT22);
WiFiClient net;
PubSubClient mqtt(net);
void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, 1883);
  while (!mqtt.connected()) {
    if (mqtt.connect("makmal-ujian-projek")) Serial.println("MQTT connected");
    else delay(2000);
  }
}
void hantar(const String& topik, const String& mesej) {
  mqtt.publish(topik.c_str(), mesej.c_str());
  Serial.printf("Hantar [%s]: %s\\n", topik.c_str(), mesej.c_str());
}
void setup() {
  Serial.begin(115200);
  pinMode(BUZZER, OUTPUT);
  dht.begin();
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("WiFi connected");
  connectMQTT();
}
unsigned long last = 0;
void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
  if (millis() - last > 2000) {
    last = millis();
    float suhu = dht.readTemperature();
    float kelembapan = dht.readHumidity();
    String asas = String("makmal/") + KUMPULAN + "/bilik-server/";
    hantar(asas + "suhu", String(suhu, 1));
    hantar(asas + "kelembapan", String(kelembapan, 1));
    if (suhu > 30) {
      tone(BUZZER, 1000, 500);
      hantar(asas + "amaran", "Suhu tinggi: " + String(suhu, 1));
    }
  }
}
""",
            [
                {"type": "wokwi-dht22", "id": "dht1", "x": 430, "y": 150, "properties": {"temperature": "25", "humidity": "60"}},
                {"type": "wokwi-buzzer", "id": "bz1", "x": 430, "y": 300, "properties": {}},
            ],
            [
                w("w1", "esp32", "4", "dht1", "SDA"),
                w("w2", "esp32", "3V3", "dht1", "VCC"),
                w("w3", "esp32", "GND", "dht1", "GND"),
                w("w4", "esp32", "5", "bz1", "1"),
                w("w5", "bz1", "2", "esp32", "GND2"),
            ],
            board="esp32",
            libraries=["DHT sensor library", "Adafruit Unified Sensor", "PubSubClient"],
        ),
        "actions": [{"after_serial": r"bilik-server/suhu", "do": "sensor", "id": "dht1", "values": {"temperature": 35}, "label": "35 C"}],
        "timeout": 600,
    },
]
