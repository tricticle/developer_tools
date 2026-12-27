/* Simple Invoice & Quote Generator (Client-Side Print / Export) */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  let items = [
    { desc: 'Website Redesign & Development', qty: 1, rate: 2400 },
    { desc: 'SEO Setup & Launch QA', qty: 4, rate: 120 }
  ];

  function invRenderItems() {
    const wrap = document.getElementById('invItemsList');
    if (!wrap) return;
    wrap.innerHTML = items
      .map(
        (it, i) => `
      <div class="grid sm:grid-cols-12 gap-2 items-center mb-2">
        <input type="text" class="search-input sm:col-span-6" value="${esc(it.desc)}" placeholder="Description" oninput="invUpdateItem(${i}, 'desc', this.value)">
        <input type="number" class="search-input mono sm:col-span-2" min="0" step="any" value="${it.qty}" placeholder="Qty" oninput="invUpdateItem(${i}, 'qty', this.value)">
        <input type="number" class="search-input mono sm:col-span-3" min="0" step="any" value="${it.rate}" placeholder="Rate" oninput="invUpdateItem(${i}, 'rate', this.value)">
        <button type="button" class="cb-mini-btn sm:col-span-1" onclick="invRemoveItem(${i})" aria-label="Remove item">×</button>
      </div>`
      )
      .join('');
    invRenderPreview();
  }

  function invAddItem() {
    items.push({ desc: 'New Service Item', qty: 1, rate: 100 });
    invRenderItems();
  }

  function invRemoveItem(idx) {
    if (items.length <= 1) return;
    items.splice(idx, 1);
    invRenderItems();
  }

  function invUpdateItem(idx, key, val) {
    if (!items[idx]) return;
    if (key === 'desc') items[idx].desc = val;
    else items[idx][key] = Math.max(0, parseFloat(val) || 0);
    invRenderPreview();
  }

  function invRenderPreview() {
    const preview = document.getElementById('invPreview');
    if (!preview) return;
    const from = document.getElementById('invFrom')?.value || 'Your Studio LLC';
    const to = document.getElementById('invTo')?.value || 'Client Name';
    const num = document.getElementById('invNumber')?.value || 'INV-1001';
    const date = document.getElementById('invDate')?.value || new Date().toISOString().slice(0, 10);
    const due = document.getElementById('invDue')?.value || '';
    const taxPct = Math.max(0, parseFloat(document.getElementById('invTax')?.value || '0') || 0);
    const discPct = Math.max(0, Math.min(100, parseFloat(document.getElementById('invDisc')?.value || '0') || 0));
    const cur = document.getElementById('invCurrency')?.value || '$';
    const notes = document.getElementById('invNotes')?.value || '';

    const subtotal = items.reduce((s, it) => s + (it.qty || 0) * (it.rate || 0), 0);
    const discount = subtotal * (discPct / 100);
    const taxable = subtotal - discount;
    const tax = taxable * (taxPct / 100);
    const total = taxable + tax;

    preview.innerHTML = `
      <div style="background:#FFFFFF;color:#0F172A;border:1px solid var(--color-rule);padding:24px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;border-bottom:2px solid #1F4BFF;padding-bottom:14px;">
          <div>
            <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;">INVOICE</div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#475569;">${esc(num)}</div>
          </div>
          <div style="text-align:right;font-size:12px;color:#334155;">
            <div><strong>Date:</strong> ${esc(date)}</div>
            ${due ? `<div><strong>Due:</strong> ${esc(due)}</div>` : ''}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px;font-size:13px;">
          <div><div style="font-size:11px;text-transform:uppercase;color:#64748B;margin-bottom:4px;">From</div><div style="white-space:pre-line;">${esc(from)}</div></div>
          <div><div style="font-size:11px;text-transform:uppercase;color:#64748B;margin-bottom:4px;">Bill To</div><div style="white-space:pre-line;">${esc(to)}</div></div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
          <thead><tr style="border-bottom:1px solid #CBD5E1;text-align:left;color:#475569;">
            <th style="padding:8px 4px;">Description</th>
            <th style="padding:8px 4px;text-align:right;">Qty</th>
            <th style="padding:8px 4px;text-align:right;">Rate</th>
            <th style="padding:8px 4px;text-align:right;">Amount</th>
          </tr></thead>
          <tbody>
            ${items.map(it => `<tr style="border-bottom:1px solid #E2E8F0;">
              <td style="padding:8px 4px;">${esc(it.desc)}</td>
              <td style="padding:8px 4px;text-align:right;font-family:'JetBrains Mono',monospace;">${it.qty}</td>
              <td style="padding:8px 4px;text-align:right;font-family:'JetBrains Mono',monospace;">${cur}${fmt(it.rate)}</td>
              <td style="padding:8px 4px;text-align:right;font-family:'JetBrains Mono',monospace;">${cur}${fmt(it.qty * it.rate)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <div style="margin-left:auto;max-width:260px;font-size:13px;">
          <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal</span><span class="mono">${cur}${fmt(subtotal)}</span></div>
          ${discPct > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#475569;"><span>Discount (${discPct}%)</span><span class="mono">-${cur}${fmt(discount)}</span></div>` : ''}
          ${taxPct > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#475569;"><span>Tax (${taxPct}%)</span><span class="mono">${cur}${fmt(tax)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #0F172A;margin-top:6px;font-weight:700;font-size:16px;"><span>Total Due</span><span class="mono">${cur}${fmt(total)}</span></div>
        </div>
        ${notes ? `<div style="margin-top:18px;padding-top:12px;border-top:1px solid #E2E8F0;font-size:12px;color:#475569;white-space:pre-line;">${esc(notes)}</div>` : ''}
      </div>`;
  }

  function invDownloadHtml() {
    const preview = document.getElementById('invPreview')?.innerHTML || '';
    if (!preview) return;
    const num = (document.getElementById('invNumber')?.value || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '');
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(num)}</title><style>body{font-family:system-ui,sans-serif;max-width:820px;margin:28px auto;padding:0 16px;}@media print{body{margin:0;}}</style></head><body>${preview}</body></html>`;
    const blob = new Blob([doc], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${num || 'invoice'}.html`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function invPrint() {
    window.print();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const d = document.getElementById('invDate');
    if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
    if (document.getElementById('invItemsList')) invRenderItems();
  });

  window.invAddItem = invAddItem;
  window.invRemoveItem = invRemoveItem;
  window.invUpdateItem = invUpdateItem;
  window.invRenderPreview = invRenderPreview;
  window.invDownloadHtml = invDownloadHtml;
  window.invPrint = invPrint;
})();
