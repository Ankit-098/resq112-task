// ResQ112 take-home mock server. Run: npm install express ws && node mock-server.mjs
import express from 'express';
import { WebSocketServer } from 'ws';
import { randomUUID } from 'node:crypto';

function log(scope, message, meta) {
  const ts = new Date().toISOString().slice(11, 23);
  if (meta !== undefined) {
    console.log(`[${ts}] [Server:${scope}] ${message}`, meta);
  } else {
    console.log(`[${ts}] [Server:${scope}] ${message}`);
  }
}

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', '*');
  res.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const CENTRE = [78.0322, 30.3165]; // Dehradun [lng, lat]
const jitter = (d) => (Math.random() - 0.5) * d;
const incidents = new Map();
const ambulances = new Map();
const QUIET = new Set(['amb-1', 'amb-2', 'amb-3']); // never move after start: should show as stale

for (let i = 1; i <= 40; i++) {
  const id = `amb-${i}`;
  ambulances.set(id, { id, lng: CENTRE[0] + jitter(0.2), lat: CENTRE[1] + jitter(0.2), updatedAt: Date.now() });
}

function newIncident() {
  const inc = {
    id: randomUUID(), version: 1, priority: 1 + Math.floor(Math.random() * 4),
    status: 'new', claimedBy: null,
    lng: CENTRE[0] + jitter(0.2), lat: CENTRE[1] + jitter(0.2), createdAt: Date.now(),
  };
  incidents.set(inc.id, inc);
  return inc;
}
for (let i = 0; i < 8; i++) newIncident();

app.get('/incidents', (_req, res) => {
  const list = [...incidents.values()];
  log('HTTP', `GET /incidents -> 200 (${list.length} incidents)`);
  res.json(list);
});

app.get('/ambulances', (_req, res) => {
  const list = [...ambulances.values()];
  log('HTTP', `GET /ambulances -> 200 (${list.length} ambulances)`);
  res.json(list);
});

app.post('/incidents/:id/claim', (req, res) => {
  const id = req.params.id;
  const ifMatch = req.get('If-Match');
  const operator = req.body?.operator ?? 'you';
  const inc = incidents.get(id);

  if (!inc) {
    log('HTTP', `POST /incidents/${id}/claim (If-Match=${ifMatch}) -> 404 Not Found`);
    return res.status(404).json({ title: 'Incident not found' });
  }
  if (Number(ifMatch) !== inc.version) {
    log('HTTP', `POST /incidents/${id}/claim (If-Match=${ifMatch}, current=${inc.version}) -> 412 Precondition Failed`);
    return res.status(412).json({ title: 'Incident changed since you loaded it', version: inc.version });
  }
  if (inc.claimedBy) {
    log('HTTP', `POST /incidents/${id}/claim (If-Match=${ifMatch}) -> 409 Already Claimed by ${inc.claimedBy}`);
    return res.status(409).json({ title: 'Already claimed', claimedBy: inc.claimedBy });
  }
  Object.assign(inc, { claimedBy: operator, status: 'claimed', version: inc.version + 1 });
  log('HTTP', `POST /incidents/${id}/claim (operator=${operator}) -> 200 Claimed (v${inc.version})`);
  broadcast({ type: 'incident.updated', incident: inc });
  res.json(inc);
});

const alerts = new Map();
app.post('/alerts', (req, res) => {
  const key = req.get('Idempotency-Key');
  log('Alerts', `<- POST /alerts received`, { idempotencyKey: key ?? null, body: req.body });

  if (!key) {
    log('Alerts', '-> 400 Bad Request (missing Idempotency-Key)');
    return res.status(400).json({ title: 'Idempotency-Key header required' });
  }
  if (Math.random() < 0.3) {
    log('Alerts', `-> 503 Simulated transient failure for key=${key} (client should retry)`);
    return res.status(503).json({ title: 'Temporarily unavailable, retry' });
  }
  const isReplay = alerts.has(key);
  if (!isReplay) alerts.set(key, { alertId: randomUUID(), receivedAt: Date.now() });
  const ack = alerts.get(key);
  log('Alerts', `-> 202 Accepted (${isReplay ? 'idempotent replay' : 'new alert'})`, {
    idempotencyKey: key,
    ...ack,
  });
  res.status(202).json(ack);
});

const server = app.listen(4000, () =>
  log('Boot', 'REST on http://localhost:4000, events on ws://localhost:4000/events'));
const wss = new WebSocketServer({ server, path: '/events' });

wss.on('connection', (socket, req) => {
  log('WS', `Client connected (${req.socket.remoteAddress ?? 'unknown'}) | active=${wss.clients.size}`);
  socket.on('close', () => {
    log('WS', `Client disconnected | active=${wss.clients.size}`);
  });
});

let seq = 0;
let ambulanceEventsSinceSummary = 0;

function broadcast(event) {
  const eventSeq = ++seq;
  const msg = JSON.stringify({ seq: eventSeq, at: Date.now(), ...event });
  const isIncidentEvent = event.type !== 'ambulance.position';

  if (isIncidentEvent) {
    log('WS', `Broadcast seq=${eventSeq} ${event.type}`, {
      id: event.incident.id.slice(0, 8),
      v: event.incident.version,
      p: event.incident.priority,
      status: event.incident.status,
      claimedBy: event.incident.claimedBy,
    });
  } else {
    ambulanceEventsSinceSummary += 1;
  }

  for (const client of wss.clients) {
    if (client.readyState !== 1) continue;
    const isDelayed = Math.random() < 0.1;
    const isDuplicate = Math.random() < 0.05;
    if (isIncidentEvent && isDelayed) {
      log('WS', `  └─ delaying seq=${eventSeq} by 1500ms`);
    }
    if (isIncidentEvent && isDuplicate) {
      log('WS', `  └─ sending duplicate seq=${eventSeq}`);
    }
    setTimeout(() => client.readyState === 1 && client.send(msg), isDelayed ? 1500 : 0); // 10% late
    if (isDuplicate) client.send(msg); // 5% sent twice
  }
}

setInterval(() => { // ambulances move every second
  for (const a of ambulances.values()) {
    if (QUIET.has(a.id)) continue;
    a.lng += jitter(0.002); a.lat += jitter(0.002); a.updatedAt = Date.now();
    broadcast({ type: 'ambulance.position', ambulance: a });
  }
}, 1000);

setInterval(() => {
  if (wss.clients.size > 0 && ambulanceEventsSinceSummary > 0) {
    log('WS', `Summary: sent ${ambulanceEventsSinceSummary} ambulance.position events in last 5s (latest seq=${seq})`);
    ambulanceEventsSinceSummary = 0;
  }
}, 5000);

setInterval(() => broadcast({ type: 'incident.created', incident: newIncident() }), 8000);

setInterval(() => { // other operators and the system change incidents
  const open = [...incidents.values()].filter((i) => i.status !== 'closed');
  const inc = open[Math.floor(Math.random() * open.length)];
  if (!inc) return;
  const r = Math.random();
  if (r < 0.25) inc.status = 'closed';
  else if (r < 0.5 && !inc.claimedBy) Object.assign(inc, { claimedBy: 'operator-7', status: 'claimed' });
  else inc.priority = 1 + Math.floor(Math.random() * 4);
  inc.version += 1;
  broadcast({ type: 'incident.updated', incident: inc });
}, 5000);

setInterval(() => { // every 60 s, drop every connection
  for (const client of wss.clients) client.terminate();
  log('WS', 'Dropped all WebSocket connections (60s chaos test)');
}, 60000);
