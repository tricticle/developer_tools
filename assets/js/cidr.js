// IPv4 CIDR & Subnet Calculator — 100% client-side

(function () {
    function ipv4ToInt(ip) {
        const parts = ip.trim().split('.');
        if (parts.length !== 4) return null;
        let num = 0;
        for (let i = 0; i < 4; i++) {
            if (!/^\d{1,3}$/.test(parts[i])) return null;
            const oct = parseInt(parts[i], 10);
            if (oct < 0 || oct > 255) return null;
            num = ((num << 8) + oct) >>> 0;
        }
        return num;
    }

    function intToIpv4(num) {
        return [
            (num >>> 24) & 255,
            (num >>> 16) & 255,
            (num >>> 8) & 255,
            num & 255
        ].join('.');
    }

    function intToBin(num) {
        return [
            ((num >>> 24) & 255).toString(2).padStart(8, '0'),
            ((num >>> 16) & 255).toString(2).padStart(8, '0'),
            ((num >>> 8) & 255).toString(2).padStart(8, '0'),
            (num & 255).toString(2).padStart(8, '0')
        ].join('.');
    }

    function getIpClass(firstOctet) {
        if (firstOctet < 128) return 'A';
        if (firstOctet < 192) return 'B';
        if (firstOctet < 224) return 'C';
        if (firstOctet < 240) return 'D (Multicast)';
        return 'E (Reserved)';
    }

    function isPrivateIp(intVal) {
        const a = (intVal >>> 24) & 255;
        const b = (intVal >>> 16) & 255;
        if (a === 10) return 'Private (RFC 1918)';
        if (a === 172 && b >= 16 && b <= 31) return 'Private (RFC 1918)';
        if (a === 192 && b === 168) return 'Private (RFC 1918)';
        if (a === 127) return 'Loopback (RFC 1122)';
        if (a === 169 && b === 254) return 'Link-Local (RFC 3927)';
        if (a === 100 && b >= 64 && b <= 127) return 'Carrier-Grade NAT (RFC 6598)';
        if (a >= 224 && a <= 239) return 'Multicast';
        return 'Public / Routable';
    }

    function cidrCopyText(text, btn) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(() => {
            if (!btn) return;
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    }

    window.cidrSetPreset = function (val) {
        const input = document.getElementById('cidrInput');
        if (input) {
            input.value = val;
            window.cidrCalculate();
        }
    };

    window.cidrCalculate = function () {
        const input = document.getElementById('cidrInput');
        const out = document.getElementById('cidrResult');
        const err = document.getElementById('cidrError');
        if (!input || !out || !err) return;

        const raw = input.value.trim();
        const match = raw.match(/^([0-9.]+)\s*\/\s*(\d{1,2})$/);
        if (!match) {
            err.textContent = 'Enter a valid IPv4 CIDR block (for example 192.168.1.0/24).';
            err.style.display = 'block';
            out.style.display = 'none';
            return;
        }

        const ipInt = ipv4ToInt(match[1]);
        const prefix = parseInt(match[2], 10);
        if (ipInt === null || prefix < 0 || prefix > 32) {
            err.textContent = 'IP octets must be 0–255 and prefix length must be /0–/32.';
            err.style.display = 'block';
            out.style.display = 'none';
            return;
        }

        err.style.display = 'none';
        out.style.display = 'block';

        const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
        const wildcard = (~mask) >>> 0;
        const network = (ipInt & mask) >>> 0;
        const broadcast = (network | wildcard) >>> 0;
        const totalAddresses = Math.pow(2, 32 - prefix);

        let usableHosts = 0;
        let firstHost = 'N/A';
        let lastHost = 'N/A';
        if (prefix === 32) {
            usableHosts = 1;
            firstHost = intToIpv4(network);
            lastHost = intToIpv4(network);
        } else if (prefix === 31) {
            usableHosts = 2;
            firstHost = intToIpv4(network);
            lastHost = intToIpv4(broadcast);
        } else {
            usableHosts = Math.max(0, totalAddresses - 2);
            firstHost = intToIpv4((network + 1) >>> 0);
            lastHost = intToIpv4((broadcast - 1) >>> 0);
        }

        const firstOctet = (network >>> 24) & 255;
        const rows = [
            ['CIDR notation', `${intToIpv4(network)}/${prefix}`],
            ['Network address', intToIpv4(network)],
            ['Broadcast address', intToIpv4(broadcast)],
            ['Subnet mask', intToIpv4(mask)],
            ['Wildcard mask', intToIpv4(wildcard)],
            ['First usable host', firstHost],
            ['Last usable host', lastHost],
            ['Usable hosts', usableHosts.toLocaleString()],
            ['Total IP addresses', totalAddresses.toLocaleString()],
            ['IP class', getIpClass(firstOctet)],
            ['Address scope', isPrivateIp(network)],
            ['IP in binary', intToBin(ipInt)],
            ['Mask in binary', intToBin(mask)]
        ];

        const grid = document.getElementById('cidrGrid');
        if (grid) {
            grid.innerHTML = '';
            rows.forEach(([label, value]) => {
                const row = document.createElement('div');
                row.className = 'cb-kv-row';
                const k = document.createElement('span');
                k.className = 'cb-kv-key';
                k.textContent = label;
                const right = document.createElement('div');
                right.className = 'cb-kv-val-wrap';
                const v = document.createElement('code');
                v.className = 'cb-kv-val';
                v.textContent = value;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cb-mini-btn';
                btn.textContent = 'Copy';
                btn.addEventListener('click', () => cidrCopyText(value, btn));
                right.appendChild(v);
                right.appendChild(btn);
                row.appendChild(k);
                row.appendChild(right);
                grid.appendChild(row);
            });
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('cidrInput')) {
            window.cidrCalculate();
        }
    });
})();
