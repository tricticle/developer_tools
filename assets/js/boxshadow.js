// Box Shadow & Filter Builder

let _bsLayers = [
    { x: 0, y: 4, blur: 14, spread: 0, color: '#00000033', inset: false }
];

function bsInit() {
    bsRenderLayers();
    bsUpdate();
}

function bsAddLayer() {
    _bsLayers.push({ x: 4, y: 8, blur: 20, spread: 0, color: '#0000001a', inset: false });
    bsRenderLayers(); bsUpdate();
}

function bsRemoveLayer(i) {
    _bsLayers.splice(i, 1);
    bsRenderLayers(); bsUpdate();
}

function bsRenderLayers() {
    const container = document.getElementById('bsLayers');
    if (!container) return;
    container.innerHTML = _bsLayers.map((l, i) => `
        <div style="border:1.5px solid var(--border);border-radius:12px;padding:12px;margin-bottom:10px;">
            <div class="flex items-center justify-between mb-2">
                <span style="font-size:12px;font-weight:700;color:var(--muted);">Layer ${i+1}</span>
                <div class="flex gap-2">
                    <label style="display:flex;align-items:center;gap:4px;font-size:11px;font-weight:600;color:var(--muted);cursor:pointer;">
                        <input type="checkbox" ${l.inset?'checked':''} onchange="_bsLayers[${i}].inset=this.checked;bsUpdate()" style="width:12px;height:12px;"> Inset
                    </label>
                    ${_bsLayers.length > 1 ? `<button onclick="bsRemoveLayer(${i})" style="border:none;background:none;cursor:pointer;color:var(--danger);font-size:16px;line-height:1;padding:0;">×</button>` : ''}
                </div>
            </div>
            ${['x','y','blur','spread'].map(prop => `
            <div class="flex items-center gap-2 mb-1">
                <span style="font-size:11px;font-weight:600;color:var(--muted);width:44px;">${prop.toUpperCase()}</span>
                <input type="range" min="${prop==='blur'||prop==='spread'?0:-50}" max="${prop==='blur'?100:50}" value="${l[prop]}"
                    oninput="_bsLayers[${i}].${prop}=+this.value;bsUpdate(this)"
                    style="flex:1;accent-color:var(--accent);">
                <span style="font-size:11px;color:var(--muted);min-width:32px;text-align:right;" id="bsVal_${i}_${prop}">${l[prop]}px</span>
            </div>`).join('')}
            <div class="flex items-center gap-2 mt-2">
                <span style="font-size:11px;font-weight:600;color:var(--muted);width:44px;">COLOR</span>
                <input type="color" value="${l.color.length > 7 ? l.color.slice(0,7) : l.color}"
                    oninput="bsSetColor(${i},this.value)" style="width:36px;height:28px;border:none;border-radius:6px;cursor:pointer;padding:2px;">
                <input type="text" value="${l.color}" oninput="bsSetColor(${i},this.value)"
                    style="flex:1;font-family:'DM Mono',monospace;font-size:11px;border:1.5px solid var(--border);border-radius:6px;padding:5px 8px;outline:none;" id="bsColorText_${i}">
            </div>
        </div>`).join('');
}

function bsSetColor(i, val) {
    _bsLayers[i].color = val;
    const textEl = document.getElementById('bsColorText_' + i);
    if (textEl) textEl.value = val;
    bsUpdate();
}

function bsUpdate(rangeEl) {
    if (rangeEl) {
        const parts = rangeEl.getAttribute('oninput').match(/_bsLayers\[(\d+)\]\.(\w+)/);
        if (parts) {
            const el = document.getElementById('bsVal_' + parts[1] + '_' + parts[2]);
            if (el) el.textContent = rangeEl.value + 'px';
        }
    }
    const css = _bsLayers.map(l => `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${l.color}`).join(', ');
    const box = document.getElementById('bsPreviewBox');
    if (box) box.style.boxShadow = css;
    const out = document.getElementById('bsCssOutput');
    if (out) out.value = `box-shadow: ${css};`;
}

function bsUpdateBg() {
    const color = document.getElementById('bsBgColor').value;
    const preview = document.getElementById('bsPreviewBox');
    if (preview && preview.parentElement) preview.parentElement.style.background = color;
}

function bsCopy() {
    copyText(document.getElementById('bsCssOutput').value, document.getElementById('bsCopyBtn'));
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('bsLayers')) bsInit();
});
