/* Google Analytics, loaded only once the visitor has accepted */
(() => {
  const id = document.currentScript.dataset.id;
  const KEY = 'cookie-consent';
  const SIX_MONTHS = 182 * 24 * 3600 * 1000;
  const banner = document.getElementById('consent');
  let loaded = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - saved.date < SIX_MONTHS ? saved.choice : null;
    } catch (e) { return null; }
  }

  function saveChoice(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice, date: Date.now() })); } catch (e) { /* storage blocked: ask again next time */ }
  }

  function start() {
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    let referrer = document.referrer;
    try { // Real origin, kept when / redirects to /fr/
      referrer = sessionStorage.getItem('referrer') || referrer;
      sessionStorage.removeItem('referrer');
    } catch (e) { /* storage blocked */ }
    gtag('config', id, {
      page_referrer: referrer,
      page_language: document.documentElement.lang,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 34128000 // 13 months
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function stop() {
    window['ga-disable-' + id] = true;
    const root = location.hostname.split('.').slice(-2).join('.');
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(name => {
      for (const domain of ['', '; domain=' + location.hostname, '; domain=.' + root]) {
        document.cookie = name + '=; max-age=0; path=/' + domain;
      }
    });
  }

  function track(name, params) {
    if (readChoice() === 'yes' && window.gtag) {
      gtag('event', name, { page_language: document.documentElement.lang, ...params });
    }
  }

  document.addEventListener('click', e => {
    const button = e.target.closest('[data-consent]');
    if (button) {
      const choice = button.dataset.consent;
      saveChoice(choice);
      banner.hidden = true;
      choice === 'yes' ? start() : stop();
      return;
    }
    if (e.target.closest('[data-consent-open]')) {
      banner.hidden = false;
      banner.querySelector('button').focus();
      return;
    }
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (/\.pdf$/i.test(link.pathname)) track('cv_download', { link_url: link.href });
    else if (/linkedin\.com$/.test(link.hostname)) track('linkedin_click', { link_url: link.href });
    else if (link.dataset.project) track('project_click', { project: link.dataset.project, link_url: link.href });
  });

  const form = document.getElementById('gform');
  if (form) form.addEventListener('submit', e => { if (!e.defaultPrevented) track('contact_sent'); });

  const choice = readChoice();
  if (choice === 'yes') start();
  else if (!choice) banner.hidden = false;
})();
