/**
 * Builds the LabSnapshot the checks read, and summaries for the AI tutor,
 * from the simulator and editor stores.
 */

import { useEditorStore } from '../store/useEditorStore';
import { useSimulatorStore } from '../store/useSimulatorStore';
import type { LabSnapshot } from './types';

/** Every code file of the workspace, each prefixed with its name. */
export function collectCode(): string {
  const { fileGroups, files } = useEditorStore.getState();
  const groups = fileGroups && Object.keys(fileGroups).length ? Object.values(fileGroups) : [files];
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const group of groups) {
    for (const f of group ?? []) {
      if (seen.has(f.id)) continue;
      seen.add(f.id);
      parts.push(`// ===== ${f.name} =====\n${f.content}`);
    }
  }
  return parts.join('\n\n');
}

/** Code of the active board's files only (what the learner is looking at). */
export function collectActiveCode(): string {
  const { files } = useEditorStore.getState();
  return files.map((f) => (files.length > 1 ? `// ===== ${f.name} =====\n${f.content}` : f.content)).join('\n\n');
}

export function buildSnapshot(serial: string, mqttTopics: string[]): LabSnapshot {
  const sim = useSimulatorStore.getState();
  return {
    boards: (sim.boards ?? []).map((b) => ({ id: b.id, boardKind: b.boardKind })),
    components: (sim.components ?? []).map((c) => ({ id: c.id, metadataId: c.metadataId })),
    wires: (sim.wires ?? []).map((w) => ({
      start: { componentId: w.start.componentId, pinName: w.start.pinName },
      end: { componentId: w.end.componentId, pinName: w.end.pinName },
    })),
    code: collectCode(),
    serial,
    mqttTopics,
  };
}

/** Human-readable wiring list for the tutor, e.g. "led1:A ↔ arduino-uno:13". */
export function describeWiring(): string {
  const sim = useSimulatorStore.getState();
  const kind = new Map<string, string>();
  for (const c of sim.components ?? []) kind.set(c.id, c.metadataId);
  for (const b of sim.boards ?? []) kind.set(b.id, b.boardKind);
  const name = (id: string) => (kind.get(id) && kind.get(id) !== id ? `${id} (${kind.get(id)})` : id);
  const lines = (sim.wires ?? [])
    .filter((w) => !w.bb)
    .slice(0, 60)
    .map((w) => `${name(w.start.componentId)}:${w.start.pinName} ↔ ${name(w.end.componentId)}:${w.end.pinName}`);
  const parts = (sim.components ?? []).map((c) => `${c.id} (${c.metadataId})`);
  return [`Komponen: ${parts.join(', ') || '-'}`, ...lines].join('\n');
}

export function activeBoardKind(): string | undefined {
  const sim = useSimulatorStore.getState();
  return sim.boards.find((b) => b.id === sim.activeBoardId)?.boardKind ?? sim.boards[0]?.boardKind;
}

/**
 * Watch every board's serial output and feed only the NEW text to `onText`.
 * Returns the unsubscribe function. Output that shrinks (a Stop or a Clear)
 * just resets the watermark, so the lab keeps what it already saw.
 */
export function watchSerial(onText: (text: string) => void): () => void {
  const seen = new Map<string, number>();
  const take = () => {
    for (const b of useSimulatorStore.getState().boards ?? []) {
      const out = b.serialOutput ?? '';
      let prev = seen.get(b.id) ?? 0;
      if (out.length < prev) prev = 0; // cleared or restarted: read it afresh
      if (out.length > prev) onText(out.slice(prev));
      seen.set(b.id, out.length);
    }
  };
  // Start from what is already on screen: output from before the lab began
  // must not satisfy a check.
  for (const b of useSimulatorStore.getState().boards ?? []) seen.set(b.id, (b.serialOutput ?? '').length);
  return useSimulatorStore.subscribe(take);
}
