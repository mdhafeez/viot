/**
 * Perihal (About) page: what the platform is, credits and the licence
 * notices AGPLv3 requires the interface to show (section 5d), with the link
 * to this deployment's source code (section 13).
 * Route: /makmal/perihal (and /<locale>/makmal/perihal).
 */

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLocalizedHref } from '../i18n/useLocalizedNavigate';
import { BRAND } from './brand';
import './makmal.css';

export default function MakmalAboutPage() {
  const { t } = useTranslation();
  const href = useLocalizedHref();

  useEffect(() => {
    document.title = `${t('makmal.about.title')} · ${BRAND.name}`;
  }, [t]);

  return (
    <div className="mk-dash mk-about">
      <header className="mk-dash-head">
        <div className="mk-about-brand">
          <img src={BRAND.logo} alt="" className="mk-about-logo" />
          <div>
            <h1>{BRAND.name}</h1>
            <p className="mk-muted">{BRAND.organisation}</p>
          </div>
        </div>
        <Link className="mk-btn" to={href('/editor')}>
          {t('makmal.dashboard.backToEditor')}
        </Link>
      </header>

      <div className="mk-about-body">
        <section className="mk-card">
          <h2>{t('makmal.about.whatTitle')}</h2>
          <p>{t('makmal.about.what')}</p>
          <ul>
            <li>{t('makmal.about.feature1')}</li>
            <li>{t('makmal.about.feature2')}</li>
            <li>{t('makmal.about.feature3')}</li>
            <li>{t('makmal.about.feature4')}</li>
          </ul>
        </section>

        <section className="mk-card">
          <h2>{t('makmal.about.creditsTitle')}</h2>
          <p>
            {t('makmal.about.credits1')}{' '}
            <a href={BRAND.upstream.url} target="_blank" rel="noopener noreferrer">
              {BRAND.upstream.name}
            </a>
            , {BRAND.upstream.copyright}. {t('makmal.about.credits2')}
          </p>
          <p>{t('makmal.about.credits3')}</p>
          <p className="mk-muted">{t('makmal.about.trademark')}</p>
        </section>

        <section className="mk-card">
          <h2>{t('makmal.about.licenceTitle')}</h2>
          <p>
            {t('makmal.about.licence1')}{' '}
            <a href={BRAND.licence.url} target="_blank" rel="noopener noreferrer">
              {BRAND.licence.name}
            </a>
            . {t('makmal.about.licence2')}
          </p>
          <p>
            <a className="mk-btn mk-btn--primary" href={BRAND.sourceUrl} target="_blank" rel="noopener noreferrer">
              {t('makmal.about.getSource')}
            </a>
          </p>
          <p className="mk-muted">{t('makmal.about.warranty')}</p>
        </section>
      </div>
    </div>
  );
}
