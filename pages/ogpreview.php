<?php /* Page: ogpreview — OG Image / Meta Card Preview */ ?>
<div id="page-ogpreview" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#3b5bdb,#6366f1);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(59,91,219,.3);">
      <i data-lucide="image" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">OG Image &amp; Meta Card Preview</h2>
      <p class="text-sm" style="color:var(--muted);">Preview how any URL looks on Twitter/X, Facebook &amp; LinkedIn</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
        <input type="text" id="ogUrl" placeholder="https://example.com" class="search-input"
          onkeydown="if(event.key==='Enter')runOgPreview()">
      </div>
      <button onclick="runOgPreview()" id="ogBtn" class="btn-primary">
        <i data-lucide="eye" class="icon"></i> Preview
      </button>
    </div>
  </div>

  <div id="ogResult" style="display:none;"></div>
</div>
