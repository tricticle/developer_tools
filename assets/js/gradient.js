// CSS Gradient Generator

let _gradType = 'linear';
let _gradStops = [
    { color: '#3b5bdb', pos: 0 },
    { color: '#818cf8', pos: 50 },
    { color: '#a855f7', pos: 100 },
];

const GRAD_PRESETS = [
    { name: 'Ocean Blue',   stops: [{color:'#0ea5e9',pos:0},{color:'#3b5bdb',pos:100}], angle: 135 },
    { name: 'Sunset',       stops: [{color:'#f97316',pos:0},{color:'#ec4899',pos:100}], angle: 135 },
    { name: 'Forest',       stops: [{color:'#059669',pos:0},{color:'#10b981',pos:100}], angle: 135 },
    { name: 'Lavender',     stops: [{color:'#7c3aed',pos:0},{color:'#a855f7',pos:50},{color:'#ec4899',pos:100}], angle: 135 },
    { name: 'Gold Rush',    stops: [{color:'#f59e0b',pos:0},{color:'#ef4444',pos:100}], angle: 135 },
    { name: 'Midnight',     stops: [{color:'#0f172a',pos:0},{color:'#1e3a8a',pos:100}], angle: 135 },
    { name: 'Peach',        stops: [{color:'#fde68a',pos:0},{color:'#f97316',pos:100}], angle: 180 },
    { name: 'Neon',         stops: [{color:'#22d3ee',pos:0},{color:'#a855f7',pos:50},{color:'#ec4899',pos:100}], angle: 90 },
];

function gradSetType(t) {
    _gradType = t;
    ['linear','radial','conic'].forEach(x => document.getElementById('gradType' + x.charAt(0).toUpperCase() + x.slice(1)).classList.toggle('active', x === t));
    const angleRow = document.getElementById('gradAngleRow');
    if (angleRow) angleRow.style.display = t === 'linear' || t === 'conic' ? '' : 'none';
    gradUpdate();
}

function gradUpdate() {
    const angle = document.getElementById('gradAngle').value;
    document.getElementById('gradAngleVal').textContent = angle;

    const stopsStr = _gradStops.map(s => `${s.color} ${s.pos}%`).join(', ');
    let css;
    if (_gradType === 'linear') css = `linear-gradient(${angle}deg, ${stopsStr})`;
    else if (_gradType === 'radial') css = `radial-gradient(circle, ${stopsStr})`;
    else css = `conic-gradient(from ${angle}deg, ${stopsStr})`;

    document.getElementById('gradPreview').style.background = css;
    document.getElementById('gradCssOutput').value = `background: ${css};`;

    // Tailwind approx (from-to only)
    const first = _gradStops[0].color;
    const last  = _gradStops[_gradStops.length - 1].color;
    document.getElementById('gradTwOutput').value = `bg-gradient-to-br (from: ${first}, to: ${last})`;
}

function gradRenderStops() {
    const container = document.getElementById('gradStops');
    container.innerHTML = _gradStops.map((s, i) => `
        <div class="flex items-center gap-2 mb-2">
            <input type="color" value="${s.color}" oninput="_gradStops[${i}].color=this.value;gradUpdate()"
                style="width:36px;height:36px;border:none;border-radius:8px;cursor:pointer;padding:2px;">
            <input type="text" value="${s.color}" oninput="_gradStops[${i}].color=this.value;gradUpdate()"
                style="width:90px;font-family:'DM Mono',monospace;font-size:12px;border:1.5px solid var(--border);border-radius:8px;padding:6px 8px;outline:none;">
            <input type="range" min="0" max="100" value="${s.pos}" oninput="_gradStops[${i}].pos=+this.value;gradUpdate()"
                style="flex:1;accent-color:var(--accent);">
            <span style="font-size:11px;color:var(--muted);min-width:30px;">${s.pos}%</span>
            ${_gradStops.length > 2 ? `<button onclick="gradRemoveStop(${i})" style="border:none;background:none;cursor:pointer;color:var(--danger);padding:0;font-size:16px;">×</button>` : ''}
        </div>`).join('');
}

function gradAddStop() {
    _gradStops.push({ color: '#ffffff', pos: 75 });
    gradRenderStops(); gradUpdate();
}
function gradRemoveStop(i) {
    _gradStops.splice(i, 1); gradRenderStops(); gradUpdate();
}

function gradCopy(type) {
    const val = type === 'css' ? document.getElementById('gradCssOutput').value : document.getElementById('gradTwOutput').value;
    copyText(val, document.getElementById(type === 'css' ? 'gradCopyBtn' : 'gradTwCopyBtn'));
}

function gradRenderPresets() {
    const container = document.getElementById('gradPresets');
    container.innerHTML = GRAD_PRESETS.map((p, i) => {
        const stopsStr = p.stops.map(s => `${s.color} ${s.pos}%`).join(', ');
        const bg = `linear-gradient(${p.angle}deg, ${stopsStr})`;
        return `<div onclick="gradUsePreset(${i})" style="cursor:pointer;width:80px;border-radius:10px;overflow:hidden;border:2px solid transparent;transition:border-color .15s;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='transparent'">
            <div style="height:50px;background:${bg};"></div>
            <div style="font-size:10px;font-weight:600;text-align:center;padding:4px;color:var(--muted);">${escapeHtml(p.name)}</div>
        </div>`;
    }).join('');
}

function gradUsePreset(i) {
    const p = GRAD_PRESETS[i];
    _gradStops = p.stops.map(s => ({...s}));
    document.getElementById('gradAngle').value = p.angle;
    gradRenderStops(); gradUpdate();
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('gradStops')) { gradRenderStops(); gradUpdate(); gradRenderPresets(); }
});
