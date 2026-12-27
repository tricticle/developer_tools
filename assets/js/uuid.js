// UUID v4 / UUID v7 / ULID / NanoID Generator & Timestamp Decoder — 100% client-side
(function () {
    const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    const NANO = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';

    function genUuidV4() {
        if (crypto.randomUUID) return crypto.randomUUID();
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
        return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
    }

    function genUuidV7() {
        const ts = BigInt(Date.now());
        const b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[0] = Number((ts >> 40n) & 0xffn);
        b[1] = Number((ts >> 32n) & 0xffn);
        b[2] = Number((ts >> 24n) & 0xffn);
        b[3] = Number((ts >> 16n) & 0xffn);
        b[4] = Number((ts >> 8n) & 0xffn);
        b[5] = Number(ts & 0xffn);
        b[6] = (b[6] & 0x0f) | 0x70;
        b[8] = (b[8] & 0x3f) | 0x80;
        const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
        return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
    }

    function genUlid() {
        let ts = Date.now();
        let tStr = '';
        for (let i = 0; i < 10; i++) {
            tStr = CROCKFORD[ts % 32] + tStr;
            ts = Math.floor(ts / 32);
        }
        const r = new Uint8Array(16);
        crypto.getRandomValues(r);
        let rStr = '';
        for (let i = 0; i < 16; i++) rStr += CROCKFORD[r[i] % 32];
        return tStr + rStr;
    }

    function genNanoid(len = 21) {
        const b = new Uint8Array(len);
        crypto.getRandomValues(b);
        return [...b].map(x => NANO[x % NANO.length]).join('');
    }

    window.uidGenerate = function () {
        const type = document.getElementById('uidType')?.value || 'v7';
        const count = Math.max(1, Math.min(50, parseInt(document.getElementById('uidCount')?.value, 10) || 5));
        const upper = Boolean(document.getElementById('uidUpper')?.checked);
        const nanoLen = Math.max(8, Math.min(64, parseInt(document.getElementById('uidNanoLen')?.value, 10) || 21));

        const list = [];
        for (let i = 0; i < count; i++) {
            let id = type === 'v4' ? genUuidV4() : type === 'v7' ? genUuidV7() : type === 'ulid' ? genUlid() : genNanoid(nanoLen);
            if (upper && type !== 'nano') id = id.toUpperCase();
            list.push(id);
        }
        const out = document.getElementById('uidOutput');
        if (out) out.value = list.join('\n');
    };

    window.uidDecode = function () {
        const raw = (document.getElementById('uidDecodeInput')?.value || '').trim();
        const res = document.getElementById('uidDecodeResult');
        if (!res) return;
        if (!raw) { res.textContent = 'Paste a UUIDv7 or ULID to extract its timestamp.'; return; }

        if (/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw)) {
            const ms = parseInt(raw.replace(/-/g, '').slice(0, 12), 16);
            res.textContent = `UUIDv7 — ${new Date(ms).toISOString()} (${ms} ms)`;
            return;
        }
        if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(raw)) {
            let ms = 0;
            for (const ch of raw.slice(0, 10).toUpperCase()) {
                const idx = CROCKFORD.indexOf(ch);
                if (idx === -1) { res.textContent = 'Invalid ULID character.'; return; }
                ms = ms * 32 + idx;
            }
            res.textContent = `ULID — ${new Date(ms).toISOString()} (${ms} ms)`;
            return;
        }
        res.textContent = 'Not a recognized UUIDv7 or ULID format (UUIDv4 and NanoID are purely random).';
    };

    window.uidCopy = function (btn) {
        const out = document.getElementById('uidOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('uidOutput')) window.uidGenerate();
    });
})();
