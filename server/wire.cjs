'use strict';
const { packW } = require('../dev/sim.js');

function fighter(profile) {
  const name = String(profile.name || '').replace(/[^a-zA-Z0-9 -]/g, '').trim().slice(0, 14) || 'Wrestler';
  const color = /^#[a-f0-9]{6}$/i.test(profile.color) ? profile.color : '#29476d';
  const skin = /^#[a-f0-9]{6}$/i.test(profile.skin) ? profile.skin : '#eebf94';
  return { name, color, skin, arche: 'human', skill: 1, str: 1, mass: 135, pref: 'r', trait: 'none', wideK: 1 };
}
module.exports = { packW, fighter };
