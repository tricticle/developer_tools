<?php /* Page: jwt — JWT Decoder */ ?>
<div id="page-jwt" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#7c3aed,#6d28d9);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(124,58,237,.3);">
      <i data-lucide="key-round" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">JWT Decoder &amp; Inspector</h2>
      <p class="text-sm" style="color:var(--muted);">Decode header, payload, check expiry &amp; claims — nothing sent to server</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-2 block">Paste JWT Token</label>
    <textarea id="jwtInput" rows="4" oninput="jwtDecode()" placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:12px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;word-break:break-all;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
    <div class="flex gap-2 mt-3">
      <button class="btn-primary" onclick="jwtDecode()">
        <i data-lucide="unlock" class="icon"></i> Decode
      </button>
      <button class="btn-secondary" onclick="jwtClear()">
        <i data-lucide="trash-2" style="width:13px;height:13px;"></i> Clear
      </button>
    </div>
  </div>

  <div id="jwtResult" style="display:none;"></div>
</div>
