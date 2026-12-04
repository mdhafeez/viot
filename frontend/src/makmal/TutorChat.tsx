/**
 * Optional AI tutor chat. Only rendered when the backend reports
 * ai_tutor.enabled (AI_TUTOR_ENABLED=true); otherwise the tab is hidden.
 */

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { askTutor } from './api';
import { pick } from './checks';
import { getLab } from './labs';
import { activeBoardKind, collectActiveCode, describeWiring } from './snapshot';
import { useMakmalStore } from './useMakmalStore';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
}

export function TutorChat() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'ms';
  const config = useMakmalStore((s) => s.config);
  const activeLabId = useMakmalStore((s) => s.activeLabId);
  const progress = useMakmalStore((s) => (s.activeLabId ? s.progress[s.activeLabId] : undefined));
  const lab = getLab(activeLabId);
  const labMax = lab?.maxHintLevel ?? 3;
  const maxLevel = Math.max(1, Math.min(labMax, config.ai_tutor.max_hint_level));
  const [chosenLevel, setLevel] = useState(1);
  // A lab with a lower limit caps the chosen level without resetting it.
  const level = Math.min(chosenLevel, maxLevel);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async () => {
    const question = input.trim();
    if (!question || busy) return;
    const step = lab ? lab.steps[Math.min(progress?.stepIndex ?? 0, lab.steps.length - 1)] : undefined;
    const history = messages.filter((m) => !m.error).map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: 'user', content: question }, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const appendToLast = (text: string, error = false) =>
      setMessages((m) => {
        const copy = [...m];
        const last = copy[copy.length - 1];
        copy[copy.length - 1] = { ...last, content: last.content + text, error: error || last.error };
        return copy;
      });
    try {
      await askTutor(
        {
          question,
          locale,
          hint_level: level,
          lab_max_hint_level: labMax,
          lab_title: lab ? pick(lab.title, locale) : undefined,
          step_title: step ? pick(step.title, locale) : undefined,
          step_instructions: step ? pick(step.instructions, locale) : undefined,
          board: activeBoardKind(),
          code: collectActiveCode().slice(0, 12_000),
          wiring: describeWiring().slice(0, 4_000),
          serial_tail: useMakmalStore.getState().labSerial.slice(-3_000),
          history,
        },
        (chunk) => appendToLast(chunk),
        ctrl.signal,
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const status = (err as { status?: number }).status;
        appendToLast(status === 429 ? t('makmal.tutor.rateLimited') : t('makmal.tutor.error'), true);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="mk-tutor">
      <div className="mk-tutor-levels" role="radiogroup" aria-label={t('makmal.tutor.levelLabel')}>
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={level === n}
            className={`mk-chip${level === n ? ' mk-chip--on' : ''}`}
            disabled={n > maxLevel}
            title={n > maxLevel ? t('makmal.tutor.levelLocked') : t(`makmal.tutor.levelHint${n}`)}
            onClick={() => setLevel(n)}
          >
            {t(`makmal.tutor.level${n}`)}
          </button>
        ))}
      </div>
      <p className="mk-muted mk-small">{t(`makmal.tutor.levelHint${level}`)}</p>

      <div className="mk-chat" aria-live="polite">
        {messages.length === 0 && <p className="mk-muted">{t('makmal.tutor.empty')}</p>}
        {messages.map((m, i) => (
          <div key={i} className={`mk-msg mk-msg--${m.role}${m.error ? ' mk-msg--error' : ''}`}>
            {m.content || (busy && i === messages.length - 1 ? t('makmal.tutor.thinking') : '')}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="mk-chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <textarea
          value={input}
          rows={2}
          maxLength={2000}
          placeholder={t('makmal.tutor.placeholder')}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
        />
        <div className="mk-actions">
          {busy ? (
            <button type="button" className="mk-btn" onClick={() => abortRef.current?.abort()}>
              {t('makmal.tutor.stop')}
            </button>
          ) : (
            <button type="submit" className="mk-btn mk-btn--primary" disabled={!input.trim()}>
              {t('makmal.tutor.send')}
            </button>
          )}
          {messages.length > 0 && !busy && (
            <button type="button" className="mk-btn" onClick={() => setMessages([])}>
              {t('makmal.tutor.clear')}
            </button>
          )}
        </div>
      </form>
      <p className="mk-muted mk-small">{t('makmal.tutor.disclaimer')}</p>
    </div>
  );
}
