<?php /* Page: csvconvert — CSV / JSON / XML Converter */ ?>
<div id="page-csvconvert" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(16,185,129,.3);">
      <i data-lucide="table" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">CSV / JSON / XML Converter</h2>
      <p class="text-sm" style="color:var(--muted);">Paste CSV → JSON or XML · Paste JSON → CSV · Smart column detection</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap items-center gap-3 mb-3">
      <div>
        <label class="stat-label mb-1 block">From</label>
        <select id="csvFrom" onchange="csvConvert()"
          style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;border:2px solid var(--border);border-radius:10px;padding:8px 12px;outline:none;background:#fff;cursor:pointer;">
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
          <option value="xml">XML</option>
        </select>
      </div>
      <div style="align-self:flex-end;padding-bottom:4px;">→</div>
      <div>
        <label class="stat-label mb-1 block">To</label>
        <select id="csvTo" onchange="csvConvert()"
          style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;border:2px solid var(--border);border-radius:10px;padding:8px 12px;outline:none;background:#fff;cursor:pointer;">
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
          <option value="xml">XML</option>
        </select>
      </div>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;align-self:flex-end;padding-bottom:6px;">
        <input type="checkbox" id="csvPretty" checked onchange="csvConvert()" style="width:14px;height:14px;"> Pretty
      </label>
    </div>

    <textarea id="csvInput" rows="10" oninput="csvConvert()" placeholder="Paste CSV, JSON array, or XML here…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
  </div>

  <div class="glass-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-2">
      <label class="stat-label">Output</label>
      <button class="btn-secondary" id="csvCopyBtn" onclick="csvCopy()" style="min-height:32px;padding:0 12px;font-size:12px;">
        <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy
      </button>
    </div>
    <textarea id="csvOutput" rows="10" readonly
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;background:var(--surface);"></textarea>
    <div id="csvError" style="display:none;margin-top:8px;color:var(--danger);font-size:13px;font-weight:600;"></div>
  </div>
</div>
