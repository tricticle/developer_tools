/* Images to PDF Builder (Pure Client-Side PDF 1.4 Generator) */
(function () {
  'use strict';

  let imgList = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function i2pHandleFiles(inputEl) {
    const files = Array.from(inputEl?.files || []).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    let remaining = files.length;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          imgList.push({
            id: Date.now() + Math.random(),
            name: file.name,
            size: file.size,
            w: img.naturalWidth,
            h: img.naturalHeight,
            dataUrl: ev.target.result,
            img
          });
          if (--remaining === 0) i2pRenderList();
        };
        img.onerror = () => { if (--remaining === 0) i2pRenderList(); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    if (inputEl) inputEl.value = '';
  }

  function i2pMove(idx, dir) {
    const next = idx + dir;
    if (next < 0 || next >= imgList.length) return;
    const tmp = imgList[idx];
    imgList[idx] = imgList[next];
    imgList[next] = tmp;
    i2pRenderList();
  }

  function i2pRemove(idx) {
    imgList.splice(idx, 1);
    i2pRenderList();
  }

  function i2pClear() {
    imgList = [];
    i2pRenderList();
  }

  function i2pRenderList() {
    const wrap = document.getElementById('i2pList');
    const btn = document.getElementById('i2pExportBtn');
    const stat = document.getElementById('i2pCount');
    if (stat) stat.textContent = `${imgList.length} page${imgList.length === 1 ? '' : 's'} queued`;
    if (btn) btn.disabled = imgList.length === 0;
    if (!wrap) return;

    if (!imgList.length) {
      wrap.innerHTML = '<div class="tag tag-neutral">Add JPG, PNG, or WebP images above to build your PDF.</div>';
      return;
    }

    wrap.innerHTML = imgList
      .map(
        (it, i) => `<div class="cb-kv-row" style="align-items:center;gap:12px;">
          <img src="${it.dataUrl}" alt="${esc(it.name)}" style="width:52px;height:52px;object-fit:cover;border:1px solid var(--color-rule);flex-shrink:0;">
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium truncate">${i + 1}. ${esc(it.name)}</div>
            <div class="text-xs mono" style="color:var(--muted);">${it.w}×${it.h} px · ${(it.size / 1024).toFixed(1)} KB</div>
          </div>
          <div class="flex gap-1 flex-shrink-0">
            <button type="button" class="cb-mini-btn" onclick="i2pMove(${i}, -1)" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
            <button type="button" class="cb-mini-btn" onclick="i2pMove(${i}, 1)" ${i === imgList.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
            <button type="button" class="cb-mini-btn" onclick="i2pRemove(${i})" aria-label="Remove">×</button>
          </div>
        </div>`
      )
      .join('');
  }

  function dataUrlToBytes(dataUrl) {
    const b64 = dataUrl.split(',')[1] || '';
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function imgToJpegBytes(img, quality) {
    const canvas = document.createElement('canvas');
    // Cap absurdly huge images slightly to keep PDF responsive in memory
    const maxDim = 2600;
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (w > maxDim || h > maxDim) {
      const s = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * s);
      h = Math.round(h * s);
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return { bytes: dataUrlToBytes(canvas.toDataURL('image/jpeg', quality)), w, h };
  }

  function buildPdf(pages, pageSize, orientation, marginPt) {
    // Concatenate binary chunks safely for PDF 1.4
    const enc = new TextEncoder();
    const chunks = [];
    let offset = 0;
    const pushStr = s => {
      const b = enc.encode(s);
      chunks.push(b);
      offset += b.length;
    };
    const pushBytes = b => {
      chunks.push(b);
      offset += b.length;
    };

    const offsets = [0]; // obj 0 placeholder
    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    // Obj 1: Catalog, Obj 2: Pages
    const pageObjIds = [];
    let nextId = 3;
    const pageEntries = pages.map(p => {
      const imgId = nextId++;
      const contentId = nextId++;
      const pageId = nextId++;
      pageObjIds.push(pageId);
      return { ...p, imgId, contentId, pageId };
    });

    offsets[1] = offset;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets[2] = offset;
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`);

    pageEntries.forEach((pe, idx) => {
      const imgName = `/Im${idx + 1}`;
      let pw = pe.w * 0.75; // px -> pt (96dpi -> 72dpi)
      let ph = pe.h * 0.75;

      if (pageSize === 'a4' || pageSize === 'letter') {
        const base = pageSize === 'a4' ? [595.28, 841.89] : [612, 792];
        const isLand = orientation === 'landscape' || (orientation === 'auto' && pe.w > pe.h);
        pw = isLand ? base[1] : base[0];
        ph = isLand ? base[0] : base[1];
      }

      const availW = Math.max(10, pw - marginPt * 2);
      const availH = Math.max(10, ph - marginPt * 2);
      const scale = Math.min(availW / pe.w, availH / pe.h);
      const drawW = pe.w * scale;
      const drawH = pe.h * scale;
      const drawX = (pw - drawW) / 2;
      const drawY = (ph - drawH) / 2;

      offsets[pe.imgId] = offset;
      pushStr(`${pe.imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pe.w} /Height ${pe.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pe.bytes.length} >>\nstream\n`);
      pushBytes(pe.bytes);
      pushStr('\nendstream\nendobj\n');

      const streamStr = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm\n${imgName} Do\nQ\n`;
      const streamBytes = enc.encode(streamStr);
      offsets[pe.contentId] = offset;
      pushStr(`${pe.contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
      pushBytes(streamBytes);
      pushStr('endstream\nendobj\n');

      offsets[pe.pageId] = offset;
      pushStr(`${pe.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << ${imgName} ${pe.imgId} 0 R >> >> /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Contents ${pe.contentId} 0 R >>\nendobj\n`);
    });

    const xrefOffset = offset;
    pushStr(`xref\n0 ${offsets.length}\n`);
    pushStr('0000000000 65535 f \n');
    for (let i = 1; i < offsets.length; i++) {
      pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

    return new Blob(chunks, { type: 'application/pdf' });
  }

  function i2pExport() {
    if (!imgList.length) return;
    const pageSize = document.getElementById('i2pPageSize')?.value || 'a4';
    const orientation = document.getElementById('i2pOrientation')?.value || 'auto';
    const marginPt = Math.max(0, Math.min(72, parseFloat(document.getElementById('i2pMargin')?.value || '24') || 0));
    const quality = Math.max(0.4, Math.min(0.98, (parseInt(document.getElementById('i2pQuality')?.value || '85', 10) || 85) / 100));

    const pages = imgList.map(it => imgToJpegBytes(it.img, quality));
    const pdfBlob = buildPdf(pages, pageSize, orientation, marginPt);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(pdfBlob);
    a.download = `images-${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    if (typeof showNotifToast === 'function') showNotifToast(`Exported ${pages.length}-page PDF (${(pdfBlob.size / 1024).toFixed(0)} KB)`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const drop = document.getElementById('i2pDropZone');
    if (drop) {
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.style.borderColor = 'var(--color-accent)'; });
      drop.addEventListener('dragleave', () => { drop.style.borderColor = 'var(--color-rule-2)'; });
      drop.addEventListener('drop', e => {
        e.preventDefault();
        drop.style.borderColor = 'var(--color-rule-2)';
        i2pHandleFiles({ files: e.dataTransfer?.files });
      });
    }
    i2pRenderList();
  });

  window.i2pHandleFiles = i2pHandleFiles;
  window.i2pMove = i2pMove;
  window.i2pRemove = i2pRemove;
  window.i2pClear = i2pClear;
  window.i2pExport = i2pExport;
})();
