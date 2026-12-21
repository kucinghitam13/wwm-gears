// Entry point: wires the page to the data, rules, profile state and dialog modules.
// Load order is set in index.html.
(function () {
  'use strict';

  const { data, rules, profiles, ui } = window.WWM;
  const { rows: gearRows } = data.gears;
  const { martialArts, artSlots, familyIcons } = data;
  const { STATS } = rules;
  const { GEAR_SLOTS, findArt } = profiles;

  const els = {
    profileList: document.getElementById('profile-list'),
    primaryArt: document.getElementById('primary-art'),
    secondaryArt: document.getElementById('secondary-art'),
    btnClone: document.getElementById('btn-clone'),
    modal: {
      dialog: document.getElementById('modal'),
      form: document.getElementById('modal-form'),
      title: document.getElementById('modal-title'),
      message: document.getElementById('modal-message'),
      fieldWrap: document.getElementById('modal-field'),
      label: document.getElementById('modal-label'),
      input: document.getElementById('modal-input'),
      ok: document.getElementById('modal-ok'),
      cancel: document.getElementById('modal-cancel'),
    },
    grid: document.getElementById('gear-grid'),
    poolBody: document.getElementById('pool-body'),
    toast: document.getElementById('toast'),
  };

  let state = profiles.loadState();

  function save() {
    try {
      profiles.saveState(state);
    } catch (err) {
      showToast('Could not save: ' + err.message);
    }
  }

  function activeProfile() {
    return profiles.activeProfile(state);
  }

  // ---------- rendering ----------

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Profiles are shown as tabs in saved order. Click a tab to switch to it, double-click the
  // selected tab to rename it, drag a tab onto another to move it, or select a tab and press
  // Alt+Left/Right to move it. The selected tab has a × to delete it, and "+" adds a profile.
  let draggedId = null;
  let editingId = null;

  function renderProfileList() {
    els.profileList.innerHTML = '';
    state.profiles.forEach((p) => {
      const active = p.id === state.activeId;
      const editing = editingId === p.id;
      const wrap = el('div', 'profile-tab-wrap' + (active ? ' active' : ''));
      wrap.dataset.id = p.id;
      wrap.draggable = !editing;

      if (editing) {
        wrap.appendChild(renameInput(p));
      } else {
        const tab = el('button', 'profile-tab', p.name);
        tab.type = 'button';
        tab.setAttribute('aria-pressed', String(active));
        tab.title = 'Double-click to rename';

        tab.addEventListener('click', () => {
          if (p.id === state.activeId) return;
          state.activeId = p.id;
          save();
          renderAll();
        });
        tab.addEventListener('dblclick', () => startRename(p));
        tab.addEventListener('keydown', (event) => {
          if (event.key === 'F2') {
            event.preventDefault();
            startRename(p);
            return;
          }
          if (!event.altKey) return;
          const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
          if (!step) return;
          event.preventDefault();
          moveProfileTo(state.profiles.indexOf(p), state.profiles.indexOf(p) + step, p.id);
        });
        wrap.appendChild(tab);

        if (active && state.profiles.length > 1) {
          const close = el('button', 'profile-close', '×');
          close.type = 'button';
          close.title = 'Delete profile';
          close.setAttribute('aria-label', 'Delete ' + p.name);
          close.addEventListener('click', () => deleteProfile(p));
          wrap.appendChild(close);
        }
      }

      wrap.addEventListener('dragstart', (event) => {
        draggedId = p.id;
        event.dataTransfer.effectAllowed = 'move';
        // Firefox will not start a drag without some data set.
        event.dataTransfer.setData('text/plain', p.id);
        wrap.classList.add('dragging');
      });
      wrap.addEventListener('dragend', () => {
        draggedId = null;
        clearDropTargets();
      });
      wrap.addEventListener('dragover', (event) => {
        if (draggedId === null) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        if (!wrap.classList.contains('drop-target') && p.id !== draggedId) {
          clearDropTargets();
          wrap.classList.add('drop-target');
        }
      });
      wrap.addEventListener('dragleave', () => wrap.classList.remove('drop-target'));
      wrap.addEventListener('drop', (event) => {
        if (draggedId === null) return;
        event.preventDefault();
        const from = state.profiles.findIndex((x) => x.id === draggedId);
        const to = state.profiles.indexOf(p);
        clearDropTargets();
        draggedId = null;
        moveProfileTo(from, to);
      });

      els.profileList.appendChild(wrap);
    });

    const add = el('button', 'profile-add', '+');
    add.type = 'button';
    add.title = 'New profile';
    add.setAttribute('aria-label', 'New profile');
    add.addEventListener('click', newProfile);
    els.profileList.appendChild(add);
  }

  function clearDropTargets() {
    for (const node of els.profileList.querySelectorAll('.drop-target, .dragging')) {
      node.classList.remove('drop-target', 'dragging');
    }
  }

  // Moves a profile and saves. `focusId` keeps keyboard focus on the moved tab after the
  // list is rebuilt.
  function moveProfileTo(from, to, focusId) {
    if (!profiles.moveProfile(state, from, to)) return;
    save();
    renderProfileList();
    if (focusId) {
      const wrap = els.profileList.querySelector('[data-id="' + focusId + '"]');
      const tab = wrap && wrap.querySelector('.profile-tab');
      if (tab) tab.focus();
    }
    showToast('Profile order saved');
  }

  // ---------- inline rename ----------

  function startRename(p) {
    if (state.activeId !== p.id) {
      state.activeId = p.id;
      save();
    }
    editingId = p.id;
    renderAll();
    const input = els.profileList.querySelector('.profile-rename');
    if (input) {
      input.focus();
      input.select();
    }
  }

  function renameInput(p) {
    const input = el('input', 'profile-rename');
    input.type = 'text';
    input.maxLength = 40;
    input.value = p.name;
    input.setAttribute('aria-label', 'Profile name');
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        finishRename(p, input.value, true);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        finishRename(p, '', false);
      }
    });
    // Clicking elsewhere saves, the same as Enter.
    input.addEventListener('blur', () => finishRename(p, input.value, true));
    return input;
  }

  // Empty names are ignored and keep the old name. The guard stops a second call when the
  // re-render removes the input, which can fire blur.
  function finishRename(p, value, commit) {
    if (editingId !== p.id) return;
    editingId = null;
    const name = value.trim();
    if (commit && name && name !== p.name) {
      p.name = name;
      save();
      showToast('Renamed');
    }
    renderAll();
  }

  function gearTitle(slot, profile) {
    const key = Object.keys(artSlots).find((k) => artSlots[k] === slot);
    const art = key ? findArt(profile.martialArts[key]) : null;
    return art ? slot + ' (' + art.weapon + ')' : slot;
  }

  function buildGears() {
    const profile = activeProfile();
    els.grid.innerHTML = '';

    for (const row of gearRows) {
      for (const slot of row) {
        const card = el('section', 'gear-card');
        card.dataset.slot = slot;
        card.appendChild(el('h2', 'gear-title', gearTitle(slot, profile)));

        profile.gears[slot].forEach((cell, i) => {
          const rowEl = el('div', 'gear-row');

          const select = el('select', 'stat-select');
          select.setAttribute('aria-label', slot + ' stat ' + (i + 1));
          select.appendChild(new Option('—', ''));
          for (const stat of rules.optionsFor(slot, i, profile.gears[slot])) {
            select.appendChild(new Option(stat, stat));
          }
          select.value = cell.stat;
          if (!rules.isRowValid(slot, i, profile.gears[slot])) {
            select.classList.add('invalid');
            select.title = 'Not allowed for this gear slot or repeated too often';
          }
          select.addEventListener('change', () => {
            cell.stat = select.value;
            save();
            // Rebuild the grid: the other rows' dropdown options depend on this choice.
            buildGears();
            renderPool();
          });

          const input = el('input', 'value-input');
          input.type = 'number';
          input.step = '0.1';
          input.inputMode = 'decimal';
          input.placeholder = 'Value';
          input.setAttribute('aria-label', slot + ' value ' + (i + 1));
          input.value = cell.value;
          input.addEventListener('input', () => {
            cell.value = input.value;
            save();
            renderPool();
          });

          rowEl.append(select, input);
          card.appendChild(rowEl);
        });

        els.grid.appendChild(card);
      }
    }
  }

  function formatNumber(n) {
    return String(Number(n.toFixed(4)));
  }

  // Count = how many gear stat rows use the stat.
  // Total = sum of the values entered for that stat.
  function renderPool() {
    const profile = activeProfile();
    const totals = new Map(STATS.map((s) => [s, { count: 0, total: 0 }]));

    for (const slot of GEAR_SLOTS) {
      for (const row of profile.gears[slot]) {
        if (!row.stat) continue;
        const entry = totals.get(row.stat);
        entry.count++;
        const value = parseFloat(row.value);
        if (!Number.isNaN(value)) entry.total += value;
      }
    }

    els.poolBody.innerHTML = '';
    let grandCount = 0;

    for (const stat of STATS) {
      const { count, total } = totals.get(stat);
      grandCount += count;

      const tr = el('tr', count === 0 ? 'zero' : '');
      tr.appendChild(el('td', '', stat));
      tr.appendChild(el('td', 'num', String(count)));
      tr.appendChild(el('td', 'num', formatNumber(total)));
      els.poolBody.appendChild(tr);
    }

    const sumRow = el('tr', 'total-row');
    sumRow.appendChild(el('td', '', 'All stats'));
    sumRow.appendChild(el('td', 'num', String(grandCount)));
    sumRow.appendChild(el('td', 'num', ''));
    els.poolBody.appendChild(sumRow);
  }

  function renderAll() {
    renderProfileList();
    for (const key of Object.keys(artPickers)) {
      artPickers[key].setValue(activeProfile().martialArts[key]);
    }
    syncArtBlocks();
    buildGears();
    renderPool();
  }

  // A martial art can be used in only one of Primary and Secondary.
  function syncArtBlocks() {
    const arts = activeProfile().martialArts;
    artPickers.primary.setBlockedValue(arts.secondary);
    artPickers.secondary.setBlockedValue(arts.primary);
  }

  const artPickers = {
    primary: ui.createArtPicker(els.primaryArt, {
      arts: martialArts,
      familyIcons,
      labelId: 'primary-art-label',
      onChange: (value) => setMartialArt('primary', value),
    }),
    secondary: ui.createArtPicker(els.secondaryArt, {
      arts: martialArts,
      familyIcons,
      labelId: 'secondary-art-label',
      onChange: (value) => setMartialArt('secondary', value),
    }),
  };

  function setMartialArt(key, value) {
    activeProfile().martialArts[key] = value;
    save();
    syncArtBlocks();
    buildGears();
  }

  // ---------- toast ----------

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    els.toast.style.opacity = '1';
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.style.opacity = '0';
      setTimeout(() => { els.toast.hidden = true; }, 200);
    }, 1500);
  }

  // ---------- profile actions ----------

  function uniqueName(base) {
    const names = new Set(state.profiles.map((p) => p.name));
    if (!names.has(base)) return base;
    let n = 2;
    while (names.has(base + ' ' + n)) n++;
    return base + ' ' + n;
  }

  function dialog(opts) {
    return ui.openDialog(els.modal, opts);
  }

  async function newProfile() {
    const name = await dialog({
      title: 'New profile',
      label: 'Profile name',
      value: uniqueName('Profile'),
      okText: 'Create',
    });
    if (!name) return;

    const profile = profiles.createProfile(name);
    state.profiles.push(profile);
    state.activeId = profile.id;
    save();
    renderAll();
    showToast('Created "' + name + '"');
  }

  async function deleteProfile(profile) {
    if (state.profiles.length <= 1) return;
    const confirmed = await dialog({
      title: 'Delete profile',
      message: 'Delete "' + profile.name + '"? This cannot be undone.',
      okText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    state.profiles = state.profiles.filter((p) => p.id !== profile.id);
    state.activeId = state.profiles[0].id;
    save();
    renderAll();
    showToast('Deleted "' + profile.name + '"');
  }

  els.btnClone.addEventListener('click', async () => {
    const source = activeProfile();
    const name = await dialog({
      title: 'Clone profile',
      label: 'Name for the cloned profile',
      value: uniqueName(source.name + ' copy'),
      okText: 'Clone',
    });
    if (!name) return;

    // Deep copy so later edits to one profile don't touch the other.
    const copy = profiles.normalizeProfile({
      name,
      gears: JSON.parse(JSON.stringify(source.gears)),
      martialArts: { ...source.martialArts },
    });
    state.profiles.push(copy);
    state.activeId = copy.id;
    save();
    renderAll();
    showToast('Cloned to "' + name + '"');
  });

  renderAll();
})();
