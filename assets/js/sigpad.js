/* Digital Signature Pad (Client-Side Canvas PNG Export) */
(function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let drawing = false;
  let lastX = 0;
  let lastY = 0;
  let hasInk = false;

  function init() {
    canvas = document.getElementById('sigCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const getPos = e => {
      const rect = canvas.getBoundingClientRect();
      const src = e.touches ? e.touches[0] : e;
      return {
        x: (src.clientX - rect.left) * (canvas.width / rect.width),
        y: (src.clientY - rect.top) * (canvas.height / rect.height)
      };
    };

    const start = e => {
      drawing = true;
      const p = getPos(e);
      lastX = p.x;
      lastY = p.y;
      if (e.cancelable) e.preventDefault();
    };
    const move = e => {
      if (!drawing || !ctx) return;
      const p = getPos(e);
      ctx.strokeStyle = document.getElementById('sigColor')?.value || '#0F172A';
      ctx.lineWidth = parseFloat(document.getElementById('sigWidth')?.value || '3') || 3;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x;
      lastY = p.y;
      hasInk = true;
      if (e.cancelable) e.preventDefault();
    };
    const end = () => { drawing = false; };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  }

  function sigClear() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasInk = false;
  }

  function sigDownload(withBg) {
    if (!canvas || !hasInk) {
      if (typeof showNotifToast === 'function') showNotifToast('Draw a signature first');
      return;
    }
    const exp = document.createElement('canvas');
    exp.width = canvas.width;
    exp.height = canvas.height;
    const ectx = exp.getContext('2d');
    if (withBg) {
      ectx.fillStyle = '#FFFFFF';
      ectx.fillRect(0, 0, exp.width, exp.height);
    }
    ectx.drawImage(canvas, 0, 0);
    exp.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = withBg ? 'signature-white.png' : 'signature-transparent.png';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }, 'image/png');
  }

  document.addEventListener('DOMContentLoaded', init);

  window.sigClear = sigClear;
  window.sigDownload = sigDownload;
})();
