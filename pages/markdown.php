<?php /* Page: markdown — Markdown Preview & Editor */ ?>
<div id="page-markdown" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#1e2736,#374151);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(30,39,54,.3);">
      <i data-lucide="file-text" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Markdown Preview &amp; Editor</h2>
      <p class="text-sm" style="color:var(--muted);">Live split-pane editor with GitHub Flavored Markdown · export to HTML</p>
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>

  <div class="glass-card p-3 sm:p-4 mb-4">
    <div class="flex flex-wrap gap-2 items-center">
      <button class="tab-btn active" id="mdViewSplit" onclick="mdSetView('split')">Split</button>
      <button class="tab-btn" id="mdViewEdit" onclick="mdSetView('edit')">Edit Only</button>
      <button class="tab-btn" id="mdViewPreview" onclick="mdSetView('preview')">Preview Only</button>
      <div class="ml-auto flex gap-2">
        <button class="btn-secondary" onclick="mdCopyHtml()" id="mdCopyHtmlBtn" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="code" style="width:12px;height:12px;"></i> Copy HTML
        </button>
        <button class="btn-secondary" onclick="mdDownload()" style="min-height:32px;padding:0 12px;font-size:12px;">
          <i data-lucide="download" style="width:12px;height:12px;"></i> Export HTML
        </button>
      </div>
    </div>
  </div>

  <div id="mdContainer" style="display:grid;gap:12px;grid-template-columns:1fr 1fr;">
    <div id="mdEditPane">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <label class="stat-label">Editor</label>
        <span id="mdCharCount" style="font-size:11px;color:var(--muted);"></span>
      </div>
      <textarea id="mdInput" rows="24" oninput="mdRender()"
        style="width:100%;font-family:'DM Mono',monospace;font-size:13px;resize:vertical;border:2px solid var(--border);border-radius:12px;padding:14px;outline:none;line-height:1.7;"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'"
        placeholder="# Hello World&#10;&#10;Type **Markdown** here and see the preview update live."></textarea>
    </div>
    <div id="mdPreviewPane">
      <label class="stat-label mb-2 block">Preview</label>
      <div id="mdPreview" style="min-height:400px;border:2px solid var(--border);border-radius:12px;padding:20px;background:#fff;overflow:auto;font-size:14px;line-height:1.7;"></div>
    </div>
  </div>

  <style>
    #mdPreview h1{font-size:1.8em;font-weight:800;margin:0 0 .5em;color:var(--ink)}
    #mdPreview h2{font-size:1.4em;font-weight:700;margin:1em 0 .4em;color:var(--ink)}
    #mdPreview h3{font-size:1.15em;font-weight:700;margin:1em 0 .4em;color:var(--ink)}
    #mdPreview p{margin:.6em 0}
    #mdPreview code{font-family:'DM Mono',monospace;font-size:12px;background:#f3f4f6;padding:2px 6px;border-radius:4px}
    #mdPreview pre{background:#1e2736;color:#e2e8f0;border-radius:10px;padding:16px;overflow:auto;font-family:'DM Mono',monospace;font-size:13px;line-height:1.6}
    #mdPreview pre code{background:none;padding:0;color:inherit}
    #mdPreview blockquote{border-left:4px solid var(--accent);padding:.4em 1em;margin:1em 0;color:var(--muted);background:var(--surface)}
    #mdPreview ul,#mdPreview ol{padding-left:1.5em;margin:.6em 0}
    #mdPreview li{margin:.25em 0}
    #mdPreview a{color:var(--accent);text-decoration:underline}
    #mdPreview table{width:100%;border-collapse:collapse;margin:1em 0}
    #mdPreview th,#mdPreview td{border:1px solid var(--border);padding:8px 12px;text-align:left}
    #mdPreview th{background:var(--surface);font-weight:700}
    #mdPreview hr{border:none;border-top:2px solid var(--border);margin:1.5em 0}
    #mdPreview img{max-width:100%;border-radius:8px}
  </style>
</div>
