// HTTP Status Code & MIME Type Reference — 100% client-side
(function () {
    const STATUS_CODES = [
        ['100', 'Continue', 'Client should continue sending request body.'],
        ['101', 'Switching Protocols', 'Server agrees to switch protocol (e.g. WebSocket).'],
        ['200', 'OK', 'Standard successful HTTP response.'],
        ['201', 'Created', 'Resource created successfully (typically POST).'],
        ['202', 'Accepted', 'Accepted for asynchronous processing.'],
        ['204', 'No Content', 'Success with empty response body.'],
        ['206', 'Partial Content', 'Byte-range partial response (video/downloads).'],
        ['301', 'Moved Permanently', 'Permanent redirect; search engines transfer authority.'],
        ['302', 'Found', 'Temporary redirect (method may change to GET).'],
        ['304', 'Not Modified', 'Cached version is still fresh; no body sent.'],
        ['307', 'Temporary Redirect', 'Temporary redirect preserving HTTP method and body.'],
        ['308', 'Permanent Redirect', 'Permanent redirect preserving HTTP method and body.'],
        ['400', 'Bad Request', 'Malformed syntax or invalid parameters.'],
        ['401', 'Unauthorized', 'Authentication required or invalid credentials.'],
        ['403', 'Forbidden', 'Authenticated or known client lacks permission.'],
        ['404', 'Not Found', 'Requested resource does not exist.'],
        ['405', 'Method Not Allowed', 'HTTP method not supported on this endpoint.'],
        ['408', 'Request Timeout', 'Server timed out waiting for the request.'],
        ['409', 'Conflict', 'Request conflicts with current resource state.'],
        ['410', 'Gone', 'Resource permanently removed with no forwarding address.'],
        ['413', 'Content Too Large', 'Payload exceeds server upload limit.'],
        ['415', 'Unsupported Media Type', 'Content-Type format rejected by server.'],
        ['422', 'Unprocessable Content', 'Valid syntax but semantic validation failed.'],
        ['429', 'Too Many Requests', 'Rate limit exceeded; check Retry-After header.'],
        ['500', 'Internal Server Error', 'Unexpected server-side exception.'],
        ['502', 'Bad Gateway', 'Upstream proxy/service returned an invalid response.'],
        ['503', 'Service Unavailable', 'Server temporarily overloaded or in maintenance.'],
        ['504', 'Gateway Timeout', 'Upstream service failed to respond in time.']
    ];

    const MIME_TYPES = [
        ['.json', 'application/json', 'JSON structured data'],
        ['.html', 'text/html; charset=utf-8', 'HTML document'],
        ['.css', 'text/css; charset=utf-8', 'Cascading Style Sheet'],
        ['.js / .mjs', 'text/javascript; charset=utf-8', 'JavaScript ES module or script'],
        ['.xml', 'application/xml', 'XML document / sitemap'],
        ['.svg', 'image/svg+xml', 'Scalable Vector Graphics'],
        ['.png', 'image/png', 'Portable Network Graphics'],
        ['.jpg / .jpeg', 'image/jpeg', 'JPEG raster image'],
        ['.webp', 'image/webp', 'WebP compressed image'],
        ['.avif', 'image/avif', 'AVIF compressed image'],
        ['.woff2', 'font/woff2', 'WOFF2 web font'],
        ['.pdf', 'application/pdf', 'PDF document'],
        ['.zip', 'application/zip', 'ZIP archive'],
        ['.csv', 'text/csv; charset=utf-8', 'Comma-separated values'],
        ['.txt', 'text/plain; charset=utf-8', 'Plain UTF-8 text'],
        ['.wasm', 'application/wasm', 'WebAssembly binary module'],
        ['.mp4', 'video/mp4', 'MP4 video stream'],
        ['.mp3', 'audio/mpeg', 'MP3 audio stream'],
        ['.ico', 'image/x-icon', 'Favicon icon file']
    ];

    let _mode = 'status';

    window.httpRefSetMode = function (mode) {
        _mode = mode;
        document.querySelectorAll('[data-httpref-mode]').forEach(b => b.classList.toggle('active', b.dataset.httprefMode === mode));
        window.httpRefRender();
    };

    window.httpRefRender = function () {
        const q = (document.getElementById('httpRefSearch')?.value || '').toLowerCase().trim();
        const wrap = document.getElementById('httpRefList');
        if (!wrap) return;
        const rows = _mode === 'status' ? STATUS_CODES : MIME_TYPES;
        const filtered = rows.filter(r => r.join(' ').toLowerCase().includes(q));
        wrap.innerHTML = '';
        if (!filtered.length) {
            wrap.innerHTML = '<div class="cb-kv-row"><span class="cb-kv-key">No matching entries found.</span></div>';
            return;
        }
        filtered.forEach(([a, b, c]) => {
            const row = document.createElement('div');
            row.className = 'cb-kv-row';
            const left = document.createElement('div');
            left.style.display = 'flex';
            left.style.alignItems = 'center';
            left.style.gap = '10px';
            const code = document.createElement('code');
            code.className = 'tag tag-info mono';
            code.textContent = a;
            const name = document.createElement('strong');
            name.style.fontFamily = 'var(--font-mono)';
            name.style.fontSize = '13px';
            name.textContent = b;
            left.appendChild(code);
            left.appendChild(name);
            const desc = document.createElement('span');
            desc.className = 'text-sm';
            desc.style.color = 'var(--muted)';
            desc.textContent = c;
            row.appendChild(left);
            row.appendChild(desc);
            wrap.appendChild(row);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('httpRefList')) window.httpRefRender();
    });
})();
