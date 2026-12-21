// Gear layout: two rows of four slots, and the number of stat rows each gear has.
(function () {
  'use strict';

  window.WWM = window.WWM || {};
  window.WWM.data = window.WWM.data || {};

  window.WWM.data.gears = {
    rows: [
      ['Primary', 'Secondary', 'Helm', 'Chestpiece'],
      ['Disc', 'Pendant', 'Greaves', 'Bracer'],
    ],
    rowsPerGear: 5,
  };
})();
