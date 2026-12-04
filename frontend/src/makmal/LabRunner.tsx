/**
 * Lab list + step-by-step runner with automatic checks.
 */

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { loadExample } from '../utils/loadExample';
import { showConfirmDialog } from '../store/useMessageDialogStore';
import { useSimulatorStore } from '../store/useSimulatorStore';
import { useEditorStore } from '../store/useEditorStore';
import { fetchMessages } from './api';
import { evaluateChecks, pick } from './checks';
import { LABS, MODULES, getLab } from './labs';
import { buildSnapshot, watchSerial } from './snapshot';
import { useMakmalStore } from './useMakmalStore';
import type { CheckResult, Lab } from './types';

function useLocale(): string {
  const { i18n } = useTranslation();
  return i18n.language || 'ms';
}

function LabList({ onStart }: { onStart: (lab: Lab, fresh: boolean) => void }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const progress = useMakmalStore((s) => s.progress);
  return (
    <div className="mk-lab-list">
      <p className="mk-muted">{t('makmal.labs.intro')}</p>
      {MODULES.map((mod) => {
        const labs = LABS.filter((l) => l.module === mod.id);
        if (labs.length === 0) return null;
        return (
          <section key={mod.id} className="mk-module">
            <h3 className="mk-module-title">{pick(mod.title, locale)}</h3>
            {labs.map((lab) => {
              const p = progress[lab.id];
              const done = p?.completedSteps.length ?? 0;
              const total = lab.steps.length;
              return (
                <div key={lab.id} className="mk-card">
                  <div className="mk-card-head">
                    <h3>
                      <span className="mk-code">{lab.code}</span> {pick(lab.title, locale)}
                    </h3>
                    {done === total && total > 0 && <span className="mk-badge mk-badge--ok">{t('makmal.labs.completed')}</span>}
                  </div>
                  <p className="mk-muted">{pick(lab.summary, locale)}</p>
                  <div className="mk-meta">
                    <span>{t(`makmal.labs.difficulty.${lab.difficulty}`)}</span>
                    <span>·</span>
                    <span>{t('makmal.labs.minutes', { count: lab.minutes })}</span>
                    <span>·</span>
                    <span>{t('makmal.labs.steps', { done, total })}</span>
                  </div>
                  <div className="mk-actions">
                    {p && done > 0 ? (
                      <>
                        <button className="mk-btn mk-btn--primary" onClick={() => onStart(lab, false)}>
                          {t('makmal.labs.continue')}
                        </button>
                        <button className="mk-btn" onClick={() => onStart(lab, true)}>
                          {t('makmal.labs.restart')}
                        </button>
                      </>
                    ) : (
                      <button className="mk-btn mk-btn--primary" onClick={() => onStart(lab, true)}>
                        {t('makmal.labs.start')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function StepView({ lab }: { lab: Lab }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const progress = useMakmalStore((s) => s.progress[lab.id]);
  const labSerial = useMakmalStore((s) => s.labSerial);
  const labMqttSince = useMakmalStore((s) => s.labMqttSince);
  const { setStep, completeStep, leaveLab, appendSerial, setTab, config } = useMakmalStore.getState();
  const aiEnabled = useMakmalStore((s) => s.config.ai_tutor.enabled);
  const stepIndex = Math.min(progress?.stepIndex ?? 0, lab.steps.length - 1);
  const step = lab.steps[stepIndex];
  const [mqttTopics, setMqttTopics] = useState<string[]>([]);
  const [tick, setTick] = useState(0);

  // Collect serial output for the checks while the lab is open.
  useEffect(() => watchSerial(appendSerial), [appendSerial]);

  // Re-check when the circuit or the code changes, and once a second for serial.
  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    const unsubSim = useSimulatorStore.subscribe(bump);
    const unsubEd = useEditorStore.subscribe(bump);
    const timer = window.setInterval(bump, 1000);
    return () => {
      unsubSim();
      unsubEd();
      window.clearInterval(timer);
    };
  }, []);

  // Poll the MQTT hub only on steps that need it.
  const needsMqtt = step.checks.some((c) => c.kind === 'mqtt');
  useEffect(() => {
    if (!needsMqtt || !config.mqtt.enabled) return;
    let stop = false;
    const poll = async () => {
      try {
        const { messages } = await fetchMessages(labMqttSince);
        if (!stop) setMqttTopics([...new Set(messages.map((m) => m.topic))]);
      } catch {
        /* broker or backend not ready yet: try again on the next tick */
      }
    };
    void poll();
    const timer = window.setInterval(poll, 3000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [needsMqtt, labMqttSince, config.mqtt.enabled]);

  // `tick` changes whenever the circuit or code changes, so the snapshot read
  // from the stores here is fresh on every evaluation.
  const results: CheckResult[] = useMemo(
    () => evaluateChecks(step.checks, buildSnapshot(labSerial, mqttTopics), locale),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick, step, labSerial, mqttTopics, locale],
  );
  const allPassed = results.length > 0 && results.every((x) => x.passed);
  useEffect(() => {
    if (allPassed) completeStep(lab.id, step.id);
  }, [allPassed, lab.id, step.id, completeStep]);

  const stepDone = progress?.completedSteps.includes(step.id) ?? false;
  const allDone = lab.steps.every((s) => progress?.completedSteps.includes(s.id));
  const isLast = stepIndex === lab.steps.length - 1;
  const mqttOff = needsMqtt && !config.mqtt.enabled;

  return (
    <div className="mk-step">
      <button className="mk-link" onClick={leaveLab}>
        ← {t('makmal.labs.backToList')}
      </button>
      <h3 className="mk-lab-title">
        <span className="mk-code">{lab.code}</span> {pick(lab.title, locale)}
      </h3>

      <ol className="mk-progress" aria-label={t('makmal.labs.progressLabel')}>
        {lab.steps.map((s, i) => {
          const done = progress?.completedSteps.includes(s.id);
          return (
            <li key={s.id}>
              <button
                className={`mk-dot${i === stepIndex ? ' mk-dot--active' : ''}${done ? ' mk-dot--done' : ''}`}
                onClick={() => setStep(lab.id, i)}
                title={pick(s.title, locale)}
                aria-current={i === stepIndex ? 'step' : undefined}
              >
                {done ? '✓' : i + 1}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mk-card">
        <div className="mk-step-count">{t('makmal.labs.stepOf', { n: stepIndex + 1, total: lab.steps.length })}</div>
        <h4>{pick(step.title, locale)}</h4>
        <p className="mk-instructions">{pick(step.instructions, locale)}</p>
        {step.tip && (
          <div className="mk-tip">
            <strong>{t('makmal.labs.tip')}</strong> {pick(step.tip, locale)}
          </div>
        )}

        <ul className="mk-checks">
          {results.map((r, i) => (
            <li key={i} className={r.passed ? 'mk-check mk-check--ok' : 'mk-check'}>
              <span className="mk-check-icon" aria-hidden>
                {r.passed ? '✓' : '○'}
              </span>
              <span>{r.label}</span>
              <span className="mk-sr">{r.passed ? t('makmal.labs.passed') : t('makmal.labs.notYet')}</span>
            </li>
          ))}
        </ul>
        {mqttOff && <p className="mk-warning">{t('makmal.labs.mqttOff')}</p>}

        <div className="mk-actions">
          <button className="mk-btn" disabled={stepIndex === 0} onClick={() => setStep(lab.id, stepIndex - 1)}>
            {t('makmal.labs.prev')}
          </button>
          {!isLast && (
            <button
              className={`mk-btn${stepDone ? ' mk-btn--primary' : ''}`}
              onClick={() => setStep(lab.id, stepIndex + 1)}
            >
              {stepDone ? t('makmal.labs.next') : t('makmal.labs.skip')}
            </button>
          )}
        </div>
        {!stepDone && aiEnabled && (
          <button className="mk-link mk-ask" onClick={() => setTab('tutor')}>
            {t('makmal.labs.askTutor')}
          </button>
        )}
      </div>

      {allDone && (
        <div className="mk-card mk-card--success" role="status">
          <h4>{t('makmal.labs.allDoneTitle')}</h4>
          <p>{t('makmal.labs.allDoneBody')}</p>
        </div>
      )}
    </div>
  );
}

export function LabRunner() {
  const { t } = useTranslation();
  const activeLabId = useMakmalStore((s) => s.activeLabId);
  const lab = useMemo(() => getLab(activeLabId), [activeLabId]);
  const [loading, setLoading] = useState(false);

  const start = async (target: Lab, fresh: boolean) => {
    const { startLab, resetLab, config } = useMakmalStore.getState();
    if (fresh) {
      const ok = await showConfirmDialog(t('makmal.labs.confirmLoad'), {
        title: t('makmal.labs.confirmLoadTitle'),
        confirmLabel: t('makmal.labs.start'),
        cancelLabel: t('makmal.common.cancel'),
      });
      if (!ok) return;
      setLoading(true);
      try {
        await loadExample(target.starter);
      } finally {
        setLoading(false);
      }
      resetLab(target.id);
    }
    let since = 0;
    if (config.mqtt.enabled) {
      try {
        since = (await fetchMessages(Number.MAX_SAFE_INTEGER)).latest_seq;
      } catch {
        since = 0;
      }
    }
    startLab(target.id, since);
  };

  if (loading) return <p className="mk-muted mk-pad">{t('makmal.labs.loading')}</p>;
  if (!lab) return <LabList onStart={start} />;
  return <StepView lab={lab} />;
}
