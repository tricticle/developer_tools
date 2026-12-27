// Docker Run to docker-compose.yml Converter — 100% client-side
(function () {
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

    window.dcConvert = function () {
        const raw = document.getElementById('dcInput')?.value || '';
        const out = document.getElementById('dcOutput');
        if (!out) return;
        const toks = tokenize(raw);

        let name = 'app';
        let image = '';
        let restart = '';
        const ports = [];
        const vols = [];
        const envs = [];
        const networks = [];
        const cmdParts = [];
        let foundImage = false;

        for (let i = 0; i < toks.length; i++) {
            const t = toks[i];
            if (t === 'docker' || t === 'run' || t === '-d' || t === '--detach' || t === '-it' || t === '-ti' || t === '--rm') continue;
            if (foundImage) { cmdParts.push(t); continue; }
            if ((t === '--name') && toks[i + 1]) name = toks[++i];
            else if ((t === '-p' || t === '--publish') && toks[i + 1]) ports.push(toks[++i]);
            else if ((t === '-v' || t === '--volume') && toks[i + 1]) vols.push(toks[++i]);
            else if ((t === '-e' || t === '--env') && toks[i + 1]) envs.push(toks[++i]);
            else if ((t === '--restart') && toks[i + 1]) restart = toks[++i];
            else if ((t === '--network' || t === '--net') && toks[i + 1]) networks.push(toks[++i]);
            else if (!t.startsWith('-')) { image = t; foundImage = true; }
        }

        if (!image) { out.value = '# Enter a valid docker run command including an image name.'; return; }

        const lines = ['services:', `  ${name}:`, `    image: ${image}`, `    container_name: ${name}`];
        if (restart) lines.push(`    restart: ${restart}`);
        if (ports.length) {
            lines.push('    ports:');
            ports.forEach(p => lines.push(`      - "${p}"`));
        }
        if (envs.length) {
            lines.push('    environment:');
            envs.forEach(e => lines.push(`      - ${e}`));
        }
        if (vols.length) {
            lines.push('    volumes:');
            vols.forEach(v => lines.push(`      - ${v}`));
        }
        if (networks.length) {
            lines.push('    networks:');
            networks.forEach(n => lines.push(`      - ${n}`));
        }
        if (cmdParts.length) {
            lines.push(`    command: ${JSON.stringify(cmdParts)}`);
        }
        out.value = lines.join('\n');
    };

    window.dcCopy = function (btn) {
        const out = document.getElementById('dcOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('dcInput')) window.dcConvert();
    });
})();
