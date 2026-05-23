<?php /* Page: jsonconvert — JSON ↔ YAML ↔ TOML */ ?>
<div id="page-jsonconvert" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ec4899,#db2777);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(236,72,153,.3);">
      <i data-lucide="shuffle" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">JSON ↔ YAML ↔ TOML Converter</h2>
      <p class="text-sm" style="color:var(--muted);">Convert between formats, pretty-print, minify &amp; validate</p>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js"></script>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap items-center gap-3 mb-3">
      <div>
        <label class="stat-label mb-1 block">From</label>
        <select id="jcFrom" onchange="jcConvert()"
          style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;border:2px solid var(--border);border-radius:10px;padding:8px 12px;outline:none;background:#fff;cursor:pointer;">
          <option value="json">JSON</option>
          <option value="yaml">YAML</option>
          <option value="toml">TOML</option>
        </select>
      </div>
      <div style="align-self:flex-end;padding-bottom:4px;">
        <button class="btn-secondary" onclick="jcSwapFormats()" style="min-height:36px;padding:0 12px;font-size:12px;">
          <i data-lucide="arrow-left-right" style="width:13px;height:13px;"></i>
        </button>
      </div>
      <div>
        <label class="stat-label mb-1 block">To</label>
        <select id="jcTo" onchange="jcConvert()"
          style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;border:2px solid var(--border);border-radius:10px;padding:8px 12px;outline:none;background:#fff;cursor:pointer;">
          <option value="yaml">YAML</option>
          <option value="json">JSON</option>
          <option value="toml">TOML</option>
        </select>
      </div>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;align-self:flex-end;padding-bottom:6px;">
        <input type="checkbox" id="jcMinify" onchange="jcConvert()" style="width:14px;height:14px;"> Minify
      </label>
    </div>

    <textarea id="jcInput" rows="10" oninput="jcConvert()" placeholder="Paste JSON, YAML, or TOML here…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
  </div>

  <div class="glass-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-2">
      <label class="stat-label">Output</label>
      <button class="btn-secondary" id="jcCopyBtn" onclick="jcCopy()" style="min-height:32px;padding:0 12px;font-size:12px;">
        <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy
      </button>
    </div>
    <textarea id="jcOutput" rows="10" readonly
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;background:var(--surface);"></textarea>
    <div id="jcError" style="display:none;margin-top:8px;color:var(--danger);font-size:13px;font-weight:600;"></div>
  </div>
</div>
