/* Number to Words Converter for Invoices & Checks (Client-Side) */
(function () {
  'use strict';

  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const SCALES = ['', 'thousand', 'million', 'billion', 'trillion'];

  function below1000(n) {
    let out = '';
    if (n >= 100) {
      out += ONES[Math.floor(n / 100)] + ' hundred';
      n %= 100;
      if (n) out += ' ';
    }
    if (n >= 20) {
      out += TENS[Math.floor(n / 10)];
      if (n % 10) out += '-' + ONES[n % 10];
    } else if (n > 0) {
      out += ONES[n];
    }
    return out;
  }

  function intToWords(num) {
    if (num === 0) return 'zero';
    let out = [];
    let scale = 0;
    while (num > 0 && scale < SCALES.length) {
      const chunk = num % 1000;
      if (chunk > 0) {
        const w = below1000(chunk);
        out.unshift(SCALES[scale] ? `${w} ${SCALES[scale]}` : w);
      }
      num = Math.floor(num / 1000);
      scale++;
    }
    return out.join(' ');
  }

  function nwConvert() {
    const raw = (document.getElementById('nwInput')?.value || '').replace(/,/g, '').trim();
    const curMode = document.getElementById('nwCurrency')?.value || 'plain';
    const out = document.getElementById('nwOutput');
    if (!out) return;

    const num = Number(raw);
    if (!raw || !Number.isFinite(num)) {
      out.value = '';
      return;
    }

    const neg = num < 0;
    const abs = Math.abs(num);
    const whole = Math.floor(abs);
    const cents = Math.round((abs - whole) * 100);

    let text = intToWords(whole);
    if (curMode === 'usd') {
      text = `${text} dollar${whole === 1 ? '' : 's'}${cents ? ` and ${intToWords(cents)} cent${cents === 1 ? '' : 's'}` : ' only'}`;
    } else if (curMode === 'eur') {
      text = `${text} euro${whole === 1 ? '' : 's'}${cents ? ` and ${intToWords(cents)} cent${cents === 1 ? '' : 's'}` : ' only'}`;
    } else if (curMode === 'inr') {
      text = `${text} rupee${whole === 1 ? '' : 's'}${cents ? ` and ${intToWords(cents)} paise` : ' only'}`;
    } else if (cents > 0) {
      const decStr = String(cents).padStart(2, '0').split('').map(d => ONES[Number(d)] || 'zero').join(' ');
      text = `${text} point ${decStr}`;
    }

    if (neg) text = 'minus ' + text;
    out.value = text.charAt(0).toUpperCase() + text.slice(1);
  }

  function nwCopy() {
    const val = document.getElementById('nwOutput')?.value || '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('Words copied');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('nwInput')) nwConvert();
  });

  window.nwConvert = nwConvert;
  window.nwCopy = nwCopy;
})();
