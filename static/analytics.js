(() => {
  const {id, path} = document.currentScript.dataset;
  const key = 'annatar:analytics:' + path;
  const panel = document.getElementById('analytics-choice');
  const settings = document.getElementById('analytics-settings');
  const manager = id.startsWith('GTM-');
  function gtag() { window.dataLayer.push(arguments); }
  function track(event, fields = {}) {
    if (manager) window.dataLayer.push({event, ...fields});
    else gtag('event', event, fields);
  }
  let active = false;

  function start() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    const script = document.createElement('script');
    script.async = true;
    if (manager) {
      window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
      script.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    } else {
      gtag('js', new Date());
      gtag('config', id, {
        cookie_domain: 'none', cookie_path: path, cookie_prefix: 'annatar',
        allow_google_signals: false, allow_ad_personalization_signals: false
      });
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    }
    document.head.append(script);

    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      if (link.dataset.event) track(link.dataset.event);
      if (link.matches('.guide aside a')) {
        track('docs_section_click', {section_id: link.hash.slice(1)});
      }
      if (link.matches('.contact a, .payment a[href^="mailto:"]')) track('feature_contact_click');
      if (link.matches('.wallet-actions a')) track('wallet_click');
    });
    document.querySelectorAll('.catalog > details, .processor').forEach(row => {
      row.addEventListener('toggle', () => {
        if (!row.open) return;
        const algorithm = row.closest('.catalog > details').id;
        if (row.matches('.processor')) {
          const processor = row.querySelector('summary .device').textContent.trim() + ' ' + row.querySelector('summary').lastChild.textContent.trim();
          track('processor_open', {algorithm, processor});
        } else {
          track('algorithm_open', {algorithm});
        }
      });
    });
  }

  function apply(choice) {
    panel.hidden = true;
    if (choice === 'yes') start();
    else {
      if (active) gtag('consent', 'update', {analytics_storage: 'denied'});
      if (!manager) window['ga-disable-' + id] = true;
      for (const pair of document.cookie.split(';')) {
        const name = pair.split('=')[0].trim();
        if (name.startsWith('annatar_ga')) document.cookie = name + '=; Max-Age=0; Path=' + path;
      }
      if (active) location.reload();
    }
  }

  settings.hidden = false;
  settings.onclick = () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  };
  panel.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      try { localStorage.setItem(key, button.value); } catch {}
      if (!manager && button.value === 'yes') window['ga-disable-' + id] = false;
      apply(button.value);
    };
  });
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  if (choice === 'yes') start();
  else panel.hidden = choice === 'no';
})();
