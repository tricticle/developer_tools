/* Social Banner & OG Card Maker (Client-Side Canvas Renderer) */
(function () {
  'use strict';

  const THEMES = {
    cobalt:   { bg: '#0E1B3D', panel: '#16285A', ink: '#FFFFFF', sub: '#C7D7FE', defaultAccent: '#4C7DFF' },
    paper:    { bg: '#F4F6FA', panel: '#FFFFFF', ink: '#0F172A', sub: '#475569', defaultAccent: '#1F4BFF' },
    graphite: { bg: '#11151C', panel: '#1A202B', ink: '#F8FAFC', sub: '#CBD5E1', defaultAccent: '#38BDF8' },
    emerald:  { bg: '#062C22', panel: '#0B3E31', ink: '#FFFFFF', sub: '#A7F3D0', defaultAccent: '#34D399' }
  };

  function wrapLines(ctx, text, maxW, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length >= maxLines - 1) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    return lines;
  }

  function omRender() {
    const canvas = document.getElementById('omCanvas');
    if (!canvas) return;
    const size = (document.getElementById('omSize')?.value || '1200x630').split('x').map(Number);
    const W = size[0] || 1200;
    const H = size[1] || 630;
    canvas.width = W;
    canvas.height = H;

    const themeKey = document.getElementById('omTheme')?.value || 'cobalt';
    const th = THEMES[themeKey] || THEMES.cobalt;
    const accent = document.getElementById('omAccent')?.value || th.defaultAccent;
    const badge = (document.getElementById('omBadge')?.value || '').trim();
    const title = (document.getElementById('omTitle')?.value || 'Your Headline Goes Here').trim();
    const sub = (document.getElementById('omSub')?.value || '').trim();
    const footer = (document.getElementById('omFooter')?.value || '').trim();

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric grid lines
    ctx.strokeStyle = themeKey === 'paper' ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    const step = 60;
    for (let x = step; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = step; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Crisp Cobalt accent bar on left + framed card
    const pad = Math.round(W * 0.06);
    ctx.fillStyle = th.panel;
    ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);
    ctx.fillStyle = accent;
    ctx.fillRect(pad, pad, 12, H - pad * 2);

    const tx = pad + 56;
    const maxTextW = W - pad * 2 - 112;
    let cy = pad + 78;

    // Optional badge
    if (badge) {
      ctx.font = `700 ${Math.round(H * 0.032)}px "IBM Plex Sans", system-ui, sans-serif`;
      const bw = ctx.measureText(badge.toUpperCase()).width + 32;
      const bh = Math.round(H * 0.064);
      ctx.fillStyle = accent;
      ctx.fillRect(tx, cy - bh * 0.72, bw, bh);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(badge.toUpperCase(), tx + 16, cy - bh * 0.04);
      cy += Math.round(H * 0.13);
    } else {
      cy += 36;
    }

    // Headline
    const titleSize = Math.round(Math.min(W * 0.058, H * 0.105));
    ctx.font = `700 ${titleSize}px "Familjen Grotesk", "IBM Plex Sans", system-ui, sans-serif`;
    ctx.fillStyle = th.ink;
    const titleLines = wrapLines(ctx, title, maxTextW, 3);
    titleLines.forEach(line => {
      ctx.fillText(line, tx, cy);
      cy += Math.round(titleSize * 1.15);
    });

    // Subtitle
    if (sub) {
      cy += 12;
      const subSize = Math.round(Math.min(W * 0.024, H * 0.044));
      ctx.font = `400 ${subSize}px "IBM Plex Sans", system-ui, sans-serif`;
      ctx.fillStyle = th.sub;
      const subLines = wrapLines(ctx, sub, maxTextW, 2);
      subLines.forEach(line => {
        ctx.fillText(line, tx, cy);
        cy += Math.round(subSize * 1.4);
      });
    }

    // Footer domain / author
    if (footer) {
      ctx.font = `600 ${Math.round(H * 0.034)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = accent;
      ctx.fillText(footer, tx, H - pad - 44);
    }
  }

  function omDownload() {
    const canvas = document.getElementById('omCanvas');
    if (!canvas) return;
    canvas.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `social-card-${canvas.width}x${canvas.height}.png`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
    }, 'image/png');
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('omCanvas')) omRender();
  });

  window.omRender = omRender;
  window.omDownload = omDownload;
})();
