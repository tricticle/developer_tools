// QR Code Generator page

// ══════════════════════════════════════════════════════════════
//  QR CODE GENERATOR
//  Renders through a single code path (module matrix → SVG string)
//  so the on-screen preview and every downloaded format (SVG/PNG/JPG)
//  always match exactly — including module and finder styles.
// ══════════════════════════════════════════════════════════════
let _qrType = 'url', _qrSecurity = 'WPA', _qrStyle = 'square', _qrEyeStyle = 'square',
    _qrFillStyle = 'solid', _qrErrorLevel = 'H', _qrGenerated = false,
    _qrImageData = '', _qrImageName = '';

// Lazy-load qrcode-generator — exposes the raw module matrix, which is all
// we need; we do our own SVG/canvas rendering instead of relying on a
// second canvas-drawing library.
function qrLoadLib() {
    return new Promise((resolve) => {
        if (window.qrcode) { resolve(); return; }
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
        s.onload = resolve;
        s.onerror = resolve; // fail open — qrGenerate()'s try/catch surfaces the real error
        document.head.appendChild(s);
    });
}

// ── Type / field switching ──────────────────────────────────────
function qrSetType(t) {
    _qrType = t;
    document.querySelectorAll('[id^="qrType_"]').forEach(b => b.classList.remove('active'));
    const el = document.getElementById('qrType_' + t);
    if (el) el.classList.add('active');

    const fieldBlocks = ['qrWifiFields','qrVcardFields','qrUpiFields','qrWaFields','qrSmsFields','qrGeoFields','qrEventFields','qrCryptoFields'];
    const activeBlock = {
        wifi: 'qrWifiFields', vcard: 'qrVcardFields', upi: 'qrUpiFields',
        whatsapp: 'qrWaFields', sms: 'qrSmsFields', geo: 'qrGeoFields',
        event: 'qrEventFields', crypto: 'qrCryptoFields',
    }[t];
    fieldBlocks.forEach(id => {
        const block = document.getElementById(id);
        if (block) block.style.display = (id === activeBlock) ? '' : 'none';
    });

    const inp = document.getElementById('qrInput');
    const placeholders = {
        url: 'https://yourwebsite.com',
        text: 'Type any text here…',
        email: 'mailto:example@email.com',
        phone: 'tel:+1555000000',
        wifi: 'Fill the Wi-Fi fields below',
        vcard: 'Fill the vCard fields below',
        upi: 'Fill the UPI fields below',
        whatsapp: 'Fill the WhatsApp fields below',
        sms: 'Fill the SMS fields below',
        geo: 'Fill the coordinates below',
        event: 'Fill the event details below',
        crypto: 'Fill the wallet details below',
    };
    inp.placeholder = placeholders[t] || 'Enter content…';
    qrGenerate();
}

function qrSetSecurity(s) {
    _qrSecurity = s;
    document.querySelectorAll('[id^="qrSec_"]').forEach(b => b.classList.remove('active'));
    const el = document.getElementById('qrSec_' + s);
    if (el) el.classList.add('active');
    qrGenerate();
}

function qrSetStyle(style) {
    if (!['square', 'rounded', 'dots', 'diamond', 'hex'].includes(style)) return;
    _qrStyle = style;
    ['square','rounded','dots','diamond','hex'].forEach(s => {
        const btn = document.getElementById('qrStyle_' + s);
        if (btn) btn.classList.toggle('active', s === style);
    });
    qrGenerate();
}

function qrSetEyeStyle(style) {
    if (!['square', 'rounded', 'circle'].includes(style)) return;
    _qrEyeStyle = style;
    ['square', 'rounded', 'circle'].forEach(s => {
        const btn = document.getElementById('qrEyeStyle_' + s);
        if (btn) btn.classList.toggle('active', s === style);
    });
    qrGenerate();
}

function qrSetFill(fill) {
    if (!['solid', 'gradient', 'image'].includes(fill)) return;
    _qrFillStyle = fill;
    ['solid', 'gradient', 'image'].forEach(s => {
        const btn = document.getElementById('qrFill_' + s);
        if (btn) btn.classList.toggle('active', s === fill);
    });
    const gradientWrap = document.getElementById('qrGradientColorWrap');
    if (gradientWrap) gradientWrap.style.display = fill === 'gradient' ? '' : 'none';
    const imageWrap = document.getElementById('qrImageFillWrap');
    if (imageWrap) imageWrap.style.display = fill === 'image' ? '' : 'none';
    qrGenerate();
}

function qrHandleImageUpload(input) {
    const file = input?.files?.[0];
    if (!file) return;

    const status = document.getElementById('qrImageFileStatus');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        if (status) status.textContent = 'Please choose a PNG, JPG, or WebP image.';
        input.value = '';
        return;
    }
    if (file.size > 6 * 1024 * 1024) {
        if (status) status.textContent = 'That image is too large. Choose a file under 6 MB.';
        input.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        _qrImageData = typeof reader.result === 'string' ? reader.result : '';
        _qrImageName = file.name;
        const preview = document.getElementById('qrImagePreview');
        const previewWrap = document.getElementById('qrImagePreviewWrap');
        const clearBtn = document.getElementById('qrImageClear');
        if (preview && _qrImageData) {
            preview.src = _qrImageData;
            if (previewWrap) previewWrap.style.display = '';
        }
        if (clearBtn) clearBtn.style.display = '';
        if (status) status.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`;
        qrSetFill('image');
    };
    reader.onerror = () => {
        if (status) status.textContent = 'Could not read that image. Try another file.';
        input.value = '';
    };
    reader.readAsDataURL(file);
}

function qrClearImage() {
    _qrImageData = '';
    _qrImageName = '';
    const input = document.getElementById('qrImageInput');
    const preview = document.getElementById('qrImagePreview');
    const previewWrap = document.getElementById('qrImagePreviewWrap');
    const clearBtn = document.getElementById('qrImageClear');
    const status = document.getElementById('qrImageFileStatus');
    if (input) input.value = '';
    if (preview) preview.removeAttribute('src');
    if (previewWrap) previewWrap.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    if (status) status.textContent = 'PNG, JPG, or WebP · up to 6 MB';
    if (_qrFillStyle === 'image') qrSetFill('solid');
    else qrGenerate();
}

function qrSetErrorLevel(level) {
    if (!['L', 'M', 'Q', 'H'].includes(level)) return;
    _qrErrorLevel = level;
    qrGenerate();
}

function qrApplyPreset(name) {
    const presets = {
        classic: { fg: '#111827', fg2: '#2563EB', bg: '#FFFFFF', fill: 'solid', style: 'square', eye: 'square' },
        ocean:   { fg: '#0E7490', fg2: '#2563EB', bg: '#F0FDFA', fill: 'gradient', style: 'rounded', eye: 'rounded' },
        sunset:  { fg: '#DB2777', fg2: '#F97316', bg: '#FFF7ED', fill: 'gradient', style: 'diamond', eye: 'circle' },
        forest:  { fg: '#166534', fg2: '#65A30D', bg: '#F0FDF4', fill: 'solid', style: 'hex', eye: 'rounded' },
    };
    const preset = presets[name];
    if (!preset) return;

    const colors = [
        ['qrFgHex', 'qrFgPicker', 'qrFgSwatch', preset.fg],
        ['qrFg2Hex', 'qrFg2Picker', 'qrFg2Swatch', preset.fg2],
        ['qrBgHex', 'qrBgPicker', 'qrBgSwatch', preset.bg],
    ];
    colors.forEach(([hexId, pickerId, swatchId, value]) => {
        const hex = document.getElementById(hexId);
        const picker = document.getElementById(pickerId);
        const swatch = document.getElementById(swatchId);
        if (hex) hex.value = value;
        if (picker) picker.value = value;
        if (swatch) swatch.style.background = value;
    });

    _qrStyle = preset.style;
    ['square', 'rounded', 'dots', 'diamond', 'hex'].forEach(s => {
        const btn = document.getElementById('qrStyle_' + s);
        if (btn) btn.classList.toggle('active', s === preset.style);
    });
    _qrEyeStyle = preset.eye;
    ['square', 'rounded', 'circle'].forEach(s => {
        const btn = document.getElementById('qrEyeStyle_' + s);
        if (btn) btn.classList.toggle('active', s === preset.eye);
    });
    _qrFillStyle = preset.fill;
    ['solid', 'gradient', 'image'].forEach(s => {
        const btn = document.getElementById('qrFill_' + s);
        if (btn) btn.classList.toggle('active', s === preset.fill);
    });
    const gradientWrap = document.getElementById('qrGradientColorWrap');
    if (gradientWrap) gradientWrap.style.display = preset.fill === 'gradient' ? '' : 'none';
    const imageWrap = document.getElementById('qrImageFillWrap');
    if (imageWrap) imageWrap.style.display = preset.fill === 'image' ? '' : 'none';
    qrGenerate();
}

function qrSetCryptoCoin(coin) {
    const hidden = document.getElementById('qrCryptoCoin');
    if (hidden) hidden.value = coin;
    const btnBtc = document.getElementById('qrCoin_btc');
    const btnEth = document.getElementById('qrCoin_eth');
    if (btnBtc) btnBtc.classList.toggle('active', coin === 'btc');
    if (btnEth) btnEth.classList.toggle('active', coin === 'eth');
    qrValidateCryptoAddr();
    qrGenerate();
}

// ── Inline field validators ─────────────────────────────────────
// UPI, WhatsApp and crypto fields get live validation because a malformed
// value in any of them produces a QR that fails SILENTLY when scanned — no
// error, the payment/chat/etc. just never happens. That's a worse failure
// mode than an empty preview, so these get feedback the simpler types don't.

function qrValidateUpiId() {
    const inp = document.getElementById('qrUpiId');
    const err = document.getElementById('qrUpiIdError');
    if (!inp || !err) return;
    const val = inp.value.trim();
    const valid = !val || /^[\w.\-]{2,}@[\w.\-]{2,}$/.test(val);
    err.style.display = (val && !valid) ? '' : 'none';
    inp.style.borderColor = (val && !valid) ? 'var(--danger)' : '';
}

function qrValidateWaNumber() {
    const inp = document.getElementById('qrWaNumber');
    const err = document.getElementById('qrWaNumberError');
    if (!inp || !err) return;
    const val = inp.value.trim();
    const digits = val.replace(/[^\d]/g, '');
    const valid = !val || (digits.length >= 7 && digits.length <= 15);
    err.style.display = (val && !valid) ? '' : 'none';
    inp.style.borderColor = (val && !valid) ? 'var(--danger)' : '';
}

function qrValidateCryptoAddress(coin, addr) {
    if (!addr) return false;
    if (coin === 'btc') return /^(bc1[a-z0-9]{25,90}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(addr);
    if (coin === 'eth') return /^0x[a-fA-F0-9]{40}$/.test(addr);
    return false;
}

function qrValidateCryptoAddr() {
    const inp = document.getElementById('qrCryptoAddr');
    const err = document.getElementById('qrCryptoAddrError');
    if (!inp || !err) return;
    const coinEl = document.getElementById('qrCryptoCoin');
    const coin = coinEl ? coinEl.value : 'btc';
    const val = inp.value.trim();
    const valid = !val || qrValidateCryptoAddress(coin, val);
    err.style.display = (val && !valid) ? '' : 'none';
    inp.style.borderColor = (val && !valid) ? 'var(--danger)' : '';
}

// Convert a decimal ETH amount string to an integer wei string using BigInt
// math — floating point (`eth * 1e18`) silently loses precision on typical
// amounts and would under/overcharge by fractions of a cent worth of ETH.
function qrEthToWei(ethStr) {
    if (!/^\d*\.?\d*$/.test(ethStr) || ethStr === '' || ethStr === '.') return null;
    let [intPart, fracPart] = ethStr.split('.');
    intPart = intPart || '0';
    fracPart = ((fracPart || '') + '0'.repeat(18)).slice(0, 18);
    try {
        const wei = (BigInt(intPart) * 1000000000000000000n + BigInt(fracPart || '0')).toString();
        return wei;
    } catch (e) { return null; }
}

// ── Contrast / scannability check ───────────────────────────────
function qrRelLuminance(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function qrContrastRatio(hex1, hex2) {
    const L1 = qrRelLuminance(hex1), L2 = qrRelLuminance(hex2);
    const lighter = Math.max(L1, L2), darker = Math.min(L1, L2);
    return (lighter + 0.05) / (darker + 0.05);
}

function qrGetHex(id, fallback) {
    const value = (document.getElementById(id)?.value || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function qrBlendHex(foreground, background, opacity) {
    const channel = (hex, offset) => parseInt(hex.slice(offset, offset + 2), 16);
    const blend = offset => Math.round(
        channel(foreground, offset) * opacity
        + channel(background, offset) * (1 - opacity)
    ).toString(16).padStart(2, '0');
    return `#${blend(1)}${blend(3)}${blend(5)}`;
}

function qrGetGradientSettings() {
    const read = (id, fallback, min, max) => {
        const value = parseFloat(document.getElementById(id)?.value);
        if (!Number.isFinite(value)) return fallback;
        return Math.min(max, Math.max(min, value));
    };
    return {
        angle: read('qrGradientAngle', 135, 0, 360),
        opacity: read('qrGradientOpacity', 1, 0.1, 1),
    };
}

function qrGetImageSettings() {
    const read = (id, fallback, min, max) => {
        const value = parseFloat(document.getElementById(id)?.value);
        if (!Number.isFinite(value)) return fallback;
        return Math.min(max, Math.max(min, value));
    };
    return {
        data: _qrImageData,
        opacity: read('qrImageOpacity', 1, 0.2, 1),
        tint: read('qrImageTint', 0.35, 0, 0.8),
    };
}

function qrEscapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/'/g, '&#39;');
}

function qrCheckContrast() {
    const warnEl = document.getElementById('qrContrastWarning');
    if (!warnEl) return;
    const imageSettings = qrGetImageSettings();
    if (_qrFillStyle === 'image' && imageSettings.data) {
        warnEl.style.display = 'flex';
        warnEl.style.background = 'var(--warning-bg)';
        warnEl.style.color = '#b45309';
        warnEl.innerHTML = `<i data-lucide="scan-line" class="icon-sm" style="flex-shrink:0;margin-top:1px;"></i><span>Image fill is decorative and may contain light areas. Keep the tint visible and use High error correction for reliable scanning.</span>`;
        refreshIcons();
        return;
    }
    const fg = qrGetHex('qrFgHex', '#000000');
    const fg2 = qrGetHex('qrFg2Hex', fg);
    const bg = qrGetHex('qrBgHex', '#ffffff');
    const gradient = qrGetGradientSettings();
    const visibleFg = _qrFillStyle === 'gradient' ? qrBlendHex(fg, bg, gradient.opacity) : fg;
    const visibleFg2 = _qrFillStyle === 'gradient' ? qrBlendHex(fg2, bg, gradient.opacity) : fg2;

    const ratio = _qrFillStyle === 'gradient'
        ? Math.min(qrContrastRatio(visibleFg, bg), qrContrastRatio(visibleFg2, bg))
        : qrContrastRatio(fg, bg);
    if (ratio < 2.5) {
        warnEl.style.display = 'flex';
        warnEl.style.background = 'var(--danger-bg)';
        warnEl.style.color = 'var(--danger)';
        warnEl.innerHTML = `<i data-lucide="alert-octagon" class="icon-sm" style="flex-shrink:0;margin-top:1px;"></i><span>Contrast is too low (${ratio.toFixed(1)}:1) — this QR code likely won't scan. Use a darker foreground or lighter background.</span>`;
    } else if (ratio < 4.5) {
        warnEl.style.display = 'flex';
        warnEl.style.background = 'var(--warning-bg)';
        warnEl.style.color = '#b45309';
        warnEl.innerHTML = `<i data-lucide="alert-triangle" class="icon-sm" style="flex-shrink:0;margin-top:1px;"></i><span>Contrast is a bit low (${ratio.toFixed(1)}:1) — may struggle to scan in dim lighting or on small prints.</span>`;
    } else {
        warnEl.style.display = 'none';
    }
    refreshIcons();
}

// ── Payload builders ─────────────────────────────────────────────
function qrBuildData() {
    switch (_qrType) {
        case 'wifi': {
            const ssid = document.getElementById('qrWifiSSID').value;
            const pass = document.getElementById('qrWifiPass').value;
            if (!ssid) return '';
            return `WIFI:T:${_qrSecurity};S:${ssid};P:${pass};;`;
        }
        case 'vcard': {
            const name  = document.getElementById('qrVcName').value;
            const phone = document.getElementById('qrVcPhone').value;
            const email = document.getElementById('qrVcEmail').value;
            const org   = document.getElementById('qrVcOrg').value;
            if (!name && !phone && !email) return '';
            return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEMAIL:${email}\nORG:${org}\nEND:VCARD`;
        }
        case 'upi': {
            const pa = (document.getElementById('qrUpiId').value || '').trim();
            const pn = (document.getElementById('qrUpiName').value || '').trim();
            const am = (document.getElementById('qrUpiAmount').value || '').trim();
            const tn = (document.getElementById('qrUpiNote').value || '').trim();
            if (!pa || !/^[\w.\-]{2,}@[\w.\-]{2,}$/.test(pa)) return '';

            const params = new URLSearchParams();
            params.set('pa', pa);
            if (pn) params.set('pn', pn);
            params.set('cu', 'INR');
            if (am) {
                const amNum = parseFloat(am);
                if (!isNaN(amNum) && amNum > 0) params.set('am', amNum.toFixed(2));
            }
            if (tn) params.set('tn', tn);
            return 'upi://pay?' + params.toString();
        }
        case 'whatsapp': {
            const raw = (document.getElementById('qrWaNumber').value || '').trim();
            const msg = (document.getElementById('qrWaMsg').value || '').trim();
            const digits = raw.replace(/[^\d]/g, '');
            if (digits.length < 7 || digits.length > 15) return '';
            let url = `https://wa.me/${digits}`;
            if (msg) url += `?text=${encodeURIComponent(msg)}`;
            return url;
        }
        case 'sms': {
            const num = (document.getElementById('qrSmsNumber').value || '').trim();
            const msg = (document.getElementById('qrSmsMsg').value || '').trim();
            if (!num) return '';
            // SMSTO: is the widely-supported QR convention (ZXing and most
            // modern scanner apps, including current iOS/Android camera apps).
            return `SMSTO:${num}:${msg}`;
        }
        case 'geo': {
            const latRaw = (document.getElementById('qrGeoLat').value || '').trim();
            const lonRaw = (document.getElementById('qrGeoLon').value || '').trim();
            if (!latRaw || !lonRaw) return '';
            const lat = parseFloat(latRaw), lon = parseFloat(lonRaw);
            if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return '';
            return `geo:${lat},${lon}`;
        }
        case 'event': {
            const title = (document.getElementById('qrEvTitle').value || '').trim();
            const loc   = (document.getElementById('qrEvLocation').value || '').trim();
            const start = document.getElementById('qrEvStart').value; // "YYYY-MM-DDTHH:MM"
            const end   = document.getElementById('qrEvEnd').value;
            const desc  = (document.getElementById('qrEvDesc').value || '').trim();
            if (!title || !start) return '';

            const toIcal = (dtLocal) => {
                if (!dtLocal) return '';
                const clean = dtLocal.replace(/[-:]/g, ''); // "20250601T1430"
                return clean.length === 13 ? clean + '00' : clean; // append seconds if missing
            };
            const dtStart = toIcal(start);
            const dtEnd = end ? toIcal(end) : dtStart;

            let ical = 'BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\n';
            ical += `SUMMARY:${title}\n`;
            if (loc) ical += `LOCATION:${loc}\n`;
            ical += `DTSTART:${dtStart}\n`;
            ical += `DTEND:${dtEnd}\n`;
            if (desc) ical += `DESCRIPTION:${desc}\n`;
            ical += 'END:VEVENT\nEND:VCALENDAR';
            return ical;
        }
        case 'crypto': {
            const coinEl = document.getElementById('qrCryptoCoin');
            const coin = coinEl ? coinEl.value : 'btc';
            const addr = (document.getElementById('qrCryptoAddr').value || '').trim();
            const amt  = (document.getElementById('qrCryptoAmt').value || '').trim();
            const label = (document.getElementById('qrCryptoLabel').value || '').trim();
            if (!qrValidateCryptoAddress(coin, addr)) return '';

            if (coin === 'btc') {
                const params = new URLSearchParams();
                if (amt) {
                    const a = parseFloat(amt);
                    if (!isNaN(a) && a > 0) params.set('amount', a.toFixed(8));
                }
                if (label) params.set('label', label);
                const qs = params.toString();
                return `bitcoin:${addr}` + (qs ? `?${qs}` : '');
            }
            // ethereum — EIP-681: amount, if present, must be wei
            let uri = `ethereum:${addr}`;
            if (amt) {
                const wei = qrEthToWei(amt);
                if (wei && wei !== '0') uri += `?value=${wei}`;
            }
            return uri;
        }
        default: return document.getElementById('qrInput').value.trim();
    }
}

// ── Rendering: module matrix → SVG string ────────────────────────
// One renderer feeds the live preview AND every download format, so module
// presets and finder marker styles are always visually identical everywhere.
function qrIsFinderCell(row, col, count) {
    return (row < 7 && col < 7)
        || (row < 7 && col >= count - 7)
        || (row >= count - 7 && col < 7);
}

function qrBuildFinderSvg(x, y, bg, style) {
    if (style === 'circle') {
        return `<g><circle cx="${x + 3.5}" cy="${y + 3.5}" r="3.5"/>`
            + `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="2.5" fill="${bg}"/>`
            + `<circle cx="${x + 3.5}" cy="${y + 3.5}" r="1.5"/></g>`;
    }

    const radius = style === 'rounded' ? 1.3 : 0;
    const innerRadius = style === 'rounded' ? 0.9 : 0;
    const centerRadius = style === 'rounded' ? 0.55 : 0;
    return `<g><rect x="${x}" y="${y}" width="7" height="7" rx="${radius}"/>`
        + `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="${innerRadius}" fill="${bg}"/>`
        + `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${centerRadius}"/></g>`;
}

function qrGradientCoordinates(size, angle) {
    const radians = angle * Math.PI / 180;
    const dx = Math.cos(radians);
    const dy = Math.sin(radians);
    const halfLength = size * (Math.abs(dx) + Math.abs(dy)) / 2;
    const center = size / 2;
    return {
        x1: (center - dx * halfLength).toFixed(3),
        y1: (center - dy * halfLength).toFixed(3),
        x2: (center + dx * halfLength).toFixed(3),
        y2: (center + dy * halfLength).toFixed(3),
    };
}

function qrBuildSvgString(matrix, fg, fg2, bg, style, eyeStyle, fillStyle, gradientSettings, pxSize, imageSettings) {
    const count = matrix.getModuleCount();
    const image = imageSettings || { data: '', opacity: 1, tint: 0.35 };
    const fill = fillStyle === 'image' && image.data
        ? 'url(#qrImageFillPattern)'
        : fillStyle === 'gradient'
            ? 'url(#qrForegroundGradient)'
            : fg;
    const gradient = gradientSettings || { angle: 135, opacity: 1 };
    const coordinates = qrGradientCoordinates(count, gradient.angle);
    const gradientDef = `<linearGradient id="qrForegroundGradient" gradientUnits="userSpaceOnUse" x1="${coordinates.x1}" y1="${coordinates.y1}" x2="${coordinates.x2}" y2="${coordinates.y2}">`
        + `<stop offset="0%" stop-color="${fg}" stop-opacity="${gradient.opacity}"/>`
        + `<stop offset="100%" stop-color="${fg2}" stop-opacity="${gradient.opacity}"/></linearGradient>`;
    const imageDef = image.data
        ? `<pattern id="qrImageFillPattern" patternUnits="userSpaceOnUse" patternContentUnits="userSpaceOnUse" x="0" y="0" width="${count}" height="${count}">`
            + `<image href="${qrEscapeXml(image.data)}" x="0" y="0" width="${count}" height="${count}" preserveAspectRatio="xMidYMid slice" opacity="${image.opacity}"/>`
            + `<rect width="${count}" height="${count}" fill="${fg}" fill-opacity="${image.tint}"/></pattern>`
        : '';
    const defs = `<defs>${fillStyle === 'gradient' ? gradientDef : ''}${fillStyle === 'image' && image.data ? imageDef : ''}</defs>`;
    let inner = '';

    if (style === 'dots') {
        let shapes = '';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (!qrIsFinderCell(r, c, count) && matrix.isDark(r, c)) {
                    shapes += `<circle cx="${c + 0.5}" cy="${r + 0.5}" r="0.46"/>`;
                }
            }
        }
        inner = `<g fill="${fill}">${shapes}</g>`;
    } else if (style === 'rounded') {
        let shapes = '';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (!qrIsFinderCell(r, c, count) && matrix.isDark(r, c)) {
                    shapes += `<rect x="${c + 0.08}" y="${r + 0.08}" width="0.84" height="0.84" rx="0.24" ry="0.24"/>`;
                }
            }
        }
        inner = `<g fill="${fill}">${shapes}</g>`;
    } else if (style === 'diamond') {
        let shapes = '';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (!qrIsFinderCell(r, c, count) && matrix.isDark(r, c)) {
                    shapes += `<polygon points="${c + 0.5},${r + 0.04} ${c + 0.96},${r + 0.5} ${c + 0.5},${r + 0.96} ${c + 0.04},${r + 0.5}"/>`;
                }
            }
        }
        inner = `<g fill="${fill}">${shapes}</g>`;
    } else if (style === 'hex') {
        let shapes = '';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (!qrIsFinderCell(r, c, count) && matrix.isDark(r, c)) {
                    shapes += `<polygon points="${c + 0.24},${r + 0.04} ${c + 0.76},${r + 0.04} ${c + 0.98},${r + 0.5} ${c + 0.76},${r + 0.96} ${c + 0.24},${r + 0.96} ${c + 0.02},${r + 0.5}"/>`;
                }
            }
        }
        inner = `<g fill="${fill}">${shapes}</g>`;
    } else {
        // square — single path, smallest file size, crisp edges
        let d = '';
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (!qrIsFinderCell(r, c, count) && matrix.isDark(r, c)) {
                    d += `M${c},${r}h1v1h-1z`;
                }
            }
        }
        inner = `<path fill="${fill}" d="${d}"/>`;
    }

    // Keep all three finder markers under one shared paint context. With a
    // user-space gradient this makes the Instagram-style corner markers use
    // the same continuous QR-wide gradient rather than separate gradients.
    inner += `<g id="qrFinderMarkers" fill="${fill}">`
        + qrBuildFinderSvg(0, 0, bg, eyeStyle)
        + qrBuildFinderSvg(count - 7, 0, bg, eyeStyle)
        + qrBuildFinderSvg(0, count - 7, bg, eyeStyle)
        + `</g>`;

    const rendering = style === 'square' && eyeStyle === 'square' && fillStyle === 'solid'
        ? ' shape-rendering="crispEdges"' : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${count} ${count}" width="${pxSize}" height="${pxSize}"${rendering}>`
         + defs + `<rect width="${count}" height="${count}" fill="${bg}"/>${inner}</svg>`;
}

// ── Generate + preview ────────────────────────────────────────────
async function qrGenerate() {
    qrCheckContrast();

    const data = qrBuildData();
    const previewBox = document.getElementById('qrPreviewBox');
    if (!data) {
        previewBox.innerHTML = `<div style="color:var(--muted);text-align:center;"><i data-lucide="qr-code" style="width:48px;height:48px;opacity:.2;margin:0 auto 8px;display:block;"></i><p style="font-size:var(--fs-sm);">Enter content to generate QR code</p></div>`;
        document.getElementById('qrDownloadBtns').style.display = 'none';
        _qrGenerated = false;
        refreshIcons();
        return;
    }
    await qrLoadLib();

    const fg = qrGetHex('qrFgHex', '#000000');
    const fg2 = qrGetHex('qrFg2Hex', fg);
    const bg = qrGetHex('qrBgHex', '#ffffff');
    const gradientSettings = qrGetGradientSettings();
    const imageSettings = qrGetImageSettings();
    const size = parseInt(document.getElementById('qrSizeRange').value) || 300;
    const displaySize = Math.min(size, 280);

    try {
        const qr = qrcode(0, _qrErrorLevel); // typeNumber 0 = auto-detect smallest size that fits
        qr.addData(data);
        qr.make();
        const svgStr = qrBuildSvgString(qr, fg, fg2, bg, _qrStyle, _qrEyeStyle, _qrFillStyle, gradientSettings, displaySize, imageSettings);
        previewBox.innerHTML = `<div style="background:${escapeHtml(bg)};display:inline-block;padding:10px;border-radius:8px;">${svgStr}</div>`;
        _qrGenerated = true;
        document.getElementById('qrDownloadBtns').style.display = '';
        document.getElementById('qrDlSizeLabel').textContent = size;
    } catch(e) {
        previewBox.innerHTML = `<p style="color:var(--danger);font-size:var(--fs-sm);">Error generating QR code. Try shorter content.</p>`;
        _qrGenerated = false;
        document.getElementById('qrDownloadBtns').style.display = 'none';
    }
    refreshIcons();
}

function qrSyncColor(which) {
    const ids = {
        fg:  ['qrFgHex', 'qrFgSwatch', 'qrFgPicker'],
        fg2: ['qrFg2Hex', 'qrFg2Swatch', 'qrFg2Picker'],
        bg:  ['qrBgHex', 'qrBgSwatch', 'qrBgPicker'],
    }[which];
    if (!ids) return;
    const hexEl = document.getElementById(ids[0]);
    const swatchEl = document.getElementById(ids[1]);
    const pickerEl = document.getElementById(ids[2]);
    if (!hexEl || !swatchEl || !pickerEl) return;
    let val = hexEl.value;
    if (/^#?[0-9a-fA-F]{6}$/.test(val)) {
        if (!val.startsWith('#')) val = '#' + val;
        hexEl.value = val.toUpperCase();
        swatchEl.style.background = val;
        pickerEl.value = val;
        qrGenerate();
    }
}

function qrPickerSync(which) {
    const ids = {
        fg:  ['qrFgHex', 'qrFgSwatch', 'qrFgPicker'],
        fg2: ['qrFg2Hex', 'qrFg2Swatch', 'qrFg2Picker'],
        bg:  ['qrBgHex', 'qrBgSwatch', 'qrBgPicker'],
    }[which];
    if (!ids) return;
    const pickerEl = document.getElementById(ids[2]);
    const hexEl = document.getElementById(ids[0]);
    const swatchEl = document.getElementById(ids[1]);
    if (!pickerEl || !hexEl || !swatchEl) return;
    hexEl.value = pickerEl.value.toUpperCase();
    swatchEl.style.background = pickerEl.value;
    qrGenerate();
}

// ── Download (SVG direct, PNG/JPG rasterized from the same SVG) ───
async function qrDownload(format) {
    if (!_qrGenerated) return;
    const size = parseInt(document.getElementById('qrSizeRange').value) || 300;
    const bg   = qrGetHex('qrBgHex', '#ffffff');
    const fg   = qrGetHex('qrFgHex', '#000000');
    const fg2  = qrGetHex('qrFg2Hex', fg);
    const gradientSettings = qrGetGradientSettings();
    const imageSettings = qrGetImageSettings();
    const data = qrBuildData();
    if (!data) return;

    await qrLoadLib();
    const qr = qrcode(0, _qrErrorLevel);
    qr.addData(data);
    qr.make();
    const svgStr = qrBuildSvgString(qr, fg, fg2, bg, _qrStyle, _qrEyeStyle, _qrFillStyle, gradientSettings, size, imageSettings);

    if (format === 'svg') {
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url  = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'qrcode.svg';
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return;
    }

    // PNG / JPG — rasterize the exact same SVG onto a canvas, so the
    // exported raster always matches the on-screen preview and style.
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl  = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (format === 'jpg') { ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size); } // JPG has no alpha channel
        ctx.drawImage(img, 0, 0, size, size);
        const link = document.createElement('a');
        link.download = format === 'jpg' ? 'qrcode.jpg' : 'qrcode.png';
        link.href = canvas.toDataURL(format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(svgUrl);
    };
    img.onerror = () => {
        URL.revokeObjectURL(svgUrl);
        if (typeof showNotifToast === 'function') {
            showNotifToast('danger', 'Export Failed', 'Could not render the QR code as an image. Try the SVG download instead.');
        }
    };
    img.src = svgUrl;
}

// Init QR type on page load — merged into main DOMContentLoaded above