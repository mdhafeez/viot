# SirkitLab lab test report

- When: 2026-12-04 07:57:00 UTC
- Commit: 7049694abdbcd550b8c5f82c88cd6296950474a3
- Result: **6/10 labs passed**

| Lab | Result | Checks | Time |
| --- | --- | --- | --- |
| M1 led-berkelip | FAIL | 7/9 | 240 s |
| M2 butang-tekan | FAIL | 6/7 | 240 s |
| M3 lampu-isyarat | FAIL | 8/11 | 241 s |
| M4 sensor-cahaya-ldr | PASS | 8/8 | 12 s |
| M5 sensor-suhu-dht22 | PASS | 8/8 | 12 s |
| M6 paparan-lcd | PASS | 9/9 | 9 s |
| M7 esp32-wifi | PASS | 6/6 | 211 s |
| M8 esp32-mqtt-papan-pemuka | PASS | 5/5 | 39 s |
| M9 kawalan-jauh | FAIL | 4/7 | 600 s |
| M10 projek-bilik-server | PASS | 12/12 | 50 s |

## M1 led-berkelip: FAIL

Failing checks:

- run: "LED HIDUP" printed
- run: "LED MATI" printed

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['led1:led'], 'wires': 2, 'files': ['sketch.ino']}
- clicked Run at 4s

Serial (tail):

```


```

Page text (tail):

```
SirkitLab
File
Edit
View
Run
Account
Help
Libraries
Arduino Uno
Serial
Scope
1
Add
WORKSPACE
⬤
Arduino Uno
sketch.ino
libraries.json
0
1
2
3
4
5
6
7
8
9
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH); Serial.println
  digitalWrite(13, LOW);  Serial.println
}
  ("LED HIDUP"); delay(500);
  ("LED MATI");  delay(500);
OUTPUT
✕ 1
All
Errors
Warnings
Auto
✕
Circuit check
BOARD
07:29:27
LED led1 is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
LED
DC
SPICE 3 nets | 0 ms
100%
🧪
Lab
Circuit verification

1 error and 0 warnings found. Running anyway is at your own risk.

ERROR
led1: LED led1 is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
Cancel
Run anyway
```

![M1](M1.png)

## M2 butang-tekan: FAIL

Failing checks:

- run-butang: "DITEKAN" printed

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['led1:led', 'btn1:pushbutton'], 'wires': 4, 'files': ['sketch.ino']}
- clicked Run at 3s

Serial (tail):

```


```

Page text (tail):

```
SirkitLab
File
Edit
View
Run
Account
Help
Libraries
Arduino Uno
Serial
Scope
2
Add
WORKSPACE
⬤
Arduino Uno
sketch.ino
libraries.json
0
1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
const int BUTANG = 2;
const int LED = 13;
void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  pinMode(BUTANG, INPUT_PULLUP);
  Serial.println("SEDIA");
}
void loop() {
  int keadaan = digitalRead(BUTANG);
  if (keadaan == LOW) { digitalWrite(LED, 
  HIGH); Serial.println("DITEKAN"); }
  else { digitalWrite(LED, LOW); }
  delay(100);
}
OUTPUT
✕ 1
All
Errors
Warnings
Auto
✕
Circuit check
BOARD
07:33:28
LED led1 is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
LED
Pushbutton
DC
SPICE 4 nets | 0 ms
100%
🧪
Lab
Circuit verification

1 error and 0 warnings found. Running anyway is at your own risk.

ERROR
led1: LED led1 is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
Cancel
Run anyway
```

![M2](M2.png)

## M3 lampu-isyarat: FAIL

Failing checks:

- run-isyarat: MERAH phase
- run-isyarat: HIJAU phase
- run-isyarat: KUNING phase

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['ledm:led', 'ledk:led', 'ledh:led'], 'wires': 6, 'files': ['sketch.ino']}
- clicked Run at 4s

Serial (tail):

```


```

Page text (tail):

```
JAU = 
void padamSemua() { digitalWrite(MERAH, 
void lampuMerah()  { padamSemua(); 
void lampuKuning() { padamSemua(); 
10;
LOW); digitalWrite(KUNING, LOW); digitalWrite
(HIJAU, LOW); }
digitalWrite(MERAH, HIGH);  Serial.println
("MERAH"); }
digitalWrite(KUNING, HIGH); Serial.println
("KUNING"); }
void lampuHijau()  { padamSemua(); 
digitalWrite(HIJAU, HIGH);  Serial.println
("HIJAU"); }
void setup() {
  Serial.begin(9600);
  pinMode(MERAH, OUTPUT); pinMode(KUNING, 
  OUTPUT); pinMode(HIJAU, OUTPUT);
}
void loop() {
  lampuMerah(); delay(500); lampuHijau(); 
  delay(400); lampuKuning(); delay(200);
}
OUTPUT
✕ 3
All
Errors
Warnings
Auto
✕
Circuit check
BOARD
07:37:28
LED ledm is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
07:37:28
LED ledk is carrying 114.0 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
07:37:28
LED ledh is carrying 104.9 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
LED
LED
LED
DC
SPICE 5 nets | 0 ms
100%
🧪
Lab
Circuit verification

3 errors and 0 warnings found. Running anyway is at your own risk.

ERROR
ledm: LED ledm is carrying 122.7 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
ERROR
ledk: LED ledk is carrying 114.0 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
ERROR
ledh: LED ledh is carrying 104.9 mA — above the 20 mA absolute maximum. Add or increase the series resistor.
Cancel
Run anyway
```

![M3](M3.png)

## M4 sensor-cahaya-ldr: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['ldr1:photoresistor-sensor'], 'wires': 3, 'files': ['sketch.ino']}
- clicked Run at 3s
- sensor ldr1 {'lux': 1000} (bright 1000 lux)
- sensor ldr1 {'lux': 0.1} (dark 0.1 lux)

Serial (tail):

```

Cahaya: 12 % (raw 128)
GELAP
Cahaya: 12 % (raw 128)
GELAP
Cahaya: 12 % (raw 128)
GELAP
Cahaya: 12 % (raw 128)
GELAP
Cahaya: 12 % (raw 128)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP
Cahaya: 8 % (raw 88)
GELAP

```

![M4](M4.png)

## M5 sensor-suhu-dht22: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['dht1:dht22'], 'wires': 3, 'files': ['sketch.ino']}
- clicked Run at 6s

Serial (tail):

```

Suhu: 28.00 C
Kelembapan: 65.00 %

```

![M5](M5.png)

## M6 paparan-lcd: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['dht1:dht22', 'lcd1:lcd1602-i2c'], 'wires': 7, 'files': ['sketch.ino']}
- clicked Run at 5s

Serial (tail):

```

LCD OK

```

![M6](M6.png)

## M7 esp32-wifi: PASS

Log:

- loaded; state {'boards': [{'id': 'esp32', 'kind': 'esp32', 'running': False}], 'components': [], 'wires': 0, 'files': ['sketch.ino']}
- clicked Run at 4s

Serial (tail):

```

ets Jul 29 2019 12:21:46

rst:0x1 (POWERON_RESET),boot:0x12 (SPI_FAST_FLASH_BOOT)
configsip: 0, SPIWP:0xee
clk_drv:0x00,q_drv:0x00,d_drv:0x00,cs0_drv:0x00,hd_drv:0x00,wp_drv:0x00
mode:DIO, clock div:2
load:0x3fff0030,len:1396
load:0x40078000,len:13700
load:0x40080400,len:3008
entry 0x40080574
W (5714) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
....
WiFi connected, IP 192.168.4.15
HTTP server started

```

![M7](M7.png)

## M8 esp32-mqtt-papan-pemuka: PASS

Log:

- loaded; state {'boards': [{'id': 'esp32', 'kind': 'esp32', 'running': False}], 'components': [], 'wires': 0, 'files': ['sketch.ino']}
- clicked Run at 5s

Serial (tail):

```

ets Jul 29 2019 12:21:46

rst:0x1 (POWERON_RESET),boot:0x12 (SPI_FAST_FLASH_BOOT)
configsip: 0, SPIWP:0xee
clk_drv:0x00,q_drv:0x00,d_drv:0x00,cs0_drv:0x00,hd_drv:0x00,wp_drv:0x00
mode:DIO, clock div:2
load:0x3fff0030,len:1396
load:0x40078000,len:13700
load:0x40080400,len:3008
entry 0x40080574
W (5648) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
....
WiFi connected, IP 192.168.4.15
MQTT connected
Hantar [makmal/ujian/suhu]: 27.5

```

![M8](M8.png)

## M9 kawalan-jauh: FAIL

Failing checks:

- run-kawalan: Connected to the broker
- kawal: LED turned on remotely
- kawal: LED turned off remotely

Log:

- loaded; state {'boards': [{'id': 'esp32', 'kind': 'esp32', 'running': False}], 'components': ['led1:led'], 'wires': 2, 'files': ['sketch.ino']}
- clicked Run at 4s

Serial (tail):

```


```

Page text (tail):

```
2
23
24
25
26
27
28
29
#include <WiFi.h>
#include <PubSubClient.h>
const char* WIFI_SSID = "SirkitLab-WiFi";
const char* MQTT_BROKER = "192.168.4.2";
const char* MY_ID = "ujian";
const int LED = 2;
WiFiClient net;
PubSubClient mqtt(net);
String topikLed;
void terimaMesej(char* topik, byte* payload, 
unsigned int panjang) {
  String mesej;
  for (unsigned int i = 0; i < panjang; i++) 
  mesej += (char)payload[i];
  Serial.printf("Terima [%s]: %s\n", topik, 
  mesej.c_str());
  if (mesej == "1") { digitalWrite(LED, 
  HIGH); Serial.println("LED HIDUP"); }
  if (mesej == "0") { digitalWrite(LED, 
  LOW);  Serial.println("LED MATI"); }
}
void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, 1883);
  while (!mqtt.connected()) {
    if (mqtt.connect("makmal-ujian-led")) {
      Serial.println("MQTT connected");
      mqtt.subscribe(topikLed.c_str());
    } else { Serial.printf("MQTT gagal, 
    rc=%d\n", mqtt.state()); delay(2000); }
  }
}
void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
OUTPUT
✕ 1
All
Errors
Warnings
Auto
✕
Circuit check
BOARD
07:46:13
LED led1 has nothing limiting its current (no series resistor) — a real LED would burn out at once. Add a series resistor.
LED
DC
SPICE 3 nets | 0 ms
100%
🧪
Lab
Circuit verification

1 error and 0 warnings found. Running anyway is at your own risk.

ERROR
led1: LED led1 has nothing limiting its current (no series resistor) — a real LED would burn out at once. Add a series resistor.
Cancel
Run anyway
```

![M9](M9.png)

## M10 projek-bilik-server: PASS

Log:

- loaded; state {'boards': [{'id': 'esp32', 'kind': 'esp32', 'running': False}], 'components': ['dht1:dht22', 'bz1:buzzer'], 'wires': 5, 'files': ['sketch.ino']}
- clicked Run at 4s
- sensor dht1 {'temperature': 35} (35 C)

Serial (tail):

```

ets Jul 29 2019 12:21:46

rst:0x1 (POWERON_RESET),boot:0x12 (SPI_FAST_FLASH_BOOT)
configsip: 0, SPIWP:0xee
clk_drv:0x00,q_drv:0x00,d_drv:0x00,cs0_drv:0x00,hd_drv:0x00,wp_drv:0x00
mode:DIO, clock div:2
load:0x3fff0030,len:1396
load:0x40078000,len:13700
load:0x40080400,len:3008
entry 0x40080574
W (4648) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
WiFi connected
MQTT connected
Hantar [makmal/ujian/bilik-server/suhu]: 25.0
Hantar [makmal/ujian/bilik-server/kelembapan]: 60.0
Hantar [makmal/ujian/bilik-server/suhu]: 35.0
Hantar [makmal/ujian/bilik-server/kelembapan]: 60.0
Hantar [makmal/ujian/bilik-server/amaran]: Suhu tinggi: 35.0

```

![M10](M10.png)
