/* Image Compressor & WebP / JPEG / PNG Converter (Client-Side Canvas) */
(function () {
  'use strict';

  let currentFile = null;
  let currentImg = null;
  let compressedBlob = null;
  let previewUrl = null;

  function formatBytes(n) {
    if (!n || n < 0) return '0 B';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function icProcess() {
    const img = currentImg;
    const file = currentFile;
    const statsEl = document.getElementById('icStats');
    const prevEl = document.getElementById('icPreviewImg');
    const dlBtn = document.getElementById('icDownloadBtn');
    const qualValEl = document.getElementById('icQualityVal');

    const qualityPct = parseInt(document.getElementById('icQuality')?.value || '80', 10);
    if (qualValEl) qualValEl.textContent = `${qualityPct}%`;

    if (!img || !file) return;

    const format = document.getElementById('icFormat')?.value || 'image/webp';
    const maxW = Math.max(64, parseInt(document.getElementById('icMaxWidth')?.value || '1600', 10) || 1600);

    let targetW = img.naturalWidth;
    let targetH = img.naturalHeight;
    if (targetW > maxW) {
      const ratio = maxW / targetW;
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const q = format === 'image/png' ? undefined : qualityPct / 100;
    canvas.toBlob(
      blob => {
        if (!blob) return;
        compressedBlob = blob;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(blob);
        if (prevEl) {
          prevEl.src = previewUrl;
          prevEl.style.display = 'block';
        }
        if (dlBtn) dlBtn.disabled = false;

        const saved = file.size - blob.size;
        const pct = file.size > 0 ? Math.round((saved / file.size) * 100) : 0;
        const label = saved >= 0 ? `Saved ${formatBytes(saved)} (${pct}%)` : `Larger by ${formatBytes(Math.abs(saved))}`;
        if (statsEl) {
          statsEl.innerHTML =
            `<span class="tag tag-neutral">Original: ${formatBytes(file.size)} (${img.naturalWidth}×${img.naturalHeight})</span> ` +
            `<span class="tag tag-info">Output: ${formatBytes(blob.size)} (${targetW}×${targetH})</span> ` +
            `<span class="tag ${saved >= 0 ? 'tag-good' : 'tag-warn'}">${label}</span>`;
        }
      },
      format,
      q
    );
  }

  function icHandleFile(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    currentFile = file;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        currentImg = img;
        icProcess();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function icDownload() {
    if (!compressedBlob || !currentFile) return;
    const format = document.getElementById('icFormat')?.value || 'image/webp';
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/png' ? 'png' : 'webp';
    const base = currentFile.name.replace(/\.[^.]+$/, '') || 'image';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(compressedBlob);
    a.download = `${base}-optimized.${ext}`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  window.icHandleFile = icHandleFile;
  window.icProcess = icProcess;
  window.icDownload = icDownload;
})();
