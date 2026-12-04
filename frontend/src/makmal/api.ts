/** Thin client for the MakmalIoT backend routes (/api/makmal/*). */

import { getApiBase } from '../lib/apiBase';

export interface MakmalConfig {
  default_locale: string;
  ai_tutor: { enabled: boolean; max_hint_level: number };
  mqtt: {
    enabled: boolean;
    connected: boolean;
    broker: string;
    topic_filter: string;
    broker_address_for_boards: string;
    last_error: string | null;
  };
}

export interface MqttMessage {
  seq: number;
  ts: number;
  topic: string;
  payload: string;
}

export interface MqttTopicSummary {
  topic: string;
  count: number;
  last_payload: string;
  last_ts: number;
}

const base = () => `${getApiBase()}/makmal`;

/** Config used when the backend has no MakmalIoT routes (plain Velxio). */
export const FALLBACK_CONFIG: MakmalConfig = {
  default_locale: 'en',
  ai_tutor: { enabled: false, max_hint_level: 3 },
  mqtt: {
    enabled: false,
    connected: false,
    broker: '',
    topic_filter: 'makmal/#',
    broker_address_for_boards: '192.168.4.2',
    last_error: null,
  },
};

export async function fetchConfig(): Promise<MakmalConfig> {
  try {
    const r = await fetch(`${base()}/config`);
    if (!r.ok) return FALLBACK_CONFIG;
    return (await r.json()) as MakmalConfig;
  } catch {
    return FALLBACK_CONFIG;
  }
}

export async function fetchMessages(since = 0, prefix = 'makmal/'): Promise<{ messages: MqttMessage[]; latest_seq: number }> {
  const params = new URLSearchParams({ since: String(since), prefix });
  const r = await fetch(`${base()}/mqtt/messages?${params}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function fetchTopics(): Promise<{ topics: MqttTopicSummary[]; latest_seq: number }> {
  const r = await fetch(`${base()}/mqtt/topics`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export async function publish(topic: string, payload: string): Promise<void> {
  const r = await fetch(`${base()}/mqtt/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, payload }),
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new Error((body as { detail?: string }).detail ?? `HTTP ${r.status}`);
  }
}

export function streamUrl(since: number, prefix = 'makmal/'): string {
  const params = new URLSearchParams({ since: String(since), prefix });
  return `${base()}/mqtt/stream?${params}`;
}

export interface TutorPayload {
  question: string;
  locale: string;
  hint_level: number;
  lab_max_hint_level: number;
  lab_title?: string;
  step_title?: string;
  step_instructions?: string;
  board?: string;
  code?: string;
  wiring?: string;
  serial_tail?: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}

/** Stream the tutor's reply; `onChunk` receives text as it arrives. */
export async function askTutor(
  payload: TutorPayload,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const r = await fetch(`${base()}/tutor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!r.ok || !r.body) {
    const err = new Error(`HTTP ${r.status}`) as Error & { status?: number };
    err.status = r.status;
    throw err;
  }
  const reader = r.body.getReader();
  const decoder = new TextDecoder();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}
