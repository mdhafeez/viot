import { describe, expect, it } from 'vitest';
import { evaluateCheck, pinsConnected, stripComments } from '../makmal/checks';
import { LABS } from '../makmal/labs';
import type { LabSnapshot } from '../makmal/types';

const base: LabSnapshot = {
  boards: [{ id: 'arduino-uno', boardKind: 'arduino-uno' }],
  components: [],
  wires: [],
  code: '',
  serial: '',
  mqttTopics: [],
};

const w = (a: string, ap: string, b: string, bp: string) => ({
  start: { componentId: a, pinName: ap },
  end: { componentId: b, pinName: bp },
});

describe('stripComments', () => {
  it('removes line and block comments but keeps strings', () => {
    const code = 'a(); // pinMode(13, OUTPUT)\n/* digitalWrite(13, HIGH) */ b("// not a comment");';
    const out = stripComments(code);
    expect(out).not.toContain('pinMode');
    expect(out).not.toContain('digitalWrite');
    expect(out).toContain('"// not a comment"');
  });
  it('keeps #include lines', () => {
    expect(stripComments('#include <DHT.h>\n# python comment\nx = 1')).toBe('#include <DHT.h>\n\nx = 1');
  });
});

describe('pinsConnected', () => {
  const snap: LabSnapshot = {
    ...base,
    components: [
      { id: 'led1', metadataId: 'led' },
      { id: 'r1', metadataId: 'resistor' },
    ],
    wires: [w('arduino-uno', '13', 'r1', '1'), w('r1', '2', 'led1', 'A'), w('led1', 'C', 'arduino-uno', 'GND.2')],
  };

  it('follows a resistor in series', () => {
    expect(pinsConnected({ part: 'led', pin: '^A$' }, { part: 'board', pin: '^13$' }, snap)).toBe(true);
  });
  it('treats any GND pin of the board as ground', () => {
    expect(pinsConnected({ part: 'led', pin: '^C$' }, { part: 'board', pin: '^GND' }, snap)).toBe(true);
  });
  it('does not connect pins that are not wired', () => {
    expect(pinsConnected({ part: 'led', pin: '^A$' }, { part: 'board', pin: '^12$' }, snap)).toBe(false);
    expect(pinsConnected({ part: 'led', pin: '^C$' }, { part: 'board', pin: '^13$' }, snap)).toBe(false);
  });
});

describe('push button wiring', () => {
  it('treats the two legs on one side as joined', () => {
    const snap: LabSnapshot = {
      ...base,
      components: [{ id: 'btn1', metadataId: 'pushbutton' }],
      wires: [w('arduino-uno', '2', 'btn1', '1.l'), w('btn1', '2.r', 'arduino-uno', 'GND.1')],
    };
    // Pin 2 reaches side 1 through 1.l, so 1.r is on the same net.
    expect(pinsConnected({ part: 'pushbutton', pin: '^1\\.r$' }, { part: 'board', pin: '^2$' }, snap)).toBe(true);
    expect(pinsConnected({ part: 'pushbutton', pin: '^2\\.l$' }, { part: 'board', pin: '^GND' }, snap)).toBe(true);
    // The two sides are NOT joined until the button is pressed.
    expect(pinsConnected({ part: 'pushbutton', pin: '^1\\.l$' }, { part: 'board', pin: '^GND' }, snap)).toBe(false);
  });
});

describe('evaluateCheck', () => {
  it('ignores commented-out code', () => {
    const check = { kind: 'code' as const, pattern: 'pinMode\\s*\\(\\s*13', label: { ms: 'x', en: 'x' } };
    expect(evaluateCheck(check, { ...base, code: '// pinMode(13, OUTPUT);' }, 'ms').passed).toBe(false);
    expect(evaluateCheck(check, { ...base, code: 'pinMode(13, OUTPUT);' }, 'ms').passed).toBe(true);
  });
  it('picks the label in the interface language', () => {
    const check = { kind: 'serial' as const, pattern: 'LED HIDUP', label: { ms: 'Dicetak', en: 'Printed' } };
    expect(evaluateCheck(check, base, 'ms').label).toBe('Dicetak');
    expect(evaluateCheck(check, base, 'en').label).toBe('Printed');
  });
  it('matches MQTT topics', () => {
    const check = { kind: 'mqtt' as const, topicPattern: '^makmal/[^/]+/suhu$', label: { ms: 'x', en: 'x' } };
    expect(evaluateCheck(check, { ...base, mqttTopics: ['makmal/ali/suhu'] }, 'ms').passed).toBe(true);
    expect(evaluateCheck(check, { ...base, mqttTopics: ['makmal/ali/x/suhu'] }, 'ms').passed).toBe(false);
  });
  it('survives a bad pattern', () => {
    const check = { kind: 'code' as const, pattern: '(', label: { ms: 'x', en: 'x' } };
    expect(evaluateCheck(check, { ...base, code: '(' }, 'ms').passed).toBe(false);
  });
});

describe('sample labs', () => {
  it('follow the syllabus: 10 labs, M1 to M10, in four modules', () => {
    expect(LABS.map((l) => l.code)).toEqual(['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10']);
    expect(new Set(LABS.map((l) => l.module))).toEqual(new Set([1, 2, 3, 4]));
    expect(LABS.find((l) => l.code === 'M10')!.maxHintLevel).toBe(1);
  });

  it('have valid patterns, unique ids and both languages', () => {
    const ids = new Set<string>();
    for (const lab of LABS) {
      expect(ids.has(lab.id)).toBe(false);
      ids.add(lab.id);
      expect(lab.title.ms && lab.title.en).toBeTruthy();
      for (const step of lab.steps) {
        expect(step.instructions.ms && step.instructions.en).toBeTruthy();
        if (step.tip) expect(step.tip.ms && step.tip.en).toBeTruthy();
        for (const c of step.checks) {
          if (c.kind === 'code' || c.kind === 'serial') expect(() => new RegExp(c.pattern, c.flags)).not.toThrow();
          if (c.kind === 'mqtt') expect(() => new RegExp(c.topicPattern)).not.toThrow();
        }
      }
    }
  });

  it('starter code does not already pass the code checks', () => {
    for (const lab of LABS) {
      const snap = { ...base, boards: [{ id: lab.boardKind, boardKind: lab.boardKind }], code: lab.starter.code };
      const codeChecks = lab.steps.flatMap((s) => s.checks).filter((c) => c.kind === 'code');
      const passing = codeChecks.filter((c) => evaluateCheck(c, snap, 'ms').passed);
      expect(passing.map((c) => c.label.en)).toEqual([]);
    }
  });

  it('a finished LED lab passes every check', () => {
    const lab = LABS[0];
    const snap: LabSnapshot = {
      ...base,
      components: [
        { id: 'r1', metadataId: 'resistor' },
        { id: 'led1', metadataId: 'led' },
      ],
      wires: [w('arduino-uno', '13', 'r1', '1'), w('r1', '2', 'led1', 'A'), w('led1', 'C', 'arduino-uno', 'GND.1')],
      code: `void setup(){ Serial.begin(9600); pinMode(13, OUTPUT); }
void loop(){ digitalWrite(13, HIGH); Serial.println("LED HIDUP"); delay(1000);
digitalWrite(13, LOW); Serial.println("LED MATI"); delay(1000); }`,
      serial: 'LED HIDUP\r\nLED MATI\r\n',
    };
    for (const step of lab.steps) for (const c of step.checks) expect(evaluateCheck(c, snap, 'en').passed, c.label.en).toBe(true);
  });

  it('an LED lab without a resistor does not pass its first step', () => {
    const lab = LABS[0];
    const snap: LabSnapshot = { ...base, components: [{ id: 'led1', metadataId: 'led' }] };
    expect(lab.steps[0].checks.map((c) => evaluateCheck(c, snap, 'en').passed)).toEqual([true, false]);
  });

  it('a finished push-button lab passes every check', () => {
    const lab = LABS.find((l) => l.code === 'M2')!;
    const snap: LabSnapshot = {
      ...base,
      components: [
        { id: 'led1', metadataId: 'led' },
        { id: 'btn1', metadataId: 'pushbutton' },
      ],
      wires: [w('arduino-uno', '2', 'btn1', '1.l'), w('btn1', '2.l', 'arduino-uno', 'GND.2')],
      code: `const int BUTANG = 2; void setup(){ pinMode(BUTANG, INPUT_PULLUP); }
void loop(){ if (digitalRead(BUTANG) == LOW) { Serial.println("DITEKAN"); } }`,
      serial: 'DITEKAN\r\n',
    };
    for (const step of lab.steps) for (const c of step.checks) expect(evaluateCheck(c, snap, 'en').passed, c.label.en).toBe(true);
  });

  it('a finished server-room project passes every check', () => {
    const lab = LABS.find((l) => l.code === 'M10')!;
    const snap: LabSnapshot = {
      ...base,
      boards: [{ id: 'esp32', boardKind: 'esp32' }],
      components: [
        { id: 'dht1', metadataId: 'dht22' },
        { id: 'bz1', metadataId: 'buzzer' },
      ],
      wires: [
        w('esp32', '4', 'dht1', 'SDA'),
        w('esp32', '3V3', 'dht1', 'VCC'),
        w('esp32', 'GND', 'dht1', 'GND'),
        w('esp32', '5', 'bz1', '1'),
        w('bz1', '2', 'esp32', 'GND2'),
      ],
      code: `float t = dht.readTemperature(); float h = dht.readHumidity(); if (t > 30) { tone(5, 1000); }`,
      mqttTopics: ['makmal/kumpulan1/bilik-server/suhu', 'makmal/kumpulan1/bilik-server/kelembapan', 'makmal/kumpulan1/bilik-server/amaran'],
    };
    for (const step of lab.steps) for (const c of step.checks) expect(evaluateCheck(c, snap, 'en').passed, c.label.en).toBe(true);
  });
});
