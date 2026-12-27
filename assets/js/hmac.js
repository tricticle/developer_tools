// HMAC Signature Generator & Verifier (Web Crypto API) — 100% client-side
(function () {
    const enc = new TextEncoder();

    function toHex(buf) {
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    function toB64(buf) {
        let s = '';
        new Uint8Array(buf).forEach(b => s += String.fromCharCode(b));
        return btoa(s);
    }
    function safeEqual(a, b) {
        if (a.length !== b.length) return false;
        let diff = 0;
        for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        return diff === 0;
    }

    window.hmacCompute = async function () {
        const alg = document.getElementById('hmacAlg')?.value || 'SHA-256';
        const secret = document.getElementById('hmacSecret')?.value || '';
        const msg = document.getElementById('hmacMessage')?.value || '';
        const hexEl = document.getElementById('hmacHexOut');
        const b64El = document.getElementById('hmacB64Out');
        const verifyInput = (document.getElementById('hmacVerifyInput')?.value || '').trim();
        const verifyOut = document.getElementById('hmacVerifyResult');
        if (!hexEl || !b64El) return;

        if (!secret) {
            hexEl.textContent = 'Enter a secret key to compute HMAC.';
            b64El.textContent = '—';
            return;
        }
        const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: alg }, false, ['sign']);
        const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
        const hex = toHex(sig);
        const b64 = toB64(sig);
        hexEl.textContent = hex;
        b64El.textContent = b64;

        if (verifyOut) {
            if (!verifyInput) {
                verifyOut.textContent = '';
                verifyOut.style.display = 'none';
            } else {
                const match = safeEqual(verifyInput.toLowerCase(), hex.toLowerCase()) || safeEqual(verifyInput, b64);
                verifyOut.style.display = 'block';
                verifyOut.className = 'cb-check-item ' + (match ? 'is-ok' : 'is-warn');
                verifyOut.textContent = match ? 'Signature matches.' : 'Signature mismatch.';
            }
        }
    };

    window.hmacCopy = function (id, btn) {
        const el = document.getElementById(id);
        if (!el || !navigator.clipboard) return;
        navigator.clipboard.writeText(el.textContent.trim()).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('hmacSecret')) window.hmacCompute();
    });
})();
