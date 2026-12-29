(() => {
  const {id, path} = document.currentScript.dataset;
  const key = 'annatar:analytics:' + path;
  const panel = document.getElementById('analytics-choice');
  const settings = document.getElementById('analytics-settings');
  let active = false;

  function start() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      cookie_domain: 'none', cookie_path: path, cookie_prefix: 'annatar',
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);

    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link) return;
      if (link.dataset.event) gtag('event', link.dataset.event);
      if (link.matches('.guide aside a')) {
        gtag('event', 'docs_section_click', {section_id: link.hash.slice(1)});
      }
      if (link.matches('.contact a, .payment a[href^="mailto:"]')) gtag('event', 'feature_contact_click');
      if (link.matches('.wallet-actions a')) gtag('event', 'wallet_click');
    });
    document.querySelectorAll('.catalog > details, .processor').forEach(row => {
      row.addEventListener('toggle', () => {
        if (!row.open) return;
        const algorithm = row.closest('.catalog > details').id;
        if (row.matches('.processor')) {
          const processor = row.querySelector('summary .device').textContent.trim() + ' ' + row.querySelector('summary').lastChild.textContent.trim();
          gtag('event', 'processor_open', {algorithm, processor});
        } else {
          gtag('event', 'algorithm_open', {algorithm});
        }
      });
    });
  }

  function apply(choice) {
    panel.hidden = true;
    if (choice === 'yes') start();
    else {
      window['ga-disable-' + id] = true;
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
      if (button.value === 'yes') window['ga-disable-' + id] = false;
      apply(button.value);
    };
  });
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  if (choice === 'yes') start();
  else panel.hidden = choice === 'no';
})();
