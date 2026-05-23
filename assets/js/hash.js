// Hash Generator

let _hashAlgs = new Set(['MD5','SHA256']);

function hashToggleAlg(alg) {
    if (_hashAlgs.has(alg)) _hashAlgs.delete(alg);
    else _hashAlgs.add(alg);
    document.querySelectorAll('[id^="hashAlg_"]').forEach(b => {
        const a = b.id.replace('hashAlg_','');
        b.classList.toggle('active', _hashAlgs.has(a));
    });
    hashCompute();
}

function hashCompute() {
    const txt = document.getElementById('hashInput').value;
    const key = document.getElementById('hmacKey').value;
    const container = document.getElementById('hashResults');
    if (!txt) { container.style.display = 'none'; return; }
    if (typeof CryptoJS === 'undefined') { loadCryptoJS(hashCompute); return; }

    const rows = [];
    const algs = ['MD5','SHA1','SHA256','SHA512','SHA3'];
    for (const alg of algs) {
        if (!_hashAlgs.has(alg)) continue;
        let hash;
        try {
            if (key) {
                const fn = { MD5: CryptoJS.HmacMD5, SHA1: CryptoJS.HmacSHA1, SHA256: CryptoJS.HmacSHA256, SHA512: CryptoJS.HmacSHA512, SHA3: CryptoJS.HmacSHA3 };
                hash = fn[alg](txt, key).toString();
            } else {
                const fn = { MD5: CryptoJS.MD5, SHA1: CryptoJS.SHA1, SHA256: CryptoJS.SHA256, SHA512: CryptoJS.SHA512, SHA3: CryptoJS.SHA3 };
                hash = fn[alg](txt).toString();
            }
        } catch(e) { hash = 'Error: ' + e.message; }
        rows.push({ alg: key ? 'HMAC-' + alg : alg, hash });
    }

    container.innerHTML = `<div class="result-list-wrap mb-5">` +
        rows.map(r => `<div class="result-card">
            <div class="flex items-center justify-between gap-3">
                <span class="tag tag-meta">${escapeHtml(r.alg)}</span>
                <button class="kw-copy-btn" onclick="copyText('${r.hash}',this)">
                    <i data-lucide="copy" style="width:11px;height:11px;"></i> Copy
                </button>
            </div>
            <div style="font-family:'DM Mono',monospace;font-size:12px;word-break:break-all;margin-top:8px;color:var(--ink);">${escapeHtml(r.hash)}</div>
        </div>`).join('') + `</div>`;
    container.style.display = '';
    refreshIcons();
    hashVerify();
}

function hashVerify() {
    const cmp = document.getElementById('hashCompare').value.trim().toLowerCase();
    const res = document.getElementById('hashVerifyResult');
    if (!cmp) { res.style.display = 'none'; return; }
    const hashes = [...document.querySelectorAll('#hashResults .result-card')].map(c => {
        const h = c.querySelector('[style*="DM Mono"]');
        return h ? h.textContent.toLowerCase() : '';
    });
    const match = hashes.some(h => h === cmp);
    res.innerHTML = match
        ? `<span class="tag tag-good"><i data-lucide="check-circle" style="width:11px;height:11px;display:inline-block;margin-right:3px;"></i> Hash matches!</span>`
        : `<span class="tag tag-issue"><i data-lucide="x-circle" style="width:11px;height:11px;display:inline-block;margin-right:3px;"></i> No match found</span>`;
    res.style.display = '';
    refreshIcons();
}

function hashClear() {
    document.getElementById('hashInput').value = '';
    document.getElementById('hmacKey').value = '';
    document.getElementById('hashCompare').value = '';
    document.getElementById('hashResults').style.display = 'none';
    document.getElementById('hashVerifyResult').style.display = 'none';
}

function loadCryptoJS(cb) {
    if (document.getElementById('cryptoJsScript')) return;
    const s = document.createElement('script');
    s.id = 'cryptoJsScript';
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.2.0/crypto-js.min.js';
    s.onload = cb;
    document.head.appendChild(s);
}

// Init — activate default alg buttons
document.addEventListener('DOMContentLoaded', () => {
    _hashAlgs.forEach(a => {
        const el = document.getElementById('hashAlg_' + a);
        if (el) el.classList.add('active');
    });
});
