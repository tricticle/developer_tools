// Base64 Encoder / Decoder

let _b64Mode = 'encode';

function b64SetMode(m) {
    _b64Mode = m;
    document.getElementById('b64ModeEncode').classList.toggle('active', m === 'encode');
    document.getElementById('b64ModeDecode').classList.toggle('active', m === 'decode');
    document.getElementById('b64Input').placeholder = m === 'encode' ? 'Type or paste text to encode…' : 'Paste Base64 to decode…';
    b64Apply();
}

function b64Apply() {
    const input = document.getElementById('b64Input').value;
    const urlSafe = document.getElementById('b64UrlSafe').checked;
    const out = document.getElementById('b64Output');
    const err = document.getElementById('b64Error');
    err.style.display = 'none';
    if (!input) { out.value = ''; return; }

    try {
        if (_b64Mode === 'encode') {
            let encoded = btoa(unescape(encodeURIComponent(input)));
            if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            out.value = encoded;
        } else {
            let src = input.trim();
            if (urlSafe || src.includes('-') || src.includes('_')) {
                src = src.replace(/-/g, '+').replace(/_/g, '/');
                while (src.length % 4) src += '=';
            }
            out.value = decodeURIComponent(escape(atob(src)));
        }
    } catch(e) {
        out.value = '';
        err.textContent = 'Error: ' + e.message;
        err.style.display = '';
    }
}

function b64HandleFile() {
    const file = document.getElementById('b64FileInput').files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        const result = e.target.result;
        document.getElementById('b64Input').value = result.split(',')[1];
        _b64Mode = 'decode';
        b64SetMode('encode'); // encode mode since we already have b64 in input
        // Actually just display the full data URL
        document.getElementById('b64Output').value = result;
        document.getElementById('b64Input').value = result;
    };
    reader.readAsDataURL(file);
}

function b64Swap() {
    const out = document.getElementById('b64Output').value;
    if (!out) return;
    document.getElementById('b64Input').value = out;
    _b64Mode = _b64Mode === 'encode' ? 'decode' : 'encode';
    b64SetMode(_b64Mode);
}

function b64Copy() {
    const text = document.getElementById('b64Output').value;
    if (!text) return;
    copyText(text, document.getElementById('b64CopyBtn'));
}
