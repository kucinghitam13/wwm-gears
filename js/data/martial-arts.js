// Martial arts: category, family, weapon, and icon (under assets/martial-arts/).
// Categories group families in the dropdown. To add an art, add one entry here and drop its icon in assets/martial-arts/.
(function () {
  'use strict';

  window.WWM = window.WWM || {};
  window.WWM.data = window.WWM.data || {};

  const ICON_DIR = 'assets/martial-arts/';

  window.WWM.data.martialArts = [
    { category: 'Bamboocut', family: 'Bamboocut Draught', name: 'Skystrike Gauntlets', weapon: 'Gauntlets', icon: ICON_DIR + 'skystrike-gauntlets.png' },
    { category: 'Bamboocut', family: 'Bamboocut Draught', name: 'Riven Twinblades', weapon: 'Dual Blades', icon: ICON_DIR + 'riven-twinblades.png' },
    { category: 'Bamboocut', family: 'Bamboocut Wind', name: 'Infrenal Twinblades', weapon: 'Dual Blades', icon: ICON_DIR + 'infrenal-twinblades.png' },
    { category: 'Bamboocut', family: 'Bamboocut Wind', name: 'Mortal Rope Dart', weapon: 'Rope Dart', icon: ICON_DIR + 'mortal-rope-dart.png' },
    { category: 'Bamboocut', family: 'Bamboocut Kite', name: 'Heavenwill Gauntlets', weapon: 'Gauntlets', icon: ICON_DIR + 'heavenwill-gauntlets.png' },
    { category: 'Bamboocut', family: 'Bamboocut Kite', name: 'Skygrasp Rope Dart', weapon: 'Rope Dart', icon: ICON_DIR + 'skygrasp-rope-dart.png' },
    { category: 'Bamboocut', family: 'Bamboocut Dust', name: 'Everspring Umbrella', weapon: 'Umbrella', icon: ICON_DIR + 'everspring-umbrella.png' },
    { category: 'Bamboocut', family: 'Bamboocut Dust', name: 'Unfettered Rope Dart', weapon: 'Rope Dart', icon: ICON_DIR + 'unfettered-rope-dart.png' },
    { category: 'Bellstrike', family: 'Bellstrike Splendor', name: 'Nameless Sword', weapon: 'Sword', icon: ICON_DIR + 'nameless-sword.png' },
    { category: 'Bellstrike', family: 'Bellstrike Splendor', name: 'Nameless Spear', weapon: 'Spear', icon: ICON_DIR + 'nameless-spear.png' },
    { category: 'Bellstrike', family: 'Bellstrike Umbra', name: 'Strategic Sword', weapon: 'Sword', icon: ICON_DIR + 'strategic-sword.png' },
    { category: 'Bellstrike', family: 'Bellstrike Umbra', name: 'Heavenquaker Spear', weapon: 'Spear', icon: ICON_DIR + 'heavenquaker-spear.png' },
    { category: 'Bellstrike', family: 'Bellstrike Bolt', name: 'Trialedge Spear', weapon: 'Spear', icon: ICON_DIR + 'trialedge-spear.webp' },
    { category: 'Bellstrike', family: 'Bellstrike Bolt', name: 'Peakwane Spear', weapon: 'Spear', icon: ICON_DIR + 'peakwane-spear.webp' },
    { category: 'Silkbind', family: 'Silkbind Deluge', name: 'Panacea Fan', weapon: 'Fan', icon: ICON_DIR + 'panacea-fan.png' },
    { category: 'Silkbind', family: 'Silkbind Deluge', name: 'Soulshade Umbrella', weapon: 'Umbrella', icon: ICON_DIR + 'soulshade-umbrella.png' },
    { category: 'Silkbind', family: 'Silkbind Jade', name: 'Vernal Umbrella', weapon: 'Umbrella', icon: ICON_DIR + 'vernal-umbrella.png' },
    { category: 'Silkbind', family: 'Silkbind Jade', name: 'Inkwell Fan', weapon: 'Fan', icon: ICON_DIR + 'inkwell-fan.png' },
    { category: 'Silkbind', family: 'Silkbind Wings', name: 'Museflow Waist Drum', weapon: 'Waist Drum', icon: ICON_DIR + 'museflow-waist-drum.png' },
    { category: 'Silkbind', family: 'Silkbind Wings', name: 'Willowbend Fan', weapon: 'Fan', icon: ICON_DIR + 'willowbend-fan.png' },
    { category: 'Stonesplit', family: 'Stonesplit Might', name: 'Thundercry Blade', weapon: 'Mo Blade', icon: ICON_DIR + 'thundercry-blade.png' },
    { category: 'Stonesplit', family: 'Stonesplit Might', name: 'Stormbreaker Spear', weapon: 'Spear', icon: ICON_DIR + 'stormbreaker-spear.png' },
    { category: 'Stonesplit', family: 'Stonesplit Strength', name: 'Snowparting Blade', weapon: 'Heng Blade', icon: ICON_DIR + 'snowparting-blade.png' },
    { category: 'Stonesplit', family: 'Stonesplit Strength', name: 'Phalanxbane Blade', weapon: 'Mo Blade', icon: ICON_DIR + 'phalanxbane-blade.png' },
  ];

  // Which gear slot shows the weapon for each martial art key on a profile.
  window.WWM.data.artSlots = { primary: 'Primary', secondary: 'Secondary' };
})();
