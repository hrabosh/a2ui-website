// Shared by the A2UI website and public Studio. Keep both copies in sync.
(() => {
    const id = document.currentScript.dataset.measurement;
    if (!/^G-[A-Z0-9]+$/.test(id ?? '')) return;
    const hosts = ['a2ui.hrabovskyjan.cz', 'a2ui-demo.hrabovskyjan.cz'];
    if (location.protocol !== 'https:' || !hosts.includes(location.hostname)) return;
    if (location.hostname === hosts[1] && document.body.dataset.public !== 'yes') return;

    const preference = 'a2ui_analytics_v1';
    const options = '; Domain=hrabovskyjan.cz; Path=/; Secure; SameSite=Lax';
    const choice = () => document.cookie.split('; ').find(item => item.startsWith(preference + '='))?.split('=')[1];
    const disabled = 'ga-disable-' + id;
    let started = false;
    function tag() {
        window.dataLayer.push(arguments);
    }
    function start() {
        if (started || choice() !== 'yes') return;
        started = true;
        window[disabled] = false;
        window.dataLayer = window.dataLayer || [];
        tag('consent', 'default', {
            analytics_storage: 'denied', ad_storage: 'denied',
            ad_user_data: 'denied', ad_personalization: 'denied',
        });
        tag('consent', 'update', {analytics_storage: 'granted'});
        tag('js', new Date());
        const url = new URL(location.origin);
        if (/^\/(?:en|[a-z-]+\.html)$/.test(location.pathname)) url.pathname = location.pathname;
        const params = new URLSearchParams(location.search);
        for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
            const value = params.get(key);
            if (/^[a-z0-9_-]{1,48}$/i.test(value ?? '')) url.searchParams.set(key, value);
        }
        tag('config', id, {
            page_location: url.href,
            page_referrer: /^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
            page_title: document.body.dataset.route || 'Studio',
            allow_google_signals: false, allow_ad_personalization_signals: false,
            cookie_prefix: 'a2ui', cookie_domain: 'hrabovskyjan.cz', cookie_expires: 15552000,
        });
        const script = document.createElement('script');
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(script);
    }

    const panel = document.createElement('section');
    panel.className = 'analytics-choice';
    panel.setAttribute('aria-label', 'Analytics preferences');
    panel.innerHTML = `<p>Allow Google Analytics cookies for 6 months on A2UI and Studio?
        We measure visits and feature use. We do not send prompts or generated views.
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy</a></p>
        <button type="button" value="no">Decline</button>
        <button type="button" value="yes">Allow</button>`;
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'analytics-settings';
    settings.textContent = 'Cookie settings';
    document.body.append(panel, settings);
    function display(open) {
        panel.hidden = !open;
        settings.hidden = open;
    }
    settings.onclick = () => {
        display(true);
        panel.querySelector('button').focus();
    };
    panel.onclick = event => {
        if (event.target.tagName !== 'BUTTON') return;
        const value = event.target.value;
        document.cookie = preference + '=' + value + options + '; Max-Age=15552000';
        display(false);
        if (value === 'yes') return start();
        window[disabled] = true;
        for (const pair of document.cookie.split('; ')) {
            const name = pair.split('=')[0];
            if (/^a2ui_ga(?:_|$)/.test(name)) document.cookie = name + '=' + options + '; Max-Age=0';
        }
        if (started) location.reload();
    };
    display(!['yes', 'no'].includes(choice()));
    start();
    function sync() {
        if (started && choice() !== 'yes') {
            window[disabled] = true;
            location.reload();
        } else if (choice()) {
            display(false);
            start();
        }
    }
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) sync();
    });
    function track(name) {
        if (started && choice() === 'yes') tag('event', name);
    }
    for (const name of ['copy_install_command', 'generate_ui', 'generate_ui_success', 'generate_ui_error', 'save_view']) {
        document.addEventListener('a2ui:' + name, () => track(name));
    }
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (link?.hostname === hosts[1] && location.hostname === hosts[0]) track('open_studio');
        if (link?.hostname === 'github.com') track('github_click');
    });
    document.querySelector('form[action="/persona"]')?.addEventListener('submit', event => {
        const select = event.target.elements.persona;
        if (!select.selectedOptions[0].defaultSelected) track('switch_role');
    });
})();
