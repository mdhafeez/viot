/**
 * The short licence and credit line (AGPLv3 Appropriate Legal Notices):
 * built on Velxio, AGPLv3, link to source code and to the About page.
 */

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLocalizedHref } from '../i18n/useLocalizedNavigate';
import { BRAND } from './brand';

export function MakmalCredit({ className = 'mk-credit' }: { className?: string }) {
  const { t } = useTranslation();
  const href = useLocalizedHref();
  return (
    <p className={className}>
      {t('makmal.brand.builtOn')}{' '}
      <a href={BRAND.upstream.url} target="_blank" rel="noopener noreferrer">
        {BRAND.upstream.name}
      </a>{' '}
      · AGPLv3 ·{' '}
      <a href={BRAND.sourceUrl} target="_blank" rel="noopener noreferrer">
        {t('makmal.brand.sourceCode')}
      </a>{' '}
      · <Link to={href('/makmal/perihal')}>{t('makmal.brand.about')}</Link>
    </p>
  );
}
