'use strict';
const http = require('node:http');
const { readFileSync, createReadStream } = require('node:fs');
const path = require('node:path');
const { randomBytes, createHash, randomUUID } = require('node:crypto');
const { performance } = require('node:perf_hooks');
const { DatabaseSync } = require('node:sqlite');
const { WebSocketServer, WebSocket } = require('ws');
const { RankedMatch } = require('./match.cjs');
const { createLadder } = require('./ladder.cjs');
const { fighter } = require('./wire.cjs');

function createRankedServer({ database = ':memory:', origin, clock = Date.now } = {}) {
  const db = new DatabaseSync(database);
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, rating INTEGER NOT NULL DEFAULT 1200);
    CREATE TABLE IF NOT EXISTS results(id TEXT PRIMARY KEY, winner TEXT NOT NULL, loser TEXT NOT NULL, delta INTEGER NOT NULL);`);
  const ladder = createLadder(db,clock);
  const rating = db.prepare('SELECT rating FROM players WHERE id=?');
  const root = path.resolve(__dirname, '..');
  const html = readFileSync(path.join(root, 'index.html'), 'utf8').replace('</head>', '<meta name="mochi-ranked" content="/ranked"></head>');
  const sound = /^\/snd\/(crowd_loop|cheer|gasp|clash|slap|fall|stomp|salt|clappers|taiko)\.mp3$/;
  const clients = new Map(), queue = [], matches = new Set();
  function account(req) {
    const token = /(?:^|;\s*)mochi_rank=([0-9a-f]{64})(?:;|$)/.exec(req.headers.cookie || '');
    return token && createHash('sha256').update(token[1]).digest('hex');
  }
  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];
    if (req.method !== 'GET') { res.writeHead(405).end(); return; }
    if (url === '/' || url === '/index.html') {
      let id = account(req);
      if (!id || !rating.get(id)) {
        const token = randomBytes(32).toString('hex');
        id = createHash('sha256').update(token).digest('hex');
        db.prepare('INSERT INTO players(id) VALUES(?)').run(id);
        const secure = origin?.startsWith('https://') ? '; Secure' : '';
        res.setHeader('Set-Cookie', 'mochi_rank=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000' + secure);
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }).end(html);
    } else if (url === '/ranked/standings') {
      res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store'}).end(JSON.stringify(ladder.board(account(req))));
    } else if (sound.test(url)) {
      res.writeHead(200, { 'Content-Type': 'audio/mpeg' });
      createReadStream(path.join(root, url)).on('error', () => res.destroy()).pipe(res);
    } else res.writeHead(404).end();
  });
  const wsServer = new WebSocketServer({ noServer: true, perMessageDeflate: false, maxPayload: 4096 });
  server.on('upgrade', (req, socket, head) => {
    const id = account(req);
    if (req.url !== '/ranked' || req.headers.origin !== (origin || 'http://' + req.headers.host) ||
        !id || !rating.get(id) || clients.has(id) || clients.size >= 256) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return;
    }
    wsServer.handleUpgrade(req, socket, head, ws => wsServer.emit('connection', ws, id));
  });
  function send(player, msg) {
    if (player.ws.readyState === WebSocket.OPEN) player.ws.send(JSON.stringify(msg));
  }
  function settle(room, seat) {
    if (room.finished) return;
    const winner = room.players[seat], loser = room.players[1-seat];
    db.exec('BEGIN IMMEDIATE');
    try {
      const a = rating.get(winner.id).rating, b = rating.get(loser.id).rating;
      const delta = Math.round(32 * (1 - 1 / (1 + 10 ** ((b-a)/400))));
      db.prepare('INSERT INTO results VALUES(?,?,?,?)').run(room.id, winner.id, loser.id, delta);
      const update = db.prepare('UPDATE players SET rating=rating+? WHERE id=?');
      update.run(delta, winner.id); update.run(-delta, loser.id);
      ladder.record(winner,loser,clock());
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
    room.finished = true;
    room.players.forEach(p => send(p, { type: 'rating', rating: rating.get(p.id).rating, standing: ladder.profile(p.id) }));
  }
  function enqueue(player, profile) {
    if (player.room?.finished) {
      const previous = player.room;
      player.room = null;
      if (!previous.players.some(p => p.room === previous)) matches.delete(previous);
    }
    if (player.room || queue.includes(player)) return;
    player.cfg = fighter(profile);
    player.queuedAt = performance.now();
    player.rating = rating.get(player.id).rating;
    queue.push(player);
    send(player, { type: 'queued', rating: player.rating, standing: ladder.profile(player.id) });
    pairWaiting();
  }
  function pairWaiting() {
    const now = performance.now();
    for (let i = 0; i < queue.length - 1; i++) {
      const first = queue[i];
      const range = 100 + (now - first.queuedAt) / 200;
      let best = -1, closest = Infinity;
      for (let j = i + 1; j < queue.length; j++) {
        const gap = Math.abs(first.rating - queue[j].rating);
        if (gap <= range && gap < closest) { best = j; closest = gap; }
      }
      if (best < 0) continue;
      const second = queue.splice(best, 1)[0];
      queue.splice(i--, 1);
      startMatch([first, second]);
    }
  }
  function startMatch(players) {
    const room = { id: randomUUID(), players, finished: false };
    room.game = new RankedMatch(players.map(p => p.cfg), seat => settle(room, seat));
    matches.add(room);
    players.forEach((p, seat) => {
      p.room = room; p.seat = seat;
      send(p, { type: 'paired', opponent: players[1-seat].cfg, self: p.cfg });
    });
  }
  function leave(p) {
    clients.delete(p.id);
    const idx = queue.indexOf(p);
    if (idx >= 0) queue.splice(idx, 1);
    const room = p.room;
    if (!room) return;
    const other = room.players[1-p.seat];
    if (room.finished) {
      p.room = null;
      if (other.room !== room) matches.delete(room);
      return;
    }
    room.game.forfeit(p.seat);
    matches.delete(room); p.room = other.room = null;
    send(other, { type: 'ended', forfeit: true, rating: rating.get(other.id).rating });
  }
  wsServer.on('connection', (ws, id) => {
    const p = { ws, id, room: null, budget: 120, updated: performance.now(), pong: true, rtt: 0 };
    clients.set(id, p);
    ws.on('pong', () => { p.pong = true; p.rtt = Math.round(performance.now() - p.pingAt); });
    ws.on('error', () => ws.terminate());
    ws.on('close', () => leave(p));
    ws.on('message', (data, binary) => {
      const now = performance.now();
      p.budget = Math.min(120, p.budget + (now - p.updated) * 0.09); p.updated = now;
      if (binary || --p.budget < 0) return ws.close(1008);
      let msg; try { msg = JSON.parse(data); } catch { return ws.close(1007); }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'queue') enqueue(p, msg);
      if (msg.type === 'input' && p.room) p.room.game.input(p.seat, msg);
    });
  });
  const heartbeat = setInterval(() => {
    for (const p of clients.values()) {
      if (!p.pong) { p.ws.terminate(); continue; }
      p.pong = false; p.pingAt = performance.now(); p.ws.ping();
    }
  }, 5000);
  let last = performance.now(), accumulated = 0, tick = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    accumulated += Math.min(100, now-last); last = now;
    while (accumulated >= 1000/120) {
      accumulated -= 1000/120; tick++;
      if (tick % 120 === 0) pairWaiting();
      for (const room of matches) {
        room.game.tick();
        if (room.game.closed || (room.finished && room.game.endReason !== 'score')) {
          matches.delete(room);
          for (const p of room.players) {
            p.room = null;
            send(p, { type: 'ended', reason: room.game.endReason, won: room.game.winner === p.seat, rated: room.finished, rating: rating.get(p.id).rating });
          }
          continue;
        }
        if (tick % 4) continue;
        for (const p of room.players) {
          if (p.room !== room || p.ws.bufferedAmount > 16384) continue;
          send(p, { type: 'state', s: room.game.snapshot(p.seat), rtt: p.rtt });
        }
      }
    }
  }, 4);
  function close() {
    clearInterval(timer); clearInterval(heartbeat);
    matches.clear();
    for (const p of clients.values()) { p.room = null; p.ws.terminate(); }
    wsServer.close(); server.close(); db.close();
  }
  return { server, close };
}
module.exports = { createRankedServer };
if (require.main === module) {
  const service = createRankedServer({ database: process.env.RANKED_DB || path.join(__dirname,'ratings.sqlite'), origin: process.env.PUBLIC_ORIGIN });
  service.server.listen(Number(process.env.PORT || 8787), process.env.HOST || '127.0.0.1', () => console.log('Ranked service listening on', service.server.address()));
  process.once('SIGTERM', service.close); process.once('SIGINT', service.close);
}
