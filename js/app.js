// Entry point: wires the page to the data, rules, profile state and dialog modules.
// Load order is set in index.html.
(function () {
  'use strict';

  const { data, rules, profiles, ui } = window.WWM;
  const { rows: gearRows } = data.gears;
  const { martialArts, artSlots } = data;
  const { STATS } = rules;
  const { GEAR_SLOTS, findArt } = profiles;

  const els = {
    select: document.getElementById('profile-select'),
    primaryArt: document.getElementById('primary-art'),
    secondaryArt: document.getElementById('secondary-art'),
    btnNew: document.getElementById('btn-new'),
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
    btnRename: document.getElementById('btn-rename'),
    btnDelete: document.getElementById('btn-delete'),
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

  function renderProfileSelect() {
    els.select.innerHTML = '';
    for (const p of state.profiles) {
      const opt = el('option', '', p.name);
      opt.value = p.id;
      opt.selected = p.id === state.activeId;
      els.select.appendChild(opt);
    }
    els.btnDelete.disabled = state.profiles.length <= 1;
  }

  function renderMartialSelects() {
    const profile = activeProfile();
    const selects = { primary: els.primaryArt, secondary: els.secondaryArt };

    for (const key of Object.keys(selects)) {
      const select = selects[key];
      select.innerHTML = '';
      select.appendChild(new Option('—', ''));

      // One optgroup per family, in the order they appear in martialArts.
      const groups = new Map();
      for (const art of martialArts) {
        if (!groups.has(art.family)) {
          const group = document.createElement('optgroup');
          group.label = art.family;
          groups.set(art.family, group);
          select.appendChild(group);
        }
        groups.get(art.family).appendChild(new Option(art.name, art.name));
      }

      select.value = profile.martialArts[key];
    }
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
    renderProfileSelect();
    renderMartialSelects();
    buildGears();
    renderPool();
  }

  function bindMartialSelect(key, select) {
    select.addEventListener('change', () => {
      activeProfile().martialArts[key] = select.value;
      save();
      buildGears();
    });
  }

  bindMartialSelect('primary', els.primaryArt);
  bindMartialSelect('secondary', els.secondaryArt);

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

  els.select.addEventListener('change', () => {
    state.activeId = els.select.value;
    save();
    renderAll();
  });

  els.btnNew.addEventListener('click', async () => {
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
  });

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

  els.btnRename.addEventListener('click', async () => {
    const profile = activeProfile();
    const name = await dialog({
      title: 'Rename profile',
      label: 'Profile name',
      value: profile.name,
      okText: 'Save',
    });
    if (!name) return;

    profile.name = name;
    save();
    renderProfileSelect();
    showToast('Renamed');
  });

  els.btnDelete.addEventListener('click', async () => {
    if (state.profiles.length <= 1) return;
    const profile = activeProfile();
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
  });

  renderAll();
})();
