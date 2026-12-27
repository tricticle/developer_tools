/* Photo Color Palette Extractor (Client-Side Quantized Canvas Sampling) */
(function () {
  'use strict';

  let lastPalette = [];

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function peHandleFile(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => peExtract(img, ev.target.result);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function peExtract(img, dataUrl) {
    const prev = document.getElementById('pePreviewImg');
    if (prev && dataUrl) {
      prev.src = dataUrl;
      prev.style.display = 'block';
    }

    const sampleSize = 120;
    const canvas = document.createElement('canvas');
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    canvas.width = ratio >= 1 ? sampleSize : Math.max(1, Math.round(sampleSize * ratio));
    canvas.height = ratio >= 1 ? Math.max(1, Math.round(sampleSize / ratio)) : sampleSize;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const buckets = new Map();
    const step = 24; // color quantization bucket size

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = `${Math.floor(r / step)},${Math.floor(g / step)},${Math.floor(b / step)}`;
      const entry = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
      entry.r += r;
      entry.g += g;
      entry.b += b;
      entry.count++;
      buckets.set(key, entry);
    }

    const sorted = Array.from(buckets.values())
      .map(e => ({ r: e.r / e.count, g: e.g / e.count, b: e.b / e.count, count: e.count }))
      .sort((a, b) => b.count - a.count);

    // Pick up to 8 visually distinct dominant colors
    const picked = [];
    for (const c of sorted) {
      if (picked.length >= 8) break;
      const tooClose = picked.some(p => {
        const dr = p.r - c.r;
        const dg = p.g - c.g;
        const db = p.b - c.b;
        return Math.sqrt(dr * dr + dg * dg + db * db) < 42;
      });
      if (!tooClose) picked.push(c);
    }

    const total = sorted.reduce((s, c) => s + c.count, 0) || 1;
    lastPalette = picked.map(c => {
      const r = Math.round(c.r), g = Math.round(c.g), b = Math.round(c.b);
      return {
        hex: rgbToHex(r, g, b),
        rgb: `rgb(${r}, ${g}, ${b})`,
        pct: ((c.count / total) * 100).toFixed(1)
      };
    });

    peRender();
  }

  function peRender() {
    const grid = document.getElementById('peSwatches');
    const cssOut = document.getElementById('peCssOut');
    if (grid) {
      grid.innerHTML = lastPalette
        .map(
          c => `<button type="button" onclick="peCopyHex('${c.hex}')" class="stat-card" style="text-align:left;cursor:pointer;padding:10px;display:flex;flex-direction:column;gap:8px;">
            <div style="width:100%;height:64px;background:${c.hex};border:1px solid var(--color-rule);"></div>
            <div>
              <div class="mono font-semibold text-sm">${c.hex}</div>
              <div class="mono text-xs" style="color:var(--muted);">${c.rgb} · ${c.pct}%</div>
            </div>
          </button>`
        )
        .join('');
    }
    if (cssOut) {
      cssOut.value = `:root {\n${lastPalette.map((c, i) => `  --palette-${i + 1}: ${c.hex};`).join('\n')}\n}`;
    }
  }

  function peCopyHex(hex) {
    navigator.clipboard.writeText(hex).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast(`Copied ${hex}`);
    });
  }

  function peCopyCss() {
    const val = document.getElementById('peCssOut')?.value || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('CSS palette variables copied');
    });
  }

  window.peHandleFile = peHandleFile;
  window.peCopyHex = peCopyHex;
  window.peCopyCss = peCopyCss;
})();
