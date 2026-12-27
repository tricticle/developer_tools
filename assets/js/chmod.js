// Unix Chmod Permission Calculator — 100% client-side

(function () {
    const BITS = [
        { id: 'ownerR', val: 400, sym: 'r' }, { id: 'ownerW', val: 200, sym: 'w' }, { id: 'ownerX', val: 100, sym: 'x' },
        { id: 'groupR', val: 40,  sym: 'r' }, { id: 'groupW', val: 20,  sym: 'w' }, { id: 'groupX', val: 10,  sym: 'x' },
        { id: 'otherR', val: 4,   sym: 'r' }, { id: 'otherW', val: 2,   sym: 'w' }, { id: 'otherX', val: 1,   sym: 'x' }
    ];

    function digitToSym(d) {
        return ((d & 4) ? 'r' : '-') + ((d & 2) ? 'w' : '-') + ((d & 1) ? 'x' : '-');
    }

    function updateOutputs(owner, group, other, isDir) {
        const octal3 = `${owner}${group}${other}`;
        const octal4 = `0${octal3}`;
        const sym = (isDir ? 'd' : '-') + digitToSym(owner) + digitToSym(group) + digitToSym(other);
        const target = isDir ? 'directory/' : 'file.sh';
        const cmd = `chmod ${octal3} ${target}`;
        const cmdRec = `chmod -R ${octal3} directory/`;

        const octalEl = document.getElementById('chmodOctalOut');
        const octal4El = document.getElementById('chmodOctal4Out');
        const symEl = document.getElementById('chmodSymbolicOut');
        const cmdEl = document.getElementById('chmodCommandOut');
        const cmdRecEl = document.getElementById('chmodRecursiveOut');
        const inputEl = document.getElementById('chmodOctalInput');
        const symInputEl = document.getElementById('chmodSymbolicInput');

        if (octalEl) octalEl.textContent = octal3;
        if (octal4El) octal4El.textContent = octal4;
        if (symEl) symEl.textContent = sym;
        if (cmdEl) cmdEl.textContent = cmd;
        if (cmdRecEl) cmdRecEl.textContent = cmdRec;
        if (inputEl && document.activeElement !== inputEl) inputEl.value = octal3;
        if (symInputEl && document.activeElement !== symInputEl) symInputEl.value = sym.slice(1);
    }

    function syncCheckboxes(owner, group, other) {
        const vals = [owner, group, other];
        vals.forEach((d, idx) => {
            const base = idx * 3;
            const r = document.getElementById(BITS[base].id);
            const w = document.getElementById(BITS[base + 1].id);
            const x = document.getElementById(BITS[base + 2].id);
            if (r) r.checked = Boolean(d & 4);
            if (w) w.checked = Boolean(d & 2);
            if (x) x.checked = Boolean(d & 1);
        });
    }

    window.chmodFromMatrix = function () {
        let owner = 0, group = 0, other = 0;
        if (document.getElementById('ownerR')?.checked) owner += 4;
        if (document.getElementById('ownerW')?.checked) owner += 2;
        if (document.getElementById('ownerX')?.checked) owner += 1;
        if (document.getElementById('groupR')?.checked) group += 4;
        if (document.getElementById('groupW')?.checked) group += 2;
        if (document.getElementById('groupX')?.checked) group += 1;
        if (document.getElementById('otherR')?.checked) other += 4;
        if (document.getElementById('otherW')?.checked) other += 2;
        if (document.getElementById('otherX')?.checked) other += 1;
        const isDir = Boolean(document.getElementById('chmodIsDir')?.checked);
        updateOutputs(owner, group, other, isDir);
    };

    window.chmodFromOctal = function () {
        const raw = (document.getElementById('chmodOctalInput')?.value || '').trim().replace(/^0(?=\d{3}$)/, '');
        if (!/^[0-7]{3}$/.test(raw)) return;
        const owner = parseInt(raw[0], 10);
        const group = parseInt(raw[1], 10);
        const other = parseInt(raw[2], 10);
        syncCheckboxes(owner, group, other);
        const isDir = Boolean(document.getElementById('chmodIsDir')?.checked);
        updateOutputs(owner, group, other, isDir);
    };

    window.chmodFromSymbolic = function () {
        let raw = (document.getElementById('chmodSymbolicInput')?.value || '').trim();
        if (raw.length === 10 && /^[dl-]/.test(raw)) raw = raw.slice(1);
        if (!/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(raw)) return;
        const toDigit = (s) => (s[0] === 'r' ? 4 : 0) + (s[1] === 'w' ? 2 : 0) + (s[2] === 'x' ? 1 : 0);
        const owner = toDigit(raw.slice(0, 3));
        const group = toDigit(raw.slice(3, 6));
        const other = toDigit(raw.slice(6, 9));
        syncCheckboxes(owner, group, other);
        const isDir = Boolean(document.getElementById('chmodIsDir')?.checked);
        updateOutputs(owner, group, other, isDir);
    };

    window.chmodSetPreset = function (octal, isDir) {
        const input = document.getElementById('chmodOctalInput');
        const dirToggle = document.getElementById('chmodIsDir');
        if (dirToggle && typeof isDir === 'boolean') dirToggle.checked = isDir;
        if (input) input.value = octal;
        window.chmodFromOctal();
    };

    window.chmodCopy = function (id, btn) {
        const el = document.getElementById(id);
        if (!el || !navigator.clipboard) return;
        navigator.clipboard.writeText(el.textContent.trim()).then(() => {
            if (!btn) return;
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('chmodOctalInput')) {
            window.chmodSetPreset('755', false);
        }
    });
})();
