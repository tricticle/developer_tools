<?php /* Page: urlencode — URL Encoder/Decoder */ ?>
<div id="page-urlencode" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#3b5bdb,#2563eb);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(59,91,219,.3);">
      <i data-lucide="link" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">URL Encoder / Decoder</h2>
      <p class="text-sm" style="color:var(--muted);">Percent-encode, decode, parse query strings &amp; build URLs from parts</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap gap-2 mb-3">
      <button class="tab-btn active" id="urlModeEncode" onclick="urlSetMode('encode')">Encode</button>
      <button class="tab-btn" id="urlModeDecode" onclick="urlSetMode('decode')">Decode</button>
      <button class="tab-btn" id="urlModeParse" onclick="urlSetMode('parse')">Parse URL</button>
    </div>
    <textarea id="urlInput" rows="4" oninput="urlApply()" placeholder="Type or paste a URL or text…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
  </div>

  <div class="glass-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-2">
      <label class="stat-label">Output</label>
      <div class="flex gap-2">
        <button class="btn-secondary" onclick="urlSwap()" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="arrow-up-down" style="width:12px;height:12px;"></i> Swap
        </button>
        <button class="btn-secondary" id="urlCopyBtn" onclick="urlCopy()" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy
        </button>
      </div>
    </div>
    <div id="urlOutput"></div>
  </div>
</div>
