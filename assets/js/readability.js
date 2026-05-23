// Readability & Content Analyzer

function readAnalyze() {
    const text = document.getElementById('readInput').value;
    const res  = document.getElementById('readResults');
    if (!text.trim()) { res.style.display = 'none'; return; }

    const words = text.trim().split(/\s+/).filter(Boolean);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
    const wordCount = words.length;
    const sentCount = sentences.length;
    const avgWordsPerSentence = sentCount ? wordCount / sentCount : 0;
    const avgSyllablesPerWord = wordCount ? syllables / wordCount : 0;

    // Flesch Reading Ease
    const flesch = Math.round(206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord);
    const fleschLabel = flesch >= 90 ? 'Very Easy' : flesch >= 80 ? 'Easy' : flesch >= 70 ? 'Fairly Easy' : flesch >= 60 ? 'Standard' : flesch >= 50 ? 'Fairly Difficult' : flesch >= 30 ? 'Difficult' : 'Very Difficult';

    // Flesch-Kincaid Grade
    const fkGrade = Math.round((0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59) * 10) / 10;

    // Gunning Fog
    const complexWords = words.filter(w => countSyllables(w) >= 3).length;
    const fogIndex = Math.round(0.4 * (avgWordsPerSentence + 100 * complexWords / wordCount) * 10) / 10;

    // SMOG
    const smog = sentCount >= 30 ? Math.round((1.0430 * Math.sqrt(complexWords * (30 / sentCount)) + 3.1291) * 10) / 10 : null;

    // Word frequency
    const freq = {};
    const stopWords = new Set('a an the and or but in on at to for of with is are was were be been being have has had do does did will would could should may might shall can not no nor yet so because since although though while unless until if when where who what which how their they them this that these those its it i me my we us our you your'.split(' '));
    for (const w of words) {
        const clean = w.toLowerCase().replace(/[^a-z]/g, '');
        if (clean.length > 2 && !stopWords.has(clean)) freq[clean] = (freq[clean] || 0) + 1;
    }
    const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const maxFreq = topWords[0] ? topWords[0][1] : 1;

    res.innerHTML = `
    <!-- Score cards -->
    <div class="grid gap-4 mb-5" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">
        ${[
            { label: 'Flesch Score', value: flesch, sub: fleschLabel, color: flesch >= 60 ? 'var(--success)' : flesch >= 40 ? 'var(--warning)' : 'var(--danger)' },
            { label: 'F-K Grade', value: 'G' + fkGrade, sub: 'Grade level', color: 'var(--accent)' },
            { label: 'Gunning Fog', value: fogIndex, sub: 'Fog Index', color: fogIndex < 12 ? 'var(--success)' : fogIndex < 17 ? 'var(--warning)' : 'var(--danger)' },
            smog ? { label: 'SMOG Index', value: smog, sub: 'Grade level', color: 'var(--accent-2)' } : null,
            { label: 'Avg Sentence', value: Math.round(avgWordsPerSentence * 10)/10, sub: 'words/sentence', color: 'var(--ink)' },
            { label: 'Complex Words', value: complexWords, sub: '3+ syllables', color: 'var(--muted)' },
        ].filter(Boolean).map(c => `<div class="stat-card text-center">
            <div class="stat-label mb-2">${c.label}</div>
            <div style="font-size:1.8rem;font-weight:800;color:${c.color};">${c.value}</div>
            <div style="font-size:10px;color:var(--muted);margin-top:2px;">${c.sub}</div>
        </div>`).join('')}
    </div>

    <!-- Top keywords word frequency -->
    ${topWords.length ? `<div class="glass-card p-4 sm:p-5 mb-5">
        <div class="stat-label mb-3">Top Keywords</div>
        ${topWords.map(([w, count]) => `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
            <span style="width:110px;font-weight:700;font-size:13px;color:var(--ink);">${escapeHtml(w)}</span>
            <div style="flex:1;background:var(--border);border-radius:100px;height:8px;">
                <div style="width:${Math.round(count/maxFreq*100)}%;background:linear-gradient(90deg,var(--accent),#818cf8);border-radius:100px;height:8px;transition:width .5s;"></div>
            </div>
            <span style="font-size:12px;color:var(--muted);min-width:28px;text-align:right;">${count}×</span>
        </div>`).join('')}
    </div>` : ''}

    <!-- Long sentences -->
    <div class="glass-card p-4 sm:p-5">
        <div class="stat-label mb-3">Sentence Length Analysis</div>
        ${sentences.slice(0,10).map(s => {
            const wc = s.trim().split(/\s+/).length;
            const cls = wc > 25 ? 'tag-issue' : wc > 15 ? 'tag-warn' : 'tag-good';
            return `<div style="display:flex;align-items:baseline;gap:10px;margin-bottom:8px;font-size:13px;line-height:1.5;">
                <span class="tag ${cls}" style="flex-shrink:0;">${wc}w</span>
                <span style="color:var(--ink);">${escapeHtml(s.trim().slice(0,120))}${s.trim().length > 120 ? '…' : ''}</span>
            </div>`;
        }).join('')}
        ${sentences.length > 10 ? `<div style="font-size:12px;color:var(--muted);margin-top:6px;">… and ${sentences.length - 10} more sentences</div>` : ''}
    </div>`;
    res.style.display = '';
}

function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
}
