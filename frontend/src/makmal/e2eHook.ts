/**
 * Test hook for the automated lab tests (tests/sirkitlab-e2e/run_labs.py).
 *
 * Only active when the page is opened with ?sirkitlab-e2e=1 (the flag is then
 * kept in sessionStorage for that tab). It exposes the stores and helpers the
 * test needs on window.__sirkitlab, so a headless browser can load a lab's
 * model solution, run it, poke sensors and read the lab checks exactly as the
 * Makmal panel computes them. Normal users never trigger it.
 */

import { useEditorStore } from '../store/useEditorStore';
import { useSimulatorStore } from '../store/useSimulatorStore';
import { dispatchSensorUpdate } from '../simulation/SensorUpdateRegistry';
import { loadExample } from '../utils/loadExample';
import type { ExampleProject } from '../data/examples';
import { fetchMessages, publish } from './api';
import { evaluateChecks } from './checks';
import { LABS, getLab } from './labs';
import { buildSnapshot } from './snapshot';
import { useMakmalStore } from './useMakmalStore';

const FLAG = 'sirkitlab-e2e';

function enabled(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get(FLAG) === '1') {
      sessionStorage.setItem(FLAG, '1');
      return true;
    }
    return sessionStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
}

/** All Serial output on screen now, plus what the lab collected earlier. */
function allSerial(): string {
  const boards = useSimulatorStore.getState().boards ?? [];
  return useMakmalStore.getState().labSerial + '\n' + boards.map((b) => b.serialOutput ?? '').join('\n');
}

export function installE2eHook(): void {
  if (typeof window === 'undefined' || !enabled()) return;
  const api = {
    labs: () => LABS.map((l) => ({ id: l.id, code: l.code, boardKind: l.boardKind, steps: l.steps.length })),

    /** Load a project (a lab's model solution) the same way a lab starter loads. */
    async loadProject(project: ExampleProject, labId: string): Promise<{ since: number }> {
      await loadExample(project);
      let since = 0;
      try {
        since = (await fetchMessages(Number.MAX_SAFE_INTEGER)).latest_seq;
      } catch {
        since = 0;
      }
      useMakmalStore.getState().startLab(labId, since);
      return { since };
    },

    serial: allSerial,

    /** Every check of every step, evaluated as the panel would. */
    async evaluate(labId: string, since: number) {
      const lab = getLab(labId);
      if (!lab) throw new Error(`unknown lab ${labId}`);
      let topics: string[] = [];
      try {
        topics = [...new Set((await fetchMessages(since)).messages.map((m) => m.topic))];
      } catch {
        topics = [];
      }
      const snap = buildSnapshot(allSerial(), topics);
      return lab.steps.map((s) => ({
        step: s.id,
        results: evaluateChecks(s.checks, snap, 'en'),
      }));
    },

    /** Press and release a push button on the canvas by component id. */
    async pressButton(componentId: string, holdMs = 800): Promise<boolean> {
      const el = document.getElementById(componentId);
      if (!el) return false;
      el.dispatchEvent(new Event('button-press'));
      await new Promise((r) => setTimeout(r, holdMs));
      el.dispatchEvent(new Event('button-release'));
      return true;
    },

    /** Move a sensor's value while it runs (DHT22 temperature, LDR lux, ...). */
    setSensor(componentId: string, values: Record<string, number>): void {
      dispatchSensorUpdate(componentId, values);
    },

    publish,

    state() {
      const sim = useSimulatorStore.getState();
      return {
        boards: sim.boards.map((b) => ({ id: b.id, kind: b.boardKind, running: (b as { running?: boolean }).running })),
        components: sim.components.map((c) => `${c.id}:${c.metadataId}`),
        wires: sim.wires.length,
        files: useEditorStore.getState().files.map((f) => f.name),
      };
    },
  };
  (window as unknown as { __sirkitlab: typeof api }).__sirkitlab = api;
}
