/* HTML Email Signature Builder (Client-Side) */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function safeUrl(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    return /^https?:\/\//i.test(u) ? u : 'https://' + u;
  }

  function esBuild() {
    const name = document.getElementById('esName')?.value || 'Jordan Lee';
    const role = document.getElementById('esRole')?.value || 'Operations Lead';
    const company = document.getElementById('esCompany')?.value || 'Northstar Labs';
    const email = document.getElementById('esEmail')?.value || 'jordan@example.com';
    const phone = document.getElementById('esPhone')?.value || '+1 (555) 234-5678';
    const website = document.getElementById('esWebsite')?.value || 'https://example.com';
    const accent = document.getElementById('esAccent')?.value || '#1F4BFF';

    const webUrl = safeUrl(website);
    const html = `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#0F172A;line-height:1.45;">
  <tr>
    <td style="border-left:3px solid ${esc(accent)};padding-left:14px;">
      <div style="font-size:15px;font-weight:700;color:#0F172A;">${esc(name)}</div>
      <div style="color:#475569;margin-bottom:6px;">${esc(role)}${company ? ` &middot; <strong style="color:${esc(accent)};">${esc(company)}</strong>` : ''}</div>
      ${email ? `<div><a href="mailto:${esc(email)}" style="color:#0F172A;text-decoration:none;">${esc(email)}</a></div>` : ''}
      ${phone ? `<div style="color:#334155;">${esc(phone)}</div>` : ''}
      ${website ? `<div><a href="${esc(webUrl)}" style="color:${esc(accent)};text-decoration:none;">${esc(website)}</a></div>` : ''}
    </td>
  </tr>
</table>`;

    const prev = document.getElementById('esPreview');
    const out = document.getElementById('esOutput');
    if (prev) prev.innerHTML = html;
    if (out) out.value = html;
  }

  function esCopyHtml() {
    const val = document.getElementById('esOutput')?.value || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('HTML signature copied');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('esName')) esBuild();
  });

  window.esBuild = esBuild;
  window.esCopyHtml = esCopyHtml;
})();
