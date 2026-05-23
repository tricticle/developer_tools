<?php /* Page: wordcount — Advanced Word & Character Counter */ ?>
<div id="page-wordcount" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ec4899,#db2777);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(236,72,153,.3);">
      <i data-lucide="align-left" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Advanced Word &amp; Character Counter</h2>
      <p class="text-sm" style="color:var(--muted);">Reading time, speaking time, top keywords &amp; sentence complexity</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <textarea id="wcInput" rows="10" oninput="wcAnalyze()" placeholder="Type or paste your text here…"
      style="width:100%;font-family:'DM Sans',sans-serif;font-size:14px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:14px;outline:none;line-height:1.6;"
      onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"></textarea>
    <div class="flex gap-2 mt-3">
      <button class="btn-secondary" onclick="document.getElementById('wcInput').value='';wcAnalyze()" style="font-size:12px;min-height:32px;padding:0 12px;">
        <i data-lucide="trash-2" style="width:12px;height:12px;"></i> Clear
      </button>
    </div>
  </div>

  <!-- Stats grid -->
  <div class="grid gap-4 mb-5" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))" id="wcStatsGrid">
    <?php foreach([
      ['wcChars','Characters','0','var(--accent)'],
      ['wcCharsNoSpace','No Spaces','0','#6366f1'],
      ['wcWords','Words','0','#059669'],
      ['wcSentences','Sentences','0','#d97706'],
      ['wcParagraphs','Paragraphs','0','#ec4899'],
      ['wcLines','Lines','0','#0ea5e9'],
      ['wcReadTime','Read Time','—','#8b5cf6'],
      ['wcSpeakTime','Speak Time','—','#f97316'],
    ] as [$id,$label,$val,$color]): ?>
    <div class="stat-card text-center">
      <div class="stat-label mb-2"><?=$label?></div>
      <div class="stat-value" id="<?=$id?>" style="color:<?=$color?>;font-size:1.8rem;"><?=$val?></div>
    </div>
    <?php endforeach; ?>
  </div>

  <!-- Top keywords -->
  <div id="wcKeywordsWrap" style="display:none;" class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-3 block">Top Keywords</label>
    <div id="wcKeywords"></div>
  </div>

  <!-- Sentence complexity -->
  <div id="wcSentencesWrap" style="display:none;" class="glass-card p-4 sm:p-5">
    <label class="stat-label mb-3 block">Sentence Length Analysis</label>
    <div id="wcSentenceList"></div>
  </div>
</div>
