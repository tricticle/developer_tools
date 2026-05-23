<?php /* Page: lorem — Lorem Ipsum Generator */ ?>
<div id="page-lorem" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#a855f7,#9333ea);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(168,85,247,.3);">
      <i data-lucide="text" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Lorem Ipsum Generator</h2>
      <p class="text-sm" style="color:var(--muted);">Paragraphs, sentences, words or lists — Lorem Ipsum &amp; Hipster variants</p>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5 mb-5">
    <div class="flex flex-wrap gap-4 mb-4">
      <div>
        <label class="stat-label mb-2 block">Type</label>
        <div class="flex flex-wrap gap-2">
          <button class="tab-btn active" id="loremTypeParagraphs" onclick="loremSetType('paragraphs')">Paragraphs</button>
          <button class="tab-btn" id="loremTypeSentences" onclick="loremSetType('sentences')">Sentences</button>
          <button class="tab-btn" id="loremTypeWords" onclick="loremSetType('words')">Words</button>
          <button class="tab-btn" id="loremTypeList" onclick="loremSetType('list')">List</button>
        </div>
      </div>
      <div>
        <label class="stat-label mb-2 block">Variant</label>
        <div class="flex flex-wrap gap-2">
          <button class="tab-btn active" id="loremVarClassic" onclick="loremSetVar('classic')">Lorem Ipsum</button>
          <button class="tab-btn" id="loremVarHipster" onclick="loremSetVar('hipster')">Hipster Ipsum</button>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3 mb-4">
      <label class="stat-label">Count:</label>
      <input id="loremCount" type="number" value="3" min="1" max="100" oninput="loremGenerate()"
        style="width:80px;font-family:'DM Mono',monospace;font-size:14px;border:2px solid var(--border);border-radius:8px;padding:8px 10px;outline:none;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
      <label style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);cursor:pointer;">
        <input type="checkbox" id="loremStartLorem" checked onchange="loremGenerate()" style="width:14px;height:14px;"> Start with "Lorem ipsum"
      </label>
      <button class="btn-primary" onclick="loremGenerate()" style="min-height:38px;padding:0 18px;font-size:13px;">
        <i data-lucide="refresh-cw" class="icon"></i> Generate
      </button>
    </div>
  </div>

  <div class="glass-card p-4 sm:p-5">
    <div class="flex items-center justify-between mb-2">
      <label class="stat-label">Output</label>
      <button class="btn-secondary" id="loremCopyBtn" onclick="loremCopy()" style="min-height:32px;padding:0 12px;font-size:12px;">
        <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy
      </button>
    </div>
    <div id="loremOutput" style="font-size:14px;line-height:1.8;color:var(--ink);min-height:80px;"></div>
  </div>
</div>
