<?php /* Page: timestamp — Unix Timestamp Converter */ ?>
<div id="page-timestamp" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#0ea5e9,#0284c7);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(14,165,233,.3);">
      <i data-lucide="clock" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Unix Timestamp Converter</h2>
      <p class="text-sm" style="color:var(--muted);">Convert timestamps ↔ human dates, timezone support, ISO 8601 output</p>
    </div>
  </div>

  <!-- Live clock -->
  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap gap-6 mb-4">
      <div>
        <div class="stat-label mb-1">Current Unix Timestamp</div>
        <div id="tsNow" style="font-family:'DM Mono',monospace;font-size:22px;font-weight:800;color:var(--accent);"></div>
      </div>
      <div>
        <div class="stat-label mb-1">UTC Time</div>
        <div id="tsNowUtc" style="font-family:'DM Mono',monospace;font-size:14px;font-weight:600;color:var(--ink);"></div>
      </div>
    </div>
    <button class="btn-secondary" onclick="tsUseNow()" style="font-size:12px;min-height:32px;padding:0 14px;">
      <i data-lucide="clock" style="width:12px;height:12px;"></i> Use Current Timestamp
    </button>
  </div>

  <div class="grid gap-5" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">

    <!-- Timestamp → Date -->
    <div class="glass-card p-4 sm:p-5">
      <label class="stat-label mb-3 block">Timestamp → Human Date</label>
      <input id="tsInput" type="text" placeholder="e.g. 1700000000" oninput="tsFromUnix()"
        style="width:100%;font-family:'DM Mono',monospace;font-size:14px;border:2px solid var(--border);border-radius:10px;padding:10px 14px;outline:none;margin-bottom:10px;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
      <div id="tsFromResult"></div>
    </div>

    <!-- Date → Timestamp -->
    <div class="glass-card p-4 sm:p-5">
      <label class="stat-label mb-3 block">Date → Timestamp</label>
      <input id="tsDateInput" type="datetime-local" oninput="tsFromDate()"
        style="width:100%;font-family:'DM Sans',sans-serif;font-size:14px;border:2px solid var(--border);border-radius:10px;padding:10px 14px;outline:none;margin-bottom:10px;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
      <div id="tsToResult"></div>
    </div>

  </div>
</div>
