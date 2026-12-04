/**
 * MakmalIoT guided-lab types.
 *
 * A lab is a list of steps; each step has one or more automatic checks. The
 * checks read only what the simulator and editor already hold (components,
 * wires, code, serial output) plus the MQTT hub for the IoT cloud lab, so a
 * lab never needs changes to the simulation engine.
 */

import type { ExampleProject } from '../data/examples';

/** Text in both interface languages. */
export interface Bilingual {
  ms: string;
  en: string;
}

/** A pin on the canvas: `board` = any board of the lab's kind, otherwise a component metadataId (e.g. 'led'). */
export interface PinRef {
  part: 'board' | string;
  /** Regular expression (as a string) matched against the pin name, anchored by the author. */
  pin: string;
}

export type LabCheck =
  | { kind: 'board'; boardKind: string; label: Bilingual }
  | { kind: 'component'; metadataId: string; min?: number; label: Bilingual }
  | { kind: 'connected'; a: PinRef; b: PinRef; label: Bilingual }
  | { kind: 'code'; pattern: string; flags?: string; label: Bilingual }
  | { kind: 'serial'; pattern: string; flags?: string; label: Bilingual }
  | { kind: 'mqtt'; topicPattern: string; label: Bilingual };

export interface LabStep {
  id: string;
  title: Bilingual;
  /** Markdown-free plain text; line breaks are kept. */
  instructions: Bilingual;
  checks: LabCheck[];
}

export interface Lab {
  id: string;
  title: Bilingual;
  summary: Bilingual;
  boardKind: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  minutes: number;
  /** Highest AI tutor hint level allowed in this lab (1 to 3). */
  maxHintLevel: 1 | 2 | 3;
  /** Loaded into the editor and canvas when the learner starts the lab. */
  starter: ExampleProject;
  steps: LabStep[];
}

/** Snapshot of everything the checks look at. Built from the stores. */
export interface LabSnapshot {
  boards: Array<{ id: string; boardKind: string }>;
  components: Array<{ id: string; metadataId: string }>;
  wires: Array<{
    start: { componentId: string; pinName: string };
    end: { componentId: string; pinName: string };
  }>;
  /** All code files of the workspace, concatenated. */
  code: string;
  /** Serial output seen since the lab started. */
  serial: string;
  /** MQTT topics seen by the hub since the lab started. */
  mqttTopics: string[];
}

export interface CheckResult {
  passed: boolean;
  label: string;
}
