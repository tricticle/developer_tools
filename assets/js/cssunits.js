// CSS Units & Fluid clamp() Converter — 100% client-side

(function () {
    function round(n, d = 4) {
        return Number(n.toFixed(d)).toString();
    }

    window.cssUnitsConvert = function (source) {
        const base = Math.max(1, parseFloat(document.getElementById('cuBase')?.value) || 16);
        const vw = Math.max(1, parseFloat(document.getElementById('cuVw')?.value) || 1440);
        const vh = Math.max(1, parseFloat(document.getElementById('cuVh')?.value) || 900);

        const pxEl = document.getElementById('cuPx');
        const remEl = document.getElementById('cuRem');
        const ptEl = document.getElementById('cuPt');
        const vwOutEl = document.getElementById('cuVwOut');
        const vhOutEl = document.getElementById('cuVhOut');
        const pctEl = document.getElementById('cuPct');
        if (!pxEl || !remEl || !ptEl || !vwOutEl || !vhOutEl || !pctEl) return;

        let px = parseFloat(pxEl.value);
        if (source === 'rem') px = (parseFloat(remEl.value) || 0) * base;
        else if (source === 'pt') px = (parseFloat(ptEl.value) || 0) * (96 / 72);
        else if (source === 'vw') px = ((parseFloat(vwOutEl.value) || 0) / 100) * vw;
        else if (source === 'vh') px = ((parseFloat(vhOutEl.value) || 0) / 100) * vh;
        else if (source === 'pct') px = ((parseFloat(pctEl.value) || 0) / 100) * base;
        if (Number.isNaN(px)) px = 0;

        if (source !== 'px') pxEl.value = round(px, 2);
        if (source !== 'rem') remEl.value = round(px / base, 4);
        if (source !== 'pt') ptEl.value = round(px * 0.75, 2);
        if (source !== 'vw') vwOutEl.value = round((px / vw) * 100, 4);
        if (source !== 'vh') vhOutEl.value = round((px / vh) * 100, 4);
        if (source !== 'pct') pctEl.value = round((px / base) * 100, 2);

        const preview = document.getElementById('cuPreviewText');
        if (preview) {
            const clamped = Math.min(72, Math.max(11, px));
            preview.style.fontSize = `${clamped}px`;
        }
        window.cssClampUpdate();
    };

    window.cssClampUpdate = function () {
        const base = Math.max(1, parseFloat(document.getElementById('cuBase')?.value) || 16);
        const minPx = parseFloat(document.getElementById('cuClampMin')?.value) || 16;
        const maxPx = parseFloat(document.getElementById('cuClampMax')?.value) || 40;
        const minVw = parseFloat(document.getElementById('cuClampMinVw')?.value) || 375;
        const maxVw = Math.max(minVw + 1, parseFloat(document.getElementById('cuClampMaxVw')?.value) || 1280);
        const out = document.getElementById('cuClampOutput');
        const preview = document.getElementById('cuClampPreview');
        if (!out) return;

        const slope = (maxPx - minPx) / (maxVw - minVw);
        const yInterceptPx = minPx - slope * minVw;
        const interceptRem = yInterceptPx / base;
        const slopeVw = slope * 100;
        const minRem = minPx / base;
        const maxRem = maxPx / base;

        const sign = interceptRem >= 0 ? '+' : '-';
        const expr = `clamp(${round(minRem, 3)}rem, ${round(Math.abs(interceptRem), 4)}rem ${sign} ${round(slopeVw, 4)}vw, ${round(maxRem, 3)}rem)`;
        out.textContent = `font-size: ${interceptRem < 0 ? `clamp(${round(minRem, 3)}rem, ${round(slopeVw, 4)}vw - ${round(Math.abs(interceptRem), 4)}rem, ${round(maxRem, 3)}rem)` : `clamp(${round(minRem, 3)}rem, ${round(interceptRem, 4)}rem + ${round(slopeVw, 4)}vw, ${round(maxRem, 3)}rem)`};`;
        if (preview) {
            preview.style.fontSize = expr.replace(/^clamp\(/, 'clamp(');
        }
    };

    window.cssUnitsCopy = function (id, btn) {
        const el = document.getElementById(id);
        if (!el || !navigator.clipboard) return;
        const text = el.value !== undefined ? el.value : el.textContent;
        navigator.clipboard.writeText(String(text).trim()).then(() => {
            if (!btn) return;
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('cuPx')) {
            window.cssUnitsConvert('px');
        }
    });
})();
