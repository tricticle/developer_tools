/* Video Frame Snapshot Grabber (Client-Side HTML5 Video + Canvas) */
(function () {
  'use strict';

  let objUrl = null;
  let videoName = 'frame';
  let captures = [];

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00.0';
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(1).padStart(4, '0');
    return `${String(m).padStart(2, '0')}:${s}`;
  }

  function vfHandleFile(inputEl) {
    const file = inputEl?.files?.[0];
    const video = document.getElementById('vfVideo');
    const info = document.getElementById('vfInfo');
    const capBtn = document.getElementById('vfCaptureBtn');
    if (!file || !video) return;

    videoName = file.name.replace(/\.[^.]+$/, '') || 'video';
    if (objUrl) URL.revokeObjectURL(objUrl);
    objUrl = URL.createObjectURL(file);
    video.src = objUrl;
    video.style.display = 'block';
    video.onloadedmetadata = () => {
      if (info) {
        info.innerHTML = `<span class="tag tag-info">${video.videoWidth}×${video.videoHeight} px</span> ` +
          `<span class="tag tag-neutral">Duration: ${fmtTime(video.duration)}</span>`;
      }
      if (capBtn) capBtn.disabled = false;
      vfUpdateTime();
    };
  }

  function vfUpdateTime() {
    const video = document.getElementById('vfVideo');
    const el = document.getElementById('vfTime');
    if (video && el) el.textContent = `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
  }

  function vfStep(delta) {
    const video = document.getElementById('vfVideo');
    if (!video || !video.src) return;
    video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
    vfUpdateTime();
  }

  function vfCapture() {
    const video = document.getElementById('vfVideo');
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    const ts = video.currentTime;

    captures.unshift({
      id: Date.now() + Math.random(),
      dataUrl,
      label: `${fmtTime(ts)} (${canvas.width}×${canvas.height})`,
      filename: `${videoName}-${ts.toFixed(1).replace('.', '_')}s.png`
    });
    vfRenderGallery();
    if (typeof showNotifToast === 'function') showNotifToast(`Captured frame at ${fmtTime(ts)}`);
  }

  function vfDownloadIdx(idx) {
    const item = captures[idx];
    if (!item) return;
    const a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = item.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function vfClearGallery() {
    captures = [];
    vfRenderGallery();
  }

  function vfRenderGallery() {
    const gal = document.getElementById('vfGallery');
    if (!gal) return;
    if (!captures.length) {
      gal.innerHTML = '<div class="tag tag-neutral">Captured PNG stills will appear here for one-click download.</div>';
      return;
    }
    gal.innerHTML = captures
      .map(
        (c, i) => `<div class="stat-card" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
          <img src="${c.dataUrl}" alt="${c.label}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border:1px solid var(--color-rule);">
          <div class="flex items-center justify-between gap-2">
            <span class="mono text-xs" style="color:var(--muted);">${c.label}</span>
            <button type="button" class="cb-mini-btn" onclick="vfDownloadIdx(${i})">PNG</button>
          </div>
        </div>`
      )
      .join('');
  }

  window.vfHandleFile = vfHandleFile;
  window.vfUpdateTime = vfUpdateTime;
  window.vfStep = vfStep;
  window.vfCapture = vfCapture;
  window.vfDownloadIdx = vfDownloadIdx;
  window.vfClearGallery = vfClearGallery;
})();
