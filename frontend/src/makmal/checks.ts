/**
 * Pure functions that decide whether a lab step's checks pass.
 * No store access here, so every rule is unit-testable.
 */

import type { Bilingual, CheckResult, LabCheck, LabSnapshot, PinRef } from './types';

/** Passive two-pin parts that conduct between their pins for wiring checks. */
const PASS_THROUGH: Record<string, [string, string]> = {
  resistor: ['1', '2'],
};

/** Pins joined inside a part (a push button's legs on the same side). */
const INTERNAL: Record<string, Array<[string, string]>> = {
  pushbutton: [
    ['1.l', '1.r'],
    ['2.l', '2.r'],
  ],
};

export function pick(text: Bilingual, locale: string): string {
  return locale.startsWith('ms') ? text.ms : text.en;
}

/** Remove // and /* *\/ comments so commented-out code never passes a check. */
export function stripComments(code: string): string {
  let out = '';
  let i = 0;
  let inString: string | null = null;
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (inString) {
      out += c;
      if (c === '\\') {
        out += n ?? '';
        i += 2;
        continue;
      }
      if (c === inString) inString = null;
      i += 1;
      continue;
    }
    if (c === '"' || c === "'") {
      inString = c;
      out += c;
      i += 1;
      continue;
    }
    if (c === '/' && n === '/') {
      while (i < code.length && code[i] !== '\n') i += 1;
      continue;
    }
    if (c === '/' && n === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (c === '#' && (code.slice(i, i + 2) === '# ' || code.slice(i, i + 2) === '#\n')) {
      // Python comment (MicroPython labs). C preprocessor lines (#include) have no space.
      while (i < code.length && code[i] !== '\n') i += 1;
      continue;
    }
    out += c;
    i += 1;
  }
  return out;
}

class UnionFind {
  private parent = new Map<string, string>();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
  nodes(): string[] {
    return [...this.parent.keys()];
  }
}

const node = (componentId: string, pin: string) => `${componentId}\u0000${pin}`;
const splitNode = (n: string) => {
  const i = n.indexOf('\u0000');
  return { componentId: n.slice(0, i), pin: n.slice(i + 1) };
};

/** Electrical nets from wires, bridging resistors and a board's own GND pins. */
export function buildNets(snap: LabSnapshot): UnionFind {
  const uf = new UnionFind();
  for (const w of snap.wires) {
    uf.union(node(w.start.componentId, w.start.pinName), node(w.end.componentId, w.end.pinName));
  }
  for (const c of snap.components) {
    const pair = PASS_THROUGH[c.metadataId];
    if (pair) uf.union(node(c.id, pair[0]), node(c.id, pair[1]));
    for (const [a, b] of INTERNAL[c.metadataId] ?? []) uf.union(node(c.id, a), node(c.id, b));
  }
  // Every GND pin of one board is the same net (GND, GND.1, GND.2 ...).
  const boardIds = new Set(snap.boards.map((b) => b.id));
  const gndByBoard = new Map<string, string>();
  for (const n of uf.nodes()) {
    const { componentId, pin } = splitNode(n);
    if (!boardIds.has(componentId) || !/^GND/i.test(pin)) continue;
    const first = gndByBoard.get(componentId);
    if (first) uf.union(first, n);
    else gndByBoard.set(componentId, n);
  }
  return uf;
}

function candidates(ref: PinRef, snap: LabSnapshot, uf: UnionFind): string[] {
  const ids =
    ref.part === 'board'
      ? new Set(snap.boards.map((b) => b.id))
      : new Set(snap.components.filter((c) => c.metadataId === ref.part).map((c) => c.id));
  const re = new RegExp(ref.pin, 'i');
  return uf.nodes().filter((n) => {
    const { componentId, pin } = splitNode(n);
    return ids.has(componentId) && re.test(pin);
  });
}

export function pinsConnected(a: PinRef, b: PinRef, snap: LabSnapshot): boolean {
  const uf = buildNets(snap);
  const as = candidates(a, snap, uf);
  const bs = candidates(b, snap, uf);
  for (const x of as) {
    for (const y of bs) {
      if (x !== y && uf.find(x) === uf.find(y)) return true;
    }
  }
  return false;
}

function safeRegex(pattern: string, flags?: string): RegExp | null {
  try {
    return new RegExp(pattern, flags);
  } catch {
    return null;
  }
}

export function evaluateCheck(check: LabCheck, snap: LabSnapshot, locale: string): CheckResult {
  const label = pick(check.label, locale);
  switch (check.kind) {
    case 'board':
      return { label, passed: snap.boards.some((b) => b.boardKind === check.boardKind) };
    case 'component': {
      const count = snap.components.filter((c) => c.metadataId === check.metadataId).length;
      return { label, passed: count >= (check.min ?? 1) };
    }
    case 'connected':
      return { label, passed: pinsConnected(check.a, check.b, snap) };
    case 'code': {
      const re = safeRegex(check.pattern, check.flags);
      return { label, passed: !!re && re.test(stripComments(snap.code)) };
    }
    case 'serial': {
      const re = safeRegex(check.pattern, check.flags);
      return { label, passed: !!re && re.test(snap.serial) };
    }
    case 'mqtt': {
      const re = safeRegex(check.topicPattern);
      return { label, passed: !!re && snap.mqttTopics.some((t) => re.test(t)) };
    }
  }
}

export function evaluateChecks(checks: LabCheck[], snap: LabSnapshot, locale: string): CheckResult[] {
  return checks.map((c) => evaluateCheck(c, snap, locale));
}
