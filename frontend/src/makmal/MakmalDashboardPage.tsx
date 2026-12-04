/**
 * SirkitLab Papan Pemuka (dashboard): live MQTT data from simulated boards.
 * Route: /makmal/dashboard (and /<locale>/makmal/dashboard).
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLocalizedHref } from '../i18n/useLocalizedNavigate';
import { fetchConfig, fetchMessages, publish, streamUrl, type MqttMessage } from './api';
import { useMakmalStore } from './useMakmalStore';
import { MakmalCredit } from './MakmalCredit';
import { BRAND } from './brand';
import './makmal.css';

const MAX_KEEP = 2000;

function timeLabel(ts: number, locale: string): string {
  return new Date(ts * 1000).toLocaleTimeString(locale.startsWith('ms') ? 'ms-MY' : 'en-GB', { hour12: false });
}

export default function MakmalDashboardPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language || 'ms';
  const href = useLocalizedHref();
  const config = useMakmalStore((s) => s.config);
  const configLoaded = useMakmalStore((s) => s.configLoaded);
  const loadConfig = useMakmalStore((s) => s.loadConfig);
  const [messages, setMessages] = useState<MqttMessage[]>([]);
  const [live, setLive] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [pubTopic, setPubTopic] = useState('makmal/');
  const [pubPayload, setPubPayload] = useState('');
  const [pubState, setPubState] = useState<{ ok: boolean; text: string } | null>(null);
  const sourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    document.title = `${t('makmal.dashboard.title')} · ${BRAND.name}`;
    void loadConfig();
  }, [loadConfig, t]);

  // Refresh the broker status every 10 s (the broker may start after the page).
  useEffect(() => {
    const timer = window.setInterval(async () => {
      const fresh = await fetchConfig();
      useMakmalStore.setState({ config: fresh, configLoaded: true });
    }, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  // History first, then a live stream from where the history ended.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let since = 0;
      try {
        const res = await fetchMessages(0);
        if (cancelled) return;
        setMessages(res.messages);
        since = res.latest_seq;
      } catch {
        /* backend without SirkitLab routes: the stream below fails too */
      }
      if (cancelled) return;
      const es = new EventSource(streamUrl(since));
      sourceRef.current = es;
      es.onopen = () => setLive(true);
      es.onerror = () => setLive(false);
      es.onmessage = (ev) => {
        try {
          const m = JSON.parse(ev.data) as MqttMessage;
          setMessages((prev) => {
            const next = [...prev, m];
            return next.length > MAX_KEEP ? next.slice(-MAX_KEEP) : next;
          });
        } catch {
          /* ignore malformed event */
        }
      };
    })();
    return () => {
      cancelled = true;
      sourceRef.current?.close();
      sourceRef.current = null;
    };
  }, []);

  const topics = useMemo(() => {
    const map = new Map<string, { topic: string; count: number; last: MqttMessage }>();
    for (const m of messages) {
      const e = map.get(m.topic);
      if (e) {
        e.count += 1;
        e.last = m;
      } else map.set(m.topic, { topic: m.topic, count: 1, last: m });
    }
    return [...map.values()].sort((a, b) => a.topic.localeCompare(b.topic));
  }, [messages]);

  // Until the user picks one, chart the busiest topic that carries numbers.
  const defaultTopic = useMemo(() => {
    const numeric = topics.filter((tp) => Number.isFinite(Number.parseFloat(tp.last.payload)));
    const pool = numeric.length ? numeric : topics;
    return pool.reduce<(typeof topics)[number] | null>((best, tp) => (!best || tp.count > best.count ? tp : best), null)?.topic ?? null;
  }, [topics]);
  const activeTopic = selected ?? defaultTopic;

  const series = useMemo(
    () =>
      messages
        .filter((m) => m.topic === activeTopic)
        .map((m) => ({ time: timeLabel(m.ts, locale), value: Number.parseFloat(m.payload) }))
        .filter((p) => Number.isFinite(p.value))
        .slice(-120),
    [messages, activeTopic, locale],
  );

  const recent = useMemo(() => messages.slice(-15).reverse(), [messages]);

  const sendCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    setPubState(null);
    try {
      await publish(pubTopic.trim(), pubPayload);
      setPubState({ ok: true, text: t('makmal.dashboard.sent') });
    } catch (err) {
      setPubState({ ok: false, text: `${t('makmal.dashboard.sendFailed')} ${(err as Error).message}` });
    }
  };

  const brokerOk = config.mqtt.connected;

  return (
    <div className="mk-dash">
      <header className="mk-dash-head">
        <div>
          <h1>{t('makmal.dashboard.title')}</h1>
          <p className="mk-muted">{t('makmal.dashboard.subtitle')}</p>
        </div>
        <Link className="mk-btn" to={href('/editor')}>
          {t('makmal.dashboard.backToEditor')}
        </Link>
      </header>

      <section className="mk-dash-status">
        <span className={`mk-pill ${brokerOk ? 'mk-pill--ok' : 'mk-pill--bad'}`}>
          {configLoaded && !config.mqtt.enabled
            ? t('makmal.dashboard.mqttDisabled')
            : brokerOk
              ? t('makmal.dashboard.brokerConnected')
              : t('makmal.dashboard.brokerDisconnected')}
        </span>
        <span className={`mk-pill ${live ? 'mk-pill--ok' : ''}`}>{live ? t('makmal.dashboard.live') : t('makmal.dashboard.notLive')}</span>
        <span className="mk-muted">
          {t('makmal.dashboard.brokerForBoards', { address: config.mqtt.broker_address_for_boards })}
        </span>
      </section>

      {topics.length === 0 ? (
        <div className="mk-card mk-dash-empty">
          <h2>{t('makmal.dashboard.emptyTitle')}</h2>
          <p>{t('makmal.dashboard.emptyBody')}</p>
        </div>
      ) : (
        <div className="mk-dash-grid">
          <section className="mk-card">
            <h2>{t('makmal.dashboard.topics')}</h2>
            <table className="mk-table">
              <thead>
                <tr>
                  <th>{t('makmal.dashboard.topic')}</th>
                  <th>{t('makmal.dashboard.lastValue')}</th>
                  <th>{t('makmal.dashboard.count')}</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((tp) => (
                  <tr
                    key={tp.topic}
                    className={tp.topic === activeTopic ? 'mk-row--on' : undefined}
                    onClick={() => setSelected(tp.topic)}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelected(tp.topic)}
                  >
                    <td className="mk-mono">{tp.topic}</td>
                    <td className="mk-mono">{tp.last.payload}</td>
                    <td>{tp.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="mk-card">
            <h2 className="mk-mono">{activeTopic}</h2>
            {series.length >= 2 ? (
              <div className="mk-chart">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={series} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                    <CartesianGrid stroke="var(--color-border-subtle)" strokeDasharray="3 3" />
                    <XAxis dataKey="time" tick={{ fontSize: 11, fill: 'var(--color-fg-muted)' }} minTickGap={40} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--color-fg-muted)' }} domain={['auto', 'auto']} width={44} />
                    <Tooltip
                      contentStyle={{ background: 'var(--color-bg-surface-2)', border: '1px solid var(--color-border-default)' }}
                    />
                    <Line type="monotone" dataKey="value" stroke="var(--color-action-primary)" dot={false} strokeWidth={2} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mk-muted">{t('makmal.dashboard.notNumeric')}</p>
            )}
          </section>

          <section className="mk-card">
            <h2>{t('makmal.dashboard.recent')}</h2>
            <table className="mk-table">
              <thead>
                <tr>
                  <th>{t('makmal.dashboard.time')}</th>
                  <th>{t('makmal.dashboard.topic')}</th>
                  <th>{t('makmal.dashboard.payload')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((m) => (
                  <tr key={m.seq}>
                    <td>{timeLabel(m.ts, locale)}</td>
                    <td className="mk-mono">{m.topic}</td>
                    <td className="mk-mono">{m.payload}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="mk-card">
            <h2>{t('makmal.dashboard.sendTitle')}</h2>
            <p className="mk-muted">{t('makmal.dashboard.sendHint')}</p>
            <form className="mk-form" onSubmit={sendCommand}>
              <label>
                {t('makmal.dashboard.topic')}
                <input value={pubTopic} onChange={(e) => setPubTopic(e.target.value)} maxLength={128} className="mk-input mk-mono" />
              </label>
              <label>
                {t('makmal.dashboard.payload')}
                <input value={pubPayload} onChange={(e) => setPubPayload(e.target.value)} maxLength={1000} className="mk-input mk-mono" />
              </label>
              <button className="mk-btn mk-btn--primary" type="submit" disabled={!brokerOk}>
                {t('makmal.dashboard.send')}
              </button>
              {pubState && <p className={pubState.ok ? 'mk-ok' : 'mk-warning'}>{pubState.text}</p>}
            </form>
          </section>
        </div>
      )}
      <MakmalCredit />
    </div>
  );
}
