/* SVG Optimizer & CSS Data-URI Converter (Client-Side) */
(function () {
  'use strict';

  function utf8Bytes(str) {
    return new TextEncoder().encode(str).length;
  }

  function optimizeSvg(raw, opts) {
    let out = String(raw || '').trim();
    if (!out) return '';

    if (opts.stripXml) {
      out = out.replace(/<\?xml[\s\S]*?\?>/gi, '').replace(/<!DOCTYPE[\s\S]*?>/gi, '');
    }
    if (opts.stripComments) {
      out = out.replace(/<!--[\s\S]*?-->/g, '');
    }
    if (opts.stripMetadata) {
      out = out.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
      out = out.replace(/<title[\s\S]*?<\/title>/gi, '');
      out = out.replace(/<desc[\s\S]*?<\/desc>/gi, '');
    }
    if (opts.stripEditorAttrs) {
      out = out.replace(/\s+(?:data-name|inkscape:[a-z-]+|sodipodi:[a-z-]+|xmlns:inkscape|xmlns:sodipodi|xmlns:dc|xmlns:cc|xmlns:rdf|xml:space)="[^"]*"/gi, '');
      out = out.replace(/\s+sketch:[a-z-]+="[^"]*"/gi, '');
    }
    if (opts.collapseSpace) {
      out = out.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').replace(/\s+\/>/g, '/>').trim();
    }
    return out;
  }

  function svgToCssUri(svg) {
    const encoded = svg
      .replace(/"/g, "'")
      .replace(/%/g, '%25')
      .replace(/#/g, '%23')
      .replace(/</g, '%3C')
      .replace(/>/g, '%3E')
      .replace(/\s+/g, ' ');
    return `url("data:image/svg+xml,${encoded}")`;
  }

  function svgToBase64Uri(svg) {
    const bytes = new TextEncoder().encode(svg);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return `data:image/svg+xml;base64,${btoa(bin)}`;
  }

  function svgRun() {
    const raw = (document.getElementById('svgInput')?.value || '').trim();
    const outEl = document.getElementById('svgOutput');
    const cssEl = document.getElementById('svgCssOut');
    const b64El = document.getElementById('svgB64Out');
    const statsEl = document.getElementById('svgStats');
    const imgEl = document.getElementById('svgPreviewImg');
    if (!outEl) return;

    if (!raw) {
      outEl.value = '';
      if (cssEl) cssEl.value = '';
      if (b64El) b64El.value = '';
      if (statsEl) statsEl.innerHTML = '';
      if (imgEl) imgEl.removeAttribute('src');
      return;
    }

    const opts = {
      stripXml: document.getElementById('svgStripXml')?.checked !== false,
      stripComments: document.getElementById('svgStripComments')?.checked !== false,
      stripMetadata: document.getElementById('svgStripMeta')?.checked !== false,
      stripEditorAttrs: document.getElementById('svgStripEditor')?.checked !== false,
      collapseSpace: document.getElementById('svgCollapse')?.checked !== false
    };

    const opt = optimizeSvg(raw, opts);
    outEl.value = opt;

    const origSize = utf8Bytes(raw);
    const optSize = utf8Bytes(opt);
    const saved = Math.max(0, origSize - optSize);
    const pct = origSize > 0 ? Math.round((saved / origSize) * 100) : 0;

    if (statsEl) {
      statsEl.innerHTML =
        `<span class="tag tag-neutral">Original: ${origSize} B</span> ` +
        `<span class="tag tag-info">Optimized: ${optSize} B</span> ` +
        `<span class="tag ${pct > 0 ? 'tag-good' : 'tag-neutral'}">Saved: ${saved} B (${pct}%)</span>`;
    }

    if (/<svg[\s>]/i.test(opt)) {
      const b64 = svgToBase64Uri(opt);
      if (cssEl) cssEl.value = `background-image: ${svgToCssUri(opt)};`;
      if (b64El) b64El.value = b64;
      // Sandboxed preview via <img> data URI avoids executing untrusted SVG script
      if (imgEl) imgEl.src = b64;
    } else {
      if (cssEl) cssEl.value = '';
      if (b64El) b64El.value = '';
      if (imgEl) imgEl.removeAttribute('src');
    }
  }

  function svgCopy(id) {
    const val = document.getElementById(id)?.value || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('Copied to clipboard');
    });
  }

  function svgLoadSample() {
    const el = document.getElementById('svgInput');
    if (!el) return;
    el.value = `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Sample icon -->\n<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" data-name="sample">\n  <title>Shield</title>\n  <path d="M32 6 L54 14 V32 C54 46 44 54 32 58 C20 54 10 46 10 32 V14 Z" fill="#1F4BFF" />\n  <path d="M24 32 L30 38 L42 25" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />\n</svg>`;
    svgRun();
  }

  window.svgRun = svgRun;
  window.svgCopy = svgCopy;
  window.svgLoadSample = svgLoadSample;
})();
