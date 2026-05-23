<?php /* Page: ssl — SSL/TLS Certificate Checker */ ?>
<div id="page-ssl" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#059669,#047857);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(5,150,105,.3);">
      <i data-lucide="shield-check" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">SSL / TLS Certificate Checker</h2>
      <p class="text-sm" style="color:var(--muted);">Check cert validity, expiry, chain, cipher suite &amp; security headers</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
        <input type="text" id="sslInput" placeholder="e.g. example.com" class="search-input"
          oninput="syncDomainInput('sslInput')"
          onkeydown="if(event.key==='Enter')runSslCheck()">
      </div>
      <button onclick="runSslCheck()" id="sslBtn" class="btn-primary">
        <i data-lucide="shield" class="icon"></i> Check SSL
      </button>
    </div>
  </div>

  <div id="sslResult" style="display:none;"></div>
</div>
