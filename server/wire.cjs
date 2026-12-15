'use strict';
const { packW } = require('../dev/sim.js');

function fighter(profile) {
  const name = String(profile.name || '').replace(/[^a-zA-Z0-9 -]/g, '').trim().slice(0, 14) || 'Wrestler';
  const color = /^#[a-f0-9]{6}$/i.test(profile.color) ? profile.color : '#29476d';
  const skin = /^#[a-f0-9]{6}$/i.test(profile.skin) ? profile.skin : '#eebf94';
  const trait = ['mikan','yuzu','peach','dango','leaf','cat','rabbit','fox','panda','bear','tanuki','band','nori','powder'].includes(profile.trait) ? profile.trait : 'none';
  const option = v => Number.isInteger(v) && v >= 0 && v <= 3 ? v : 0;
  return { name, color, skin, arche: 'human', skill: 1, str: 1, mass: 135, pref: 'r', trait,
    brows: option(profile.brows), pattern: option(profile.pattern), eyes: option(profile.eyes),
    blush: profile.blush === 0 ? 0 : 1, hair: Math.min(2,option(profile.hair)), mark: option(profile.mark),
    wraps: profile.wraps==null?1:option(profile.wraps), wideK:[.94,1.07].includes(profile.wideK)?profile.wideK:1,
    frameShape:option(profile.frameShape),faceCut:option(profile.faceCut),hairTone:option(profile.hairTone) };
}
module.exports = { packW, fighter };
