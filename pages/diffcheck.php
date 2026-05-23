<?php /* Page: diffcheck — Text / Code Diff Checker */ ?>
<div id="page-diffcheck" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#f97316,#ea580c);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(249,115,22,.3);">
      <i data-lucide="diff" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Text / Code Diff Checker</h2>
      <p class="text-sm" style="color:var(--muted);">Side-by-side or unified diff · character, word, or line granularity</p>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/diff@5.2.0/dist/diff.min.js"></script>

  <div class="glass-card p-4 sm:p-5 mb-4">
    <div class="flex flex-wrap gap-2 mb-3">
      <button class="tab-btn active" id="diffModeChars" onclick="diffSetMode('chars')">Characters</button>
      <button class="tab-btn" id="diffModeWords" onclick="diffSetMode('words')">Words</button>
      <button class="tab-btn" id="diffModeLines" onclick="diffSetMode('lines')">Lines</button>
      <button class="tab-btn ml-auto" id="diffViewSplit" onclick="diffSetView('split')">Split</button>
      <button class="tab-btn" id="diffViewUnified" onclick="diffSetView('unified')">Unified</button>
    </div>
    <div class="grid gap-3" style="grid-template-columns:1fr 1fr;">
      <div>
        <label class="stat-label mb-1 block">Original (A)</label>
        <textarea id="diffA" rows="12" oninput="diffRun()" placeholder="Original text…"
          style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:10px;padding:10px;outline:none;"
          onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
      </div>
      <div>
        <label class="stat-label mb-1 block">Modified (B)</label>
        <textarea id="diffB" rows="12" oninput="diffRun()" placeholder="Modified text…"
          style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:10px;padding:10px;outline:none;"
          onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
      </div>
    </div>
  </div>

  <div id="diffStats" style="display:none;" class="glass-card p-3 sm:p-4 mb-4">
    <div class="flex flex-wrap gap-4" id="diffStatsInner"></div>
  </div>

  <div id="diffResult" style="display:none;" class="glass-card p-4 sm:p-5">
    <label class="stat-label mb-3 block">Diff Output</label>
    <div id="diffOutput" style="font-family:'DM Mono',monospace;font-size:13px;white-space:pre-wrap;word-break:break-word;line-height:1.8;"></div>
  </div>
</div>
