// JWT Decoder & Inspector

function jwtDecode() {
    const raw = document.getElementById('jwtInput').value.trim();
    const res = document.getElementById('jwtResult');
    if (!raw) { res.style.display = 'none'; return; }

    const parts = raw.split('.');
    if (parts.length !== 3) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>Invalid JWT — expected 3 parts separated by dots.</div>`;
        res.style.display = ''; refreshIcons(); return;
    }

    let header, payload;
    try { header  = JSON.parse(jwtBase64Decode(parts[0])); } catch(e) { header  = { error: 'Could not decode header: ' + e.message }; }
    try { payload = JSON.parse(jwtBase64Decode(parts[1])); } catch(e) { payload = { error: 'Could not decode payload: ' + e.message }; }

    const now = Math.floor(Date.now() / 1000);
    const exp  = payload.exp;
    const iat  = payload.iat;
    const nbf  = payload.nbf;

    let expiryHtml = '';
    if (exp) {
        const expired = now > exp;
        const diff = Math.abs(exp - now);
        const when = expired ? `Expired ${fmtSec(diff)} ago` : `Expires in ${fmtSec(diff)}`;
        expiryHtml = `<div class="result-card flex items-center gap-3">
            <div class="flex-1">
                <div class="stat-label mb-1">Expiry (exp)</div>
                <div style="font-weight:600;font-size:13px;">${new Date(exp*1000).toUTCString()}</div>
                <div style="font-size:12px;color:var(--muted);">${when}</div>
            </div>
            <span class="tag ${expired ? 'tag-issue' : 'tag-good'}">${expired ? 'EXPIRED' : 'VALID'}</span>
        </div>`;
    }

    const claims = [
        iat && ['Issued At (iat)', new Date(iat*1000).toUTCString()],
        nbf && ['Not Before (nbf)', new Date(nbf*1000).toUTCString()],
        payload.iss && ['Issuer (iss)', payload.iss],
        payload.sub && ['Subject (sub)', payload.sub],
        payload.aud && ['Audience (aud)', Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud],
        payload.jti && ['JWT ID (jti)', payload.jti],
    ].filter(Boolean);

    res.innerHTML = `
    <div class="grid gap-4 mb-4" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
        <div class="glass-card p-4 sm:p-5">
            <div class="stat-label mb-3">Header</div>
            <pre style="font-family:'DM Mono',monospace;font-size:12px;background:var(--surface);border-radius:8px;padding:12px;overflow:auto;white-space:pre-wrap;word-break:break-word;color:var(--ink);">${escapeHtml(JSON.stringify(header, null, 2))}</pre>
        </div>
        <div class="glass-card p-4 sm:p-5">
            <div class="stat-label mb-3">Payload</div>
            <pre style="font-family:'DM Mono',monospace;font-size:12px;background:var(--surface);border-radius:8px;padding:12px;overflow:auto;white-space:pre-wrap;word-break:break-word;color:var(--ink);">${escapeHtml(JSON.stringify(payload, null, 2))}</pre>
        </div>
    </div>
    <div class="glass-card p-4 sm:p-5 mb-4">
        <div class="section-head"><i data-lucide="clock" style="width:14px;height:14px;"></i> Claims & Timing</div>
        ${expiryHtml}
        ${claims.map(([k,v]) => `<div class="result-card"><div class="flex justify-between gap-2"><span class="meta-key">${escapeHtml(k)}</span><span class="meta-val">${escapeHtml(String(v))}</span></div></div>`).join('')}
        ${!expiryHtml && !claims.length ? '<div class="result-card" style="color:var(--muted);font-size:13px;">No standard claims found.</div>' : ''}
    </div>
    <div class="glass-card p-4 sm:p-5">
        <div class="stat-label mb-2">Algorithm</div>
        <span class="tag tag-meta">${escapeHtml(header.alg || 'unknown')}</span>
        <span class="tag tag-neutral ml-2">${escapeHtml(header.typ || 'JWT')}</span>
        <p style="margin-top:10px;font-size:12px;color:var(--muted);">⚠️ Signature verification requires your secret/public key and is not performed client-side for security.</p>
    </div>`;
    res.style.display = '';
    refreshIcons();
}

function jwtBase64Decode(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    return decodeURIComponent(atob(str).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
}

function fmtSec(s) {
    if (s < 60) return s + 's';
    if (s < 3600) return Math.floor(s/60) + 'm';
    if (s < 86400) return Math.floor(s/3600) + 'h ' + Math.floor((s%3600)/60) + 'm';
    return Math.floor(s/86400) + 'd';
}

function jwtClear() {
    document.getElementById('jwtInput').value = '';
    document.getElementById('jwtResult').style.display = 'none';
}
