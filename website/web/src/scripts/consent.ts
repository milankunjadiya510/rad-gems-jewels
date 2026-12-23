// Nothing from Google loads until the visitor accepts. Ad storage stays denied: the site runs no ads.
const KEY = 'rad-analytics-consent';
const banner = document.querySelector<HTMLElement>('[data-consent]');

function readChoice(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function saveChoice(choice: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* Private browsing: the banner asks again next visit. */
  }
}

let loaded = false;
function loadGoogleTag(id: string): void {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // The Google tag needs the arguments object, not rest params.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  document.head.append(script);
}

/** GA cookies live on the parent domain. */
function clearGoogleCookies(): void {
  const host = location.hostname.replace(/^www\./, '');
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0].trim();
    if (!/^_ga(_|$)|^_gid$/.test(name)) continue;
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

if (banner) {
  const id = banner.dataset.tagId ?? '';
  const show = () => {
    banner.hidden = false;
  };
  const hide = () => {
    banner.hidden = true;
  };
  const choice = readChoice();
  if (choice === 'granted' && id) loadGoogleTag(id);
  else if (choice !== 'denied') show();

  banner.querySelector('[data-consent-accept]')?.addEventListener('click', () => {
    saveChoice('granted');
    hide();
    if (id) loadGoogleTag(id);
  });
  banner.querySelector('[data-consent-decline]')?.addEventListener('click', () => {
    const wasGranted = readChoice() === 'granted';
    saveChoice('denied');
    hide();
    if (wasGranted) {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
      clearGoogleCookies();
    }
  });
  document.querySelectorAll('.js-cookie-settings').forEach((button) => button.addEventListener('click', show));
}

export {};
