/* Border Radius & Clip-Path CSS Generator (Client-Side) */
(function () {
  'use strict';

  let brMode = 'radius';
  let activeClip = 'hexagon';

  const CLIP_PRESETS = {
    hexagon: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
    chamfer: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)',
    ticket: 'polygon(0 0, 100% 0, 100% 38%, 94% 50%, 100% 62%, 100% 100%, 0 100%, 0 62%, 6% 50%, 0 38%)',
    triangle: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    arrow: 'polygon(0% 25%, 65% 25%, 65% 0%, 100% 50%, 65% 100%, 65% 75%, 0% 75%)',
    diamond: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
    circle: 'circle(48% at 50% 50%)'
  };

  function brSetMode(mode) {
    brMode = mode === 'clip' ? 'clip' : 'radius';
    document.querySelectorAll('[data-br-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.brMode === brMode);
    });
    const rPanel = document.getElementById('brRadiusControls');
    const cPanel = document.getElementById('brClipControls');
    if (rPanel) rPanel.style.display = brMode === 'radius' ? '' : 'none';
    if (cPanel) cPanel.style.display = brMode === 'clip' ? '' : 'none';
    brUpdate();
  }

  function brSetClip(name) {
    if (!CLIP_PRESETS[name]) return;
    activeClip = name;
    document.querySelectorAll('[data-clip-preset]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.clipPreset === name);
    });
    brUpdate();
  }

  function brUpdate(changedId) {
    const preview = document.getElementById('brPreview');
    const cssOut = document.getElementById('brOutput');
    if (!preview || !cssOut) return;

    if (brMode === 'clip') {
      const val = CLIP_PRESETS[activeClip] || CLIP_PRESETS.hexagon;
      preview.style.borderRadius = '0px';
      preview.style.clipPath = val;
      cssOut.value = `clip-path: ${val};`;
      return;
    }

    const link = document.getElementById('brLinkCorners')?.checked;
    const ids = ['brTL', 'brTR', 'brBR', 'brBL'];
    if (link && changedId) {
      const srcVal = document.getElementById(changedId)?.value || '0';
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = srcVal;
      });
    }

    const vals = ids.map(id => {
      const v = Math.max(0, Math.min(120, parseInt(document.getElementById(id)?.value || '0', 10) || 0));
      const lbl = document.getElementById(id + 'Val');
      if (lbl) lbl.textContent = `${v}px`;
      return v;
    });

    const [tl, tr, br, bl] = vals;
    const shortVal = tl === tr && tr === br && br === bl ? `${tl}px` : `${tl}px ${tr}px ${br}px ${bl}px`;
    preview.style.clipPath = 'none';
    preview.style.borderRadius = shortVal;
    cssOut.value = `border-radius: ${shortVal};`;
  }

  function brCopy() {
    const val = document.getElementById('brOutput')?.value || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('CSS copied');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => brUpdate());
  } else {
    brUpdate();
  }

  window.brSetMode = brSetMode;
  window.brSetClip = brSetClip;
  window.brUpdate = brUpdate;
  window.brCopy = brCopy;
})();
