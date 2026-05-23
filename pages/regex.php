<?php /* Page: regex — Regex Tester & Explainer */ ?>
<div id="page-regex" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#8b5cf6,#7c3aed);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(139,92,246,.3);">
      <i data-lucide="regex" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Regex Tester &amp; Explainer</h2>
      <p class="text-sm" style="color:var(--muted);">Live regex with match highlighting, group capture &amp; plain-English explanation</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <!-- Pattern row -->
    <div class="flex gap-2 mb-3" style="align-items:stretch;">
      <span style="display:flex;align-items:center;font-size:18px;font-weight:700;color:var(--muted);padding:0 4px;">/</span>
      <input id="regexPattern" type="text" placeholder="your pattern here" oninput="regexTest()"
        style="flex:1;font-family:'DM Mono',monospace;font-size:14px;border:2px solid var(--border);border-radius:10px;padding:10px 14px;outline:none;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
      <span style="display:flex;align-items:center;font-size:18px;font-weight:700;color:var(--muted);padding:0 4px;">/</span>
      <input id="regexFlags" type="text" value="gi" placeholder="flags" oninput="regexTest()"
        style="width:70px;font-family:'DM Mono',monospace;font-size:14px;border:2px solid var(--border);border-radius:10px;padding:10px 10px;outline:none;text-align:center;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
    </div>
    <!-- Flag pills -->
    <div class="flex flex-wrap gap-2 mb-4">
      <?php foreach([['g','Global'],['i','Insensitive'],['m','Multiline'],['s','Dotall'],['u','Unicode']] as [$f,$l]): ?>
      <button class="tab-btn" id="rflag_<?=$f?>" onclick="regexToggleFlag('<?=$f?>')" title="<?=$l?>"><code><?=$f?></code> <?=$l?></button>
      <?php endforeach; ?>
    </div>
    <label class="stat-label mb-2 block">Test String</label>
    <textarea id="regexTestStr" rows="6" oninput="regexTest()" placeholder="Paste text to test against…"
      style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:12px;outline:none;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
  </div>

  <!-- Stats bar -->
  <div id="regexStats" style="display:none;" class="glass-card p-3 sm:p-4 mb-5">
    <div class="flex flex-wrap gap-4" id="regexStatsInner"></div>
  </div>

  <!-- Highlighted output -->
  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-2 block">Highlighted Matches</label>
    <div id="regexHighlight" style="font-family:'DM Mono',monospace;font-size:13px;white-space:pre-wrap;word-break:break-word;min-height:60px;line-height:1.8;color:var(--ink);">
      <span style="color:var(--muted);font-style:italic;">Matches will be highlighted here…</span>
    </div>
  </div>

  <!-- Group captures -->
  <div id="regexGroups" style="display:none;" class="glass-card p-4 sm:p-5"></div>
</div>
