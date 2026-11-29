'use strict';

const DAY = 24 * 60 * 60 * 1000;
const RULES = Object.freeze({ days:7, places:10, series:10, opponents:3 });
const RANKS = [[1700,'Ozeki'],[1550,'Sekiwake'],[1450,'Komusubi'],[1350,'Maegashira'],[1250,'Juryo'],[0,'Makushita']];
const order = 'p.rating DESC, s.wins DESC, s.losses ASC, p.rowid ASC';
const entry = `SELECT p.id, p.rowid AS number, p.rating, s.*
  FROM standings s JOIN players p ON p.id=s.player`;

function createLadder(db, clock=Date.now) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const installed = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='standings'").get();
    db.exec(`CREATE TABLE IF NOT EXISTS standings(
      player TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT 'Rikishi', wins INTEGER NOT NULL DEFAULT 0,
      losses INTEGER NOT NULL DEFAULT 0, opponents INTEGER NOT NULL DEFAULT 0, since INTEGER, earned INTEGER);
      CREATE TABLE IF NOT EXISTS opponents(player TEXT, rival TEXT, PRIMARY KEY(player,rival));
      CREATE INDEX IF NOT EXISTS top_timers ON standings(since) WHERE since IS NOT NULL;
      CREATE INDEX IF NOT EXISTS rated_players ON players(rating DESC);`);
    if (!installed) {
      db.exec(`INSERT INTO opponents SELECT winner,loser FROM results UNION SELECT loser,winner FROM results;
        INSERT INTO standings(player,wins,losses)
        SELECT player,SUM(won),COUNT(*)-SUM(won) FROM
        (SELECT winner AS player,1 AS won FROM results UNION ALL SELECT loser,0 FROM results)
        GROUP BY player;
        UPDATE standings SET opponents=(SELECT COUNT(*) FROM opponents o WHERE o.player=standings.player);`);
    }
    refresh(clock());
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }

  function refresh(now) {
    db.prepare('UPDATE standings SET earned=since+? WHERE earned IS NULL AND since<=?')
      .run(RULES.days*DAY,now-RULES.days*DAY);
    const eligible = db.prepare(`SELECT * FROM (${entry} ORDER BY ${order} LIMIT ?) WHERE wins+losses>=? AND opponents>=?`)
      .all(RULES.places,RULES.series,RULES.opponents);
    const ids = new Set(eligible.map(p=>p.id));
    for (const row of db.prepare('SELECT player FROM standings WHERE since IS NOT NULL').all()) {
      if (!ids.has(row.player)) db.prepare('UPDATE standings SET since=NULL WHERE player=?').run(row.player);
    }
    for (const p of eligible) if (p.since === null) db.prepare('UPDATE standings SET since=? WHERE player=?').run(now,p.id);
  }

  // Called in the same transaction as the result and both Elo adjustments.
  function record(winner, loser, now) {
    for (const [p,rival,won] of [[winner,loser,1],[loser,winner,0]]) {
      const unique = db.prepare('INSERT OR IGNORE INTO opponents VALUES(?,?)').run(p.id,rival.id).changes;
      db.prepare(`INSERT INTO standings(player,name,wins,losses,opponents) VALUES(?,?,?,?,?)
        ON CONFLICT(player) DO UPDATE SET name=excluded.name, wins=wins+excluded.wins,
        losses=losses+excluded.losses, opponents=opponents+excluded.opponents`).run(p.id,p.cfg.name,won,1-won,unique);
    }
    refresh(now);
  }

  function format(row, now, viewer) {
    const eligibleAt = row.since === null ? null : row.since + DAY*RULES.days;
    const earnedAt = row.earned ?? (eligibleAt !== null && now >= eligibleAt ? eligibleAt : null);
    const active = row.place <= RULES.places && eligibleAt !== null && now >= eligibleAt;
    const rank = active ? 'Yokozuna' : RANKS.find(([threshold])=>row.rating>=threshold)?.[1] || 'Makushita';
    const titles = [];
    if (row.wins >= 1) titles.push('First Victory');
    if (row.wins >= 10) titles.push('Ten-Win Veteran');
    if (row.wins >= 50) titles.push('Ring General');
    if (earnedAt !== null) titles.push('Yokozuna');
    return {name:row.name,number:row.number,place:row.place,rating:row.rating,wins:row.wins,losses:row.losses,
      opponents:row.opponents,rank,titles,eligibleAt,earnedAt,you:viewer===row.id};
  }

  const placed = `SELECT *, ROW_NUMBER() OVER (ORDER BY rating DESC,wins DESC,losses ASC,number ASC) AS place FROM (${entry})`;
  function profile(viewer, now=clock()) {
    const row = db.prepare(`SELECT * FROM (${placed}) WHERE id=?`).get(viewer);
    return row ? format(row,now,viewer) : null;
  }
  function board(viewer) {
    const now = clock();
    const leaders = db.prepare(`SELECT * FROM (${placed}) ORDER BY place LIMIT 50`).all().map(p=>format(p,now,viewer));
    let me = leaders.find(p=>p.you);
    if (!me && viewer) {
      me = profile(viewer,now);
    }
    return {asOf:now,rules:RULES,ranks:RANKS,leaders,me:me || null};
  }
  return {board,record,profile};
}
module.exports = {createLadder,RULES,DAY};
