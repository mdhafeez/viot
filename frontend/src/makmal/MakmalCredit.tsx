/**
 * Footer links under the lab panel and dashboard: source code (AGPLv3
 * section 13) and the About page, which carries the licence notice and the
 * upstream copyright credit. Keep both links.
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
      {BRAND.name} ·{' '}
      <a href={BRAND.sourceUrl} target="_blank" rel="noopener noreferrer">
        {t('makmal.brand.sourceCode')}
      </a>{' '}
      · <Link to={href('/makmal/perihal')}>{t('makmal.brand.aboutAndLicence')}</Link>
    </p>
  );
}
