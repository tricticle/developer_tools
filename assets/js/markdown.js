// Markdown Preview & Editor

let _mdView = 'split';

function mdSetView(v) {
    _mdView = v;
    ['split','edit','preview'].forEach(x => document.getElementById('mdView' + x.charAt(0).toUpperCase() + x.slice(1)).classList.toggle('active', x === v));
    const container = document.getElementById('mdContainer');
    const editPane    = document.getElementById('mdEditPane');
    const previewPane = document.getElementById('mdPreviewPane');
    if (v === 'split') {
        container.style.gridTemplateColumns = '1fr 1fr';
        editPane.style.display = ''; previewPane.style.display = '';
    } else if (v === 'edit') {
        container.style.gridTemplateColumns = '1fr';
        editPane.style.display = ''; previewPane.style.display = 'none';
    } else {
        container.style.gridTemplateColumns = '1fr';
        editPane.style.display = 'none'; previewPane.style.display = '';
    }
}

function mdRender() {
    const input = document.getElementById('mdInput').value;
    const preview = document.getElementById('mdPreview');
    const charCount = document.getElementById('mdCharCount');
    if (typeof marked === 'undefined') {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
        s.onload = mdRender; document.head.appendChild(s); return;
    }
    marked.setOptions({ gfm: true, breaks: true });
    preview.innerHTML = marked.parse(input);
    charCount.textContent = input.length + ' chars · ' + (input.trim() ? input.trim().split(/\s+/).length : 0) + ' words';
}

function mdCopyHtml() {
    const input = document.getElementById('mdInput').value;
    if (typeof marked === 'undefined') return;
    marked.setOptions({ gfm: true, breaks: true });
    const html = marked.parse(input);
    copyText(html, document.getElementById('mdCopyHtmlBtn'));
}

function mdDownload() {
    const input = document.getElementById('mdInput').value;
    if (typeof marked === 'undefined') return;
    marked.setOptions({ gfm: true, breaks: true });
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Markdown Export</title>
<style>
body{font-family:system-ui,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.7;color:#1a1a1a}
h1,h2,h3{margin:.8em 0 .4em}code{background:#f3f4f6;padding:2px 6px;border-radius:4px;font-size:.9em}
pre{background:#1e2736;color:#e2e8f0;padding:16px;border-radius:8px;overflow:auto}pre code{background:none;padding:0}
blockquote{border-left:4px solid #3b5bdb;padding:.4em 1em;margin:1em 0;color:#6b7280;background:#f9fafb}
table{border-collapse:collapse;width:100%}th,td{border:1px solid #e5e7eb;padding:8px 12px}th{background:#f3f4f6}
img{max-width:100%}a{color:#3b5bdb}
</style>
</head>
<body>${marked.parse(input)}</body>
</html>`;
    const a = document.createElement('a');
    a.href = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
    a.download = 'markdown-export.html';
    a.click();
}

document.addEventListener('DOMContentLoaded', () => {
    mdRender();
    // Handle responsive split on small screens
    if (window.innerWidth < 600) mdSetView('edit');
});
