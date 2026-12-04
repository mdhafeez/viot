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
  it('have valid patterns, unique ids and both languages', () => {
    const ids = new Set<string>();
    for (const lab of LABS) {
      expect(ids.has(lab.id)).toBe(false);
      ids.add(lab.id);
      expect(lab.title.ms && lab.title.en).toBeTruthy();
      for (const step of lab.steps) {
        expect(step.instructions.ms && step.instructions.en).toBeTruthy();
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
      components: [{ id: 'led1', metadataId: 'led' }],
      wires: [w('arduino-uno', '13', 'led1', 'A'), w('led1', 'C', 'arduino-uno', 'GND.1')],
      code: `void setup(){ Serial.begin(9600); pinMode(13, OUTPUT); }
void loop(){ digitalWrite(13, HIGH); Serial.println("LED HIDUP"); delay(1000);
digitalWrite(13, LOW); Serial.println("LED MATI"); delay(1000); }`,
      serial: 'LED HIDUP\r\nLED MATI\r\n',
    };
    for (const step of lab.steps) for (const c of step.checks) expect(evaluateCheck(c, snap, 'en').passed, c.label.en).toBe(true);
  });
});
