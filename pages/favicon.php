<?php /* Page: favicon — Favicon Generator */ ?>
<div id="page-favicon" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#f97316,#ea580c);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(249,115,22,.3);">
      <i data-lucide="star" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Favicon Generator</h2>
      <p class="text-sm" style="color:var(--muted);">Upload any image → get .ico, 16×16, 32×32, 48×48, 192×192, 512×512 PNGs + HTML snippet</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-3 block">Upload Source Image</label>
    <label id="faviconDropZone" style="display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px dashed var(--border);border-radius:16px;padding:40px 20px;cursor:pointer;transition:border-color .2s;background:var(--surface);"
      ondragover="faviconDragOver(event)" ondrop="faviconDrop(event)">
      <i data-lucide="upload-cloud" style="width:40px;height:40px;color:var(--muted);margin-bottom:12px;"></i>
      <span style="font-weight:600;color:var(--ink);margin-bottom:4px;">Click to upload or drag & drop</span>
      <span style="font-size:12px;color:var(--muted);">PNG, JPG, SVG, WebP — square recommended</span>
      <input type="file" id="faviconInput" accept="image/*" onchange="faviconLoad()" style="display:none;">
    </label>
  </div>

  <div id="faviconPreview" style="display:none;" class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-3 block">Source Preview</label>
    <canvas id="faviconCanvas" style="display:none;"></canvas>
    <img id="faviconSrcImg" style="max-width:200px;max-height:200px;border-radius:10px;border:2px solid var(--border);" alt="Source">
  </div>

  <div id="faviconResults" style="display:none;"></div>
</div>
