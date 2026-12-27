// Schema.org / JSON-LD Generator — 100% client-side
(function () {
    const FIELDS = {
        Article: [
            ['headline', 'Headline', 'How to Build Faster Web Apps'],
            ['url', 'Page URL', 'https://example.com/article'],
            ['image', 'Image URL', 'https://example.com/cover.jpg'],
            ['author', 'Author name', 'Jordan Lee'],
            ['datePublished', 'Date published (YYYY-MM-DD)', '2026-12-01'],
            ['publisher', 'Publisher name', 'Example Media']
        ],
        FAQPage: [
            ['q1', 'Question 1', 'Is this tool free to use?'],
            ['a1', 'Answer 1', 'Yes, every tool runs directly in your browser without login.'],
            ['q2', 'Question 2', 'Is my data stored?'],
            ['a2', 'Answer 2', 'No, client-side tools never upload your input.']
        ],
        Product: [
            ['name', 'Product name', 'Pro Developer Keyboard'],
            ['description', 'Description', 'Compact tactile mechanical keyboard.'],
            ['image', 'Image URL', 'https://example.com/product.jpg'],
            ['brand', 'Brand', 'KeyWorks'],
            ['price', 'Price', '149.00'],
            ['priceCurrency', 'Currency (USD/EUR)', 'USD']
        ],
        LocalBusiness: [
            ['name', 'Business name', 'Northside Studio'],
            ['url', 'Website URL', 'https://example.com'],
            ['telephone', 'Phone', '+1-555-0142'],
            ['streetAddress', 'Street address', '120 Market St'],
            ['addressLocality', 'City', 'Austin'],
            ['addressCountry', 'Country code', 'US']
        ],
        BreadcrumbList: [
            ['items', 'Items (Name|URL per line)', 'Home|https://example.com/\nTools|https://example.com/tools\nSEO|https://example.com/tools/seo']
        ]
    };

    window.scRenderFields = function () {
        const type = document.getElementById('scType')?.value || 'Article';
        const wrap = document.getElementById('scFields');
        if (!wrap) return;
        wrap.innerHTML = '';
        (FIELDS[type] || []).forEach(([key, label, def]) => {
            const box = document.createElement('div');
            const lbl = document.createElement('label');
            lbl.className = 'text-xs block mb-1';
            lbl.style.color = 'var(--muted)';
            lbl.textContent = label;
            const isArea = key === 'items' || key.startsWith('a');
            const el = document.createElement(isArea ? 'textarea' : 'input');
            el.id = 'sc_f_' + key;
            el.className = isArea ? 'case-textarea' : 'search-input';
            if (isArea) el.rows = 3;
            else el.type = 'text';
            el.value = def;
            el.addEventListener('input', window.scGenerate);
            box.appendChild(lbl);
            box.appendChild(el);
            wrap.appendChild(box);
        });
        window.scGenerate();
    };

    window.scGenerate = function () {
        const type = document.getElementById('scType')?.value || 'Article';
        const g = (k) => (document.getElementById('sc_f_' + k)?.value || '').trim();
        let data = { '@context': 'https://schema.org', '@type': type };

        if (type === 'Article') {
            data.headline = g('headline');
            data.url = g('url');
            data.image = g('image');
            data.datePublished = g('datePublished');
            data.author = { '@type': 'Person', name: g('author') };
            data.publisher = { '@type': 'Organization', name: g('publisher') };
        } else if (type === 'FAQPage') {
            data.mainEntity = [];
            [['q1', 'a1'], ['q2', 'a2']].forEach(([q, a]) => {
                if (g(q)) data.mainEntity.push({ '@type': 'Question', name: g(q), acceptedAnswer: { '@type': 'Answer', text: g(a) } });
            });
        } else if (type === 'Product') {
            data.name = g('name');
            data.description = g('description');
            data.image = g('image');
            data.brand = { '@type': 'Brand', name: g('brand') };
            data.offers = { '@type': 'Offer', price: g('price'), priceCurrency: g('priceCurrency') || 'USD', availability: 'https://schema.org/InStock' };
        } else if (type === 'LocalBusiness') {
            data.name = g('name');
            data.url = g('url');
            data.telephone = g('telephone');
            data.address = { '@type': 'PostalAddress', streetAddress: g('streetAddress'), addressLocality: g('addressLocality'), addressCountry: g('addressCountry') };
        } else if (type === 'BreadcrumbList') {
            data.itemListElement = g('items').split('\n').map(l => l.trim()).filter(Boolean).map((line, i) => {
                const [name, item] = line.split('|').map(s => s.trim());
                return { '@type': 'ListItem', position: i + 1, name: name || '', item: item || '' };
            });
        }

        const out = document.getElementById('scOutput');
        if (out) {
            out.value = `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
        }
    };

    window.scCopy = function (btn) {
        const out = document.getElementById('scOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('scType')) window.scRenderFields();
    });
})();
