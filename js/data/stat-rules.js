// Stat rules per gear slot.
//   generic: stats allowed on rows 2-5.
//   initial: stats allowed on row 1 (the initial stat).
//   exclusive (optional): pairs of stats that cannot both appear on the same gear.
(function () {
  'use strict';

  window.WWM = window.WWM || {};
  window.WWM.data = window.WWM.data || {};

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

  window.WWM.data.slotRules = {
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
})();
