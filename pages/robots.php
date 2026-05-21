<?php /* Page: robots — included by index.php */ ?>

<div id="page-robots" class="page-section">
    <div class="flex items-center gap-3 mb-6">
        <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#ec4899,#db2777);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(236,72,153,.3);">
            <i data-lucide="shield" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div>
            <h2 class="heading font-bold text-xl" style="color:var(--ink);">robots.txt &amp; ads.txt Validator</h2>
            <p class="text-sm" style="color:var(--muted);">Verify that your site exposes `robots.txt`, `ads.txt`, and sitemap directives correctly for search engines and AdSense.</p>
        </div>
    </div>

    <div class="glass-card p-4 sm:p-5 mb-5">
        <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <div class="relative flex-1">
                <i data-lucide="globe" class="icon absolute left-3.5 top-1/2 -translate-y-1/2" style="color:var(--muted);pointer-events:none;"></i>
                <input type="text" id="robotsUrl" placeholder="e.g. example.com or https://example.com" class="search-input"
                    oninput="syncDomainInput('robotsUrl')"
                    onkeydown="if(event.key==='Enter')runRobotsValidation()">
            </div>
            <button onclick="runRobotsValidation()" id="robotsBtn" class="btn-primary">
                <i data-lucide="shield-check" class="icon"></i> Validate
            </button>
        </div>
        <p class="text-xs" style="color:var(--muted);margin-top:4px;">This tool uses a server-side request to retrieve site files and bypass client-side CORS restrictions.</p>
        <p class="text-xs" style="color:var(--muted);margin-top:4px;">If your files were updated recently, CDN or Cloudflare cache can delay `robots.txt` / `ads.txt` availability. Wait a few minutes and recheck if the file is still missing.</p>
    </div>

    <div id="robotsResult" style="display:none;" class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="glass-card p-4 overflow-hidden">
            <h3 class="heading font-bold text-sm mb-3">Summary</h3>
            <div id="robotsSummary" class="space-y-2 text-sm" style="color:var(--ink);"></div>
        </div>
        <div class="glass-card p-4 overflow-hidden">
            <h3 class="heading font-bold text-sm mb-3">robots.txt</h3>
            <div id="robotsInfo" class="text-sm mb-2" style="color:var(--ink);"></div>
            <pre id="robotsContent" class="code-block" style="white-space:pre-wrap;word-break:break-word;max-height:300px;overflow:auto;">Loading…</pre>
        </div>
        <div class="glass-card p-4 overflow-hidden">
            <h3 class="heading font-bold text-sm mb-3">ads.txt</h3>
            <div id="adsInfo" class="text-sm mb-2" style="color:var(--ink);"></div>
            <pre id="adsContent" class="code-block" style="white-space:pre-wrap;word-break:break-word;max-height:300px;overflow:auto;">Loading…</pre>
        </div>
    </div>
</div><!-- /page-robots -->
