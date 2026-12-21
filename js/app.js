(function () {
  'use strict';

  const STORAGE_KEY = 'wwm-gears-profiles';
  const ROWS_PER_GEAR = 5;

  // Gear layout: two rows of four slots.
  const GEAR_ROWS = [
    ['Primary', 'Secondary', 'Helm', 'Chestpiece'],
    ['Disc', 'Pendant', 'Greaves', 'Bracer'],
  ];
  const GEAR_SLOTS = GEAR_ROWS.flat();

  // Martial arts and the weapon each one uses.
  const MARTIAL_ARTS = [
    { family: 'Bamboocut Draught', name: 'Skystrike Gauntlets', weapon: 'Gauntlets' },
    { family: 'Bamboocut Draught', name: 'Riven Twinblades', weapon: 'Dual Blades' },
    { family: 'Bamboocut Wind', name: 'Infrenal Twinblades', weapon: 'Dual Blades' },
    { family: 'Bamboocut Wind', name: 'Mortal Rope Dart', weapon: 'Rope Dart' },
    { family: 'Bamboocut Kite', name: 'Heavenwill Gauntlets', weapon: 'Gauntlets' },
    { family: 'Bamboocut Kite', name: 'Skygrasp Rope Dart', weapon: 'Rope Dart' },
    { family: 'Bamboocut Dust', name: 'Everspring Umbrella', weapon: 'Umbrella' },
    { family: 'Bamboocut Dust', name: 'Unfettered Rope Dart', weapon: 'Rope Dart' },
    { family: 'Bellstrike Splendor', name: 'Nameless Sword', weapon: 'Sword' },
    { family: 'Bellstrike Splendor', name: 'Nameless Spear', weapon: 'Spear' },
    { family: 'Bellstrike Umbra', name: 'Strategic Sword', weapon: 'Sword' },
    { family: 'Bellstrike Umbra', name: 'Heavenquaker Spear', weapon: 'Spear' },
    { family: 'Bellstrike Bolt', name: 'Trialedge Spear', weapon: 'Spear' },
    { family: 'Bellstrike Bolt', name: 'Peakwane Spear', weapon: 'Spear' },
    { family: 'Silkbind Deluge', name: 'Panacea Fan', weapon: 'Fan' },
    { family: 'Silkbind Deluge', name: 'Soulshade Umbrella', weapon: 'Umbrella' },
    { family: 'Silkbind Jade', name: 'Vernal Umbrella', weapon: 'Umbrella' },
    { family: 'Silkbind Jade', name: 'Inkwell Fan', weapon: 'Fan' },
    { family: 'Silkbind Wings', name: 'Museflow Waist Drum', weapon: 'Waist Drum' },
    { family: 'Silkbind Wings', name: 'Willowbend Fan', weapon: 'Fan' },
    { family: 'Stonesplit Might', name: 'Thundercry Blade', weapon: 'Mo Blade' },
    { family: 'Stonesplit Might', name: 'Stormbreaker Spear', weapon: 'Spear' },
    { family: 'Stonesplit Strength', name: 'Snowparting Blade', weapon: 'Heng Blade' },
    { family: 'Stonesplit Strength', name: 'Phalanxbane Blade', weapon: 'Mo Blade' },
  ];

  const ART_SLOTS = { primary: 'Primary', secondary: 'Secondary' };

  function findArt(name) {
    return MARTIAL_ARTS.find((a) => a.name === name) || null;
  }

  // Stat rules per gear slot.
  // generic: stats allowed on rows 2-5.
  // initial: stats allowed on row 1 (the initial stat).
  const WEAPON_GENERIC = [
    'Max Physical Attack', 'Min Physical Attack', 'Min Attribute Attack', 'Max Attribute Attack',
    'Agility', 'Power', 'Momentum', 'Critical Rate', 'Affinity Rate', 'Precision Rate',
    'Weapon Damage Boost', 'Physical Defense', 'Body', 'Max HP', 'Defense',
  ];
  const WEAPON_INITIAL = [
    'Max Physical Attack', 'Min Physical Attack', 'Max Attribute Attack', 'Agility', 'Momentum',
  ];

  const ACCESSORY_GENERIC = [
    'Max Physical Attack', 'Min Physical Attack', 'Min Attribute Attack', 'Max Attribute Attack',
    'Agility', 'Power', 'Momentum', 'Critical Rate', 'Affinity Rate', 'Precision Rate',
    'All Martial Arts Boost', 'Physical Defense', 'Body', 'Max HP', 'Defense',
  ];
  const ACCESSORY_INITIAL = ['Max Physical Attack', 'Min Physical Attack'];

  const DEFENSE_GENERIC = [
    'Max Physical Attack', 'Min Physical Attack', 'Min Attribute Attack', 'Max Attribute Attack',
    'Agility', 'Power', 'Momentum', 'Critical Rate', 'Affinity Rate', 'Precision Rate',
    'Physical Defense', 'Body', 'Max HP', 'Defense',
  ];
  const DEFENSE_INITIAL = [
    'Precision Rate', 'Critical Rate', 'Affinity Rate', 'Max HP', 'Physical Defense',
  ];
  const LEG_ARMOR_INITIAL = [...DEFENSE_INITIAL, 'Power'];

  const SLOT_RULES = {
    Primary: { generic: WEAPON_GENERIC, initial: WEAPON_INITIAL },
    Secondary: { generic: WEAPON_GENERIC, initial: WEAPON_INITIAL },
    Pendant: { generic: ACCESSORY_GENERIC, initial: ACCESSORY_INITIAL },
    Disc: { generic: ACCESSORY_GENERIC, initial: ACCESSORY_INITIAL },
    Helm: {
      generic: [...DEFENSE_GENERIC, 'All Mystic Skill Damage Boost'],
      initial: DEFENSE_INITIAL,
    },
    Chestpiece: {
      generic: [...DEFENSE_GENERIC, 'All Mystic Skill Damage Boost'],
      initial: DEFENSE_INITIAL,
    },
    Greaves: {
      generic: [...DEFENSE_GENERIC, 'Boss Damage Boost', 'Boost vs Player Units'],
      initial: LEG_ARMOR_INITIAL,
      exclusive: [['Boss Damage Boost', 'Boost vs Player Units']],
    },
    Bracer: {
      generic: [...DEFENSE_GENERIC, 'Boss Damage Boost', 'Boost vs Player Units'],
      initial: LEG_ARMOR_INITIAL,
      exclusive: [['Boss Damage Boost', 'Boost vs Player Units']],
    },
  };

  // Every stat any gear can use (drives the stat pool).
  const STATS = [
    ...new Set(Object.values(SLOT_RULES).flatMap((r) => [...r.initial, ...r.generic])),
  ];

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

  // ---------- state ----------

  function newId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function emptyGears() {
    const gears = {};
    for (const slot of GEAR_SLOTS) {
      gears[slot] = Array.from({ length: ROWS_PER_GEAR }, () => ({ stat: '', value: '' }));
    }
    return gears;
  }

  // Rebuilds a stored profile into a known-good shape, dropping anything unexpected.
  function normalizeProfile(raw) {
    const gears = emptyGears();
    const src = (raw && raw.gears) || {};

    for (const slot of GEAR_SLOTS) {
      const rows = Array.isArray(src[slot]) ? src[slot] : [];
      for (let i = 0; i < ROWS_PER_GEAR; i++) {
        const row = rows[i] || {};
        gears[slot][i] = {
          stat: STATS.includes(row.stat) ? row.stat : '',
          value: typeof row.value === 'string' || typeof row.value === 'number' ? String(row.value) : '',
        };
      }
    }

    const arts = (raw && raw.martialArts) || {};
    const martialArts = {};
    for (const key of Object.keys(ART_SLOTS)) {
      martialArts[key] = findArt(arts[key]) ? arts[key] : '';
    }

    return {
      id: raw && typeof raw.id === 'string' ? raw.id : newId(),
      name: raw && typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Untitled',
      gears,
      martialArts,
    };
  }

  function createProfile(name) {
    return { id: newId(), name, gears: emptyGears(), martialArts: { primary: '', secondary: '' } };
  }

  function loadState() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (data && Array.isArray(data.profiles) && data.profiles.length) {
        const profiles = data.profiles.map(normalizeProfile);
        const activeId = profiles.some((p) => p.id === data.activeId) ? data.activeId : profiles[0].id;
        return { activeId, profiles };
      }
    } catch {
      // fall through to a fresh state
    }
    const first = createProfile('Main');
    return { activeId: first.id, profiles: [first] };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast('Could not save: ' + err.message);
    }
  }

  function activeProfile() {
    return state.profiles.find((p) => p.id === state.activeId) || state.profiles[0];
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

  // A stat may appear at most once per gear, except the initial stat (row 1),
  // which may appear once more: 2 times in total.
  function limitFor(stat, rows) {
    return stat && stat === rows[0].stat ? 2 : 1;
  }

  function countStat(rows, stat, excludeIndex) {
    return rows.reduce((n, r, idx) => n + (idx !== excludeIndex && r.stat === stat ? 1 : 0), 0);
  }

  // True if a stat that cannot be paired with this one is already used on another row
  // of the same gear (e.g. Boss Damage Boost and Boost vs Player Units on Greaves/Bracer).
  function conflicts(slot, stat, rows, index) {
    const pairs = SLOT_RULES[slot].exclusive || [];
    return pairs.some(([a, b]) => {
      const partner = stat === a ? b : stat === b ? a : null;
      return partner !== null && countStat(rows, partner, index) > 0;
    });
  }

  // Stats the dropdown for this row offers. Always includes the row's current stat
  // so an existing value is never hidden (it is flagged as invalid instead).
  function optionsFor(slot, index, rows) {
    const rule = SLOT_RULES[slot];
    const base = index === 0 ? rule.initial : rule.generic;
    const current = rows[index].stat;
    const allowed = base.filter((stat) => {
      if (conflicts(slot, stat, rows, index)) return false;
      if (index === 0) return true;
      return countStat(rows, stat, index) < limitFor(stat, rows);
    });
    if (current && !allowed.includes(current)) allowed.push(current);
    return allowed;
  }

  function isRowValid(slot, index, rows) {
    const stat = rows[index].stat;
    if (!stat) return true;
    const rule = SLOT_RULES[slot];
    const base = index === 0 ? rule.initial : rule.generic;
    if (!base.includes(stat)) return false;
    if (conflicts(slot, stat, rows, index)) return false;
    if (index === 0) return true;
    return countStat(rows, stat, -1) <= limitFor(stat, rows);
  }

  function renderMartialSelects() {
    const profile = activeProfile();
    const selects = { primary: els.primaryArt, secondary: els.secondaryArt };

    for (const key of Object.keys(selects)) {
      const select = selects[key];
      select.innerHTML = '';
      select.appendChild(new Option('—', ''));

      // One optgroup per family, in the order they appear in MARTIAL_ARTS.
      const groups = new Map();
      for (const art of MARTIAL_ARTS) {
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
    const key = Object.keys(ART_SLOTS).find((k) => ART_SLOTS[k] === slot);
    const art = key ? findArt(profile.martialArts[key]) : null;
    return art ? slot + ' (' + art.weapon + ')' : slot;
  }

  function buildGears() {
    const profile = activeProfile();
    els.grid.innerHTML = '';

    for (const row of GEAR_ROWS) {
      for (const slot of row) {
        const card = el('section', 'gear-card');
        card.dataset.slot = slot;
        card.appendChild(el('h2', 'gear-title', gearTitle(slot, profile)));

        profile.gears[slot].forEach((data, i) => {
          const rowEl = el('div', 'gear-row');

          const select = el('select', 'stat-select');
          select.setAttribute('aria-label', slot + ' stat ' + (i + 1));
          select.appendChild(new Option('—', ''));
          for (const stat of optionsFor(slot, i, profile.gears[slot])) {
            select.appendChild(new Option(stat, stat));
          }
          select.value = data.stat;
          if (!isRowValid(slot, i, profile.gears[slot])) {
            select.classList.add('invalid');
            select.title = 'Not allowed for this gear slot or repeated too often';
          }
          select.addEventListener('change', () => {
            data.stat = select.value;
            saveState();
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
          input.value = data.value;
          input.addEventListener('input', () => {
            data.value = input.value;
            saveState();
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
      saveState();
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

  els.select.addEventListener('change', () => {
    state.activeId = els.select.value;
    saveState();
    renderAll();
  });

  // In-page dialog replacing window.prompt / window.confirm.
  // Resolves with the trimmed text (input mode), true (confirm mode), or null if cancelled.
  function openDialog(opts) {
    return new Promise((resolve) => {
      const isInput = opts.label !== undefined;
      els.modal.title.textContent = opts.title;
      els.modal.message.textContent = opts.message || '';
      els.modal.message.hidden = !opts.message;
      els.modal.fieldWrap.hidden = !isInput;
      els.modal.label.textContent = isInput ? opts.label : '';
      els.modal.input.value = opts.value || '';
      els.modal.ok.textContent = opts.okText || 'OK';
      els.modal.ok.classList.toggle('btn-danger', !!opts.danger);

      let result = null;

      const onSubmit = (event) => {
        event.preventDefault();
        if (isInput) {
          const text = els.modal.input.value.trim();
          if (!text) {
            els.modal.input.focus();
            return;
          }
          result = text;
        } else {
          result = true;
        }
        els.modal.dialog.close();
      };

      const onCancel = () => els.modal.dialog.close();

      const onClose = () => {
        els.modal.form.removeEventListener('submit', onSubmit);
        els.modal.cancel.removeEventListener('click', onCancel);
        els.modal.dialog.removeEventListener('close', onClose);
        resolve(result);
      };

      els.modal.form.addEventListener('submit', onSubmit);
      els.modal.cancel.addEventListener('click', onCancel);
      els.modal.dialog.addEventListener('close', onClose);
      els.modal.dialog.showModal();
      if (isInput) {
        els.modal.input.focus();
        els.modal.input.select();
      }
    });
  }

  els.btnNew.addEventListener('click', async () => {
    const name = await openDialog({
      title: 'New profile',
      label: 'Profile name',
      value: uniqueName('Profile'),
      okText: 'Create',
    });
    if (!name) return;

    const profile = createProfile(name);
    state.profiles.push(profile);
    state.activeId = profile.id;
    saveState();
    renderAll();
    showToast('Created "' + name + '"');
  });

  els.btnClone.addEventListener('click', async () => {
    const source = activeProfile();
    const name = await openDialog({
      title: 'Clone profile',
      label: 'Name for the cloned profile',
      value: uniqueName(source.name + ' copy'),
      okText: 'Clone',
    });
    if (!name) return;

    // Deep copy so later edits to one profile don't touch the other.
    const copy = normalizeProfile({
      name,
      gears: JSON.parse(JSON.stringify(source.gears)),
      martialArts: { ...source.martialArts },
    });
    state.profiles.push(copy);
    state.activeId = copy.id;
    saveState();
    renderAll();
    showToast('Cloned to "' + name + '"');
  });

  els.btnRename.addEventListener('click', async () => {
    const profile = activeProfile();
    const name = await openDialog({
      title: 'Rename profile',
      label: 'Profile name',
      value: profile.name,
      okText: 'Save',
    });
    if (!name) return;

    profile.name = name;
    saveState();
    renderProfileSelect();
    showToast('Renamed');
  });

  els.btnDelete.addEventListener('click', async () => {
    if (state.profiles.length <= 1) return;
    const profile = activeProfile();
    const confirmed = await openDialog({
      title: 'Delete profile',
      message: 'Delete "' + profile.name + '"? This cannot be undone.',
      okText: 'Delete',
      danger: true,
    });
    if (!confirmed) return;

    state.profiles = state.profiles.filter((p) => p.id !== profile.id);
    state.activeId = state.profiles[0].id;
    saveState();
    renderAll();
    showToast('Deleted "' + profile.name + '"');
  });

  renderAll();
})();
