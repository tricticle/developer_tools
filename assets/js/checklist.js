/* Daily Checklist & Scratchpad (localStorage Persistent) */
(function () {
  'use strict';

  const KEY = 'devtoolz_checklist_v1';
  const NOTE_KEY = 'devtoolz_scratchpad_v1';
  let tasks = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      tasks = raw ? JSON.parse(raw) : [
        { id: 1, text: 'Review morning emails and priorities', done: false },
        { id: 2, text: 'Send weekly client status update', done: false }
      ];
      const pad = document.getElementById('clScratchpad');
      if (pad) pad.value = localStorage.getItem(NOTE_KEY) || '';
    } catch {
      tasks = [];
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
  }

  function clRender() {
    const list = document.getElementById('clList');
    const stat = document.getElementById('clStats');
    if (!list) return;
    const doneCount = tasks.filter(t => t.done).length;
    if (stat) stat.textContent = `${doneCount} of ${tasks.length} completed`;

    if (!tasks.length) {
      list.innerHTML = '<div class="tag tag-neutral">No tasks yet. Add your first item above.</div>';
      return;
    }

    list.innerHTML = tasks
      .map(
        t => `<div class="cb-kv-row" style="align-items:center;">
          <label class="flex items-center gap-2 text-sm flex-1 cursor-pointer" style="${t.done ? 'text-decoration:line-through;opacity:0.6;' : ''}">
            <input type="checkbox" ${t.done ? 'checked' : ''} onchange="clToggle(${t.id})">
            <span>${esc(t.text)}</span>
          </label>
          <button type="button" class="cb-mini-btn" onclick="clDelete(${t.id})" aria-label="Delete task">Delete</button>
        </div>`
      )
      .join('');
  }

  function clAdd() {
    const inp = document.getElementById('clInput');
    const text = (inp?.value || '').trim();
    if (!text) return;
    tasks.push({ id: Date.now() + Math.floor(Math.random() * 1000), text, done: false });
    if (inp) inp.value = '';
    save();
    clRender();
  }

  function clToggle(id) {
    const t = tasks.find(x => x.id === id);
    if (t) t.done = !t.done;
    save();
    clRender();
  }

  function clDelete(id) {
    tasks = tasks.filter(x => x.id !== id);
    save();
    clRender();
  }

  function clClearDone() {
    tasks = tasks.filter(x => !x.done);
    save();
    clRender();
  }

  function clSavePad() {
    const pad = document.getElementById('clScratchpad');
    if (!pad) return;
    try { localStorage.setItem(NOTE_KEY, pad.value); } catch {}
  }

  function clExport() {
    const lines = tasks.map(t => `[${t.done ? 'x' : ' '}] ${t.text}`).join('\n');
    const notes = document.getElementById('clScratchpad')?.value || '';
    const out = notes ? `${lines}\n\n--- Notes ---\n${notes}` : lines;
    navigator.clipboard.writeText(out).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('Checklist copied');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('clList')) {
      load();
      clRender();
    }
  });

  window.clAdd = clAdd;
  window.clToggle = clToggle;
  window.clDelete = clDelete;
  window.clClearDone = clClearDone;
  window.clSavePad = clSavePad;
  window.clExport = clExport;
})();
