/**
 * SirkitLab guided labs (Bahasa Melayu first, English second).
 *
 * Ten labs in four modules, following the course syllabus
 * ("Silibus Pembelajaran Berpandu SirkitLab").
 *
 * To add a lab: copy one object below, give it a new `id` and `code`, set its
 * `module`, write its starter project and steps, and add it to LABS. Checks
 * are described in ./types.ts. Keep each instruction to a few numbered lines;
 * put the "why" or a common mistake in `tip`. The AI tutor (when enabled)
 * receives the step text as context.
 *
 * Never change the `id` of a published lab: learners' progress is saved
 * under it.
 */

import type { ExampleProject } from '../data/examples';
import type { Bilingual, Lab, LabModule } from './types';

export const MODULES: LabModule[] = [
  { id: 1, title: { ms: 'Modul 1: Asas microcontroller dan litar', en: 'Module 1: Microcontroller and circuit basics' } },
  { id: 2, title: { ms: 'Modul 2: Sensor dan data', en: 'Module 2: Sensors and data' } },
  { id: 3, title: { ms: 'Modul 3: Sambungan dan IoT', en: 'Module 3: Connectivity and IoT' } },
  { id: 4, title: { ms: 'Modul 4: Projek mini', en: 'Module 4: Mini project' } },
];

// ── helpers ─────────────────────────────────────────────────────────────
const UNO = { type: 'wokwi-arduino-uno', id: 'arduino-uno', x: 100, y: 100, properties: {} };
const t = (ms: string, en: string): Bilingual => ({ ms, en });
const wire = (id: string, a: string, ap: string, b: string, bp: string, color = '#22aaff') => ({
  id,
  start: { componentId: a, pinName: ap },
  end: { componentId: b, pinName: bp },
  color,
});
function starter(id: string, title: string, extra: Partial<ExampleProject> & Pick<ExampleProject, 'code'>): ExampleProject {
  return {
    id: `makmal-${id}`,
    title,
    description: 'SirkitLab guided lab starter',
    category: 'basics',
    difficulty: 'beginner',
    components: [UNO],
    wires: [],
    ...extra,
  };
}

// The WiFi network every ESP32 lab joins: an alias of the simulator's guest
// network (see backend espidf_compiler._WIFI_SSID_ALIASES).
const WIFI = 'SirkitLab-WiFi';
// The SirkitLab broker as seen from inside the simulator.
const BROKER = '192.168.4.2';

// ═════════════════════════════ MODULE 1 ═══════════════════════════════

const m1: Lab = {
  id: 'led-berkelip',
  code: 'M1',
  module: 1,
  title: t('LED Berkelip', 'Blinking LED'),
  summary: t(
    'Sambung LED pada Arduino Uno dan tulis kod pertama anda: pinMode, digitalWrite dan delay.',
    'Wire an LED to an Arduino Uno and write your first code: pinMode, digitalWrite and delay.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 20,
  maxHintLevel: 3,
  starter: starter('led-berkelip', 'M1: LED Berkelip', {
    code: `// M1: LED Berkelip
// Tugasan: sambung LED pada pin 13 dan buat ia berkelip setiap 1 saat.

void setup() {
  // TODO 1: mulakan Serial pada 9600 baud
  // TODO 2: tetapkan pin 13 sebagai OUTPUT
}

void loop() {
  // TODO 3: hidupkan LED, cetak "LED HIDUP", tunggu 1000 ms
  // TODO 4: matikan LED, cetak "LED MATI", tunggu 1000 ms
}
`,
  }),
  steps: [
    {
      id: 'tambah-led',
      title: t('Tambah LED dan perintang', 'Add an LED and a resistor'),
      instructions: t(
        '1. Klik butang + Tambah di bahagian atas kanvas.\n2. Taip "LED" dalam kotak carian, kemudian klik LED untuk meletakkannya di sebelah Arduino Uno.\n3. Klik + Tambah sekali lagi, cari "Resistor" dan letakkan perintang di antara Arduino dan LED.\n4. Klik perintang dan tukar nilainya kepada 220 (Ω).',
        '1. Click the + Add button at the top of the canvas.\n2. Type "LED" in the search box, then click LED to place it next to the Arduino Uno.\n3. Click + Add again, search for "Resistor" and place it between the Arduino and the LED.\n4. Click the resistor and change its value to 220 (Ω).',
      ),
      tip: t(
        'Perintang menghadkan arus supaya LED tidak rosak. Tanpanya, SirkitLab akan memberi amaran semasa Run kerana arus LED melebihi had 20 mA.',
        'The resistor limits the current so the LED is not damaged. Without it, SirkitLab warns you on Run because the LED current goes above its 20 mA limit.',
      ),
      checks: [
        { kind: 'component', metadataId: 'led', label: t('Ada LED pada kanvas', 'An LED is on the canvas') },
        { kind: 'component', metadataId: 'resistor', label: t('Ada perintang pada kanvas', 'A resistor is on the canvas') },
      ],
    },
    {
      id: 'sambung-led',
      title: t('Sambung LED', 'Wire the LED'),
      instructions: t(
        '1. Klik pin 13 pada Arduino, kemudian klik satu hujung perintang.\n2. Klik hujung perintang yang satu lagi, kemudian klik kaki Anode (A, kaki yang bengkok/panjang) LED.\n3. Klik kaki Cathode (C) LED, kemudian klik mana-mana pin GND.',
        '1. Click pin 13 on the Arduino, then click one end of the resistor.\n2. Click the other end of the resistor, then click the LED Anode (A, the bent/long leg).\n3. Click the LED Cathode (C), then click any GND pin.',
      ),
      tip: t(
        'Laluan arus: pin 13 → perintang → LED → GND. Perintang tidak mempunyai arah, jadi mana-mana hujung boleh disambung ke pin 13.',
        'The current path: pin 13 → resistor → LED → GND. A resistor has no direction, so either end can go to pin 13.',
      ),
      checks: [
        { kind: 'connected', a: { part: 'led', pin: '^A$' }, b: { part: 'board', pin: '^(D)?13$' }, label: t('Anode LED bersambung ke pin 13', 'LED Anode connected to pin 13') },
        { kind: 'connected', a: { part: 'led', pin: '^C$' }, b: { part: 'board', pin: '^GND' }, label: t('Cathode LED bersambung ke GND', 'LED Cathode connected to GND') },
      ],
    },
    {
      id: 'tulis-kod',
      title: t('Tulis kod', 'Write the code'),
      instructions: t(
        'Lengkapkan TODO dalam sketch.ino:\n1. setup(): Serial.begin(9600); dan pinMode(13, OUTPUT);\n2. loop(): digitalWrite(13, HIGH); Serial.println("LED HIDUP"); delay(1000);\n3. Kemudian digitalWrite(13, LOW); Serial.println("LED MATI"); delay(1000);',
        'Complete the TODOs in sketch.ino:\n1. setup(): Serial.begin(9600); and pinMode(13, OUTPUT);\n2. loop(): digitalWrite(13, HIGH); Serial.println("LED HIDUP"); delay(1000);\n3. Then digitalWrite(13, LOW); Serial.println("LED MATI"); delay(1000);',
      ),
      tip: t(
        'setup() berjalan sekali sahaja semasa mula; loop() berulang tanpa henti. Setiap arahan berakhir dengan koma bertitik (;).',
        'setup() runs once at start; loop() repeats forever. Every statement ends with a semicolon (;).',
      ),
      checks: [
        { kind: 'code', pattern: 'Serial\\.begin\\s*\\(\\s*9600\\s*\\)', label: t('Serial.begin(9600) ditulis', 'Serial.begin(9600) written') },
        { kind: 'code', pattern: 'pinMode\\s*\\(\\s*13\\s*,\\s*OUTPUT\\s*\\)', label: t('Pin 13 ditetapkan sebagai OUTPUT', 'Pin 13 set as OUTPUT') },
        { kind: 'code', pattern: 'digitalWrite\\s*\\(\\s*13\\s*,\\s*HIGH\\s*\\)', label: t('LED dihidupkan (HIGH)', 'LED turned on (HIGH)') },
        { kind: 'code', pattern: 'digitalWrite\\s*\\(\\s*13\\s*,\\s*LOW\\s*\\)', label: t('LED dimatikan (LOW)', 'LED turned off (LOW)') },
      ],
    },
    {
      id: 'run',
      title: t('Run dan semak Serial Monitor', 'Run and check the Serial Monitor'),
      instructions: t(
        '1. Klik butang ▶ Run.\n2. Klik butang Serial untuk membuka Serial Monitor.\n3. LED patut berkelip, dan "LED HIDUP" serta "LED MATI" muncul silih berganti.',
        '1. Click the ▶ Run button.\n2. Click the Serial button to open the Serial Monitor.\n3. The LED should blink, and "LED HIDUP" and "LED MATI" appear in turn.',
      ),
      tip: t(
        'Jika ada ralat compile, baca baris pertama mesej ralat di panel Output: ia menunjukkan nombor baris yang salah.',
        'If compiling fails, read the first line of the error in the Output panel: it shows the line number at fault.',
      ),
      checks: [
        { kind: 'serial', pattern: 'LED\\s+HIDUP', flags: 'i', label: t('"LED HIDUP" dicetak', '"LED HIDUP" printed') },
        { kind: 'serial', pattern: 'LED\\s+MATI', flags: 'i', label: t('"LED MATI" dicetak', '"LED MATI" printed') },
      ],
    },
  ],
};

const m2: Lab = {
  id: 'butang-tekan',
  code: 'M2',
  module: 1,
  title: t('Butang Tekan', 'Push Button'),
  summary: t(
    'Baca input digital daripada butang dan kawal LED dengannya. Belajar INPUT_PULLUP dan pernyataan if.',
    'Read a digital input from a button and use it to control an LED. Learn INPUT_PULLUP and the if statement.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 30,
  maxHintLevel: 3,
  starter: starter('butang-tekan', 'M2: Butang Tekan', {
    code: `// M2: Butang Tekan
// Tugasan: bila butang ditekan, LED menyala dan Serial mencetak "DITEKAN".
// LED sudah disambung ke pin 13.

const int BUTANG = 2;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  // TODO 1: tetapkan pin BUTANG sebagai INPUT_PULLUP
}

void loop() {
  // TODO 2: baca keadaan butang dengan digitalRead(BUTANG)
  // TODO 3: jika LOW (ditekan): hidupkan LED dan cetak "DITEKAN"
  //         jika tidak: matikan LED
  delay(100);
}
`,
    components: [
      UNO,
      { type: 'wokwi-resistor', id: 'r1', x: 400, y: 60, properties: { value: '220' } },
      { type: 'wokwi-led', id: 'led1', x: 480, y: 110, properties: { color: 'red' } },
    ],
    wires: [
      wire('w-led-r', 'arduino-uno', '13', 'r1', '1', '#ff4444'),
      wire('w-led-a', 'r1', '2', 'led1', 'A', '#ff4444'),
      wire('w-led-c', 'led1', 'C', 'arduino-uno', 'GND.1', '#000000'),
    ],
  }),
  steps: [
    {
      id: 'tambah-butang',
      title: t('Tambah butang tekan', 'Add a push button'),
      instructions: t('1. Klik + Tambah dan cari "pushbutton".\n2. Letakkan butang di bawah LED.', '1. Click + Add and search for "pushbutton".\n2. Place the button below the LED.'),
      checks: [{ kind: 'component', metadataId: 'pushbutton', label: t('Ada butang tekan pada kanvas', 'A push button is on the canvas') }],
    },
    {
      id: 'sambung-butang',
      title: t('Sambung butang', 'Wire the button'),
      instructions: t(
        '1. Sambung satu kaki bertanda 1 (1.l atau 1.r) ke pin 2.\n2. Sambung satu kaki bertanda 2 (2.l atau 2.r) ke GND.',
        '1. Wire one leg marked 1 (1.l or 1.r) to pin 2.\n2. Wire one leg marked 2 (2.l or 2.r) to GND.',
      ),
      tip: t(
        'Kaki 1.l dan 1.r bersambung di dalam butang, begitu juga 2.l dan 2.r. Menekan butang menyambungkan sisi 1 dengan sisi 2.',
        'Legs 1.l and 1.r are joined inside the button, as are 2.l and 2.r. Pressing the button connects side 1 to side 2.',
      ),
      checks: [
        { kind: 'connected', a: { part: 'pushbutton', pin: '^[12]\\.[lr]$' }, b: { part: 'board', pin: '^(D)?2$' }, label: t('Butang bersambung ke pin 2', 'Button connected to pin 2') },
        { kind: 'connected', a: { part: 'pushbutton', pin: '^[12]\\.[lr]$' }, b: { part: 'board', pin: '^GND' }, label: t('Butang bersambung ke GND', 'Button connected to GND') },
      ],
    },
    {
      id: 'kod-butang',
      title: t('Baca butang dalam kod', 'Read the button in code'),
      instructions: t(
        '1. Dalam setup(): pinMode(BUTANG, INPUT_PULLUP);\n2. Dalam loop(): int keadaan = digitalRead(BUTANG);\n3. if (keadaan == LOW) { ... } else { ... }',
        '1. In setup(): pinMode(BUTANG, INPUT_PULLUP);\n2. In loop(): int keadaan = digitalRead(BUTANG);\n3. if (keadaan == LOW) { ... } else { ... }',
      ),
      tip: t(
        'Dengan INPUT_PULLUP, pin membaca HIGH bila butang dilepaskan dan LOW bila ditekan. Ini kebalikan daripada yang ramai jangkakan.',
        'With INPUT_PULLUP, the pin reads HIGH when the button is released and LOW when pressed. That is the opposite of what many expect.',
      ),
      checks: [
        { kind: 'code', pattern: 'pinMode\\s*\\(\\s*(2|BUTANG)\\s*,\\s*INPUT_PULLUP\\s*\\)', label: t('Pin butang ditetapkan INPUT_PULLUP', 'Button pin set to INPUT_PULLUP') },
        { kind: 'code', pattern: 'digitalRead\\s*\\(\\s*(2|BUTANG)\\s*\\)', label: t('Butang dibaca dengan digitalRead', 'Button read with digitalRead') },
        { kind: 'code', pattern: '\\bif\\s*\\(', label: t('Pernyataan if digunakan', 'An if statement is used') },
      ],
    },
    {
      id: 'run-butang',
      title: t('Run dan tekan butang', 'Run and press the button'),
      instructions: t(
        '1. Klik ▶ Run dan buka Serial Monitor.\n2. Klik dan tahan butang pada kanvas.\n3. LED patut menyala dan "DITEKAN" muncul.',
        '1. Click ▶ Run and open the Serial Monitor.\n2. Click and hold the button on the canvas.\n3. The LED should light and "DITEKAN" appear.',
      ),
      checks: [{ kind: 'serial', pattern: 'DITEKAN', flags: 'i', label: t('"DITEKAN" dicetak', '"DITEKAN" printed') }],
    },
  ],
};

const m3: Lab = {
  id: 'lampu-isyarat',
  code: 'M3',
  module: 1,
  title: t('Lampu Isyarat', 'Traffic Light'),
  summary: t(
    'Kawal tiga LED mengikut turutan seperti lampu isyarat, dan susun kod dalam fungsi.',
    'Drive three LEDs in sequence like a traffic light, and organise the code into functions.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 30,
  maxHintLevel: 3,
  starter: starter('lampu-isyarat', 'M3: Lampu Isyarat', {
    code: `// M3: Lampu Isyarat
// Tugasan: merah 5 saat -> hijau 4 saat -> kuning 1 saat, berulang.
// Cetak nama fasa ("MERAH", "HIJAU", "KUNING") setiap kali bertukar.

const int MERAH = 12;
const int KUNING = 11;
const int HIJAU = 10;

void padamSemua() {
  digitalWrite(MERAH, LOW);
  digitalWrite(KUNING, LOW);
  digitalWrite(HIJAU, LOW);
}

// TODO 2: tulis tiga fungsi: lampuMerah(), lampuKuning(), lampuHijau()
//         Setiap satu: padamSemua(), hidupkan LED berkenaan, cetak nama fasa.

void setup() {
  Serial.begin(9600);
  // TODO 1: tetapkan MERAH, KUNING dan HIJAU sebagai OUTPUT
}

void loop() {
  // TODO 3: panggil lampuMerah(), delay(5000), lampuHijau(), delay(4000),
  //         lampuKuning(), delay(1000)
}
`,
  }),
  steps: [
    {
      id: 'tiga-led',
      title: t('Tambah tiga LED dan tiga perintang', 'Add three LEDs and three resistors'),
      instructions: t(
        '1. Tambah 3 LED.\n2. Klik setiap LED dan tukar warnanya kepada merah, kuning dan hijau.\n3. Tambah 3 perintang dan tukar nilai setiap satu kepada 220 (Ω).',
        '1. Add 3 LEDs.\n2. Click each LED and change its colour to red, yellow and green.\n3. Add 3 resistors and set each one to 220 (Ω).',
      ),
      tip: t('Setiap LED memerlukan perintangnya sendiri, seperti dalam M1.', 'Every LED needs its own resistor, as in M1.'),
      checks: [
        { kind: 'component', metadataId: 'led', min: 3, label: t('Ada sekurang-kurangnya 3 LED', 'At least 3 LEDs on the canvas') },
        { kind: 'component', metadataId: 'resistor', min: 3, label: t('Ada sekurang-kurangnya 3 perintang', 'At least 3 resistors on the canvas') },
      ],
    },
    {
      id: 'sambung-tiga',
      title: t('Sambung ketiga-tiga LED', 'Wire all three LEDs'),
      instructions: t(
        '1. Pin 12 ke satu perintang, dan perintang itu ke Anode LED merah.\n2. Dengan cara yang sama: pin 11 → perintang → LED kuning, pin 10 → perintang → LED hijau.\n3. Cathode setiap LED ke GND.',
        '1. Pin 12 to a resistor, and that resistor to the red LED Anode.\n2. The same way: pin 11 → resistor → yellow LED, pin 10 → resistor → green LED.\n3. Every LED Cathode to GND.',
      ),
      tip: t(
        'Untuk menjimatkan wayar, sambung Cathode LED kedua dan ketiga ke Cathode LED pertama. Semuanya tetap sampai ke GND.',
        'To save wires, connect the second and third Cathodes to the first one. They still reach GND.',
      ),
      checks: [
        { kind: 'connected', a: { part: 'led', pin: '^A$' }, b: { part: 'board', pin: '^(D)?12$' }, label: t('LED pada pin 12', 'LED on pin 12') },
        { kind: 'connected', a: { part: 'led', pin: '^A$' }, b: { part: 'board', pin: '^(D)?11$' }, label: t('LED pada pin 11', 'LED on pin 11') },
        { kind: 'connected', a: { part: 'led', pin: '^A$' }, b: { part: 'board', pin: '^(D)?10$' }, label: t('LED pada pin 10', 'LED on pin 10') },
        { kind: 'connected', a: { part: 'led', pin: '^C$' }, b: { part: 'board', pin: '^GND' }, label: t('Cathode ke GND', 'Cathodes to GND') },
      ],
    },
    {
      id: 'fungsi',
      title: t('Tulis fungsi lampu', 'Write the light functions'),
      instructions: t(
        '1. Dalam setup(): pinMode untuk MERAH, KUNING dan HIJAU sebagai OUTPUT.\n2. Tulis void lampuMerah() { padamSemua(); digitalWrite(MERAH, HIGH); Serial.println("MERAH"); }\n3. Buat yang sama untuk lampuKuning() dan lampuHijau().',
        '1. In setup(): pinMode MERAH, KUNING and HIJAU as OUTPUT.\n2. Write void lampuMerah() { padamSemua(); digitalWrite(MERAH, HIGH); Serial.println("MERAH"); }\n3. Do the same for lampuKuning() and lampuHijau().',
      ),
      tip: t('Fungsi mengelakkan kod berulang: anda tulis sekali, kemudian panggil seberapa kerap yang perlu.', 'Functions avoid repeated code: write once, then call as often as needed.'),
      checks: [
        { kind: 'code', pattern: 'void\\s+lampuMerah\\s*\\(', label: t('Fungsi lampuMerah()', 'lampuMerah() function') },
        { kind: 'code', pattern: 'void\\s+lampuKuning\\s*\\(', label: t('Fungsi lampuKuning()', 'lampuKuning() function') },
        { kind: 'code', pattern: 'void\\s+lampuHijau\\s*\\(', label: t('Fungsi lampuHijau()', 'lampuHijau() function') },
      ],
    },
    {
      id: 'run-isyarat',
      title: t('Run turutan lampu', 'Run the light sequence'),
      instructions: t(
        '1. Dalam loop(), panggil ketiga-tiga fungsi dengan delay di antaranya.\n2. Klik ▶ Run dan perhatikan turutan merah, hijau, kuning.',
        '1. In loop(), call the three functions with delays between them.\n2. Click ▶ Run and watch red, green, yellow in turn.',
      ),
      checks: [
        { kind: 'serial', pattern: 'MERAH', label: t('Fasa MERAH', 'MERAH phase') },
        { kind: 'serial', pattern: 'HIJAU', label: t('Fasa HIJAU', 'HIJAU phase') },
        { kind: 'serial', pattern: 'KUNING', label: t('Fasa KUNING', 'KUNING phase') },
      ],
    },
  ],
};

// ═════════════════════════════ MODULE 2 ═══════════════════════════════

const m4: Lab = {
  id: 'sensor-cahaya-ldr',
  code: 'M4',
  module: 2,
  title: t('Sensor Cahaya LDR', 'LDR Light Sensor'),
  summary: t(
    'Baca sensor analog dengan analogRead, tukar ke peratus dengan map, dan buat keputusan berdasarkan nilai ambang.',
    'Read an analog sensor with analogRead, convert it to a percentage with map, and decide based on a threshold.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 30,
  maxHintLevel: 2,
  starter: starter('sensor-cahaya-ldr', 'M4: Sensor Cahaya LDR', {
    category: 'sensors',
    code: `// M4: Sensor Cahaya LDR
// Tugasan: baca tahap cahaya setiap 500 ms, cetak dalam peratus,
// dan cetak "GELAP" bila cahaya rendah (contoh: lampu jalan automatik).

void setup() {
  Serial.begin(9600);
}

void loop() {
  // TODO 1: baca nilai analog dari A0 (0 hingga 1023) dengan analogRead(A0)
  // TODO 2: tukar ke peratus dengan map(nilai, 0, 1023, 0, 100)
  // TODO 3: cetak "Cahaya: <peratus> %"
  // TODO 4: jika cahaya rendah, cetak "GELAP"
  delay(500);
}
`,
  }),
  steps: [
    {
      id: 'tambah-ldr',
      title: t('Tambah sensor cahaya', 'Add the light sensor'),
      instructions: t('1. Klik + Tambah dan cari "photoresistor".\n2. Letakkan modul sensor cahaya di sebelah Arduino.', '1. Click + Add and search for "photoresistor".\n2. Place the light sensor module next to the Arduino.'),
      checks: [{ kind: 'component', metadataId: 'photoresistor-sensor', label: t('Ada sensor cahaya pada kanvas', 'A light sensor is on the canvas') }],
    },
    {
      id: 'sambung-ldr',
      title: t('Sambung sensor', 'Wire the sensor'),
      instructions: t('1. VCC ke 5V.\n2. GND ke GND.\n3. AO (output analog) ke A0.', '1. VCC to 5V.\n2. GND to GND.\n3. AO (analog output) to A0.'),
      tip: t('Pin DO (output digital) tidak digunakan dalam makmal ini.', 'The DO (digital output) pin is not used in this lab.'),
      checks: [
        { kind: 'connected', a: { part: 'photoresistor-sensor', pin: '^VCC$' }, b: { part: 'board', pin: '^5V$' }, label: t('VCC ke 5V', 'VCC to 5V') },
        { kind: 'connected', a: { part: 'photoresistor-sensor', pin: '^GND$' }, b: { part: 'board', pin: '^GND' }, label: t('GND ke GND', 'GND to GND') },
        { kind: 'connected', a: { part: 'photoresistor-sensor', pin: '^AO$' }, b: { part: 'board', pin: '^A0$' }, label: t('AO ke A0', 'AO to A0') },
      ],
    },
    {
      id: 'kod-ldr',
      title: t('Baca dan tukar nilai', 'Read and convert the value'),
      instructions: t(
        '1. int nilai = analogRead(A0);\n2. int peratus = map(nilai, 0, 1023, 0, 100);\n3. Serial.print("Cahaya: "); Serial.print(peratus); Serial.println(" %");',
        '1. int nilai = analogRead(A0);\n2. int peratus = map(nilai, 0, 1023, 0, 100);\n3. Serial.print("Cahaya: "); Serial.print(peratus); Serial.println(" %");',
      ),
      tip: t(
        'analogRead memberi nombor 0 hingga 1023 kerana Arduino Uno menukar voltan 0 hingga 5V kepada 10 bit.',
        'analogRead returns 0 to 1023 because the Arduino Uno converts 0 to 5V into 10 bits.',
      ),
      checks: [
        { kind: 'code', pattern: 'analogRead\\s*\\(\\s*A0\\s*\\)', label: t('A0 dibaca dengan analogRead', 'A0 read with analogRead') },
        { kind: 'code', pattern: '\\bmap\\s*\\(', label: t('Nilai ditukar dengan map()', 'Value converted with map()') },
      ],
    },
    {
      id: 'run-ldr',
      title: t('Run dan tentukan ambang GELAP', 'Run and set the GELAP threshold'),
      instructions: t(
        '1. Klik ▶ Run, kemudian klik sensor dan gerakkan slider cahaya (lux).\n2. Perhatikan sama ada peratus naik atau turun apabila cahaya berkurang.\n3. Tambah if yang mencetak "GELAP" bila cahaya rendah, kemudian Run semula dan uji.',
        '1. Click ▶ Run, then click the sensor and move the light (lux) slider.\n2. Watch whether the percentage rises or falls as light drops.\n3. Add an if that prints "GELAP" when light is low, then Run again and test.',
      ),
      tip: t(
        'Pada banyak modul LDR, nilai analog NAIK bila gelap. Jangan teka: lihat nilai sebenar dahulu, kemudian tetapkan syarat if.',
        'On many LDR modules the analog value RISES in the dark. Do not guess: look at the real values first, then write the if condition.',
      ),
      checks: [
        { kind: 'serial', pattern: 'Cahaya\\s*:\\s*\\d+', flags: 'i', label: t('Nilai cahaya dicetak', 'Light value printed') },
        { kind: 'serial', pattern: 'GELAP', label: t('"GELAP" dicetak bila cahaya rendah', '"GELAP" printed in low light') },
      ],
    },
  ],
};

const m5: Lab = {
  id: 'sensor-suhu-dht22',
  code: 'M5',
  module: 2,
  title: t('Sensor Suhu DHT22', 'DHT22 Temperature Sensor'),
  summary: t(
    'Sambung sensor DHT22, baca suhu dan kelembapan, dan papar nilainya. Asas untuk projek pemantauan bilik server atau ladang.',
    'Wire a DHT22 sensor, read temperature and humidity, and print the values. The basis for server-room or farm monitoring.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 30,
  maxHintLevel: 2,
  starter: starter('sensor-suhu-dht22', 'M5: Sensor Suhu DHT22', {
    category: 'sensors',
    libraries: ['DHT sensor library', 'Adafruit Unified Sensor'],
    code: `// M5: Sensor Suhu dan Kelembapan (DHT22)
// Tugasan: baca suhu dan kelembapan setiap 2 saat dan cetak ke Serial Monitor.
// Library DHT sensor library (Adafruit) dipasang secara automatik.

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
`,
  }),
  steps: [
    {
      id: 'tambah-dht22',
      title: t('Tambah sensor DHT22', 'Add a DHT22 sensor'),
      instructions: t('1. Klik + Tambah dan cari "DHT22".\n2. Letakkan sensor di sebelah Arduino.', '1. Click + Add and search for "DHT22".\n2. Place the sensor next to the Arduino.'),
      checks: [{ kind: 'component', metadataId: 'dht22', label: t('Ada DHT22 pada kanvas', 'A DHT22 is on the canvas') }],
    },
    {
      id: 'sambung-dht22',
      title: t('Sambung DHT22', 'Wire the DHT22'),
      instructions: t('1. VCC ke 5V.\n2. GND ke GND.\n3. SDA (pin data) ke pin 2.', '1. VCC to 5V.\n2. GND to GND.\n3. SDA (the data pin) to pin 2.'),
      tip: t('DHT22 menghantar data digital melalui satu wayar sahaja, sebab itu ia hanya perlukan satu pin data.', 'The DHT22 sends digital data over a single wire, so it needs only one data pin.'),
      checks: [
        { kind: 'connected', a: { part: 'dht22', pin: '^VCC$' }, b: { part: 'board', pin: '^5V$' }, label: t('VCC ke 5V', 'VCC to 5V') },
        { kind: 'connected', a: { part: 'dht22', pin: '^GND$' }, b: { part: 'board', pin: '^GND' }, label: t('GND ke GND', 'GND to GND') },
        { kind: 'connected', a: { part: 'dht22', pin: '^SDA$' }, b: { part: 'board', pin: '^(D)?2$' }, label: t('Data (SDA) ke pin 2', 'Data (SDA) to pin 2') },
      ],
    },
    {
      id: 'baca-sensor',
      title: t('Baca nilai sensor', 'Read the sensor'),
      instructions: t(
        '1. float kelembapan = dht.readHumidity();\n2. float suhu = dht.readTemperature();\n3. Serial.print("Suhu: "); Serial.print(suhu); Serial.println(" C");\n4. Buat yang sama untuk "Kelembapan: ... %".',
        '1. float kelembapan = dht.readHumidity();\n2. float suhu = dht.readTemperature();\n3. Serial.print("Suhu: "); Serial.print(suhu); Serial.println(" C");\n4. Do the same for "Kelembapan: ... %".',
      ),
      tip: t('Guna float, bukan int, supaya nilai perpuluhan seperti 28.5 tidak hilang.', 'Use float, not int, so decimals such as 28.5 are kept.'),
      checks: [
        { kind: 'code', pattern: 'readTemperature\\s*\\(', label: t('Suhu dibaca', 'Temperature read') },
        { kind: 'code', pattern: 'readHumidity\\s*\\(', label: t('Kelembapan dibaca', 'Humidity read') },
      ],
    },
    {
      id: 'run-dht22',
      title: t('Run dan ubah suhu', 'Run and change the temperature'),
      instructions: t(
        '1. Klik ▶ Run dan buka Serial Monitor.\n2. Klik DHT22 semasa simulasi berjalan dan gerakkan slider suhu.\n3. Perhatikan nilai dalam Serial Monitor berubah.',
        '1. Click ▶ Run and open the Serial Monitor.\n2. Click the DHT22 while it runs and move the temperature slider.\n3. Watch the value change in the Serial Monitor.',
      ),
      checks: [
        { kind: 'serial', pattern: 'Suhu\\s*:\\s*-?\\d+(\\.\\d+)?', flags: 'i', label: t('Nilai suhu dicetak', 'Temperature value printed') },
        { kind: 'serial', pattern: 'Kelembapan\\s*:\\s*\\d+(\\.\\d+)?', flags: 'i', label: t('Nilai kelembapan dicetak', 'Humidity value printed') },
      ],
    },
  ],
};

const m6: Lab = {
  id: 'paparan-lcd',
  code: 'M6',
  module: 2,
  title: t('Paparan LCD', 'LCD Display'),
  summary: t(
    'Papar suhu daripada DHT22 pada skrin LCD 16x2 melalui I2C, tanpa perlu komputer.',
    'Show the DHT22 temperature on a 16x2 LCD over I2C, with no computer needed.',
  ),
  boardKind: 'arduino-uno',
  difficulty: 'beginner',
  minutes: 40,
  maxHintLevel: 2,
  starter: starter('paparan-lcd', 'M6: Paparan LCD', {
    category: 'displays',
    libraries: ['DHT sensor library', 'Adafruit Unified Sensor', 'LiquidCrystal I2C'],
    code: `// M6: Paparan LCD
// Tugasan: papar suhu DHT22 pada LCD 16x2 (I2C, alamat 0x27).
// DHT22 sudah disambung ke pin 2 (dari M5).

#include <DHT.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

DHT dht(2, DHT22);
LiquidCrystal_I2C lcd(0x27, 16, 2);   // alamat, lajur, baris

void setup() {
  Serial.begin(9600);
  dht.begin();
  // TODO 1: mulakan LCD dengan lcd.init(); dan lcd.backlight();
  // TODO 2: cetak "LCD OK" ke Serial
}

void loop() {
  float suhu = dht.readTemperature();
  // TODO 3: lcd.setCursor(0, 0); lcd.print("Suhu: "); lcd.print(suhu, 1); lcd.print(" C");
  // TODO 4 (pilihan): baris kedua untuk kelembapan dengan lcd.setCursor(0, 1);
  delay(2000);
}
`,
    components: [UNO, { type: 'wokwi-dht22', id: 'dht1', x: 430, y: 260, properties: { temperature: '28', humidity: '65' } }],
    wires: [
      wire('w-dht-vcc', 'arduino-uno', '5V', 'dht1', 'VCC', '#ff4444'),
      wire('w-dht-gnd', 'arduino-uno', 'GND.2', 'dht1', 'GND', '#000000'),
      wire('w-dht-sda', 'arduino-uno', '2', 'dht1', 'SDA'),
    ],
  }),
  steps: [
    {
      id: 'tambah-lcd',
      title: t('Tambah LCD I2C', 'Add the I2C LCD'),
      instructions: t(
        '1. Klik + Tambah dan cari "LCD1602 I2C".\n2. Pilih versi I2C (4 pin: GND, VCC, SDA, SCL).',
        '1. Click + Add and search for "LCD1602 I2C".\n2. Pick the I2C version (4 pins: GND, VCC, SDA, SCL).',
      ),
      tip: t('Versi I2C hanya perlukan 2 wayar data, berbanding 6 atau lebih bagi versi biasa.', 'The I2C version needs only 2 data wires, against 6 or more for the plain version.'),
      checks: [{ kind: 'component', metadataId: 'lcd1602-i2c', label: t('Ada LCD I2C pada kanvas', 'An I2C LCD is on the canvas') }],
    },
    {
      id: 'sambung-lcd',
      title: t('Sambung LCD', 'Wire the LCD'),
      instructions: t('1. VCC ke 5V, GND ke GND.\n2. SDA ke A4.\n3. SCL ke A5.', '1. VCC to 5V, GND to GND.\n2. SDA to A4.\n3. SCL to A5.'),
      tip: t(
        'Pada Arduino Uno, I2C sentiasa menggunakan A4 (SDA, data) dan A5 (SCL, jam). Pin SDA/SCL di bahagian atas board adalah pin yang sama.',
        'On the Arduino Uno, I2C always uses A4 (SDA, data) and A5 (SCL, clock). The SDA/SCL pins at the top of the board are the same pins.',
      ),
      checks: [
        { kind: 'connected', a: { part: 'lcd1602-i2c', pin: '^SDA$' }, b: { part: 'board', pin: '^A4(\\.2)?$' }, label: t('SDA ke A4', 'SDA to A4') },
        { kind: 'connected', a: { part: 'lcd1602-i2c', pin: '^SCL$' }, b: { part: 'board', pin: '^A5(\\.2)?$' }, label: t('SCL ke A5', 'SCL to A5') },
        { kind: 'connected', a: { part: 'lcd1602-i2c', pin: '^VCC$' }, b: { part: 'board', pin: '^5V$' }, label: t('VCC ke 5V', 'VCC to 5V') },
        { kind: 'connected', a: { part: 'lcd1602-i2c', pin: '^GND$' }, b: { part: 'board', pin: '^GND' }, label: t('GND ke GND', 'GND to GND') },
      ],
    },
    {
      id: 'kod-lcd',
      title: t('Papar suhu pada LCD', 'Show the temperature on the LCD'),
      instructions: t(
        '1. Dalam setup(): lcd.init(); lcd.backlight(); Serial.println("LCD OK");\n2. Dalam loop(): lcd.setCursor(0, 0); kemudian lcd.print(...) untuk teks dan suhu.',
        '1. In setup(): lcd.init(); lcd.backlight(); Serial.println("LCD OK");\n2. In loop(): lcd.setCursor(0, 0); then lcd.print(...) for the text and temperature.',
      ),
      tip: t('setCursor(lajur, baris) bermula dari 0: (0, 0) ialah sudut kiri atas.', 'setCursor(column, row) counts from 0: (0, 0) is the top-left corner.'),
      checks: [
        { kind: 'code', pattern: 'lcd\\.(init|begin)\\s*\\(', label: t('LCD dimulakan', 'LCD initialised') },
        { kind: 'code', pattern: 'lcd\\.setCursor\\s*\\(', label: t('Kedudukan kursor ditetapkan', 'Cursor position set') },
        { kind: 'code', pattern: 'lcd\\.print\\s*\\(', label: t('Teks dihantar ke LCD', 'Text sent to the LCD') },
      ],
    },
    {
      id: 'run-lcd',
      title: t('Run dan lihat LCD', 'Run and look at the LCD'),
      instructions: t(
        '1. Klik ▶ Run.\n2. LCD patut menunjukkan suhu; Serial Monitor menunjukkan "LCD OK".\n3. Ubah suhu DHT22 dan lihat LCD dikemas kini.',
        '1. Click ▶ Run.\n2. The LCD should show the temperature; the Serial Monitor shows "LCD OK".\n3. Change the DHT22 temperature and watch the LCD update.',
      ),
      tip: t('Jika LCD kosong, semak alamat 0x27 dan pastikan lcd.backlight() dipanggil.', 'If the LCD is blank, check the 0x27 address and that lcd.backlight() is called.'),
      checks: [{ kind: 'serial', pattern: 'LCD OK', label: t('"LCD OK" dicetak', '"LCD OK" printed') }],
    },
  ],
};

// ═════════════════════════════ MODULE 3 ═══════════════════════════════

const m7: Lab = {
  id: 'esp32-wifi',
  code: 'M7',
  module: 3,
  title: t('ESP32 dan WiFi', 'ESP32 and WiFi'),
  summary: t(
    'Sambungkan ESP32 ke WiFi, kenali alamat IP, dan jalankan web server ringkas yang boleh dibuka dalam browser.',
    'Connect an ESP32 to WiFi, learn about IP addresses, and run a small web server you can open in the browser.',
  ),
  boardKind: 'esp32',
  difficulty: 'intermediate',
  minutes: 40,
  maxHintLevel: 2,
  starter: starter('esp32-wifi', 'M7: ESP32 dan WiFi', {
    category: 'communication',
    difficulty: 'intermediate',
    boardType: 'esp32',
    components: [],
    code: `// M7: ESP32 dan WiFi
// Tugasan: sambung ke WiFi, kemudian jalankan web server pada port 80
// yang memaparkan "Salam dari ESP32 SirkitLab".

#include <WiFi.h>
#include <WebServer.h>

const char* WIFI_SSID = "${WIFI}";   // rangkaian terbuka dalam simulator

// TODO 3: cipta web server pada port 80, contoh: WebServer server(80);

void setup() {
  Serial.begin(115200);
  delay(500);
  WiFi.mode(WIFI_STA);
  // TODO 1: sambung ke WiFi dengan WiFi.begin(WIFI_SSID);
  Serial.print("WiFi: menyambung");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  // TODO 2: cetak "WiFi connected" dan alamat IP dengan WiFi.localIP()

  // TODO 4: daftar halaman utama: server.on("/", []() { server.send(200, "text/plain", "..."); });
  // TODO 5: server.begin(); kemudian cetak "HTTP server started"
}

void loop() {
  // TODO 6: server.handleClient();
}
`,
  }),
  steps: [
    {
      id: 'sambung-wifi',
      title: t('Sambung ke WiFi', 'Join WiFi'),
      instructions: t(
        '1. Lengkapkan TODO 1: WiFi.begin(WIFI_SSID);\n2. TODO 2: Serial.print("WiFi connected, IP "); Serial.println(WiFi.localIP());\n3. Klik ▶ Run dan buka Serial Monitor pada 115200.',
        '1. Complete TODO 1: WiFi.begin(WIFI_SSID);\n2. TODO 2: Serial.print("WiFi connected, IP "); Serial.println(WiFi.localIP());\n3. Click ▶ Run and open the Serial Monitor at 115200.',
      ),
      tip: t(
        `"${WIFI}" ialah rangkaian WiFi terbuka dalam simulator; tiada kata laluan. Compile ESP32 kali pertama mengambil masa lebih lama.`,
        `"${WIFI}" is the simulator's open WiFi network; no password. The first ESP32 compile takes longer.`,
      ),
      checks: [
        { kind: 'code', pattern: 'WiFi\\.begin\\s*\\(', label: t('WiFi.begin() dipanggil', 'WiFi.begin() called') },
        { kind: 'serial', pattern: 'WiFi connected', flags: 'i', label: t('ESP32 bersambung ke WiFi', 'ESP32 joined WiFi') },
      ],
    },
    {
      id: 'web-server',
      title: t('Mulakan web server', 'Start the web server'),
      instructions: t(
        '1. TODO 3: WebServer server(80); di atas setup().\n2. TODO 4: server.on("/", ...) yang menghantar "Salam dari ESP32 SirkitLab".\n3. TODO 5 dan 6: server.begin(); Serial.println("HTTP server started"); dan server.handleClient(); dalam loop().',
        '1. TODO 3: WebServer server(80); above setup().\n2. TODO 4: server.on("/", ...) that sends "Salam dari ESP32 SirkitLab".\n3. TODO 5 and 6: server.begin(); Serial.println("HTTP server started"); and server.handleClient(); in loop().',
      ),
      tip: t(
        'Port 80 ialah port biasa bagi laman web (HTTP). handleClient() mesti dipanggil berulang kali, jika tidak permintaan tidak akan dijawab.',
        'Port 80 is the usual web (HTTP) port. handleClient() must be called repeatedly, or requests are never answered.',
      ),
      checks: [
        { kind: 'code', pattern: 'WebServer\\s+\\w+\\s*\\(\\s*80\\s*\\)', label: t('WebServer pada port 80', 'WebServer on port 80') },
        { kind: 'code', pattern: '\\.on\\s*\\(\\s*"/"', label: t('Halaman "/" didaftarkan', 'The "/" page is registered') },
        { kind: 'code', pattern: '\\.handleClient\\s*\\(', label: t('handleClient() dalam loop', 'handleClient() in loop') },
      ],
    },
    {
      id: 'buka-laman',
      title: t('Run dan buka laman web', 'Run and open the web page'),
      instructions: t(
        '1. Klik ▶ Run dan tunggu "HTTP server started".\n2. Dalam Serial Monitor, klik butang Buka IoT Gateway.\n3. Browser membuka laman "Salam dari ESP32 SirkitLab".',
        '1. Click ▶ Run and wait for "HTTP server started".\n2. In the Serial Monitor, click the Open IoT Gateway button.\n3. The browser opens the "Salam dari ESP32 SirkitLab" page.',
      ),
      checks: [{ kind: 'serial', pattern: 'HTTP server started', flags: 'i', label: t('Web server berjalan', 'Web server running') }],
    },
  ],
};

const m8: Lab = {
  id: 'esp32-mqtt-papan-pemuka',
  code: 'M8',
  module: 3,
  title: t('ESP32 ke Papan Pemuka (MQTT)', 'ESP32 to the Dashboard (MQTT)'),
  summary: t(
    'Sambungkan ESP32 ke WiFi, hantar data suhu ke broker MQTT SirkitLab dan lihat graf di Papan Pemuka.',
    'Connect an ESP32 to WiFi, send temperature data to the SirkitLab MQTT broker and see the chart on the Dashboard.',
  ),
  boardKind: 'esp32',
  difficulty: 'intermediate',
  minutes: 40,
  maxHintLevel: 2,
  starter: starter('esp32-mqtt', 'M8: ESP32 ke Papan Pemuka', {
    category: 'communication',
    difficulty: 'intermediate',
    boardType: 'esp32',
    libraries: ['PubSubClient'],
    components: [],
    code: `// M8: ESP32 hantar data ke Papan Pemuka (MQTT)
// ESP32 menyertai WiFi simulasi, kemudian menghantar suhu ke broker MQTT
// SirkitLab setiap 3 saat. Data dipaparkan di Papan Pemuka.

#include <WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "${WIFI}";   // rangkaian terbuka dalam simulator

// TODO 1: isi alamat broker SirkitLab (lihat langkah makmal)
const char* MQTT_BROKER = "";
const int MQTT_PORT = 1883;

// TODO 2: tukar kepada nama anda (huruf kecil, tanpa ruang), contoh "ali"
const char* MY_ID = "peserta1";

WiFiClient net;
PubSubClient mqtt(net);
String topic;

void connectWiFi() {
  Serial.println("WiFi: menyambung ...");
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
`,
  }),
  steps: [
    {
      id: 'tetapan-broker',
      title: t('Tetapkan broker dan topik', 'Set the broker and topic'),
      instructions: t(
        `1. TODO 1: MQTT_BROKER = "${BROKER}";\n2. TODO 2: tukar MY_ID kepada nama anda.\n3. TODO 3: topic = String("makmal/") + MY_ID + "/suhu";`,
        `1. TODO 1: MQTT_BROKER = "${BROKER}";\n2. TODO 2: change MY_ID to your name.\n3. TODO 3: topic = String("makmal/") + MY_ID + "/suhu";`,
      ),
      tip: t(
        `${BROKER} ialah alamat broker SirkitLab dari dalam simulator. Topik ibarat alamat peti surat: sesiapa yang subscribe topik yang sama akan menerima mesej.`,
        `${BROKER} is the SirkitLab broker address from inside the simulator. A topic is like a mailbox address: anyone subscribed to the same topic receives the message.`,
      ),
      checks: [
        { kind: 'code', pattern: 'MQTT_BROKER\\s*=\\s*"192\\.168\\.4\\.2"', label: t('Alamat broker betul', 'Broker address correct') },
        { kind: 'code', pattern: 'topic\\s*=\\s*[^;]*"makmal/', label: t('Topik bermula dengan makmal/', 'Topic starts with makmal/') },
      ],
    },
    {
      id: 'wifi',
      title: t('Run dan sambung WiFi', 'Run and join WiFi'),
      instructions: t(
        '1. Klik ▶ Run (compile ESP32 kali pertama mengambil masa lebih lama).\n2. Buka Serial Monitor pada 115200 dan tunggu "WiFi connected".',
        '1. Click ▶ Run (the first ESP32 compile takes longer).\n2. Open the Serial Monitor at 115200 and wait for "WiFi connected".',
      ),
      checks: [{ kind: 'serial', pattern: 'WiFi connected', flags: 'i', label: t('ESP32 bersambung ke WiFi', 'ESP32 joined WiFi') }],
    },
    {
      id: 'mqtt',
      title: t('Sambung ke broker MQTT', 'Connect to the MQTT broker'),
      instructions: t('Serial Monitor patut menunjukkan "MQTT connected", diikuti "Hantar [...]" setiap 3 saat.', 'The Serial Monitor should show "MQTT connected", then "Hantar [...]" every 3 seconds.'),
      tip: t(
        'Jika anda nampak "MQTT gagal, rc=-2", ESP32 tidak dapat sampai ke broker: semak alamat broker dalam TODO 1.',
        'If you see "MQTT gagal, rc=-2", the ESP32 cannot reach the broker: check the broker address in TODO 1.',
      ),
      checks: [{ kind: 'serial', pattern: 'MQTT connected', flags: 'i', label: t('Bersambung ke broker', 'Connected to the broker') }],
    },
    {
      id: 'papan-pemuka',
      title: t('Lihat data di Papan Pemuka', 'See the data on the Dashboard'),
      instructions: t(
        '1. Klik butang Papan Pemuka di bahagian atas panel ini.\n2. Topik makmal/<nama>/suhu anda patut muncul dengan graf suhu.',
        '1. Click the Dashboard button at the top of this panel.\n2. Your makmal/<name>/suhu topic should appear with a temperature chart.',
      ),
      checks: [{ kind: 'mqtt', topicPattern: '^makmal/[^/]+/suhu$', label: t('Data suhu diterima oleh broker', 'Temperature data received by the broker') }],
    },
  ],
};

const m9: Lab = {
  id: 'kawalan-jauh',
  code: 'M9',
  module: 3,
  title: t('Kawalan Jauh', 'Remote Control'),
  summary: t(
    'Hidupkan dan matikan LED pada ESP32 dari Papan Pemuka melalui MQTT subscribe.',
    'Turn an LED on the ESP32 on and off from the Dashboard with MQTT subscribe.',
  ),
  boardKind: 'esp32',
  difficulty: 'intermediate',
  minutes: 40,
  maxHintLevel: 2,
  starter: starter('kawalan-jauh', 'M9: Kawalan Jauh', {
    category: 'communication',
    difficulty: 'intermediate',
    boardType: 'esp32',
    libraries: ['PubSubClient'],
    components: [],
    code: `// M9: Kawalan Jauh
// Tugasan: terima arahan "1" atau "0" pada topik makmal/<MY_ID>/led
// dan hidupkan/matikan LED pada pin 2.

#include <WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "${WIFI}";
const char* MQTT_BROKER = "${BROKER}";
const char* MY_ID = "peserta1";        // tukar kepada nama anda
const int LED = 2;

WiFiClient net;
PubSubClient mqtt(net);
String topikLed;

// Dipanggil setiap kali mesej tiba pada topik yang di-subscribe.
void terimaMesej(char* topik, byte* payload, unsigned int panjang) {
  String mesej;
  for (unsigned int i = 0; i < panjang; i++) mesej += (char)payload[i];
  Serial.printf("Terima [%s]: %s\\n", topik, mesej.c_str());
  // TODO 3: jika mesej == "1": digitalWrite(LED, HIGH); Serial.println("LED HIDUP");
  //         jika mesej == "0": digitalWrite(LED, LOW);  Serial.println("LED MATI");
}

void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, 1883);
  while (!mqtt.connected()) {
    if (mqtt.connect((String("makmal-") + MY_ID).c_str())) {
      Serial.println("MQTT connected");
      // TODO 2: subscribe ke topikLed dengan mqtt.subscribe(topikLed.c_str());
    } else {
      Serial.printf("MQTT gagal, rc=%d\\n", mqtt.state());
      delay(2000);
    }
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
  // TODO 1: daftar fungsi terimaMesej dengan mqtt.setCallback(terimaMesej);
  connectMQTT();
  Serial.printf("Hantar 1 atau 0 ke topik %s dari Papan Pemuka\\n", topikLed.c_str());
}

void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
}
`,
  }),
  steps: [
    {
      id: 'led-esp32',
      title: t('Sambung LED ke ESP32', 'Wire an LED to the ESP32'),
      instructions: t(
        '1. Tambah satu LED dan satu perintang 220 Ω.\n2. Pin 2 ESP32 → perintang → Anode LED.\n3. Cathode LED ke GND.',
        '1. Add an LED and a 220 Ω resistor.\n2. ESP32 pin 2 → resistor → LED Anode.\n3. LED Cathode to GND.',
      ),
      checks: [
        { kind: 'component', metadataId: 'resistor', label: t('Ada perintang pada kanvas', 'A resistor is on the canvas') },
        { kind: 'connected', a: { part: 'led', pin: '^A$' }, b: { part: 'board', pin: '^2$' }, label: t('Anode LED ke pin 2', 'LED Anode to pin 2') },
        { kind: 'connected', a: { part: 'led', pin: '^C$' }, b: { part: 'board', pin: '^GND' }, label: t('Cathode LED ke GND', 'LED Cathode to GND') },
      ],
    },
    {
      id: 'subscribe',
      title: t('Subscribe dan callback', 'Subscribe and callback'),
      instructions: t(
        '1. TODO 1: mqtt.setCallback(terimaMesej); dalam setup().\n2. TODO 2: mqtt.subscribe(topikLed.c_str()); selepas "MQTT connected".\n3. TODO 3: dalam terimaMesej, hidupkan atau matikan LED mengikut mesej.',
        '1. TODO 1: mqtt.setCallback(terimaMesej); in setup().\n2. TODO 2: mqtt.subscribe(topikLed.c_str()); after "MQTT connected".\n3. TODO 3: in terimaMesej, turn the LED on or off by the message.',
      ),
      tip: t(
        'Subscribe mesti dibuat SELEPAS sambungan berjaya, dan diulang setiap kali sambungan pulih. Sebab itu ia diletakkan dalam connectMQTT().',
        'Subscribe must happen AFTER the connection succeeds, and again each time it reconnects. That is why it sits inside connectMQTT().',
      ),
      checks: [
        { kind: 'code', pattern: 'setCallback\\s*\\(', label: t('Callback didaftarkan', 'Callback registered') },
        { kind: 'code', pattern: '\\.subscribe\\s*\\(', label: t('Topik di-subscribe', 'Topic subscribed') },
      ],
    },
    {
      id: 'run-kawalan',
      title: t('Run dan sambung ke broker', 'Run and connect to the broker'),
      instructions: t('Klik ▶ Run dan tunggu "MQTT connected" dalam Serial Monitor.', 'Click ▶ Run and wait for "MQTT connected" in the Serial Monitor.'),
      checks: [{ kind: 'serial', pattern: 'MQTT connected', flags: 'i', label: t('Bersambung ke broker', 'Connected to the broker') }],
    },
    {
      id: 'kawal',
      title: t('Kawal LED dari Papan Pemuka', 'Control the LED from the Dashboard'),
      instructions: t(
        '1. Buka Papan Pemuka.\n2. Dalam "Hantar arahan kepada board", isi topik makmal/<nama>/led dan payload 1, kemudian Hantar.\n3. Hantar 0 untuk mematikan LED.',
        '1. Open the Dashboard.\n2. Under "Send a command to a board", enter topic makmal/<name>/led and payload 1, then Send.\n3. Send 0 to turn the LED off.',
      ),
      checks: [
        { kind: 'serial', pattern: 'LED HIDUP', label: t('LED dihidupkan dari jauh', 'LED turned on remotely') },
        { kind: 'serial', pattern: 'LED MATI', label: t('LED dimatikan dari jauh', 'LED turned off remotely') },
      ],
    },
  ],
};

// ═════════════════════════════ MODULE 4 ═══════════════════════════════

const m10: Lab = {
  id: 'projek-bilik-server',
  code: 'M10',
  module: 4,
  title: t('Projek Mini: Pemantauan Bilik Server', 'Mini Project: Server Room Monitoring'),
  summary: t(
    'Gabungkan semua kemahiran: ESP32 membaca DHT22, menghantar data ke Papan Pemuka dan membunyikan amaran bila bilik server terlalu panas.',
    'Combine every skill: an ESP32 reads a DHT22, sends data to the Dashboard and sounds an alarm when the server room gets too hot.',
  ),
  boardKind: 'esp32',
  difficulty: 'advanced',
  minutes: 90,
  maxHintLevel: 1,
  starter: starter('projek-bilik-server', 'M10: Pemantauan Bilik Server', {
    category: 'sensors',
    difficulty: 'advanced',
    boardType: 'esp32',
    libraries: ['DHT sensor library', 'Adafruit Unified Sensor', 'PubSubClient'],
    components: [],
    code: `// M10: Projek Mini - Pemantauan Bilik Server
//
// KEPERLUAN
//  1. Baca suhu dan kelembapan (DHT22) setiap 5 saat.
//  2. Hantar ke makmal/<KUMPULAN>/bilik-server/suhu dan .../kelembapan
//  3. Bila suhu melebihi 30 C: bunyikan buzzer dan hantar mesej
//     ke makmal/<KUMPULAN>/bilik-server/amaran
//  4. (Bonus) Papar status pada LCD.
//
// WiFi dan MQTT sudah disediakan. Bahagian lain ialah tugasan kumpulan anda.

#include <WiFi.h>
#include <PubSubClient.h>

const char* WIFI_SSID = "${WIFI}";
const char* MQTT_BROKER = "${BROKER}";
const char* KUMPULAN = "kumpulan1";    // tukar kepada nama kumpulan anda

WiFiClient net;
PubSubClient mqtt(net);

void connectMQTT() {
  mqtt.setServer(MQTT_BROKER, 1883);
  while (!mqtt.connected()) {
    if (mqtt.connect((String("makmal-") + KUMPULAN).c_str())) {
      Serial.println("MQTT connected");
    } else {
      delay(2000);
    }
  }
}

// Contoh: hantar(String("makmal/") + KUMPULAN + "/bilik-server/suhu", String(suhu, 1));
void hantar(const String& topik, const String& mesej) {
  mqtt.publish(topik.c_str(), mesej.c_str());
  Serial.printf("Hantar [%s]: %s\\n", topik.c_str(), mesej.c_str());
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("WiFi connected");
  connectMQTT();
  // Tugasan anda: mulakan sensor dan buzzer
}

void loop() {
  if (!mqtt.connected()) connectMQTT();
  mqtt.loop();
  // Tugasan anda: baca sensor, hantar data, semak suhu dan bunyikan amaran
}
`,
  }),
  steps: [
    {
      id: 'litar-projek',
      title: t('Bina litar', 'Build the circuit'),
      instructions: t(
        '1. Tambah DHT22 dan buzzer.\n2. DHT22: VCC ke 3V3, GND ke GND, SDA ke pin GPIO pilihan anda (contoh 4).\n3. Buzzer: satu kaki ke pin GPIO lain (contoh 5), satu lagi ke GND.',
        '1. Add a DHT22 and a buzzer.\n2. DHT22: VCC to 3V3, GND to GND, SDA to a GPIO pin of your choice (e.g. 4).\n3. Buzzer: one leg to another GPIO pin (e.g. 5), the other to GND.',
      ),
      tip: t('ESP32 menggunakan 3.3V, bukan 5V seperti Arduino Uno.', 'The ESP32 runs on 3.3V, not 5V like the Arduino Uno.'),
      checks: [
        { kind: 'component', metadataId: 'dht22', label: t('Ada DHT22', 'A DHT22 is placed') },
        { kind: 'component', metadataId: 'buzzer', label: t('Ada buzzer', 'A buzzer is placed') },
        { kind: 'connected', a: { part: 'dht22', pin: '^SDA$' }, b: { part: 'board', pin: '^\\d+$' }, label: t('Data DHT22 ke pin GPIO', 'DHT22 data to a GPIO pin') },
        { kind: 'connected', a: { part: 'dht22', pin: '^VCC$' }, b: { part: 'board', pin: '^3V3' }, label: t('DHT22 VCC ke 3V3', 'DHT22 VCC to 3V3') },
        { kind: 'connected', a: { part: 'buzzer', pin: '^[12]$' }, b: { part: 'board', pin: '^\\d+$' }, label: t('Buzzer ke pin GPIO', 'Buzzer to a GPIO pin') },
        { kind: 'connected', a: { part: 'buzzer', pin: '^[12]$' }, b: { part: 'board', pin: '^GND' }, label: t('Buzzer ke GND', 'Buzzer to GND') },
      ],
    },
    {
      id: 'kod-projek',
      title: t('Tulis kod sensor dan amaran', 'Write the sensor and alarm code'),
      instructions: t(
        'Ikut KEPERLUAN dalam komen di bahagian atas kod. Guna semula apa yang anda pelajari dalam M5 (DHT22) dan M8 (MQTT).',
        'Follow the KEPERLUAN (requirements) in the comment at the top of the code. Reuse what you learned in M5 (DHT22) and M8 (MQTT).',
      ),
      tip: t('Ini ialah penilaian: Tutor AI hanya memberi petunjuk umum. Bincang dalam kumpulan dahulu.', 'This is the assessment: the AI Tutor gives general hints only. Discuss in your group first.'),
      checks: [
        { kind: 'code', pattern: 'readTemperature\\s*\\(', label: t('Suhu dibaca', 'Temperature read') },
        { kind: 'code', pattern: 'readHumidity\\s*\\(', label: t('Kelembapan dibaca', 'Humidity read') },
        { kind: 'code', pattern: '[<>]=?\\s*30(\\.0)?\\b', label: t('Ambang 30 °C digunakan', '30 °C threshold used') },
      ],
    },
    {
      id: 'data-projek',
      title: t('Hantar data ke Papan Pemuka', 'Send data to the Dashboard'),
      instructions: t(
        'Klik ▶ Run. Papan Pemuka patut menunjukkan topik .../bilik-server/suhu dan .../bilik-server/kelembapan.',
        'Click ▶ Run. The Dashboard should show the .../bilik-server/suhu and .../bilik-server/kelembapan topics.',
      ),
      checks: [
        { kind: 'mqtt', topicPattern: '^makmal/[^/]+/bilik-server/suhu$', label: t('Data suhu diterima', 'Temperature data received') },
        { kind: 'mqtt', topicPattern: '^makmal/[^/]+/bilik-server/kelembapan$', label: t('Data kelembapan diterima', 'Humidity data received') },
      ],
    },
    {
      id: 'amaran-projek',
      title: t('Uji amaran', 'Test the alarm'),
      instructions: t(
        '1. Semasa simulasi berjalan, klik DHT22 dan naikkan suhu melebihi 30 °C.\n2. Buzzer patut berbunyi dan topik .../bilik-server/amaran muncul di Papan Pemuka.\n3. Bentangkan projek kumpulan anda.',
        '1. While it runs, click the DHT22 and raise the temperature above 30 °C.\n2. The buzzer should sound and the .../bilik-server/amaran topic appear on the Dashboard.\n3. Present your group project.',
      ),
      checks: [{ kind: 'mqtt', topicPattern: '^makmal/[^/]+/bilik-server/amaran$', label: t('Amaran diterima oleh broker', 'Alarm received by the broker') }],
    },
  ],
};

export const LABS: Lab[] = [m1, m2, m3, m4, m5, m6, m7, m8, m9, m10];

export function getLab(id: string | null | undefined): Lab | undefined {
  return LABS.find((l) => l.id === id);
}
