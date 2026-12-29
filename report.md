# SirkitLab lab test report

- When: 2026-12-29 17:10:41 UTC
- Commit: 13c8c0a647842559ac80e3a1b8e0a816a070bba5
- Result: **10/10 labs passed**

| Lab | Result | Checks | Time |
| --- | --- | --- | --- |
| M1 led-berkelip | PASS | 10/10 | 8 s |
| M2 butang-tekan | PASS | 7/7 | 6 s |
| M3 lampu-isyarat | PASS | 12/12 | 5 s |
| M4 sensor-cahaya-ldr | PASS | 8/8 | 9 s |
| M5 sensor-suhu-dht22 | PASS | 8/8 | 11 s |
| M6 paparan-lcd | PASS | 9/9 | 9 s |
| M7 esp32-wifi | PASS | 6/6 | 171 s |
| M8 esp32-mqtt-papan-pemuka | PASS | 5/5 | 33 s |
| M9 kawalan-jauh | PASS | 8/8 | 20 s |
| M10 projek-bilik-server | PASS | 12/12 | 40 s |

## M1 led-berkelip: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['r1:resistor', 'led1:led'], 'wires': 3, 'files': ['sketch.ino']}
- clicked Run at 4s

Serial (tail):

```

LED HIDUP
LED MATI
LED HIDUP

```

![M1](M1.png)

## M2 butang-tekan: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['r1:resistor', 'led1:led', 'btn1:pushbutton'], 'wires': 5, 'files': ['sketch.ino']}
- clicked Run at 3s
- press btn1: ok

Serial (tail):

```

SEDIA
DITEKAN
DITEKAN
DITEKAN
DITEKAN
DITEKAN
DITEKAN
DITEKAN
DITEKAN

```

![M2](M2.png)

## M3 lampu-isyarat: PASS

Log:

- loaded; state {'boards': [{'id': 'arduino-uno', 'kind': 'arduino-uno', 'running': False}], 'components': ['ledm:led', 'ledk:led', 'ledh:led', 'rm:resistor', 'rk:resistor', 'rh:resistor'], 'wires': 9, 'files': ['sketch.ino']}
- clicked Run at 3s

Serial (tail):

```

MERAH
HIJAU
KUNING
MERAH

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
- clicked Run at 7s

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
- clicked Run at 3s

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
W (5756) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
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
W (5824) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
....
WiFi connected, IP 192.168.4.15
MQTT connected
Hantar [makmal/ujian/suhu]: 31.0

```

![M8](M8.png)

## M9 kawalan-jauh: PASS

Log:

- loaded; state {'boards': [{'id': 'esp32', 'kind': 'esp32', 'running': False}], 'components': ['r1:resistor', 'led1:led'], 'wires': 3, 'files': ['sketch.ino']}
- clicked Run at 4s
- publish makmal/ujian/led = 1
- publish makmal/ujian/led = 0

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
W (4726) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
WiFi connected
MQTT connected
Terima [makmal/ujian/led]: 1
LED HIDUP
Terima [makmal/ujian/led]: 0
LED MATI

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
W (4631) phy_init: failed to load RF calibration data (0x1102), falling back to full calibration
WiFi connected
MQTT connected
Hantar [makmal/ujian/bilik-server/suhu]: 25.0
Hantar [makmal/ujian/bilik-server/kelembapan]: 60.0
Hantar [makmal/ujian/bilik-server/suhu]: 35.0
Hantar [makmal/ujian/bilik-server/kelembapan]: 60.0
Hantar [makmal/ujian/bilik-server/amaran]: Suhu tinggi: 35.0

```

![M10](M10.png)
