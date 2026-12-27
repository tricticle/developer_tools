// Robots.txt Generator & Path Tester — 100% client-side
(function () {
    const BOT_PRESETS = [
        { id: 'all', name: '*', allow: '/', disallow: '/admin/\n/private/\n/api/' },
        { id: 'seo', name: '*', allow: '/', disallow: '/wp-admin/\n/search/\n/*?sort=' },
        { id: 'blockai', name: '*', allow: '/', disallow: '' }
    ];

    window.rbGenerate = function () {
        const ua = (document.getElementById('rbUserAgent')?.value || '*').trim() || '*';
        const allowLines = (document.getElementById('rbAllow')?.value || '').split('\n').map(s => s.trim()).filter(Boolean);
        const disallowLines = (document.getElementById('rbDisallow')?.value || '').split('\n').map(s => s.trim()).filter(Boolean);
        const sitemap = (document.getElementById('rbSitemap')?.value || '').trim();
        const delay = (document.getElementById('rbDelay')?.value || '').trim();
        const blockAi = Boolean(document.getElementById('rbBlockAi')?.checked);

        const out = [`User-agent: ${ua}`];
        allowLines.forEach(p => out.push(`Allow: ${p.startsWith('/') ? p : '/' + p}`));
        disallowLines.forEach(p => out.push(`Disallow: ${p.startsWith('/') ? p : '/' + p}`));
        if (!allowLines.length && !disallowLines.length) out.push('Disallow:');
        if (delay && /^\d+$/.test(delay)) out.push(`Crawl-delay: ${delay}`);

        if (blockAi) {
            ['GPTBot', 'CCBot', 'Google-Extended', 'anthropic-ai', 'ClaudeBot'].forEach(bot => {
                out.push('', `User-agent: ${bot}`, 'Disallow: /');
            });
        }
        if (sitemap) out.push('', `Sitemap: ${sitemap}`);

        const el = document.getElementById('rbOutput');
        if (el) el.value = out.join('\n');
        window.rbTestPath();
    };

    function parseRules(text) {
        const groups = [];
        let cur = null;
        text.split('\n').forEach(raw => {
            const line = raw.split('#')[0].trim();
            if (!line) return;
            const idx = line.indexOf(':');
            if (idx === -1) return;
            const k = line.slice(0, idx).trim().toLowerCase();
            const v = line.slice(idx + 1).trim();
            if (k === 'user-agent') {
                cur = { ua: v.toLowerCase(), rules: [] };
                groups.push(cur);
            } else if (cur && (k === 'allow' || k === 'disallow') && v) {
                cur.rules.push({ type: k, pattern: v });
            }
        });
        return groups;
    }

    function matchPattern(pattern, path) {
        const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
        const re = new RegExp('^' + escaped + (pattern.endsWith('$') ? '' : ''));
        return re.test(path);
    }

    window.rbTestPath = function () {
        const text = document.getElementById('rbOutput')?.value || '';
        const bot = (document.getElementById('rbTestBot')?.value || 'Googlebot').trim().toLowerCase();
        let path = (document.getElementById('rbTestPath')?.value || '/').trim() || '/';
        if (!path.startsWith('/')) path = '/' + path;
        const resEl = document.getElementById('rbTestResult');
        if (!resEl) return;

        const groups = parseRules(text);
        let chosen = groups.filter(g => g.ua === bot);
        if (!chosen.length) chosen = groups.filter(g => g.ua === '*');

        let matched = null;
        chosen.forEach(g => {
            g.rules.forEach(r => {
                if (matchPattern(r.pattern, path)) {
                    if (!matched || r.pattern.length > matched.pattern.length || (r.pattern.length === matched.pattern.length && r.type === 'allow')) {
                        matched = r;
                    }
                }
            });
        });

        const allowed = !matched || matched.type === 'allow';
        resEl.className = 'cb-check-item ' + (allowed ? 'is-ok' : 'is-warn');
        resEl.textContent = allowed
            ? `Allowed for ${bot} on ${path}` + (matched ? ` (matched Allow: ${matched.pattern})` : ' (no disallow rule matched)')
            : `Blocked for ${bot} on ${path} (matched Disallow: ${matched.pattern})`;
    };

    window.rbPreset = function (id) {
        const p = BOT_PRESETS.find(x => x.id === id);
        if (!p) return;
        const ua = document.getElementById('rbUserAgent');
        const al = document.getElementById('rbAllow');
        const dl = document.getElementById('rbDisallow');
        const ai = document.getElementById('rbBlockAi');
        if (ua) ua.value = p.name;
        if (al) al.value = p.allow;
        if (dl) dl.value = p.disallow;
        if (ai) ai.checked = id === 'blockai';
        window.rbGenerate();
    };

    window.rbCopy = function (btn) {
        const el = document.getElementById('rbOutput');
        if (!el || !navigator.clipboard) return;
        navigator.clipboard.writeText(el.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('rbOutput')) window.rbGenerate();
    });
})();
