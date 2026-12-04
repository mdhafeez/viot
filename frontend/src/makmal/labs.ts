/**
 * MakmalIoT sample guided labs (Bahasa Melayu first, English second).
 *
 * To add a lab: copy one object below, give it a new `id`, write its starter
 * project and steps. Checks are described in ./types.ts. Keep instructions
 * short; the AI tutor (when enabled) gets the step text as context.
 */

import type { Lab } from './types';

// ── Lab 1: LED berkelip ─────────────────────────────────────────────────
const LAB1_STARTER = `// Makmal 1: LED Berkelip
// Tugasan: sambung LED pada pin 13 dan buat ia berkelip setiap 1 saat.

void setup() {
  // TODO 1: mulakan Serial pada 9600 baud
  // TODO 2: tetapkan pin 13 sebagai OUTPUT
}

void loop() {
  // TODO 3: hidupkan LED, cetak "LED HIDUP", tunggu 1000 ms
  // TODO 4: matikan LED, cetak "LED MATI", tunggu 1000 ms
}
`;

const ledBlink: Lab = {
  id: 'led-berkelip',
  title: { ms: 'LED Berkelip', en: 'Blinking LED' },
  summary: {
    ms: 'Sambung LED pada Arduino Uno dan tulis kod pertama anda: pinMode, digitalWrite dan delay.',
    en: 'Wire an LED to an Arduino Uno and write your first code: pinMode, digitalWrite and delay.',
  },
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 20,
  maxHintLevel: 3,
  starter: {
    id: 'makmal-led-berkelip',
    title: 'Makmal 1: LED Berkelip',
    description: 'MakmalIoT guided lab starter',
    category: 'basics',
    difficulty: 'beginner',
    code: LAB1_STARTER,
    components: [{ type: 'wokwi-arduino-uno', id: 'arduino-uno', x: 100, y: 100, properties: {} }],
    wires: [],
  },
  steps: [
    {
      id: 'tambah-led',
      title: { ms: 'Tambah LED pada kanvas', en: 'Add an LED to the canvas' },
      instructions: {
        ms: 'Klik butang Tambah pada kanvas, cari "LED" dan letakkan satu LED di sebelah Arduino Uno.',
        en: 'Click the Add button on the canvas, search for "LED" and place one LED next to the Arduino Uno.',
      },
      checks: [{ kind: 'component', metadataId: 'led', label: { ms: 'Ada LED pada kanvas', en: 'An LED is on the canvas' } }],
    },
    {
      id: 'sambung-led',
      title: { ms: 'Sambung LED', en: 'Wire the LED' },
      instructions: {
        ms: 'Sambung kaki Anode (A, kaki panjang) LED ke pin 13, dan kaki Cathode (C) ke GND.\nPilihan: letak perintang 220 Ω di antara pin 13 dan Anode, seperti litar sebenar.',
        en: 'Wire the LED Anode (A, long leg) to pin 13 and the Cathode (C) to GND.\nOptional: put a 220 Ω resistor between pin 13 and the Anode, like a real circuit.',
      },
      checks: [
        {
          kind: 'connected',
          a: { part: 'led', pin: '^A$' },
          b: { part: 'board', pin: '^(D)?13$' },
          label: { ms: 'Anode LED bersambung ke pin 13', en: 'LED Anode connected to pin 13' },
        },
        {
          kind: 'connected',
          a: { part: 'led', pin: '^C$' },
          b: { part: 'board', pin: '^GND' },
          label: { ms: 'Cathode LED bersambung ke GND', en: 'LED Cathode connected to GND' },
        },
      ],
    },
    {
      id: 'tulis-kod',
      title: { ms: 'Tulis kod', en: 'Write the code' },
      instructions: {
        ms: 'Lengkapkan TODO dalam sketch.ino: Serial.begin(9600), pinMode(13, OUTPUT), kemudian dalam loop() guna digitalWrite(13, HIGH/LOW) dan delay(1000).',
        en: 'Complete the TODOs in sketch.ino: Serial.begin(9600), pinMode(13, OUTPUT), then in loop() use digitalWrite(13, HIGH/LOW) and delay(1000).',
      },
      checks: [
        { kind: 'code', pattern: 'Serial\\.begin\\s*\\(\\s*9600\\s*\\)', label: { ms: 'Serial.begin(9600) ditulis', en: 'Serial.begin(9600) written' } },
        { kind: 'code', pattern: 'pinMode\\s*\\(\\s*13\\s*,\\s*OUTPUT\\s*\\)', label: { ms: 'Pin 13 ditetapkan sebagai OUTPUT', en: 'Pin 13 set as OUTPUT' } },
        { kind: 'code', pattern: 'digitalWrite\\s*\\(\\s*13\\s*,\\s*HIGH\\s*\\)', label: { ms: 'LED dihidupkan (HIGH)', en: 'LED turned on (HIGH)' } },
        { kind: 'code', pattern: 'digitalWrite\\s*\\(\\s*13\\s*,\\s*LOW\\s*\\)', label: { ms: 'LED dimatikan (LOW)', en: 'LED turned off (LOW)' } },
      ],
    },
    {
      id: 'run',
      title: { ms: 'Run dan semak Serial Monitor', en: 'Run and check the Serial Monitor' },
      instructions: {
        ms: 'Klik Run. LED patut berkelip, dan Serial Monitor patut menunjukkan "LED HIDUP" dan "LED MATI" silih berganti.',
        en: 'Click Run. The LED should blink, and the Serial Monitor should show "LED HIDUP" and "LED MATI" in turn.',
      },
      checks: [
        { kind: 'serial', pattern: 'LED\\s+HIDUP', flags: 'i', label: { ms: '"LED HIDUP" dicetak', en: '"LED HIDUP" printed' } },
        { kind: 'serial', pattern: 'LED\\s+MATI', flags: 'i', label: { ms: '"LED MATI" dicetak', en: '"LED MATI" printed' } },
      ],
    },
  ],
};

// ── Lab 2: Sensor suhu DHT22 ────────────────────────────────────────────
const LAB2_STARTER = `// Makmal 2: Sensor Suhu dan Kelembapan (DHT22)
// Tugasan: baca suhu dan kelembapan setiap 2 saat dan cetak ke Serial Monitor.
// Library: DHT sensor library (Adafruit) sudah dipasang untuk makmal ini.

#include <DHT.h>

#define DHT_PIN 2
#define DHT_TYPE DHT22

DHT dht(DHT_PIN, DHT_TYPE);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);
  // TODO 1: baca kelembapan dengan dht.readHumidity()
  // TODO 2: baca suhu dengan dht.readTemperature()
  // TODO 3: cetak "Suhu: <nilai> C" dan "Kelembapan: <nilai> %"
}
`;

const dht22: Lab = {
  id: 'sensor-suhu-dht22',
  title: { ms: 'Sensor Suhu DHT22', en: 'DHT22 Temperature Sensor' },
  summary: {
    ms: 'Sambung sensor DHT22, baca suhu dan kelembapan, dan papar nilainya. Asas untuk projek pemantauan bilik server atau ladang.',
    en: 'Wire a DHT22 sensor, read temperature and humidity, and print the values. The basis for server-room or farm monitoring.',
  },
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 30,
  maxHintLevel: 2,
  starter: {
    id: 'makmal-sensor-suhu-dht22',
    title: 'Makmal 2: Sensor Suhu DHT22',
    description: 'MakmalIoT guided lab starter',
    category: 'sensors',
    difficulty: 'beginner',
    libraries: ['DHT sensor library'],
    code: LAB2_STARTER,
    components: [{ type: 'wokwi-arduino-uno', id: 'arduino-uno', x: 100, y: 100, properties: {} }],
    wires: [],
  },
  steps: [
    {
      id: 'tambah-dht22',
      title: { ms: 'Tambah sensor DHT22', en: 'Add a DHT22 sensor' },
      instructions: {
        ms: 'Tambah komponen "DHT22" pada kanvas.',
        en: 'Add a "DHT22" component to the canvas.',
      },
      checks: [{ kind: 'component', metadataId: 'dht22', label: { ms: 'Ada DHT22 pada kanvas', en: 'A DHT22 is on the canvas' } }],
    },
    {
      id: 'sambung-dht22',
      title: { ms: 'Sambung DHT22', en: 'Wire the DHT22' },
      instructions: {
        ms: 'Sambung VCC ke 5V, GND ke GND, dan pin data (SDA) ke pin 2.',
        en: 'Wire VCC to 5V, GND to GND, and the data pin (SDA) to pin 2.',
      },
      checks: [
        { kind: 'connected', a: { part: 'dht22', pin: '^VCC$' }, b: { part: 'board', pin: '^5V$' }, label: { ms: 'VCC ke 5V', en: 'VCC to 5V' } },
        { kind: 'connected', a: { part: 'dht22', pin: '^GND$' }, b: { part: 'board', pin: '^GND' }, label: { ms: 'GND ke GND', en: 'GND to GND' } },
        { kind: 'connected', a: { part: 'dht22', pin: '^SDA$' }, b: { part: 'board', pin: '^(D)?2$' }, label: { ms: 'Data (SDA) ke pin 2', en: 'Data (SDA) to pin 2' } },
      ],
    },
    {
      id: 'baca-sensor',
      title: { ms: 'Baca nilai sensor', en: 'Read the sensor' },
      instructions: {
        ms: 'Lengkapkan TODO: simpan hasil dht.readHumidity() dan dht.readTemperature() dalam pemboleh ubah float, kemudian cetak dengan Serial.print.',
        en: 'Complete the TODOs: store dht.readHumidity() and dht.readTemperature() in float variables, then print them with Serial.print.',
      },
      checks: [
        { kind: 'code', pattern: 'readTemperature\\s*\\(', label: { ms: 'Suhu dibaca', en: 'Temperature read' } },
        { kind: 'code', pattern: 'readHumidity\\s*\\(', label: { ms: 'Kelembapan dibaca', en: 'Humidity read' } },
      ],
    },
    {
      id: 'run-dht22',
      title: { ms: 'Run dan ubah suhu', en: 'Run and change the temperature' },
      instructions: {
        ms: 'Klik Run. Serial Monitor patut menunjukkan "Suhu: ... C". Klik DHT22 semasa simulasi berjalan dan ubah slider suhu untuk lihat nilai berubah.',
        en: 'Click Run. The Serial Monitor should show "Suhu: ... C". Click the DHT22 while it runs and move the temperature slider to see the value change.',
      },
      checks: [
        { kind: 'serial', pattern: 'Suhu\\s*:\\s*-?\\d+(\\.\\d+)?', flags: 'i', label: { ms: 'Nilai suhu dicetak', en: 'Temperature value printed' } },
        { kind: 'serial', pattern: 'Kelembapan\\s*:\\s*\\d+(\\.\\d+)?', flags: 'i', label: { ms: 'Nilai kelembapan dicetak', en: 'Humidity value printed' } },
      ],
    },
  ],
};

// ── Lab 3: ESP32 ke IoT cloud lab (MQTT) ────────────────────────────────
const LAB3_STARTER = `// Makmal 3: ESP32 hantar data ke papan pemuka (MQTT)
// ESP32 menyertai WiFi simulasi "Velxio-GUEST", kemudian menghantar suhu
// ke broker MQTT MakmalIoT setiap 3 saat. Data dipaparkan di Papan Pemuka.

#include <WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "Velxio-GUEST";   // AP terbuka dalam simulator

// TODO 1: isi alamat broker MakmalIoT (lihat langkah makmal)
const char* MQTT_BROKER = "";
const int MQTT_PORT = 1883;

// TODO 2: tukar kepada nama anda (huruf kecil, tanpa ruang), contoh "ali"
const char* MY_ID = "peserta1";

WiFiClient net;
PubSubClient mqtt(net);
String topic;

void connectWiFi() {
  Serial.printf("WiFi: menyertai %s ...\\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.printf("\\nWiFi connected, IP %s\\n", WiFi.localIP().toString().c_str());
}

void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  while (!mqtt.connected()) {
    String cid = String("makmal-") + MY_ID;
    if (mqtt.connect(cid.c_str())) {
      Serial.println("MQTT connected");
    } else {
      Serial.printf("MQTT gagal, rc=%d, cuba lagi dalam 2 saat\\n", mqtt.state());
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  connectWiFi();
  // TODO 3: bina topik dalam bentuk "makmal/<MY_ID>/suhu"
  topic = "";
  connectMQTT();
}

unsigned long lastPub = 0;

void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
  if (millis() - lastPub > 3000) {
    lastPub = millis();
    float suhu = 26.0 + random(0, 60) / 10.0;   // nilai contoh 26.0 hingga 31.9
    String msg = String(suhu, 1);
    mqtt.publish(topic.c_str(), msg.c_str());
    Serial.printf("Hantar [%s]: %s\\n", topic.c_str(), msg.c_str());
  }
}
`;

const esp32Mqtt: Lab = {
  id: 'esp32-mqtt-papan-pemuka',
  title: { ms: 'ESP32 ke Papan Pemuka (MQTT)', en: 'ESP32 to the Dashboard (MQTT)' },
  summary: {
    ms: 'Sambungkan ESP32 ke WiFi, hantar data suhu ke broker MQTT MakmalIoT dan lihat graf di Papan Pemuka.',
    en: 'Connect an ESP32 to WiFi, send temperature data to the MakmalIoT MQTT broker and see the chart on the Dashboard.',
  },
  boardKind: 'esp32',
  difficulty: 'intermediate',
  minutes: 40,
  maxHintLevel: 2,
  starter: {
    id: 'makmal-esp32-mqtt',
    title: 'Makmal 3: ESP32 ke Papan Pemuka',
    description: 'MakmalIoT guided lab starter',
    category: 'communication',
    difficulty: 'intermediate',
    boardType: 'esp32',
    libraries: ['PubSubClient'],
    code: LAB3_STARTER,
    components: [],
    wires: [],
  },
  steps: [
    {
      id: 'tetapan-broker',
      title: { ms: 'Tetapkan broker dan topik', en: 'Set the broker and topic' },
      instructions: {
        ms: 'TODO 1: isi MQTT_BROKER dengan "192.168.4.2" (alamat broker MakmalIoT dari dalam simulator).\nTODO 2: tukar MY_ID kepada nama anda.\nTODO 3: bina topik dengan String("makmal/") + MY_ID + "/suhu".',
        en: 'TODO 1: set MQTT_BROKER to "192.168.4.2" (the MakmalIoT broker address from inside the simulator).\nTODO 2: change MY_ID to your name.\nTODO 3: build the topic with String("makmal/") + MY_ID + "/suhu".',
      },
      checks: [
        { kind: 'code', pattern: 'MQTT_BROKER\\s*=\\s*"192\\.168\\.4\\.2"', label: { ms: 'Alamat broker betul', en: 'Broker address correct' } },
        { kind: 'code', pattern: 'topic\\s*=\\s*[^;]*"makmal/', label: { ms: 'Topik bermula dengan makmal/', en: 'Topic starts with makmal/' } },
      ],
    },
    {
      id: 'wifi',
      title: { ms: 'Run dan sambung WiFi', en: 'Run and join WiFi' },
      instructions: {
        ms: 'Klik Run (compile ESP32 mengambil masa lebih lama kali pertama). Buka Serial Monitor pada 115200 dan tunggu "WiFi connected".',
        en: 'Click Run (the first ESP32 compile takes longer). Open the Serial Monitor at 115200 and wait for "WiFi connected".',
      },
      checks: [{ kind: 'serial', pattern: 'WiFi connected', flags: 'i', label: { ms: 'ESP32 bersambung ke WiFi', en: 'ESP32 joined WiFi' } }],
    },
    {
      id: 'mqtt',
      title: { ms: 'Sambung ke broker MQTT', en: 'Connect to the MQTT broker' },
      instructions: {
        ms: 'Serial Monitor patut menunjukkan "MQTT connected". Jika anda nampak "MQTT gagal", semak alamat broker.',
        en: 'The Serial Monitor should show "MQTT connected". If you see "MQTT gagal", check the broker address.',
      },
      checks: [{ kind: 'serial', pattern: 'MQTT connected', flags: 'i', label: { ms: 'Bersambung ke broker', en: 'Connected to the broker' } }],
    },
    {
      id: 'papan-pemuka',
      title: { ms: 'Lihat data di Papan Pemuka', en: 'See the data on the Dashboard' },
      instructions: {
        ms: 'Buka Papan Pemuka (butang di bahagian atas panel ini). Topik makmal/<nama>/suhu anda patut muncul dengan graf suhu.',
        en: 'Open the Dashboard (button at the top of this panel). Your makmal/<name>/suhu topic should appear with a temperature chart.',
      },
      checks: [{ kind: 'mqtt', topicPattern: '^makmal/[^/]+/suhu$', label: { ms: 'Data suhu diterima oleh broker', en: 'Temperature data received by the broker' } }],
    },
  ],
};

export const LABS: Lab[] = [ledBlink, dht22, esp32Mqtt];

export function getLab(id: string | null | undefined): Lab | undefined {
  return LABS.find((l) => l.id === id);
}
