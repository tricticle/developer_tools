/* Image Resizer, Aspect-Ratio Cropper & Rotator (Client-Side Canvas) */
(function () {
  'use strict';

  let srcImg = null;
  let srcName = 'image';
  let rotDeg = 0;
  let flipH = false;
  let flipV = false;
  let cropRatio = 'free';
  let lastBlob = null;

  function irHandleFile(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    srcName = file.name.replace(/\.[^.]+$/, '') || 'image';
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        srcImg = img;
        rotDeg = 0;
        flipH = false;
        flipV = false;
        const wEl = document.getElementById('irWidth');
        const hEl = document.getElementById('irHeight');
        if (wEl) wEl.value = String(img.naturalWidth);
        if (hEl) hEl.value = String(img.naturalHeight);
        irRender();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function irRotate(delta) {
    rotDeg = (rotDeg + delta + 360) % 360;
    irRender();
  }

  function irFlip(axis) {
    if (axis === 'h') flipH = !flipH;
    else flipV = !flipV;
    irRender();
  }

  function irSetCrop(ratio) {
    cropRatio = ratio;
    document.querySelectorAll('[data-ir-crop]').forEach(b => b.classList.toggle('active', b.dataset.irCrop === ratio));
    irRender();
  }

  function irDimChange(which) {
    if (!srcImg) return;
    const lock = document.getElementById('irLockAspect')?.checked !== false;
    const wEl = document.getElementById('irWidth');
    const hEl = document.getElementById('irHeight');
    if (!wEl || !hEl) return;

    const effW = (rotDeg === 90 || rotDeg === 270) ? srcImg.naturalHeight : srcImg.naturalWidth;
    const effH = (rotDeg === 90 || rotDeg === 270) ? srcImg.naturalWidth : srcImg.naturalHeight;
    let targetRatio = effW / effH;
    if (cropRatio !== 'free') {
      const [rw, rh] = cropRatio.split(':').map(Number);
      if (rw > 0 && rh > 0) targetRatio = rw / rh;
    }

    if (lock) {
      if (which === 'w') {
        const w = Math.max(1, parseInt(wEl.value || '1', 10) || 1);
        hEl.value = String(Math.max(1, Math.round(w / targetRatio)));
      } else {
        const h = Math.max(1, parseInt(hEl.value || '1', 10) || 1);
        wEl.value = String(Math.max(1, Math.round(h * targetRatio)));
      }
    }
    irRender();
  }

  function irRender() {
    if (!srcImg) return;
    const canvas = document.getElementById('irCanvas');
    const stats = document.getElementById('irStats');
    const dlBtn = document.getElementById('irDownloadBtn');
    const qualVal = document.getElementById('irQualityVal');
    const qPct = parseInt(document.getElementById('irQuality')?.value || '90', 10) || 90;
    if (qualVal) qualVal.textContent = `${qPct}%`;
    if (!canvas) return;

    // Step 1: draw rotated/flipped image onto intermediate canvas
    const swap = rotDeg === 90 || rotDeg === 270;
    const tW = swap ? srcImg.naturalHeight : srcImg.naturalWidth;
    const tH = swap ? srcImg.naturalWidth : srcImg.naturalHeight;
    const temp = document.createElement('canvas');
    temp.width = tW;
    temp.height = tH;
    const tctx = temp.getContext('2d');
    tctx.translate(tW / 2, tH / 2);
    tctx.rotate((rotDeg * Math.PI) / 180);
    tctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    tctx.drawImage(srcImg, -srcImg.naturalWidth / 2, -srcImg.naturalHeight / 2);

    // Step 2: compute centered crop rect for target aspect ratio
    let sx = 0, sy = 0, sw = tW, sh = tH;
    if (cropRatio !== 'free') {
      const [rw, rh] = cropRatio.split(':').map(Number);
      if (rw > 0 && rh > 0) {
        const targetR = rw / rh;
        const curR = tW / tH;
        if (curR > targetR) {
          sw = Math.round(tH * targetR);
          sx = Math.round((tW - sw) / 2);
        } else {
          sh = Math.round(tW / targetR);
          sy = Math.round((tH - sh) / 2);
        }
      }
    }

    // Step 3: resize to requested output dimensions
    const outW = Math.max(1, Math.min(8000, parseInt(document.getElementById('irWidth')?.value || String(sw), 10) || sw));
    const outH = Math.max(1, Math.min(8000, parseInt(document.getElementById('irHeight')?.value || String(sh), 10) || sh));
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    const format = document.getElementById('irFormat')?.value || 'image/png';
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.drawImage(temp, sx, sy, sw, sh, 0, 0, outW, outH);
    canvas.style.display = 'block';

    canvas.toBlob(blob => {
      lastBlob = blob;
      if (dlBtn) dlBtn.disabled = !blob;
      if (stats && blob) {
        stats.innerHTML = `<span class="tag tag-neutral">Original: ${srcImg.naturalWidth}×${srcImg.naturalHeight}</span> ` +
          `<span class="tag tag-info">Output: ${outW}×${outH}</span> ` +
          `<span class="tag tag-good">Size: ${(blob.size / 1024).toFixed(1)} KB</span>`;
      }
    }, format, format === 'image/png' ? undefined : qPct / 100);
  }

  function irDownload() {
    if (!lastBlob) return;
    const format = document.getElementById('irFormat')?.value || 'image/png';
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(lastBlob);
    a.download = `${srcName}-edited.${ext}`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  }

  window.irHandleFile = irHandleFile;
  window.irRotate = irRotate;
  window.irFlip = irFlip;
  window.irSetCrop = irSetCrop;
  window.irDimChange = irDimChange;
  window.irRender = irRender;
  window.irDownload = irDownload;
})();
