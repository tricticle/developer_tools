<?php /* Page: gradient — CSS Gradient Generator */ ?>
<div id="page-gradient" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#f59e0b,#ec4899);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(236,72,153,.3);">
      <i data-lucide="paintbrush" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">CSS Gradient Generator</h2>
      <p class="text-sm" style="color:var(--muted);">Visual linear, radial &amp; conic gradient builder · copy as CSS or Tailwind</p>
    </div>
  </div>

  <div class="grid gap-5 mb-5" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
    <!-- Controls -->
    <div class="glass-card p-4 sm:p-5">
      <div class="flex flex-wrap gap-2 mb-4">
        <button class="tab-btn active" id="gradTypeLinear" onclick="gradSetType('linear')">Linear</button>
        <button class="tab-btn" id="gradTypeRadial" onclick="gradSetType('radial')">Radial</button>
        <button class="tab-btn" id="gradTypeConic" onclick="gradSetType('conic')">Conic</button>
      </div>

      <div id="gradAngleRow" class="mb-4">
        <label class="stat-label mb-2 block">Angle: <span id="gradAngleVal">135</span>°</label>
        <input type="range" id="gradAngle" min="0" max="360" value="135" oninput="gradUpdate()"
          style="width:100%;accent-color:var(--accent);">
      </div>

      <label class="stat-label mb-2 block">Color Stops</label>
      <div id="gradStops"></div>
      <button class="btn-secondary mt-3" onclick="gradAddStop()" style="font-size:12px;min-height:32px;padding:0 12px;">
        <i data-lucide="plus" style="width:12px;height:12px;"></i> Add Stop
      </button>
    </div>

    <!-- Preview -->
    <div class="glass-card p-4 sm:p-5 flex flex-col gap-4">
      <div id="gradPreview" style="flex:1;min-height:200px;border-radius:14px;box-shadow:0 4px 20px rgba(0,0,0,.1);transition:background .2s;"></div>
      <div>
        <label class="stat-label mb-2 block">CSS</label>
        <div class="flex gap-2">
          <input id="gradCssOutput" type="text" readonly
            style="flex:1;font-family:'DM Mono',monospace;font-size:12px;border:2px solid var(--border);border-radius:8px;padding:8px 10px;background:var(--surface);color:var(--ink);">
          <button class="btn-secondary" id="gradCopyBtn" onclick="gradCopy('css')" style="min-height:36px;padding:0 12px;font-size:12px;">
            <i data-lucide="copy" style="width:12px;height:12px;"></i>
          </button>
        </div>
        <div class="flex gap-2 mt-2">
          <input id="gradTwOutput" type="text" readonly placeholder="Tailwind class"
            style="flex:1;font-family:'DM Mono',monospace;font-size:12px;border:2px solid var(--border);border-radius:8px;padding:8px 10px;background:var(--surface);color:var(--muted);">
          <button class="btn-secondary" id="gradTwCopyBtn" onclick="gradCopy('tw')" style="min-height:36px;padding:0 12px;font-size:12px;">
            <i data-lucide="copy" style="width:12px;height:12px;"></i>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Presets -->
  <div class="glass-card p-4 sm:p-5">
    <label class="stat-label mb-3 block">Presets</label>
    <div class="flex flex-wrap gap-3" id="gradPresets"></div>
  </div>
</div>
