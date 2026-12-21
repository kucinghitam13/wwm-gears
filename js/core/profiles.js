// Profile state: shape, normalizing stored data, and localStorage.
(function () {
  'use strict';

  const { data, rules } = window.WWM;

  // Changing this key orphans every saved profile, so treat it as a stored-data format.
  const STORAGE_KEY = 'wwm-gears-profiles';
  const { rowsPerGear } = data.gears;
  const GEAR_SLOTS = data.gears.rows.flat();
  const { artSlots } = data;

  function findArt(name) {
    return data.martialArts.find((a) => a.name === name) || null;
  }

  function newId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function emptyGears() {
    const gears = {};
    for (const slot of GEAR_SLOTS) {
      gears[slot] = Array.from({ length: rowsPerGear }, () => ({ stat: '', value: '' }));
    }
    return gears;
  }

  // Rebuilds a stored profile into a known-good shape, dropping anything unexpected.
  // This is the only place stored data gets cleaned up. Run new fields through it.
  function normalizeProfile(raw) {
    const gears = emptyGears();
    const src = (raw && raw.gears) || {};

    for (const slot of GEAR_SLOTS) {
      const rows = Array.isArray(src[slot]) ? src[slot] : [];
      for (let i = 0; i < rowsPerGear; i++) {
        const row = rows[i] || {};
        gears[slot][i] = {
          stat: rules.STATS.includes(row.stat) ? row.stat : '',
          value: typeof row.value === 'string' || typeof row.value === 'number' ? String(row.value) : '',
        };
      }
    }

    const arts = (raw && raw.martialArts) || {};
    const martialArts = {};
    for (const key of Object.keys(artSlots)) {
      martialArts[key] = findArt(arts[key]) ? arts[key] : '';
    }
    // The same art cannot be both Primary and Secondary. Older saves may have it; clear Secondary.
    if (martialArts.secondary && martialArts.secondary === martialArts.primary) {
      martialArts.secondary = '';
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
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (stored && Array.isArray(stored.profiles) && stored.profiles.length) {
        const profiles = stored.profiles.map(normalizeProfile);
        const activeId = profiles.some((p) => p.id === stored.activeId) ? stored.activeId : profiles[0].id;
        return { activeId, profiles };
      }
    } catch {
      // fall through to a fresh state
    }
    const first = createProfile('Main');
    return { activeId: first.id, profiles: [first] };
  }

  // Throws if storage is unavailable or full. The caller decides how to report it.
  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function activeProfile(state) {
    return state.profiles.find((p) => p.id === state.activeId) || state.profiles[0];
  }

  // Moves the profile at `fromIndex` so it ends up at `toIndex`. The saved order is the
  // order of state.profiles, so this is all that is needed to persist it. Returns false
  // if nothing changed.
  function moveProfile(state, fromIndex, toIndex) {
    const last = state.profiles.length - 1;
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex > last || toIndex > last) {
      return false;
    }
    const [profile] = state.profiles.splice(fromIndex, 1);
    state.profiles.splice(toIndex, 0, profile);
    return true;
  }

  window.WWM.profiles = {
    STORAGE_KEY,
    GEAR_SLOTS,
    findArt,
    newId,
    emptyGears,
    normalizeProfile,
    createProfile,
    loadState,
    saveState,
    activeProfile,
    moveProfile,
  };
})();
