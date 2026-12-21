'use strict';
/*
 * Sahil Khan Online — deployable foundation.
 * Zero npm dependencies (Node >=18 built-ins only) so `npm start` works anywhere.
 * Features: guest + email auth (scrypt-hashed passwords, signed session cookie),
 * member-created rooms sorted by gifting, seats/mic state, room chat over
 * Server-Sent Events (+ polling fallback endpoint), coins + basic gifts,
 * owner placeholder page (role via OWNER_EMAIL, golden ID 1111).
 * Persistence: single JSON file (DATA_FILE). Swap for Postgres before scale.
 * NOT included yet: real multi-user voice (needs RTC e.g. Agora/LiveKit),
 * Facebook/Google/X OAuth (needs developer keys), payments, games, Mall.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';
const OWNER_EMAIL = (process.env.OWNER_EMAIL || '').toLowerCase();
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ---------- tiny JSON store ----------
let db = { users: [], rooms: [], messages: [], gifts: [], seq: 1000 };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))); } catch (_) {}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); fs.writeFileSync(DATA_FILE, JSON.stringify(db)); }
    catch (e) { console.error('save failed', e.message); }
  }, 100);
}

// ---------- helpers ----------
const id = () => crypto.randomBytes(8).toString('hex');
const now = () => Date.now();
function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex');
}
function checkPw(pw, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !hash) return false;
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), crypto.scryptSync(pw, salt, 64));
}
function sign(v) { return crypto.createHmac('sha256', SECRET).update(v).digest('hex'); }
function sessionCookie(userId) {
  const v = userId + '.' + sign(userId);
  return `sk_session=${v}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`;
}
function currentUser(req) {
  const m = /(?:^|;\s*)sk_session=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const [uid, sig] = decodeURIComponent(m[1]).split('.');
  if (!uid || sig !== sign(uid)) return null;
  return db.users.find(u => u.id === uid) || null;
}
function publicUser(u) {
  if (!u) return null;
  return { id: u.id, displayId: u.displayId, name: u.name, coins: u.coins, role: u.role,
           vip: u.vip || 0, svip: u.svip || 0, level: u.level || 1, guest: !!u.guest };
}
function send(res, code, body, type) {
  const data = type ? body : JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(data);
}
function readBody(req) {
  return new Promise(resolve => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch (_) { resolve({}); } });
  });
}
const clean = (s, n) => String(s || '').trim().slice(0, n);

// ---------- SSE subscribers per room ----------
const subs = new Map(); // roomId -> Set<res>
function broadcast(roomId, event, data) {
  const set = subs.get(roomId); if (!set) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) { try { res.write(payload); } catch (_) {} }
}

// ---------- domain ----------
const GIFT_CATALOG = [
  { id: 'rose', name: 'Rose', price: 10, emoji: '🌹' },
  { id: 'heart', name: 'Heart', price: 66, emoji: '❤️' },
  { id: 'crown', name: 'Crown', price: 500, emoji: '👑' },
  { id: 'lion', name: 'Golden Lion', price: 6000, emoji: '🦁' },
  { id: 'car', name: 'Supercar', price: 12000, emoji: '🏎️' },
  { id: 'dragon', name: 'Dragon', price: 20000, emoji: '🐉' },
];
const ROOM_TYPES = { big: 20, youtube: 10, meeting: 4, couple: 2, chat: 10 };

function makeUser({ name, email, password, guest }) {
  const isOwner = email && OWNER_EMAIL && email === OWNER_EMAIL;
  const u = {
    id: id(), displayId: isOwner ? '1111' : String(++db.seq),
    name: clean(name, 40) || 'Guest', email: email || null,
    pw: password ? hashPw(password) : null, guest: !!guest,
    coins: isOwner ? 999999999 : 1000, role: isOwner ? 'owner' : 'member',
    vip: isOwner ? 7 : 0, svip: isOwner ? 8 : 0, level: 1, createdAt: now(),
  };
  db.users.push(u); save(); return u;
}
function roomView(r) {
  return { id: r.id, name: r.name, type: r.type, country: r.country, ownerId: r.ownerId,
           ownerName: r.ownerName, seats: r.seats, members: r.members, giftTotal: r.giftTotal,
           createdAt: r.createdAt };
}

// ---------- routes ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/api/health') return send(res, 200, { ok: true, app: 'sahil-khan-online', time: now() });
    if (p === '/api/gifts' && req.method === 'GET') return send(res, 200, { gifts: GIFT_CATALOG });

    if (p === '/api/auth/guest' && req.method === 'POST') {
      const b = await readBody(req);
      const u = makeUser({ name: b.name || 'Guest ' + Math.floor(1000 + Math.random() * 9000), guest: true });
      res.setHeader('Set-Cookie', sessionCookie(u.id));
      return send(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/auth/register' && req.method === 'POST') {
      const b = await readBody(req);
      const email = clean(b.email, 120).toLowerCase();
      if (!email.includes('@') || String(b.password || '').length < 6)
        return send(res, 400, { error: 'Valid email and password (6+ chars) required' });
      if (db.users.some(u => u.email === email)) return send(res, 409, { error: 'Email already registered' });
      const u = makeUser({ name: b.name || email.split('@')[0], email, password: b.password });
      res.setHeader('Set-Cookie', sessionCookie(u.id));
      return send(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/auth/login' && req.method === 'POST') {
      const b = await readBody(req);
      const email = clean(b.email, 120).toLowerCase();
      const u = db.users.find(x => x.email === email);
      if (!u || !checkPw(String(b.password || ''), u.pw)) return send(res, 401, { error: 'Wrong email or password' });
      res.setHeader('Set-Cookie', sessionCookie(u.id));
      return send(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/auth/logout' && req.method === 'POST') {
      res.setHeader('Set-Cookie', 'sk_session=; HttpOnly; Path=/; Max-Age=0');
      return send(res, 200, { ok: true });
    }
    if (p === '/api/me' && req.method === 'GET') return send(res, 200, { user: publicUser(currentUser(req)) });

    if (p === '/api/rooms' && req.method === 'GET') {
      const rooms = [...db.rooms].sort((a, b) => b.giftTotal - a.giftTotal).map(roomView);
      return send(res, 200, { rooms });
    }
    if (p === '/api/rooms' && req.method === 'POST') {
      const u = currentUser(req); if (!u) return send(res, 401, { error: 'Login required' });
      const b = await readBody(req);
      const type = ROOM_TYPES[b.type] ? b.type : 'big';
      const seatCount = type === 'big'
        ? Math.min(20, Math.max(1, parseInt(b.seats, 10) || 20)) : ROOM_TYPES[type];
      const room = {
        id: id(), name: clean(b.name, 60) || (u.name + "'s Room"), type,
        country: clean(b.country, 40) || 'Pakistan', ownerId: u.id, ownerName: u.name,
        seats: Array.from({ length: seatCount }, (_, i) => ({ n: i + 1, userId: null, name: null, mic: false, locked: false })),
        members: [], giftTotal: 0, createdAt: now(),
      };
      db.rooms.push(room); save();
      return send(res, 200, { room: roomView(room) });
    }

    const roomMatch = /^\/api\/rooms\/([a-z0-9]+)(\/(join|leave|seat|chat|gift|events|messages))?$/.exec(p);
    if (roomMatch) {
      const room = db.rooms.find(r => r.id === roomMatch[1]);
      if (!room) return send(res, 404, { error: 'Room not found' });
      const action = roomMatch[3];
      if (!action && req.method === 'GET') return send(res, 200, { room: roomView(room) });

      if (action === 'events' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
        res.write(`event: room\ndata: ${JSON.stringify(roomView(room))}\n\n`);
        if (!subs.has(room.id)) subs.set(room.id, new Set());
        subs.get(room.id).add(res);
        const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch (_) {} }, 25000);
        req.on('close', () => { clearInterval(ping); subs.get(room.id)?.delete(res); });
        return;
      }
      if (action === 'messages' && req.method === 'GET') {
        const since = parseInt(url.searchParams.get('since') || '0', 10);
        return send(res, 200, { messages: db.messages.filter(m => m.roomId === room.id && m.at > since).slice(-100) });
      }

      const u = currentUser(req); if (!u) return send(res, 401, { error: 'Login required' });
      const b = req.method === 'POST' ? await readBody(req) : {};

      if (action === 'join') {
        if (!room.members.some(m => m.userId === u.id))
          room.members.push({ userId: u.id, name: u.name, displayId: u.displayId, role: u.role });
        save(); broadcast(room.id, 'room', roomView(room));
        return send(res, 200, { room: roomView(room) });
      }
      if (action === 'leave') {
        room.members = room.members.filter(m => m.userId !== u.id);
        room.seats.forEach(s => { if (s.userId === u.id) { s.userId = null; s.name = null; s.mic = false; } });
        save(); broadcast(room.id, 'room', roomView(room));
        return send(res, 200, { ok: true });
      }
      if (action === 'seat') {
        const seat = room.seats.find(s => s.n === parseInt(b.seat, 10));
        if (!seat) return send(res, 400, { error: 'No such seat' });
        if (b.action === 'take') {
          if (seat.userId && seat.userId !== u.id) return send(res, 409, { error: 'Seat taken' });
          room.seats.forEach(s => { if (s.userId === u.id) { s.userId = null; s.name = null; s.mic = false; } });
          seat.userId = u.id; seat.name = u.name; seat.mic = true; seat.locked = false;
        } else if (b.action === 'leave') {
          if (seat.userId === u.id) { seat.userId = null; seat.name = null; seat.mic = false; }
        } else if (b.action === 'mic') {
          if (seat.userId !== u.id) return send(res, 403, { error: 'Not your seat' });
          seat.mic = !seat.mic;
        } else if (b.action === 'lock') {
          if (room.ownerId !== u.id && u.role !== 'owner') return send(res, 403, { error: 'Room owner only' });
          seat.locked = !seat.locked;
        }
        save(); broadcast(room.id, 'room', roomView(room));
        return send(res, 200, { room: roomView(room) });
      }
      if (action === 'chat') {
        const text = clean(b.text, 500); if (!text) return send(res, 400, { error: 'Empty message' });
        const msg = { id: id(), roomId: room.id, userId: u.id, name: u.name, displayId: u.displayId, role: u.role, text, at: now() };
        db.messages.push(msg); if (db.messages.length > 5000) db.messages = db.messages.slice(-5000);
        save(); broadcast(room.id, 'chat', msg);
        return send(res, 200, { message: msg });
      }
      if (action === 'gift') {
        const gift = GIFT_CATALOG.find(g => g.id === b.giftId);
        if (!gift) return send(res, 400, { error: 'Unknown gift' });
        const qty = Math.min(99, Math.max(1, parseInt(b.qty, 10) || 1));
        const cost = gift.price * qty;
        if (u.role !== 'owner' && u.coins < cost) return send(res, 402, { error: 'Not enough coins' });
        if (u.role !== 'owner') u.coins -= cost;
        room.giftTotal += cost;
        const rec = { id: id(), roomId: room.id, fromId: u.id, fromName: u.name,
                      toName: clean(b.toName, 40) || room.ownerName, gift: gift.name,
                      emoji: gift.emoji, qty, cost, at: now() };
        db.gifts.push(rec); save();
        broadcast(room.id, 'gift', rec); broadcast(room.id, 'room', roomView(room));
        return send(res, 200, { gift: rec, coins: u.coins });
      }
    }

    if (p === '/api/owner/stats' && req.method === 'GET') {
      const u = currentUser(req);
      if (!u || u.role !== 'owner') return send(res, 403, { error: 'Owner only. Register with OWNER_EMAIL to claim.' });
      return send(res, 200, { users: db.users.length, rooms: db.rooms.length,
        gifts: db.gifts.length, giftCoins: db.gifts.reduce((s, g) => s + g.cost, 0),
        note: 'Owner placeholder: moderation, prices, payments config come next.' });
    }

    // static files
    const file = p === '/' ? 'index.html' : p.replace(/^\//, '');
    const full = path.join(PUBLIC_DIR, file);
    if (full.startsWith(PUBLIC_DIR) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
      return send(res, 200, fs.readFileSync(full), (types[path.extname(full)] || 'application/octet-stream') + '; charset=utf-8');
    }
    return send(res, 404, { error: 'Not found' });
  } catch (e) {
    console.error(e); return send(res, 500, { error: 'Server error' });
  }
});

server.listen(PORT, () => console.log(`Sahil Khan Online listening on :${PORT}`));
