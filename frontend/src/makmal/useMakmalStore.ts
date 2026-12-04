/**
 * MakmalIoT UI state: backend config, panel visibility, lab progress.
 * Lab progress is kept in localStorage so a page reload keeps the learner's place.
 */

import { create } from 'zustand';
import { FALLBACK_CONFIG, fetchConfig, type MakmalConfig } from './api';

const PROGRESS_KEY = 'makmal.progress.v1';

export interface LabProgress {
  stepIndex: number;
  /** Ids of steps whose checks have all passed at least once. */
  completedSteps: string[];
}

type Tab = 'labs' | 'tutor';

interface MakmalState {
  config: MakmalConfig;
  configLoaded: boolean;
  panelOpen: boolean;
  tab: Tab;
  activeLabId: string | null;
  progress: Record<string, LabProgress>;
  /** Serial text seen since the active lab started (survives Stop/Run). */
  labSerial: string;
  /** Sequence number of the MQTT hub when the active lab started. */
  labMqttSince: number;
  loadConfig: () => Promise<void>;
  setPanelOpen: (open: boolean) => void;
  setTab: (tab: Tab) => void;
  startLab: (labId: string, mqttSince: number) => void;
  leaveLab: () => void;
  setStep: (labId: string, stepIndex: number) => void;
  completeStep: (labId: string, stepId: string) => void;
  resetLab: (labId: string) => void;
  appendSerial: (text: string) => void;
}

function readProgress(): Record<string, LabProgress> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LabProgress>) : {};
  } catch {
    return {};
  }
}

function writeProgress(p: Record<string, LabProgress>): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* private mode or storage full: progress just isn't kept */
  }
}

const MAX_SERIAL = 20_000;

export const useMakmalStore = create<MakmalState>((set, get) => ({
  config: FALLBACK_CONFIG,
  configLoaded: false,
  panelOpen: false,
  tab: 'labs',
  activeLabId: null,
  progress: typeof window !== 'undefined' ? readProgress() : {},
  labSerial: '',
  labMqttSince: 0,

  loadConfig: async () => {
    if (get().configLoaded) return;
    const config = await fetchConfig();
    set({ config, configLoaded: true });
  },

  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setTab: (tab) => set({ tab }),

  startLab: (labId, mqttSince) => {
    const progress = { ...get().progress };
    if (!progress[labId]) progress[labId] = { stepIndex: 0, completedSteps: [] };
    writeProgress(progress);
    set({ activeLabId: labId, progress, labSerial: '', labMqttSince: mqttSince, tab: 'labs' });
  },

  leaveLab: () => set({ activeLabId: null, labSerial: '' }),

  setStep: (labId, stepIndex) => {
    const cur = get().progress[labId] ?? { stepIndex: 0, completedSteps: [] };
    const progress = { ...get().progress, [labId]: { ...cur, stepIndex } };
    writeProgress(progress);
    set({ progress });
  },

  completeStep: (labId, stepId) => {
    const cur = get().progress[labId] ?? { stepIndex: 0, completedSteps: [] };
    if (cur.completedSteps.includes(stepId)) return;
    const progress = {
      ...get().progress,
      [labId]: { ...cur, completedSteps: [...cur.completedSteps, stepId] },
    };
    writeProgress(progress);
    set({ progress });
  },

  resetLab: (labId) => {
    const progress = { ...get().progress, [labId]: { stepIndex: 0, completedSteps: [] } };
    writeProgress(progress);
    set({ progress, labSerial: '' });
  },

  appendSerial: (text) => {
    if (!text) return;
    const next = get().labSerial + text;
    set({ labSerial: next.length > MAX_SERIAL ? next.slice(-MAX_SERIAL) : next });
  },
}));
