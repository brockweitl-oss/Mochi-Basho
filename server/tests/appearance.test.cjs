const assert = require('node:assert/strict');
const test = require('node:test');
const {fighter, packW} = require('../wire.cjs');
const {newGame} = require('../../dev/sim.js');

test('ranked profiles keep cosmetic options independent of wrestler physics', () => {
  const plain = fighter({});
  for (const id of [0,1,2,3]) {
    const custom = fighter({faceCut:id,frameShape:id,hairTone:id,wideK:1.07,mass:250});
    assert.deepEqual([custom.faceCut,custom.frameShape,custom.hairTone,custom.wideK],[id,id,id,1.07]);
    const {a} = newGame(custom,plain);
    const normal = newGame(plain,plain).a;
    assert.equal(a.mass,normal.mass);
    assert.equal(a.rad,normal.rad);
    assert.deepEqual(packW(a),packW(normal));
  }
});

test('missing and malformed profile fields retain a default silhouette', () => {
  for (const id of [undefined, null, -1, 4, 0.5, '2', {}, []]) {
    const p=fighter({faceCut:id,frameShape:id,hairTone:id,wideK:id});
    assert.deepEqual([p.faceCut,p.frameShape,p.hairTone,p.wideK],[0,0,0,1]);
  }
});
