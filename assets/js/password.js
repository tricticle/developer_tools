// Password Strength Analyzer & CSPRNG Generator — 100% client-side

(function () {
    const SETS = {
        lower: 'abcdefghijklmnopqrstuvwxyz',
        upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        digits: '0123456789',
        symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?'
    };

    function formatDuration(seconds) {
        if (!Number.isFinite(seconds) || seconds < 1) return 'Under 1 second';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
        const years = seconds / 31536000;
        if (years < 1000) return `${Math.round(years)} years`;
        if (years < 1e6) return `${Math.round(years / 1000)}K years`;
        if (years < 1e9) return `${(years / 1e6).toFixed(1)}M years`;
        return 'Billions of years';
    }

    function analyze(pw) {
        const len = pw.length;
        const hasLower = /[a-z]/.test(pw);
        const hasUpper = /[A-Z]/.test(pw);
        const hasDigit = /\d/.test(pw);
        const hasSymbol = /[^a-zA-Z0-9]/.test(pw);
        const hasRepeat = /(.)\1{2,}/.test(pw);
        const hasSeq = /(012|123|234|345|456|567|678|789|abc|bcd|cde|def|qwe|asd|zxc)/i.test(pw);

        let pool = 0;
        if (hasLower) pool += 26;
        if (hasUpper) pool += 26;
        if (hasDigit) pool += 10;
        if (hasSymbol) pool += 32;

        const entropy = len && pool ? len * Math.log2(pool) : 0;
        const penalty = (hasRepeat ? 8 : 0) + (hasSeq ? 10 : 0);
        const effEntropy = Math.max(0, entropy - penalty);
        // Estimate offline GPU crack speed ~1e10 guesses/sec
        const guesses = Math.pow(2, effEntropy) / 2;
        const crackTime = formatDuration(guesses / 1e10);

        let grade = 'Very weak';
        let pct = 12;
        if (!len) { grade = 'Empty'; pct = 0; }
        else if (effEntropy >= 80) { grade = 'Very strong'; pct = 100; }
        else if (effEntropy >= 60) { grade = 'Strong'; pct = 78; }
        else if (effEntropy >= 40) { grade = 'Fair'; pct = 54; }
        else if (effEntropy >= 28) { grade = 'Weak'; pct = 32; }

        return { len, pool, entropy: effEntropy, crackTime, grade, pct, hasLower, hasUpper, hasDigit, hasSymbol, hasRepeat, hasSeq };
    }

    window.pwAnalyze = function () {
        const input = document.getElementById('pwInput');
        if (!input) return;
        const res = analyze(input.value);

        const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
        set('pwGrade', res.grade);
        set('pwEntropy', `${res.entropy.toFixed(1)} bits`);
        set('pwPool', `${res.pool} chars`);
        set('pwLenStat', `${res.len}`);
        set('pwCrackTime', res.crackTime);

        const bar = document.getElementById('pwStrengthBar');
        if (bar) bar.style.width = `${res.pct}%`;

        const checks = [
            ['pwChkLen', res.len >= 12],
            ['pwChkUpper', res.hasUpper],
            ['pwChkLower', res.hasLower],
            ['pwChkDigit', res.hasDigit],
            ['pwChkSym', res.hasSymbol],
            ['pwChkNoSeq', !res.hasRepeat && !res.hasSeq && res.len > 0]
        ];
        checks.forEach(([id, ok]) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.classList.toggle('is-ok', ok);
            el.classList.toggle('is-warn', !ok);
        });
    };

    window.pwGenerate = function () {
        const lenSlider = document.getElementById('pwLength');
        const lenVal = document.getElementById('pwLengthVal');
        const len = Math.max(8, Math.min(64, parseInt(lenSlider?.value, 10) || 20));
        if (lenVal) lenVal.textContent = String(len);

        const useLower = document.getElementById('pwUseLower')?.checked !== false;
        const useUpper = document.getElementById('pwUseUpper')?.checked !== false;
        const useDigits = document.getElementById('pwUseDigits')?.checked !== false;
        const useSymbols = document.getElementById('pwUseSymbols')?.checked !== false;

        let chars = '';
        if (useLower) chars += SETS.lower;
        if (useUpper) chars += SETS.upper;
        if (useDigits) chars += SETS.digits;
        if (useSymbols) chars += SETS.symbols;
        if (!chars) chars = SETS.lower + SETS.digits;

        const out = [];
        const rand = new Uint32Array(len);
        crypto.getRandomValues(rand);
        for (let i = 0; i < len; i++) {
            out.push(chars[rand[i] % chars.length]);
        }
        const pw = out.join('');
        const input = document.getElementById('pwInput');
        if (input) {
            input.value = pw;
            window.pwAnalyze();
        }
    };

    window.pwCopy = function (btn) {
        const input = document.getElementById('pwInput');
        if (!input || !navigator.clipboard) return;
        navigator.clipboard.writeText(input.value).then(() => {
            if (!btn) return;
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('pwInput')) {
            window.pwGenerate();
        }
    });
})();
