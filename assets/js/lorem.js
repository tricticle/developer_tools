// Lorem Ipsum Generator

let _loremType = 'paragraphs';
let _loremVar  = 'classic';

const LOREM_WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip commodo consequat duis aute irure dolor reprehenderit voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

const HIPSTER_WORDS = 'artisan heirloom pour-over roof party bespoke normcore tumblr aesthetic mlkshk venmo viral hashtag dreamcatcher raw denim vaporwave quinoa sriracha hoodie ennui distillery sustainable mumblecore kale chips tattooed meggings fanny pack banjo ethical actually retro craft beer taxidermy gentrify fixie lomo stumptown bicycle rights man bun glossier tote bag cred activated charcoal coloring book crucifix succulents ugh poke small batch intelligentsia pabst blue ribbon wayfarers'.split(' ');

function loremSetType(t) {
    _loremType = t;
    ['paragraphs','sentences','words','list'].forEach(x => document.getElementById('loremType' + x.charAt(0).toUpperCase() + x.slice(1)).classList.toggle('active', x === t));
    loremGenerate();
}

function loremSetVar(v) {
    _loremVar = v;
    document.getElementById('loremVarClassic').classList.toggle('active', v === 'classic');
    document.getElementById('loremVarHipster').classList.toggle('active', v === 'hipster');
    loremGenerate();
}

function loremGenerate() {
    const count = Math.max(1, Math.min(100, parseInt(document.getElementById('loremCount').value) || 3));
    const startLorem = document.getElementById('loremStartLorem').checked;
    const words = _loremVar === 'classic' ? LOREM_WORDS : HIPSTER_WORDS;
    const out = document.getElementById('loremOutput');
    let html = '';

    if (_loremType === 'words') {
        let result = loremWords(count, words);
        if (startLorem && _loremVar === 'classic') result = 'Lorem ipsum ' + result.replace(/^lorem ipsum /i, '');
        html = escapeHtml(result);
    } else if (_loremType === 'sentences') {
        const sents = [];
        for (let i = 0; i < count; i++) sents.push(loremSentence(words));
        if (startLorem && _loremVar === 'classic') sents[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
        html = escapeHtml(sents.join(' '));
    } else if (_loremType === 'paragraphs') {
        const paras = [];
        for (let i = 0; i < count; i++) {
            const sentCount = 3 + Math.floor(Math.random() * 4);
            const sents = [];
            for (let j = 0; j < sentCount; j++) sents.push(loremSentence(words));
            if (i === 0 && startLorem && _loremVar === 'classic') sents[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
            paras.push(sents.join(' '));
        }
        html = paras.map(p => `<p style="margin:0 0 1em;">${escapeHtml(p)}</p>`).join('');
    } else if (_loremType === 'list') {
        const items = [];
        for (let i = 0; i < count; i++) items.push(loremSentence(words, 3, 8));
        html = '<ul style="margin:0;padding-left:1.5em;">' + items.map(i => `<li style="margin-bottom:4px;">${escapeHtml(i)}</li>`).join('') + '</ul>';
    }

    out.innerHTML = html;
}

function loremWords(n, words) {
    let result = [];
    for (let i = 0; i < n; i++) result.push(words[Math.floor(Math.random() * words.length)]);
    return result.join(' ');
}

function loremSentence(words, minW = 6, maxW = 14) {
    const count = minW + Math.floor(Math.random() * (maxW - minW));
    let sentence = loremWords(count, words);
    sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
    // Add comma somewhere in the middle
    if (count > 8) {
        const pos = 3 + Math.floor(Math.random() * (count - 5));
        const wordArr = sentence.split(' ');
        wordArr[pos] = wordArr[pos] + ',';
        sentence = wordArr.join(' ');
    }
    return sentence + '.';
}

function loremCopy() {
    const out = document.getElementById('loremOutput');
    copyText(out.innerText || out.textContent, document.getElementById('loremCopyBtn'));
}

document.addEventListener('DOMContentLoaded', loremGenerate);
