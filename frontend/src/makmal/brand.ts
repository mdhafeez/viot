/**
 * MakmalIoT INTAN branding: one place for the platform's name, logo and
 * links. Colours live in ./brand.css.
 *
 * Logo: the INTAN logo, in frontend/public/makmal/ (logo.png for the header
 * and About page; favicon-*.png and apple-touch-icon.png for the browser).
 *
 * AGPLv3 (section 5d and 13) requires the interface to show the licence
 * notices and tell users where to get the source code. The About page
 * (/makmal/perihal) and the footer links below do that: keep them, and keep
 * SOURCE_URL pointing at the public repository this server runs.
 */

const env = import.meta.env;

export const BRAND = {
  /** Full name shown in the header and the browser tab. */
  name: (env.VITE_MAKMAL_BRAND_NAME as string | undefined) || 'MakmalIoT INTAN',
  /** Short name for small spaces (PWA, narrow screens). */
  shortName: 'MakmalIoT',
  organisation: 'Institut Tadbiran Awam Negara (INTAN)',
  logo: '/makmal/logo.png',
  /** Public source code of THIS deployment (AGPLv3 section 13). */
  sourceUrl: (env.VITE_MAKMAL_SOURCE_URL as string | undefined) || 'https://github.com/mdhafeez/viot',
  upstream: {
    name: 'Velxio',
    url: 'https://github.com/davidmonterocrespo24/velxio',
    site: 'https://velxio.dev',
    copyright: 'Copyright (C) 2025 David Montero Crespo',
  },
  licence: {
    name: 'GNU Affero General Public License v3.0 (AGPLv3)',
    url: 'https://www.gnu.org/licenses/agpl-3.0.html',
  },
} as const;

/** Put the platform name where an upstream page title says "Velxio". */
export function brandTitle(title: string): string {
  return title.replace(/\bVelxio\b(?!-)/g, BRAND.name);
}

/**
 * Same for upstream text shown on screen (example titles and descriptions).
 * "Velxio-GUEST" is kept: it is the real WiFi name inside the simulator.
 */
export function brandText(text: string): string {
  return text.replace(/\bVelxio\b(?!-)/g, BRAND.shortName);
}
