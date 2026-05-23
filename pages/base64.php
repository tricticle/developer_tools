<?php /* Page: base64 — Base64 Encoder/Decoder */ ?>
<div id="page-base64" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(245,158,11,.3);">
      <i data-lucide="binary" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Base64 Encoder / Decoder</h2>
      <p class="text-sm" style="color:var(--muted);">Text, URLs, and file-to-base64 — URL-safe &amp; standard variants</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap gap-2 mb-3">
      <button class="tab-btn active" id="b64ModeEncode" onclick="b64SetMode('encode')">Encode</button>
      <button class="tab-btn" id="b64ModeDecode" onclick="b64SetMode('decode')">Decode</button>
      <label class="tab-btn" style="cursor:pointer;" title="Encode a file to Base64">
        <i data-lucide="upload" style="width:13px;height:13px;"></i> File
        <input type="file" id="b64FileInput" onchange="b64HandleFile()" style="display:none;">
      </label>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);margin-left:4px;cursor:pointer;">
        <input type="checkbox" id="b64UrlSafe" onchange="b64Apply()" style="width:14px;height:14px;"> URL-safe
      </label>
    </div>

    <textarea id="b64Input" rows="6" oninput="b64Apply()" placeholder="Type or paste text here…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
  </div>

  <div class="glass-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-2">
      <label class="stat-label">Output</label>
      <div class="flex gap-2">
        <button class="btn-secondary" onclick="b64Swap()" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="arrow-up-down" style="width:12px;height:12px;"></i> Swap
        </button>
        <button class="btn-secondary" id="b64CopyBtn" onclick="b64Copy()" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy
        </button>
      </div>
    </div>
    <textarea id="b64Output" rows="6" readonly placeholder="Output appears here…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;background:var(--surface);"></textarea>
    <div id="b64Error" style="display:none;margin-top:8px;color:var(--danger);font-size:13px;font-weight:600;"></div>
  </div>
</div>
