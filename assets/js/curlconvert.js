// cURL to Fetch / Axios / Python / Go Converter — 100% client-side
(function () {
    let _target = 'fetch';

    function tokenize(cmd) {
        const cleaned = cmd.replace(/\\\r?\n/g, ' ');
        const tokens = [];
        const re = /'([^']*)'|"((?:\\.|[^"\\])*)"|(\S+)/g;
        let m;
        while ((m = re.exec(cleaned)) !== null) {
            if (m[1] !== undefined) tokens.push(m[1]);
            else if (m[2] !== undefined) tokens.push(m[2].replace(/\\"/g, '"'));
            else tokens.push(m[3]);
        }
        return tokens;
    }

    function parseCurl(cmd) {
        const toks = tokenize(cmd);
        let url = '';
        let method = 'GET';
        const headers = {};
        let body = null;
        let auth = null;

        for (let i = 0; i < toks.length; i++) {
            const t = toks[i];
            if (t === 'curl') continue;
            if ((t === '-X' || t === '--request') && toks[i + 1]) { method = toks[++i].toUpperCase(); }
            else if ((t === '-H' || t === '--header') && toks[i + 1]) {
                const h = toks[++i];
                const idx = h.indexOf(':');
                if (idx > 0) headers[h.slice(0, idx).trim()] = h.slice(idx + 1).trim();
            } else if ((t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') && toks[i + 1]) {
                body = toks[++i];
                if (method === 'GET') method = 'POST';
            } else if ((t === '-u' || t === '--user') && toks[i + 1]) {
                auth = toks[++i];
            } else if (t === '--url' && toks[i + 1]) {
                url = toks[++i];
            } else if (!t.startsWith('-') && /^https?:\/\//i.test(t)) {
                url = t;
            }
        }
        if (auth && !headers.Authorization) {
            headers.Authorization = `Basic ${btoa(auth)}`;
        }
        return { url: url || 'https://api.example.com/resource', method, headers, body };
    }

    function toFetch(p) {
        const opts = [`  method: '${p.method}'`];
        if (Object.keys(p.headers).length) opts.push(`  headers: ${JSON.stringify(p.headers, null, 2).replace(/\n/g, '\n  ')}`);
        if (p.body !== null) opts.push(`  body: ${JSON.stringify(p.body)}`);
        return `const response = await fetch('${p.url}', {\n${opts.join(',\n')}\n});\nconst data = await response.json();\nconsole.log(data);`;
    }

    function toAxios(p) {
        const cfg = [`  method: '${p.method.toLowerCase()}'`, `  url: '${p.url}'`];
        if (Object.keys(p.headers).length) cfg.push(`  headers: ${JSON.stringify(p.headers, null, 2).replace(/\n/g, '\n  ')}`);
        if (p.body !== null) {
            try { cfg.push(`  data: ${JSON.stringify(JSON.parse(p.body), null, 2).replace(/\n/g, '\n  ')}`); }
            catch { cfg.push(`  data: ${JSON.stringify(p.body)}`); }
        }
        return `import axios from 'axios';\n\nconst { data } = await axios({\n${cfg.join(',\n')}\n});\nconsole.log(data);`;
    }

    function toPython(p) {
        const lines = ['import requests', ''];
        lines.push(`url = ${JSON.stringify(p.url)}`);
        if (Object.keys(p.headers).length) lines.push(`headers = ${JSON.stringify(p.headers, null, 2)}`);
        if (p.body !== null) lines.push(`data = ${JSON.stringify(p.body)}`);
        const args = ['url'];
        if (Object.keys(p.headers).length) args.push('headers=headers');
        if (p.body !== null) args.push('data=data');
        lines.push(`response = requests.${p.method.toLowerCase()}(${args.join(', ')})`);
        lines.push('print(response.status_code, response.text)');
        return lines.join('\n');
    }

    function toGo(p) {
        const bodyDecl = p.body !== null ? `bytes.NewBufferString(${JSON.stringify(p.body)})` : 'nil';
        const imports = p.body !== null ? '(\n\t"bytes"\n\t"fmt"\n\t"io"\n\t"net/http"\n)' : '(\n\t"fmt"\n\t"io"\n\t"net/http"\n)';
        const hdrs = Object.entries(p.headers).map(([k, v]) => `\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})`).join('\n');
        return `package main\n\nimport ${imports}\n\nfunc main() {\n\treq, _ := http.NewRequest(${JSON.stringify(p.method)}, ${JSON.stringify(p.url)}, ${bodyDecl})\n${hdrs ? hdrs + '\n' : ''}\tresp, err := http.DefaultClient.Do(req)\n\tif err != nil { panic(err) }\n\tdefer resp.Body.Close()\n\tbody, _ := io.ReadAll(resp.Body)\n\tfmt.Println(resp.StatusCode, string(body))\n}`;
    }

    window.curlSetTarget = function (t) {
        _target = t;
        document.querySelectorAll('[data-curl-target]').forEach(b => b.classList.toggle('active', b.dataset.curlTarget === t));
        window.curlConvert();
    };

    window.curlConvert = function () {
        const input = document.getElementById('curlInput')?.value || '';
        const out = document.getElementById('curlOutput');
        if (!out) return;
        const parsed = parseCurl(input);
        out.value = _target === 'fetch' ? toFetch(parsed)
            : _target === 'axios' ? toAxios(parsed)
            : _target === 'python' ? toPython(parsed)
            : toGo(parsed);
    };

    window.curlCopy = function (btn) {
        const out = document.getElementById('curlOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('curlInput')) window.curlConvert();
    });
})();
