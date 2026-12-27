/* Code 128-B & EAN-13 Barcode Generator (Pure Client-Side SVG/PNG) */
(function () {
  'use strict';

  // Standard Code 128 patterns (values 0..106)
  const C128 = [
    '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
    '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
    '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
    '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
    '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
    '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
    '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
    '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
    '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
    '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
    '114131','311141','411131','211412','211214','211232','2331112'
  ];

  // EAN-13 parity & digit encodings
  const EAN_L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
  const EAN_G = ['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'];
  const EAN_R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
  const EAN_PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];

  let lastSvg = '';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function encodeCode128(text) {
    const startCode = 104; // Code B
    let checksum = startCode;
    const codes = [startCode];
    for (let i = 0; i < text.length; i++) {
      const cc = text.charCodeAt(i);
      const val = cc >= 32 && cc <= 126 ? cc - 32 : 0;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop

    let bits = '';
    for (const c of codes) {
      const pat = C128[c];
      for (let i = 0; i < pat.length; i++) {
        bits += (i % 2 === 0 ? '1' : '0').repeat(Number(pat[i]));
      }
    }
    return bits;
  }

  function encodeEan13(rawDigits) {
    let d = rawDigits.replace(/\D/g, '');
    if (d.length < 12) return { error: 'EAN-13 requires 12 or 13 digits.' };
    d = d.slice(0, 12);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(d[i]) * (i % 2 === 0 ? 1 : 3);
    const check = (10 - (sum % 10)) % 10;
    const full = d + String(check);
    const parity = EAN_PARITY[Number(full[0])];
    let bits = '101';
    for (let i = 1; i <= 6; i++) {
      const dig = Number(full[i]);
      bits += parity[i - 1] === 'L' ? EAN_L[dig] : EAN_G[dig];
    }
    bits += '01010';
    for (let i = 7; i <= 12; i++) bits += EAN_R[Number(full[i])];
    bits += '101';
    return { bits, label: full };
  }

  function bcGenerate() {
    const val = (document.getElementById('bcInput')?.value || '').trim();
    const type = document.getElementById('bcType')?.value || 'code128';
    const showText = document.getElementById('bcShowText')?.checked !== false;
    const barW = Math.max(1, Math.min(5, parseInt(document.getElementById('bcWidth')?.value || '2', 10) || 2));
    const barH = Math.max(40, Math.min(180, parseInt(document.getElementById('bcHeight')?.value || '88', 10) || 88));
    const wrap = document.getElementById('bcPreview');
    const errEl = document.getElementById('bcStatus');
    if (!wrap) return;

    if (!val) {
      wrap.innerHTML = '';
      if (errEl) errEl.textContent = 'Enter text or digits to generate a barcode.';
      lastSvg = '';
      return;
    }

    let bits = '';
    let label = val;
    if (type === 'ean13') {
      const r = encodeEan13(val);
      if (r.error) {
        wrap.innerHTML = '';
        if (errEl) errEl.innerHTML = `<span class="tag tag-warn">${esc(r.error)}</span>`;
        lastSvg = '';
        return;
      }
      bits = r.bits;
      label = r.label;
    } else {
      bits = encodeCode128(val);
    }

    const quiet = 12 * barW;
    const svgW = bits.length * barW + quiet * 2;
    const textPad = showText ? 22 : 8;
    const svgH = barH + 16 + textPad;

    let rects = '';
    let runStart = -1;
    for (let i = 0; i <= bits.length; i++) {
      if (bits[i] === '1' && runStart === -1) {
        runStart = i;
      } else if (bits[i] !== '1' && runStart !== -1) {
        rects += `<rect x="${quiet + runStart * barW}" y="8" width="${(i - runStart) * barW}" height="${barH}" fill="#0F172A"/>`;
        runStart = -1;
      }
    }

    const textEl = showText
      ? `<text x="${svgW / 2}" y="${barH + 26}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="14" fill="#0F172A">${esc(label)}</text>`
      : '';

    lastSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}"><rect width="100%" height="100%" fill="#FFFFFF"/>${rects}${textEl}</svg>`;
    const dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lastSvg);
    wrap.innerHTML = `<img src="${dataUri}" alt="Barcode preview" style="max-width:100%;height:auto;border:1px solid var(--color-rule);">`;
    if (errEl) errEl.innerHTML = `<span class="tag tag-good">Generated ${type.toUpperCase()} barcode (${esc(label)})</span>`;
  }

  function bcDownloadSvg() {
    if (!lastSvg) return;
    const blob = new Blob([lastSvg], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'barcode.svg';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function bcDownloadPng() {
    if (!lastSvg) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'barcode.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      }, 'image/png');
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lastSvg);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('bcInput')) bcGenerate();
  });

  window.bcGenerate = bcGenerate;
  window.bcDownloadSvg = bcDownloadSvg;
  window.bcDownloadPng = bcDownloadPng;
})();
