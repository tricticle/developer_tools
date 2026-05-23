<?php /* Page: hash — Hash Generator */ ?>
<div id="page-hash" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#dc2626,#b91c1c);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(220,38,38,.3);">
      <i data-lucide="lock" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Hash Generator</h2>
      <p class="text-sm" style="color:var(--muted);">MD5, SHA-1, SHA-256, SHA-512, SHA-3 — compute &amp; compare hashes client-side</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-2 block">Input Text</label>
    <textarea id="hashInput" rows="5" oninput="hashCompute()" placeholder="Type or paste text to hash…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;transition:border-color .2s;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>

    <div class="flex flex-wrap gap-2 mt-3 mb-1">
      <label class="stat-label self-center">HMAC key (optional):</label>
      <input id="hmacKey" type="text" placeholder="Secret key" oninput="hashCompute()"
        style="flex:1;min-width:160px;font-family:'DM Sans',sans-serif;font-size:13px;border:2px solid var(--border);border-radius:10px;padding:8px 12px;outline:none;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
    </div>

    <div class="flex flex-wrap gap-2 mt-3">
      <?php foreach(['MD5','SHA1','SHA256','SHA512','SHA3'] as $alg): ?>
      <button class="tab-btn" id="hashAlg_<?=$alg?>" onclick="hashToggleAlg('<?=$alg?>')"><?=$alg?></button>
      <?php endforeach; ?>
      <button class="btn-secondary ml-auto" onclick="hashClear()" style="min-height:36px;padding:0 14px;font-size:12px;">
        <i data-lucide="trash-2" style="width:13px;height:13px;"></i> Clear
      </button>
    </div>
  </div>

  <!-- Compare mode -->
  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-2 block">Compare Hash (optional)</label>
    <div class="flex gap-2">
      <input id="hashCompare" type="text" placeholder="Paste a hash to verify…" oninput="hashVerify()"
        style="flex:1;font-family:'DM Mono',monospace;font-size:13px;border:2px solid var(--border);border-radius:10px;padding:10px 14px;outline:none;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
    </div>
    <div id="hashVerifyResult" style="display:none;margin-top:10px;"></div>
  </div>

  <div id="hashResults" style="display:none;"></div>
</div>
