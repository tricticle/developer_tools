// ═══════════════════════════════════════
//  WEBSITE ASSET DOWNLOADER  — v2
// ═══════════════════════════════════════

let _dlStream    = null;
let _dlSessionId = null;
let _dlZipTimer  = null;
let _dlZipSecs   = 3600;
let _dlHostTimers = {};   // host → intervalId

// ── Toggle (checkbox-as-switch) ─────────────────────────────────
function dlToggle(cbId, trackId) {
    const cb = document.getElementById(cbId);
    if (cb) { cb.checked = !cb.checked; dlSyncToggle(cbId, trackId); }
}
function dlSyncToggle(cbId, trackId) {
    const cb    = document.getElementById(cbId);
    const track = document.getElementById(trackId);
    if (!cb || !track) return;
    const thumb = track.querySelector('div');
    const on    = cb.checked;
    track.style.background = on ? 'var(--accent)' : '#e2e8f0';
    if (thumb) thumb.style.left = on ? '18px' : '2.5px';
}

// ── Format helpers ───────────────────────────────────────────────
function dlFmt(b) {
    if (b >= 1 << 30) return (b / (1 << 30)).toFixed(2) + ' GB';
    if (b >= 1 << 20) return (b / (1 << 20)).toFixed(2) + ' MB';
    if (b >= 1 << 10) return (b / (1 << 10)).toFixed(1) + ' KB';
    return b + ' B';
}

// ── Log line ─────────────────────────────────────────────────────
function dlLog(level, msg) {
    const el = document.getElementById('dlLog');
    if (!el) return;
    const icons  = { ok:'✓', err:'✗', warn:'⚠', head:'◆', info:'→', retry:'↺', scan:'⌕', dim:'·' };
    const colors = {
        ok:'var(--success)', err:'var(--danger)', warn:'var(--warning)',
        head:'var(--ink)', info:'var(--ink-3)', retry:'#d97706', scan:'#0284c7', dim:'#94a3b8',
    };
    const row = document.createElement('div');
    row.style.cssText = `display:flex;gap:10px;padding:4px 18px;border-bottom:1px solid var(--border);
        color:${colors[level]||'var(--ink-3)'};font-size:12px;line-height:1.6;`;
    row.innerHTML = `<span style="flex-shrink:0;width:14px;text-align:center;opacity:.7;">${icons[level]||'·'}</span>
        <span style="word-break:break-all;">${escapeHtml(String(msg))}</span>`;
    el.appendChild(row);
    el.scrollTop = el.scrollHeight;
}
function dlClearLog() { const e = document.getElementById('dlLog'); if (e) e.innerHTML = ''; }

// ── Live indicator ───────────────────────────────────────────────
function dlSetLive(state) {
    const dot   = document.getElementById('dlLiveDot');
    const label = document.getElementById('dlLiveLabel');
    if (!dot || !label) return;
    const map = {
        connecting:{ bg:'var(--accent)',  text:'CONNECTING…', anim:'pulse 1.4s ease infinite' },
        live:      { bg:'var(--success)', text:'LIVE',        anim:'pulse 1.4s ease infinite' },
        done:      { bg:'var(--success)', text:'DONE',        anim:'none' },
        error:     { bg:'var(--danger)',  text:'ERROR',       anim:'none' },
    };
    const s = map[state] || map.connecting;
    dot.style.background  = s.bg;
    dot.style.animation   = s.anim;
    label.textContent     = s.text;
    label.style.color     = s.bg;
}

// ── Stat counter helper ──────────────────────────────────────────
function dlStat(id, val) { const e = document.getElementById(id); if (e) e.textContent = val; }

// ── Progress bar ─────────────────────────────────────────────────
function dlUpdateProgress(done, total, ok, fail, bytes) {
    dlStat('dlStatOk',    ok);
    dlStat('dlStatFail',  fail);
    dlStat('dlStatBytes', dlFmt(bytes));

    const bar   = document.getElementById('dlProgressBar');
    const label = document.getElementById('dlProgressLabel');
    if (!bar || !label) return;

    if (total > 0) {
        const pct = Math.min(100, Math.round((done / total) * 100));
        bar.style.width   = pct + '%';
        label.textContent = `${done} / ${total} (${pct}%)`;
    } else {
        label.textContent = done > 0 ? `${done} processed` : '…';
    }
}

// ── Reset ────────────────────────────────────────────────────────
function dlResetBtn() {
    const btn = document.getElementById('dlStartBtn');
    if (!btn) return;
    btn.disabled  = false;
    btn.innerHTML = '<i data-lucide="download" class="icon"></i> Download';
    refreshIcons();
}

// ── ZIP expiry timer ─────────────────────────────────────────────
function dlStartZipTimer() {
    clearInterval(_dlZipTimer);
    _dlZipSecs = 3600;
    _dlZipTimer = setInterval(() => {
        if (--_dlZipSecs <= 0) { clearInterval(_dlZipTimer); _dlZipSecs = 0; }
        const m = String(Math.floor(_dlZipSecs / 60)).padStart(2,'0');
        const s = String(_dlZipSecs % 60).padStart(2,'0');
        const bar = document.getElementById('dlTimerBar');
        const exp = document.getElementById('dlZipExpiry');
        if (bar) bar.style.width = ((_dlZipSecs / 3600) * 100) + '%';
        if (exp) exp.textContent = `ZIP auto-deletes in ${m}:${s}`;
    }, 1000);
}

// ── Host backoff widget ──────────────────────────────────────────
function dlHostBackoff(host, secs, attempt) {
    const safeId = 'dlBo_' + host.replace(/[^a-z0-9]/gi, '_');
    let wrap = document.getElementById('dlBackoffWrap');
    if (!wrap) {
        const parent = document.getElementById('dlLogWrap') || document.body;
        wrap = document.createElement('div');
        wrap.id = 'dlBackoffWrap';
        wrap.style.cssText = 'margin:8px 0;padding:8px 14px;border:1px dashed var(--border);border-radius:8px;font-size:12px;';
        parent.insertBefore(wrap, parent.querySelector('#dlLog'));
    }
    clearInterval(_dlHostTimers[host]);
    let el = document.getElementById(safeId);
    if (!el) { el = document.createElement('div'); el.id = safeId; el.style.padding = '3px 0'; wrap.appendChild(el); }

    const expires = Date.now() + secs * 1000;
    function tick() {
        const rem = Math.max(0, Math.ceil((expires - Date.now()) / 1000));
        const m = String(Math.floor(rem / 60)).padStart(2,'0');
        const s = String(rem % 60).padStart(2,'0');
        el.innerHTML = `<span style="color:var(--warning);">⏳ Rate-limited: <b>${host}</b> · retry ${attempt} · resumes in ${m}:${s}</span>`;
        if (rem <= 0) { clearInterval(_dlHostTimers[host]); el.remove(); if (!wrap.children.length) wrap.remove(); }
    }
    tick();
    _dlHostTimers[host] = setInterval(tick, 1000);
}

// ── Main: start ───────────────────────────────────────────────────
function dlStart() {
    const url    = (document.getElementById('dlUrl')?.value   || '').trim();
    const out    = (document.getElementById('dlOut')?.value   || 'downloaded').trim();
    const conc   = document.getElementById('dlConc')?.value   || '8';
    const deep   = document.getElementById('dlDeep')?.checked  ? '1' : '';
    const brw    = document.getElementById('dlBrowser')?.checked ? '1' : '';
    const zip    = document.getElementById('dlZip')?.checked   ? '1' : '';

    if (!url) { document.getElementById('dlUrl')?.focus(); return; }

    // Show panels, reset UI
    document.getElementById('dlLogWrap').style.display   = '';
    document.getElementById('dlStatsBar').style.display  = '';
    document.getElementById('dlProgressWrap').style.display = '';
    document.getElementById('dlZipArea').style.display   = 'none';
    dlClearLog();

    // Reset stats & progress
    dlStat('dlStatOk', '0'); dlStat('dlStatFail', '0'); dlStat('dlStatBytes', '0 B');
    const bar = document.getElementById('dlProgressBar');
    const lbl = document.getElementById('dlProgressLabel');
    if (bar) bar.style.width = '0%';
    if (lbl) lbl.textContent = '…';

    // Lock button
    const btn = document.getElementById('dlStartBtn');
    if (btn) {
        btn.disabled  = true;
        btn.innerHTML = '<i data-lucide="loader" class="icon spin"></i> Downloading…';
        refreshIcons();
    }

    dlSetLive('connecting');
    dlEnableUnloadWarning();
    if (_dlStream) { _dlStream.abort(); _dlStream = null; }

    const fd = new FormData();
    fd.append('url', url); fd.append('outdir', out); fd.append('concurrency', conc);
    if (deep) fd.append('deepscan',    '1');
    if (brw)  fd.append('browser',     '1');
    if (zip)  fd.append('create_zip',  '1');

    const ctrl = new AbortController();
    _dlStream  = ctrl;

    fetch('?action=download_website', { method: 'POST', body: fd, signal: ctrl.signal })
        .then(res => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            dlSetLive('live');

            const reader = res.body.getReader();
            const dec    = new TextDecoder();
            let buf      = '';

            function pump() {
                reader.read().then(({ done, value }) => {
                    if (done) { dlSetLive('done'); dlResetBtn(); dlDisableUnloadWarning(); return; }
                    buf += dec.decode(value, { stream: true });

                    const parts = buf.split('\n\n');
                    buf = parts.pop();

                    for (const part of parts) {
                        if (!part.trim()) continue;
                        let event = 'message', data = '';
                        for (const line of part.split('\n')) {
                            if (line.startsWith('event:')) event = line.slice(6).trim();
                            if (line.startsWith('data:'))  data  = line.slice(5).trim();
                        }
                        if (!data) continue;
                        let p;
                        try { p = JSON.parse(data); } catch(e) { continue; }

                        if (event === 'log') {
                            dlLog(p.l || 'info', p.m || '');

                        } else if (event === 'progress') {
                            dlUpdateProgress(p.done || 0, p.total || 0, p.ok || 0, p.fail || 0, p.bytes || 0);

                        } else if (event === 'backoff') {
                            dlHostBackoff(p.host, p.secs, p.attempt || 1);

                        } else if (event === 'done') {
                            dlHandleDone(p, !!zip);

                        } else if (event === 'error') {
                            dlLog('err', p.msg || 'Unknown error');
                            dlSetLive('error');
                            dlResetBtn();
                            dlDisableUnloadWarning();
                        }
                    }
                    pump();
                }).catch(e => {
                    dlDisableUnloadWarning();
                    if (e.name !== 'AbortError') { dlLog('err', 'Stream: ' + e.message); dlSetLive('error'); }
                    dlResetBtn();
                });
            }
            pump();
        })
        .catch(e => {
            dlDisableUnloadWarning();
            if (e.name !== 'AbortError') { dlLog('err', 'Request: ' + e.message); dlSetLive('error'); }
            dlResetBtn();
        });
}

// ── Done handler ─────────────────────────────────────────────────
function dlHandleDone(data, wantZip) {
    dlDisableUnloadWarning();
    dlSetLive('done');
    dlResetBtn();
    _dlSessionId = data.sessionId || null;

    // Final accurate stats from server
    if (data.ok    !== undefined) dlStat('dlStatOk',    data.ok);
    if (data.fail  !== undefined) dlStat('dlStatFail',  data.fail);
    if (data.bytes !== undefined) dlStat('dlStatBytes', dlFmt(data.bytes));

    // Final progress bar to 100%
    const done  = (data.ok || 0) + (data.fail || 0);
    const total = data.total || done;
    dlUpdateProgress(done, total, data.ok || 0, data.fail || 0, data.bytes || 0);
    const bar = document.getElementById('dlProgressBar');
    if (bar) bar.style.width = '100%';

    if (data.zip && wantZip) {
        const area = document.getElementById('dlZipArea');
        const btn  = document.getElementById('dlZipBtn');
        const lbl  = document.getElementById('dlZipLabel');
        if (area) area.style.display = '';
        if (btn)  { btn.href = '?action=dl_zip&file=' + encodeURIComponent(data.zip); btn.onclick = dlCheckZip; }
        if (lbl)  lbl.textContent = 'Download ZIP — ' + dlFmt(data.zipSize || 0);
        dlStartZipTimer();
    }
    refreshIcons();
}

// ── ZIP integrity check before download ──────────────────────────
function dlCheckZip(e) {
    e.preventDefault();
    const url = e.currentTarget.href;
    fetch(url, { method: 'HEAD' })
        .then(r => {
            if (r.ok) { window.location.href = url; }
            else      { dlLog('err', 'ZIP ' + (r.status === 404 ? 'expired' : 'error HTTP ' + r.status)); }
        })
        .catch(err => dlLog('err', 'ZIP check failed: ' + err.message));
}

// ── Unload warning ───────────────────────────────────────────────
function _dlUnloadHandler(e) {
    const msg = 'Download in progress — do not close this tab.';
    e.preventDefault(); e.returnValue = msg; return msg;
}
function dlEnableUnloadWarning()  { window.addEventListener('beforeunload', _dlUnloadHandler); }
function dlDisableUnloadWarning() { window.removeEventListener('beforeunload', _dlUnloadHandler); }

// ── Beacon cleanup on page hide ───────────────────────────────────
function dlSendCleanup() {
    if (!_dlSessionId) return;
    const fd = new FormData(); fd.append('session', _dlSessionId);
    navigator.sendBeacon('?action=dl_cleanup', fd);
    _dlSessionId = null;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') dlSendCleanup(); });
window.addEventListener('pagehide', dlSendCleanup);
