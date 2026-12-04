/**
 * SirkitLab side panel on the editor page: guided labs and (when enabled)
 * the AI tutor. Opens from a tab fixed to the right edge of the screen.
 */

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLocalizedHref } from '../i18n/useLocalizedNavigate';
import { LabRunner } from './LabRunner';
import { MakmalCredit } from './MakmalCredit';
import { BRAND } from './brand';
import { TutorChat } from './TutorChat';
import { useMakmalStore } from './useMakmalStore';
import './makmal.css';

export function MakmalPanel() {
  const { t } = useTranslation();
  const href = useLocalizedHref();
  const open = useMakmalStore((s) => s.panelOpen);
  const tab = useMakmalStore((s) => s.tab);
  const aiEnabled = useMakmalStore((s) => s.config.ai_tutor.enabled);
  const mqttEnabled = useMakmalStore((s) => s.config.mqtt.enabled);
  const { setPanelOpen, setTab, loadConfig } = useMakmalStore.getState();

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  // The tutor tab disappears when the tutor is switched off.
  useEffect(() => {
    if (!aiEnabled && tab === 'tutor') setTab('labs');
  }, [aiEnabled, tab, setTab]);

  if (!open) {
    return (
      <button className="mk-launcher" onClick={() => setPanelOpen(true)} aria-label={t('makmal.panel.open')}>
        <span aria-hidden>🧪</span>
        <span>{t('makmal.panel.launcher')}</span>
      </button>
    );
  }

  return (
    <aside className="mk-panel" aria-label={t('makmal.panel.title')}>
      <header className="mk-panel-head">
        <strong>{BRAND.name}</strong>
        <div className="mk-panel-head-actions">
          {mqttEnabled && (
            <Link className="mk-btn mk-btn--small" to={href('/makmal/dashboard')} target="_blank" rel="noopener">
              {t('makmal.panel.dashboard')}
            </Link>
          )}
          <button className="mk-icon-btn" onClick={() => setPanelOpen(false)} aria-label={t('makmal.common.close')}>
            ×
          </button>
        </div>
      </header>

      {aiEnabled && (
        <nav className="mk-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'labs'} className={tab === 'labs' ? 'mk-tab mk-tab--on' : 'mk-tab'} onClick={() => setTab('labs')}>
            {t('makmal.panel.labsTab')}
          </button>
          <button role="tab" aria-selected={tab === 'tutor'} className={tab === 'tutor' ? 'mk-tab mk-tab--on' : 'mk-tab'} onClick={() => setTab('tutor')}>
            {t('makmal.panel.tutorTab')}
          </button>
        </nav>
      )}

      <div className="mk-panel-body">
        {/* Both stay mounted so switching tabs keeps the lab watcher and the chat. */}
        <div hidden={tab !== 'labs'}>
          <LabRunner />
        </div>
        {aiEnabled && (
          <div hidden={tab !== 'tutor'}>
            <TutorChat />
          </div>
        )}
        <MakmalCredit />
      </div>
    </aside>
  );
}
