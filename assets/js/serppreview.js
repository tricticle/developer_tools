// SERP Title & Meta Snippet Preview (canvas pixel width) — 100% client-side
(function () {
    const _canvas = document.createElement('canvas');
    const _ctx = _canvas.getContext('2d');

    function measurePx(text, font) {
        if (!_ctx) return text.length * 8;
        _ctx.font = font;
        return Math.round(_ctx.measureText(text).width);
    }

    window.serpUpdate = function () {
        const title = document.getElementById('serpTitle')?.value || '';
        const desc = document.getElementById('serpDesc')?.value || '';
        const url = document.getElementById('serpUrl')?.value || 'https://example.com/page';

        const titlePx = measurePx(title, '20px Arial, sans-serif');
        const descPx = measurePx(desc, '14px Arial, sans-serif');

        const titleLimit = 580;
        const descLimit = 920;

        const tPrev = document.getElementById('serpPrevTitle');
        const dPrev = document.getElementById('serpPrevDesc');
        const uPrev = document.getElementById('serpPrevUrl');
        const tMeta = document.getElementById('serpTitleStat');
        const dMeta = document.getElementById('serpDescStat');

        if (tPrev) tPrev.textContent = title || 'Page Title Goes Here';
        if (dPrev) dPrev.textContent = desc || 'Meta description preview appears here.';
        if (uPrev) {
            try {
                const parsed = new URL(url.startsWith('http') ? url : 'https://' + url);
                const crumb = parsed.pathname.split('/').filter(Boolean).join(' › ');
                uPrev.textContent = parsed.origin + (crumb ? ' › ' + crumb : '');
            } catch {
                uPrev.textContent = url;
            }
        }
        if (tMeta) {
            tMeta.textContent = `${title.length} chars / ${titlePx}px (target <= ${titleLimit}px)`;
            tMeta.style.color = titlePx > titleLimit ? 'var(--color-err)' : titlePx > 520 ? 'var(--color-warn)' : 'var(--color-ok)';
        }
        if (dMeta) {
            dMeta.textContent = `${desc.length} chars / ${descPx}px (target <= ${descLimit}px)`;
            dMeta.style.color = descPx > descLimit ? 'var(--color-err)' : descPx > 860 ? 'var(--color-warn)' : 'var(--color-ok)';
        }

        const tBar = document.getElementById('serpTitleBar');
        const dBar = document.getElementById('serpDescBar');
        if (tBar) {
            tBar.style.width = `${Math.min(100, (titlePx / titleLimit) * 100)}%`;
            tBar.style.background = titlePx > titleLimit ? 'var(--color-err)' : 'var(--color-accent)';
        }
        if (dBar) {
            dBar.style.width = `${Math.min(100, (descPx / descLimit) * 100)}%`;
            dBar.style.background = descPx > descLimit ? 'var(--color-err)' : 'var(--color-accent)';
        }
    };

    window.serpMode = function (mode) {
        const card = document.getElementById('serpPreviewCard');
        if (card) card.style.maxWidth = mode === 'mobile' ? '390px' : '640px';
        document.querySelectorAll('[data-serp-mode]').forEach(b => b.classList.toggle('active', b.dataset.serpMode === mode));
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('serpTitle')) window.serpUpdate();
    });
})();
