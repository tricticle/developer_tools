// XML Sitemap Generator & Validator — 100% client-side
(function () {
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    window.smGenerate = function () {
        const raw = document.getElementById('smUrls')?.value || '';
        const freq = document.getElementById('smFreq')?.value || 'weekly';
        const prio = document.getElementById('smPrio')?.value || '0.8';
        const date = document.getElementById('smLastmod')?.value || new Date().toISOString().slice(0, 10);

        const urls = [...new Set(raw.split('\n').map(u => u.trim()).filter(Boolean))];
        const lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        ];
        urls.forEach(u => {
            lines.push('  <url>');
            lines.push(`    <loc>${esc(u)}</loc>`);
            if (date) lines.push(`    <lastmod>${esc(date)}</lastmod>`);
            if (freq) lines.push(`    <changefreq>${esc(freq)}</changefreq>`);
            if (prio) lines.push(`    <priority>${esc(prio)}</priority>`);
            lines.push('  </url>');
        });
        lines.push('</urlset>');

        const out = document.getElementById('smOutput');
        if (out) out.value = lines.join('\n');
        const st = document.getElementById('smStatus');
        if (st) {
            st.className = 'cb-check-item is-ok';
            st.textContent = `Generated sitemap with ${urls.length} unique URL${urls.length === 1 ? '' : 's'}.`;
        }
    };

    window.smValidate = function () {
        const xml = (document.getElementById('smOutput')?.value || '').trim();
        const st = document.getElementById('smStatus');
        if (!st) return;
        if (!xml) {
            st.className = 'cb-check-item is-warn';
            st.textContent = 'Paste or generate sitemap XML first.';
            return;
        }
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const err = doc.querySelector('parsererror');
        if (err) {
            st.className = 'cb-check-item is-warn';
            st.textContent = 'Invalid XML: ' + err.textContent.replace(/\s+/g, ' ').slice(0, 140);
            return;
        }
        const locs = [...doc.getElementsByTagName('loc')].map(n => n.textContent.trim());
        const badUrls = locs.filter(u => !/^https?:\/\/.+/i.test(u));
        const dupes = locs.length - new Set(locs).size;
        if (!locs.length) {
            st.className = 'cb-check-item is-warn';
            st.textContent = 'Valid XML, but no <loc> entries found.';
            return;
        }
        const notes = [];
        if (badUrls.length) notes.push(`${badUrls.length} non-HTTP(S) URL(s)`);
        if (dupes) notes.push(`${dupes} duplicate URL(s)`);
        if (locs.length > 50000) notes.push('exceeds 50,000 URL limit');
        st.className = 'cb-check-item ' + (notes.length ? 'is-warn' : 'is-ok');
        st.textContent = notes.length
            ? `Parsed ${locs.length} URLs with warnings: ${notes.join(', ')}.`
            : `Valid sitemap XML — ${locs.length} valid URL${locs.length === 1 ? '' : 's'}, 0 issues.`;
    };

    window.smDownload = function () {
        const xml = document.getElementById('smOutput')?.value || '';
        const blob = new Blob([xml], { type: 'application/xml' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sitemap.xml';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    window.smCopy = function (btn) {
        const out = document.getElementById('smOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        const d = document.getElementById('smLastmod');
        if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
        if (document.getElementById('smUrls')) window.smGenerate();
    });
})();
