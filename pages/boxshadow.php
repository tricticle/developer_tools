<?php /* Page: boxshadow — Box Shadow & Filter Builder */ ?>
<div id="page-boxshadow" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6366f1,#818cf8);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(99,102,241,.3);">
      <i data-lucide="square-dashed" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Box Shadow &amp; Filter Builder</h2>
      <p class="text-sm" style="color:var(--muted);">Visual CSS box-shadow builder with layer stacking &amp; live preview</p>
    </div>
  </div>

  <div class="grid gap-5" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
    <!-- Controls -->
    <div class="glass-card p-4 sm:p-5">
      <div class="flex items-center justify-between mb-4">
        <label class="stat-label">Shadow Layers</label>
        <button class="btn-secondary" onclick="bsAddLayer()" style="font-size:12px;min-height:30px;padding:0 12px;">
          <i data-lucide="plus" style="width:12px;height:12px;"></i> Add Layer
        </button>
      </div>
      <div id="bsLayers"></div>
    </div>

    <!-- Preview -->
    <div class="glass-card p-4 sm:p-5 flex flex-col gap-4">
      <label class="stat-label">Preview</label>
      <div style="flex:1;display:flex;align-items:center;justify-content:center;background:var(--surface-2);border-radius:12px;min-height:220px;">
        <div id="bsPreviewBox" style="width:130px;height:130px;border-radius:16px;background:#fff;transition:box-shadow .2s;"></div>
      </div>
      <div>
        <label class="stat-label mb-1 block">Background (preview only)</label>
        <input type="color" id="bsBgColor" value="#f3f4f6" oninput="bsUpdateBg()"
          style="width:40px;height:32px;border:none;border-radius:8px;cursor:pointer;padding:2px;">
      </div>
      <div>
        <label class="stat-label mb-2 block">CSS Output</label>
        <div class="flex gap-2">
          <input id="bsCssOutput" type="text" readonly
            style="flex:1;font-family:'DM Mono',monospace;font-size:12px;border:2px solid var(--border);border-radius:8px;padding:8px 10px;background:var(--surface);color:var(--ink);">
          <button class="btn-secondary" id="bsCopyBtn" onclick="bsCopy()" style="min-height:36px;padding:0 12px;font-size:12px;">
            <i data-lucide="copy" style="width:12px;height:12px;"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
