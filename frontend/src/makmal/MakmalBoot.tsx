/**
 * Runs once at app start: loads the MakmalIoT config and, for a first-time
 * visitor (no saved language), switches the interface to the server's
 * default locale (Bahasa Melayu unless MAKMAL_DEFAULT_LOCALE says otherwise).
 * Someone who picks another language keeps it: the choice is saved in the
 * locale cookie, and this only acts when there is no cookie yet.
 */

import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { readLocaleCookie } from '../i18n/cookie';
import { DEFAULT_LOCALE, isLocale } from '../i18n/config';
import { getLocaleFromPath, switchLocale } from '../i18n/path';
import { useMakmalStore } from './useMakmalStore';
import { installE2eHook } from './e2eHook';
import './catalog';

export function MakmalBoot() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Automated lab tests only (?sirkitlab-e2e=1); a no-op for everyone else.
  useEffect(() => installE2eHook(), []);

  useEffect(() => {
    const hadCookie = readLocaleCookie() !== null;
    const startPath = pathname;
    let cancelled = false;
    (async () => {
      await useMakmalStore.getState().loadConfig();
      if (cancelled || hadCookie) return;
      const target = useMakmalStore.getState().config.default_locale;
      if (!isLocale(target) || target === DEFAULT_LOCALE) return;
      if (getLocaleFromPath(window.location.pathname) !== DEFAULT_LOCALE) return;
      if (window.location.pathname !== startPath) return; // the user already moved on
      navigate(switchLocale(window.location.pathname, target) + window.location.search + window.location.hash, {
        replace: true,
      });
    })();
    return () => {
      cancelled = true;
    };
    // Run once per app load, not on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
