'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {DatabaseSync} = require('node:sqlite');
const {createLadder,DAY} = require('../ladder.cjs');

test('legacy standings migrate without inventing tenure; ten seats, continuous time, permanent titles',()=>{
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE players(id TEXT PRIMARY KEY,rating INTEGER);
    CREATE TABLE results(id INTEGER PRIMARY KEY,winner TEXT,loser TEXT,delta INTEGER);`);
  const player = db.prepare('INSERT INTO players VALUES(?,?)');
  const series = db.prepare('INSERT INTO results(winner,loser,delta) VALUES(?,?,16)');
  player.run('unused',3000);
  for (let i=0;i<12;i++) player.run('w'+i,1600-i);
  for (let i=0;i<12;i++) for(let j=0;j<10;j++) series.run('w'+i,'w'+((i+1+j%3)%12));
  let now=1000;
  let ladder=createLadder(db,()=>now);
  assert.equal(ladder.board('unused').me,null);
  assert.equal(ladder.board().leaders.length,12);
  assert.equal(ladder.profile('w9').eligibleAt,now+7*DAY);
  assert.equal(ladder.profile('w10').eligibleAt,null);
  assert.equal(ladder.profile('w0').wins,10);
  assert.equal(ladder.profile('w0').losses,10);
  assert.equal(ladder.profile('w0').opponents,6);
  assert.equal(JSON.stringify(ladder.board()).includes('"player":'),false);
  now+=7*DAY-1;
  assert.equal(ladder.profile('w9').rank,'Sekiwake');
  function reorder(id,rating) {
    db.exec('BEGIN');
    db.prepare('UPDATE players SET rating=? WHERE id=?').run(rating,id);
    ladder.record({id,cfg:{name:'Akebono'}},{id:'w11',cfg:{name:'West'}},now);
    db.exec('COMMIT');
  }
  reorder('w10',1592);
  assert.equal(ladder.profile('w9').eligibleAt,null);
  now++;
  assert.equal(ladder.profile('w0').rank,'Yokozuna');
  assert.equal(ladder.profile('w9').earnedAt,null);
  assert.equal(ladder.profile('w10').rank,'Sekiwake');
  ladder=createLadder(db,()=>now);
  assert.equal(ladder.profile('w0').rank,'Yokozuna');
  reorder('w0',1400);
  assert.equal(ladder.profile('w0').rank,'Maegashira');
  assert.ok(ladder.profile('w0').titles.includes('Yokozuna'));
  reorder('w0',1660);
  assert.equal(ladder.profile('w0').rank,'Sekiwake');
  assert.equal(ladder.profile('w0').eligibleAt,now+7*DAY);
  db.close();
});
test('a top place alone does not start the clock; ten series and three distinct opponents do',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE players(id TEXT PRIMARY KEY,rating INTEGER); CREATE TABLE results(winner TEXT,loser TEXT)');
  for(const id of ['a','b','c','d']) db.prepare('INSERT INTO players VALUES(?,1200)').run(id);
  let now=0;
  const l=createLadder(db,()=>now);
  for (let i=0;i<12;i++) {
    const rival=i<10?'b':i===10?'c':'d';
    l.record({id:'a',cfg:{name:'East'}},{id:rival,cfg:{name:'West'}},++now);
    assert.equal(l.profile('a').eligibleAt,i===11?now+7*DAY:null);
  }
  assert.equal(l.profile('a').place,1);
  assert.equal(l.profile('a').opponents,3);
  assert.deepEqual(l.profile('a').titles,['First Victory','Ten-Win Veteran']);
  db.close();
});
