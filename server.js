#!/usr/bin/env node
/*
 * Netchhara - offline chat and file sharing for your local network
 * Developed by Akher Sheikh (https://akher.dev)
 * License: MIT
 */
'use strict';

const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const multer = require('multer');
const { Server } = require('socket.io');

let QR = null;
try { QR = require('qrcode'); } catch (e) { /* optional: QR features are disabled without it */ }

const HELP = `
Netchhara - offline chat and file sharing for your local network
Developed by Akher Sheikh (https://akher.dev)

Usage: netchhara [options]

Options:
  -p, --port <number>   Port to listen on               (default 3000, env NETCHHARA_PORT)
  -n, --name <name>     Display name of the host        (default "@host", env NETCHHARA_NAME)
  -d, --data <folder>   Where chats and files are saved (default ./netchhara-chats, env NETCHHARA_DATA)
  -h, --help            Show this help
`;

// ---------- configuration ----------
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const opt = (flags, env, fallback) => {
  for (const f of flags) {
    const i = args.indexOf(f);
    if (i > -1 && args[i + 1]) return args[i + 1];
  }
  return process.env[env] || fallback;
};
const PORT = parseInt(opt(['-p', '--port'], 'NETCHHARA_PORT', '3000'), 10) || 3000;
const HOST_NAME = String(opt(['-n', '--name'], 'NETCHHARA_NAME', '@host')).slice(0, 24);
const DATA_DIR = path.resolve(opt(['-d', '--data'], 'NETCHHARA_DATA', path.join(process.cwd(), 'netchhara-chats')));
const MAX_UPLOAD_BYTES = 1024 * 1024 * 1024; // 1 GB per file
const RUN_ID = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- one folder per run: chat-YYYY-MM-DD-NN ----------
const pad = n => String(n).padStart(2, '0');
const today = new Date();
const stamp = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
let seq = 1;
let SESSION;
while (fs.existsSync(SESSION = path.join(DATA_DIR, 'chat-' + stamp + '-' + pad(seq)))) seq++;
const UPLOADS = path.join(SESSION, 'uploads');
const CHAT_FILE = path.join(SESSION, 'chat.json');
fs.mkdirSync(UPLOADS, { recursive: true });

let chat = [];
const saveChat = () => fs.writeFileSync(CHAT_FILE, JSON.stringify(chat));
saveChat();

// ---------- network helpers ----------
const localIPs = () => {
  try {
    const out = [];
    for (const list of Object.values(os.networkInterfaces())) {
      for (const i of list || []) {
        if ((i.family === 'IPv4' || i.family === 4) && !i.internal) out.push(i.address);
      }
    }
    return out;
  } catch (e) {
    return []; // some Android/Termux versions block interface listing
  }
};
const rank = a =>
  a.startsWith('192.168.43.') ? 0 : a.startsWith('192.168.') ? 1 :
  a.startsWith('172.') ? 2 : a.startsWith('10.') ? 3 : 4;
const serverUrls = () => {
  const ips = localIPs().sort((a, b) => rank(a) - rank(b));
  return (ips.length ? ips : ['192.168.43.1']).map(ip => 'http://' + ip + ':' + PORT);
};
const stripV6 = a => String(a || '').replace('::ffff:', '');
// The host is whoever connects from the machine running the server.
const isHostAddress = a => {
  a = stripV6(a);
  return a === '127.0.0.1' || a === '::1' || localIPs().includes(a);
};

// ---------- users ----------
const norm = s => String(s).replace(/^@/, '').trim().toLowerCase();
const cleanName = (name, host) => {
  if (host) return HOST_NAME;
  name = String(name || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, 24) || 'Guest';
  return norm(name) === norm(HOST_NAME) ? name.replace(/^@/, '') + '_guest' : name;
};
const publicId = uid => crypto.createHash('sha1').update(uid).digest('hex').slice(0, 10);

const users = new Map(); // secret device id -> user
const onlineList = () =>
  [...users.values()]
    .sort((a, b) => (b.host - a.host) || a.name.localeCompare(b.name))
    .map(u => ({ name: u.name, host: u.host, dev: u.dev, pid: u.pid }));

// ---------- app ----------
const app = express();
app.disable('x-powered-by');
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e6 });

const storage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) => {
    file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const safe = file.originalname.replace(/[^\p{L}\p{N}._-]/gu, '_');
    cb(null, Date.now() + '_' + safe);
  }
});
const upload = multer({ storage, limits: { fileSize: MAX_UPLOAD_BYTES } });

const pushMessage = m => {
  m.id = chat.length + 1;
  m.time = Date.now();
  chat.push(m);
  saveChat();
  io.emit('msg', m);
};

app.get('/', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use('/files', express.static(UPLOADS));

app.get('/info', (req, res) => res.json({ urls: serverUrls(), qr: !!QR }));

app.get('/qr.svg', async (req, res) => {
  const url = serverUrls()[+req.query.i || 0];
  if (!QR || !url) return res.status(501).end();
  const svg = await QR.toString(url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' });
  res.type('image/svg+xml').set('Cache-Control', 'no-store').send(svg);
});

app.post('/upload', upload.array('f'), (req, res) => {
  const uid = String(req.body.uid || '');
  const known = users.get(uid);
  const user = known ? known.name : cleanName(req.body.user, isHostAddress(req.socket.remoteAddress));
  const pid = uid.length >= 12 ? publicId(uid) : '';
  (req.files || []).forEach(f => pushMessage({
    user, pid, type: 'file',
    name: f.originalname,
    url: '/files/' + encodeURIComponent(f.filename),
    size: f.size,
    mime: f.mimetype
  }));
  res.end('ok');
});

// ---------- realtime ----------
io.on('connection', socket => {
  const host = isHostAddress(socket.handshake.address);
  let uid = null;

  socket.emit('hello', { run: RUN_ID });
  socket.emit('history', chat);

  socket.on('join', (name, deviceId, deviceInfo) => {
    deviceId = String(deviceId || '');
    if (deviceId.length < 12 || deviceId.length > 64) return;
    uid = deviceId;

    const finalName = cleanName(name, host);
    const dev = String(deviceInfo || '').replace(/[\r\n]/g, ' ').slice(0, 40);

    let user = users.get(uid);
    const isNew = !user;
    if (!user) {
      user = { pid: publicId(uid), socks: new Set(), timer: null };
      users.set(uid, user);
    }
    clearTimeout(user.timer);
    user.timer = null;
    Object.assign(user, { name: finalName, dev, host });
    user.socks.add(socket.id);

    socket.emit('joined', { name: finalName, host, pid: user.pid });
    io.emit('online', onlineList());
    if (isNew) socket.broadcast.emit('sys', finalName + ' joined');
  });

  socket.on('say', text => {
    const user = uid && users.get(uid);
    if (!user) return;
    text = String(text).trim().slice(0, 5000);
    if (text) pushMessage({ user: user.name, pid: user.pid, type: 'text', text });
  });

  socket.on('typing', () => {
    const user = uid && users.get(uid);
    if (user) socket.broadcast.emit('typing', user.name);
  });

  socket.on('disconnect', () => {
    const user = uid && users.get(uid);
    if (!user) return;
    user.socks.delete(socket.id);
    // Short grace period so a page refresh does not announce "left" and "joined".
    if (!user.socks.size) {
      user.timer = setTimeout(() => {
        if (user.socks.size || users.get(uid) !== user) return;
        users.delete(uid);
        io.emit('online', onlineList());
        io.emit('sys', user.name + ' left');
      }, 5000);
    }
  });
});

server.on('error', e => {
  if (e.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' is already in use. Try: netchhara --port ' + (PORT + 1));
  } else {
    console.error(e);
  }
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  Netchhara is running');
  console.log('  Developed by Akher Sheikh - https://akher.dev');
  console.log('\n  Host (this device): http://localhost:' + PORT);
  serverUrls().forEach(u => console.log('  Share with others:  ' + u));
  console.log('  Saving to:          ' + SESSION + '\n');
  if (QR) QR.toString(serverUrls()[0], { type: 'terminal', small: true }).then(console.log).catch(() => {});
});
