// Martial arts and the weapon each one uses.
// To add an art, add one entry here. Nothing else needs to change.
(function () {
  'use strict';

  window.WWM = window.WWM || {};
  window.WWM.data = window.WWM.data || {};

  window.WWM.data.martialArts = [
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

  // Which gear slot shows the weapon for each martial art key on a profile.
  window.WWM.data.artSlots = { primary: 'Primary', secondary: 'Secondary' };
})();
