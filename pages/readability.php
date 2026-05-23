<?php /* Page: readability — Readability & Content Analyzer */ ?>
<div id="page-readability" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#06b6d4,#0891b2);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(6,182,212,.3);">
      <i data-lucide="book-open" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Readability &amp; Content Analyzer</h2>
      <p class="text-sm" style="color:var(--muted);">Flesch-Kincaid, Gunning Fog, SMOG score &amp; word frequency heatmap</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-2 block">Paste your content</label>
    <textarea id="readInput" rows="10" oninput="readAnalyze()" placeholder="Paste your article, blog post, or any text here to analyze its readability…"
      style="width:100%;font-family:'DM Sans',sans-serif;font-size:14px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:14px;outline:none;line-height:1.6;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
    <div class="flex gap-2 mt-3">
      <button class="btn-primary" onclick="readAnalyze()">
        <i data-lucide="bar-chart-2" class="icon"></i> Analyze
      </button>
      <button class="btn-secondary" onclick="document.getElementById('readInput').value='';readAnalyze()">
        <i data-lucide="trash-2" style="width:13px;height:13px;"></i> Clear
      </button>
    </div>
  </div>

  <div id="readResults" style="display:none;"></div>
</div>
