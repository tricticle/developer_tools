<?php /* Page: pagespeed — Page Speed & Core Web Vitals */ ?>
<div id="page-pagespeed" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#10b981,#14b8a6);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(16,185,129,.3);">
      <i data-lucide="gauge" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Page Speed &amp; Core Web Vitals</h2>
      <p class="text-sm" style="color:var(--muted);">Analyze LCP, CLS, FID/INP, TTFB via Google PageSpeed Insights · mobile + desktop</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-col sm:flex-row gap-3 mb-3">
      <div class="relative flex-1">
        <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
        <input type="text" id="psUrl" placeholder="https://example.com" class="search-input"
          onkeydown="if(event.key==='Enter')runPageSpeed()">
      </div>
      <button onclick="runPageSpeed()" id="psBtn" class="btn-primary">
        <i data-lucide="zap" class="icon"></i> Analyze
      </button>
    </div>
    <div class="flex gap-3">
      <button class="tab-btn active" id="psStrategyMobile" onclick="psSetStrategy('mobile')">
        <i data-lucide="smartphone" style="width:12px;height:12px;"></i> Mobile
      </button>
      <button class="tab-btn" id="psStrategyDesktop" onclick="psSetStrategy('desktop')">
        <i data-lucide="monitor" style="width:12px;height:12px;"></i> Desktop
      </button>
    </div>
  </div>

  <div id="psResult" style="display:none;"></div>
</div>
