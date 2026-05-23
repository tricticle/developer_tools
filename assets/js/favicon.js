// Favicon Generator

function faviconDragOver(e) {
    e.preventDefault();
    document.getElementById('faviconDropZone').style.borderColor = 'var(--accent)';
}

function faviconDrop(e) {
    e.preventDefault();
    document.getElementById('faviconDropZone').style.borderColor = 'var(--border)';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        document.getElementById('faviconInput').files = e.dataTransfer.files;
        faviconLoad();
    }
}

function faviconLoad() {
    const file = document.getElementById('faviconInput').files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        const img = document.getElementById('faviconSrcImg');
        img.src = e.target.result;
        img.onload = () => {
            document.getElementById('faviconPreview').style.display = '';
            faviconGenerate(img);
        };
    };
    reader.readAsDataURL(file);
}

function faviconGenerate(srcImg) {
    const sizes = [
        { size: 16,  name: 'favicon-16x16.png',  label: '16×16' },
        { size: 32,  name: 'favicon-32x32.png',  label: '32×32' },
        { size: 48,  name: 'favicon-48x48.png',  label: '48×48' },
        { size: 96,  name: 'favicon-96x96.png',  label: '96×96' },
        { size: 180, name: 'apple-touch-icon.png', label: '180×180 Apple' },
        { size: 192, name: 'android-chrome-192x192.png', label: '192×192 Android' },
        { size: 512, name: 'android-chrome-512x512.png', label: '512×512' },
    ];

    const results = document.getElementById('faviconResults');
    results.style.display = '';

    let html = `<div class="glass-card p-4 sm:p-5 mb-4">
        <div class="stat-label mb-3">Generated Favicons</div>
        <div class="flex flex-wrap gap-4" id="faviconGrid"></div>
    </div>
    <div class="glass-card p-4 sm:p-5">
        <div class="stat-label mb-2">HTML Snippet</div>
        <pre id="faviconHtml" style="font-family:'DM Mono',monospace;font-size:12px;background:var(--surface);border-radius:8px;padding:12px;overflow:auto;white-space:pre-wrap;word-break:break-word;"></pre>
        <button class="btn-secondary mt-3" id="faviconCopyHtml" onclick="copyText(document.getElementById('faviconHtml').textContent,this)" style="font-size:12px;min-height:32px;padding:0 14px;">
            <i data-lucide="copy" style="width:12px;height:12px;"></i> Copy HTML
        </button>
    </div>`;
    results.innerHTML = html;

    const canvas = document.getElementById('faviconCanvas');
    const ctx = canvas.getContext('2d');
    const grid = document.getElementById('faviconGrid');
    const htmlLines = [];

    for (const s of sizes) {
        canvas.width = s.size; canvas.height = s.size;
        ctx.clearRect(0, 0, s.size, s.size);
        ctx.drawImage(srcImg, 0, 0, s.size, s.size);
        const dataUrl = canvas.toDataURL('image/png');

        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;';
        wrapper.innerHTML = `
            <div style="border:2px solid var(--border);border-radius:8px;padding:4px;background:#fff;">
                <img src="${dataUrl}" width="${Math.min(s.size,64)}" height="${Math.min(s.size,64)}" style="display:block;image-rendering:pixelated;" alt="${s.label}">
            </div>
            <span style="font-size:11px;color:var(--muted);font-weight:600;">${s.label}</span>
            <a href="${dataUrl}" download="${s.name}" class="kw-copy-btn" style="text-decoration:none;">
                <i data-lucide="download" style="width:10px;height:10px;"></i> Save
            </a>`;
        grid.appendChild(wrapper);

        if (s.size === 16) htmlLines.push(`<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">`);
        if (s.size === 32) htmlLines.push(`<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">`);
        if (s.size === 180) htmlLines.push(`<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`);
        if (s.size === 192) htmlLines.push(`<link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png">`);
        if (s.size === 512) htmlLines.push(`<link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png">`);
    }

    document.getElementById('faviconHtml').textContent = htmlLines.join('\n');
    refreshIcons();
}
