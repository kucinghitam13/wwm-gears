// Stat rule logic. Pure functions: no DOM, no storage.
(function () {
  'use strict';

  const { slotRules } = window.WWM.data;

  // Every stat any gear can use (drives the stat pool).
  const STATS = [
    ...new Set(Object.values(slotRules).flatMap((r) => [...r.initial, ...r.generic])),
  ];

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
    const pairs = slotRules[slot].exclusive || [];
    return pairs.some(([a, b]) => {
      const partner = stat === a ? b : stat === b ? a : null;
      return partner !== null && countStat(rows, partner, index) > 0;
    });
  }

  // Stats the dropdown for this row offers. Always includes the row's current stat
  // so an existing value is never hidden (it is flagged as invalid instead).
  function optionsFor(slot, index, rows) {
    const rule = slotRules[slot];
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
    const rule = slotRules[slot];
    const base = index === 0 ? rule.initial : rule.generic;
    if (!base.includes(stat)) return false;
    if (conflicts(slot, stat, rows, index)) return false;
    if (index === 0) return true;
    return countStat(rows, stat, -1) <= limitFor(stat, rows);
  }

  window.WWM.rules = { STATS, limitFor, countStat, conflicts, optionsFor, isRowValid };
})();
