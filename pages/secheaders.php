<?php /* Page: secheaders — HTTP Security Headers */ ?>
<div id="page-secheaders" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#0ea5e9,#0284c7);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(14,165,233,.3);">
      <i data-lucide="shield-half" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">HTTP Security Headers</h2>
      <p class="text-sm" style="color:var(--muted);">Scan CSP, HSTS, X-Frame-Options, Referrer-Policy — grade A–F</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
        <input type="text" id="secHeadersInput" placeholder="https://example.com" class="search-input"
          onkeydown="if(event.key==='Enter')runSecHeaders()">
      </div>
      <button onclick="runSecHeaders()" id="secHeadersBtn" class="btn-primary">
        <i data-lucide="scan" class="icon"></i> Scan Headers
      </button>
    </div>
  </div>

  <div id="secHeadersResult" style="display:none;"></div>
</div>
