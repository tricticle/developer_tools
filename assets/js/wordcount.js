// Advanced Word & Character Counter

function wcAnalyze() {
    const text = document.getElementById('wcInput').value;

    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 1).length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0).length || (text.trim() ? 1 : 0);
    const lines = text ? text.split('\n').length : 0;

    const readTime = Math.max(1, Math.ceil(words / 238));
    const speakTime = Math.max(1, Math.ceil(words / 130));

    document.getElementById('wcChars').textContent = chars.toLocaleString();
    document.getElementById('wcCharsNoSpace').textContent = charsNoSpace.toLocaleString();
    document.getElementById('wcWords').textContent = words.toLocaleString();
    document.getElementById('wcSentences').textContent = sentences.toLocaleString();
    document.getElementById('wcParagraphs').textContent = paragraphs.toLocaleString();
    document.getElementById('wcLines').textContent = lines.toLocaleString();
    document.getElementById('wcReadTime').textContent = readTime < 60 ? readTime + ' min' : Math.floor(readTime/60) + 'h ' + (readTime%60) + 'm';
    document.getElementById('wcSpeakTime').textContent = speakTime < 60 ? speakTime + ' min' : Math.floor(speakTime/60) + 'h ' + (speakTime%60) + 'm';

    if (!text.trim()) {
        document.getElementById('wcKeywordsWrap').style.display = 'none';
        document.getElementById('wcSentencesWrap').style.display = 'none';
        return;
    }

    // Top keywords
    const stopWords = new Set('a an the and or but in on at to for of with is are was were be been being have has had do does did will would could should may might shall can not no nor yet so because since although though while unless until if when where who what which how their they them this that these those its it i me my we us our you your'.split(' '));
    const freq = {};
    text.trim().split(/\s+/).forEach(w => {
        const clean = w.toLowerCase().replace(/[^a-z']/g, '');
        if (clean.length > 2 && !stopWords.has(clean)) freq[clean] = (freq[clean] || 0) + 1;
    });
    const top = Object.entries(freq).sort((a,b) => b[1]-a[1]).slice(0,12);
    const maxF = top[0] ? top[0][1] : 1;

    document.getElementById('wcKeywords').innerHTML = top.map(([w, c]) =>
        `<div style="display:flex;align-items:center;gap:10px;margin-bottom:7px;">
            <span style="width:110px;font-weight:700;font-size:13px;">${escapeHtml(w)}</span>
            <div style="flex:1;background:var(--border);border-radius:100px;height:7px;">
                <div style="width:${Math.round(c/maxF*100)}%;background:linear-gradient(90deg,var(--accent),#818cf8);border-radius:100px;height:7px;transition:width .4s;"></div>
            </div>
            <span style="font-size:12px;color:var(--muted);min-width:26px;text-align:right;">${c}×</span>
        </div>`).join('');
    document.getElementById('wcKeywordsWrap').style.display = top.length ? '' : 'none';

    // Sentence length analysis
    const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 1).slice(0, 15);
    document.getElementById('wcSentenceList').innerHTML = sents.map(s => {
        const wc = s.trim().split(/\s+/).length;
        const cls = wc > 25 ? 'tag-issue' : wc > 15 ? 'tag-warn' : 'tag-good';
        return `<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px;font-size:13px;">
            <span class="tag ${cls}" style="flex-shrink:0;">${wc}w</span>
            <span style="color:var(--ink);">${escapeHtml(s.trim().slice(0,100))}${s.trim().length > 100 ? '…' : ''}</span>
        </div>`;
    }).join('');
    document.getElementById('wcSentencesWrap').style.display = sents.length ? '' : 'none';
}
