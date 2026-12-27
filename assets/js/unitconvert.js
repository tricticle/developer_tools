/* All-in-One Unit Converter (Client-Side) */
(function () {
  'use strict';

  const CATS = {
    length: { label: 'Length', units: { m: ['Meter', 1], km: ['Kilometer', 1000], cm: ['Centimeter', 0.01], mm: ['Millimeter', 0.001], mi: ['Mile', 1609.344], yd: ['Yard', 0.9144], ft: ['Foot', 0.3048], in: ['Inch', 0.0254] } },
    weight: { label: 'Weight', units: { kg: ['Kilogram', 1], g: ['Gram', 0.001], mg: ['Milligram', 1e-6], lb: ['Pound', 0.45359237], oz: ['Ounce', 0.02834952], t: ['Metric Ton', 1000] } },
    temp: { label: 'Temperature', units: { c: ['Celsius (°C)'], f: ['Fahrenheit (°F)'], k: ['Kelvin (K)'] } },
    data: { label: 'Data Size', units: { B: ['Byte', 1], KB: ['Kilobyte (1024)', 1024], MB: ['Megabyte', 1048576], GB: ['Gigabyte', 1073741824], TB: ['Terabyte', 1099511627776] } },
    area: { label: 'Area', units: { sqm: ['Sq Meter', 1], sqkm: ['Sq Kilometer', 1e6], sqft: ['Sq Foot', 0.09290304], ac: ['Acre', 4046.8564224], ha: ['Hectare', 10000] } },
    speed: { label: 'Speed', units: { ms: ['m/s', 1], kmh: ['km/h', 1 / 3.6], mph: ['mph', 0.44704], kn: ['Knot', 0.514444] } }
  };

  function ucLoadCategory() {
    const cat = document.getElementById('ucCategory')?.value || 'length';
    const fromSel = document.getElementById('ucFrom');
    const toSel = document.getElementById('ucTo');
    if (!fromSel || !toSel || !CATS[cat]) return;
    const entries = Object.entries(CATS[cat].units);
    const opts = entries.map(([k, [lbl]]) => `<option value="${k}">${lbl}</option>`).join('');
    fromSel.innerHTML = opts;
    toSel.innerHTML = opts;
    if (entries[1]) toSel.value = entries[1][0];
    ucConvert();
  }

  function ucConvert() {
    const cat = document.getElementById('ucCategory')?.value || 'length';
    const val = parseFloat(document.getElementById('ucValue')?.value || '0') || 0;
    const from = document.getElementById('ucFrom')?.value;
    const to = document.getElementById('ucTo')?.value;
    const out = document.getElementById('ucResult');
    if (!out || !CATS[cat]) return;

    let res = val;
    if (cat === 'temp') {
      let c = val;
      if (from === 'f') c = (val - 32) * (5 / 9);
      else if (from === 'k') c = val - 273.15;
      if (to === 'f') res = c * (9 / 5) + 32;
      else if (to === 'k') res = c + 273.15;
      else res = c;
    } else {
      const fFactor = CATS[cat].units[from]?.[1] || 1;
      const tFactor = CATS[cat].units[to]?.[1] || 1;
      res = (val * fFactor) / tFactor;
    }

    const clean = Number.isFinite(res) ? (Math.abs(res) >= 1000 || Math.abs(res) < 0.0001 && res !== 0 ? res.toPrecision(6) : Number(res.toFixed(6)).toString()) : '—';
    out.textContent = `${clean} ${CATS[cat].units[to]?.[0] || ''}`;
  }

  function ucSwap() {
    const fromSel = document.getElementById('ucFrom');
    const toSel = document.getElementById('ucTo');
    if (!fromSel || !toSel) return;
    const tmp = fromSel.value;
    fromSel.value = toSel.value;
    toSel.value = tmp;
    ucConvert();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('ucCategory')) ucLoadCategory();
  });

  window.ucLoadCategory = ucLoadCategory;
  window.ucConvert = ucConvert;
  window.ucSwap = ucSwap;
})();
