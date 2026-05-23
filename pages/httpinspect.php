<?php /* Page: httpinspect — HTTP Response & Headers Inspector */ ?>
<div id="page-httpinspect" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#0ea5e9,#38bdf8);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(14,165,233,.3);">
      <i data-lucide="activity" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">HTTP Response &amp; Headers Inspector</h2>
      <p class="text-sm" style="color:var(--muted);">Inspect status codes, headers, redirect chain &amp; response body</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-col sm:flex-row gap-3 mb-3">
      <div class="relative flex-1">
        <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
        <input type="text" id="httpUrl" placeholder="https://example.com" class="search-input"
          onkeydown="if(event.key==='Enter')runHttpInspect()">
      </div>
      <select id="httpMethod"
        style="font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;color:var(--ink);background:#fff;border:2px solid var(--border);border-radius:14px;padding:0 16px;height:50px;outline:none;cursor:pointer;min-width:100px;">
        <option>GET</option><option>HEAD</option><option>POST</option>
      </select>
      <button onclick="runHttpInspect()" id="httpBtn" class="btn-primary">
        <i data-lucide="send" class="icon"></i> Send
      </button>
    </div>
    <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;">
      <input type="checkbox" id="httpFollowRedirects" checked style="width:14px;height:14px;"> Follow redirects
    </label>
  </div>

  <div id="httpResult" style="display:none;"></div>
</div>
