/* Run from any directory with node dev/tests/masterytest.js. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const mk = new Function('module', source('sim.js') + source('career.js') + `
  const TRAITS=['a'], STYLE={pusher:'p',belt:'b',tech:'t',giant:'g'}, SCOUT={};
  const cap=x=>x, shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return mkCareer;`)(undefined);
let save = {pref:'r'}, html;
const api = {save:()=>save, show:h=>html=h, store(){}, sfx(){}, bout(){}, title(){}};
let career = mk(api);
for (const action of ['open','pick','sb1','nm0','schoolskip']) career.act(action);
const c = save.career;
assert.ok(c);
c.sk = {pull:1}; c.skp = {shove:1}; // Previous-format save with a partially drilled move.
career.act('moves');
assert.match(html,/Technique notebook/);
career.act('focus:heavy'); assert.equal(c.notebook.focus,null);
career.act('focus:shove'); assert.equal(c.notebook.focus,'shove');
function spar(actions) {
  career.act('m:spar'); career.act('a:rest');
  assert.equal(c.pend.type,'spar');
  career.result(false,null,false,actions);
}
const initialPower=c.s.pow;
spar(['charge','charge']);
assert.equal(c.notebook.counts.charge,1);
assert.equal(c.notebook.grades.pow,1);
assert.ok(c.s.pow>=initialPower+2);
assert.equal(c.sk.shove,1); assert.equal(c.sk.pull,1);
assert.match(html,/Learned Shove/);
const firstXP=c.xp;
career.result(false,null,false,['charge']);
assert.equal(c.xp,firstXP); assert.equal(c.notebook.counts.charge,1);
save=JSON.parse(JSON.stringify(save)); career=mk(api);
assert.equal(save.career.notebook.grades.pow,1);
const resumed=save.career;
career.act('k:nodowa'); career.act('a:rest');
assert.equal(resumed.pend.type,'drill'); career.result(false,null,false,['setup']);
assert.equal(resumed.skp.nodowa,0); assert.equal(resumed.notebook.counts.setup,undefined);
career.act('k:nodowa'); career.act('a:rest'); career.result(false,null,true);
assert.equal(resumed.sk.nodowa,1);
career.act('k:heavy'); assert.equal(resumed.plan,null);
console.log('Career mastery passed: old save, gates, loss, one mark per bout, grades, reload, drill success and failure.');
