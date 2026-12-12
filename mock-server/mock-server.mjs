// ResQ112 take-home mock server. Run: npm install express ws && node mock-server.mjs 
import express from 'express'; 
import { WebSocketServer } from 'ws'; 
import { randomUUID } from 'node:crypto'; 
 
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
 
app.get('/incidents', (_req, res) => res.json([...incidents.values()])); 
app.get('/ambulances', (_req, res) => res.json([...ambulances.values()])); 
 
app.post('/incidents/:id/claim', (req, res) => { 
  const inc = incidents.get(req.params.id); 
  if (!inc) return res.status(404).json({ title: 'Incident not found' }); 
  if (Number(req.get('If-Match')) !== inc.version) { 
    return res.status(412).json({ title: 'Incident changed since you loaded it', version: inc.version }); 
  } 
  if (inc.claimedBy) return res.status(409).json({ title: 'Already claimed', claimedBy: inc.claimedBy }); 
  Object.assign(inc, { claimedBy: req.body?.operator ?? 'you', status: 'claimed', version: inc.version + 1 }); 
  broadcast({ type: 'incident.updated', incident: inc }); 
  res.json(inc); 
}); 
 
const alerts = new Map(); 
app.post('/alerts', (req, res) => { 
  const key = req.get('Idempotency-Key'); 
  if (!key) return res.status(400).json({ title: 'Idempotency-Key header required' }); 
  if (Math.random() < 0.3) return res.status(503).json({ title: 'Temporarily unavailable, retry' }); 
  if (!alerts.has(key)) alerts.set(key, { alertId: randomUUID(), receivedAt: Date.now() }); 
  res.status(202).json(alerts.get(key)); 
}); 
 
const server = app.listen(4000, () => 
  console.log('REST on http://localhost:4000, events on ws://localhost:4000/events')); 
const wss = new WebSocketServer({ server, path: '/events' }); 
 
let seq = 0; 
function broadcast(event) { 
  const msg = JSON.stringify({ seq: ++seq, at: Date.now(), ...event }); 
  for (const client of wss.clients) { 
    if (client.readyState !== 1) continue; 
    setTimeout(() => client.readyState === 1 && client.send(msg), Math.random() < 0.1 ? 1500 : 0); // 10% late 
    if (Math.random() < 0.05) client.send(msg); // 5% sent twice 
  } 
} 
 
setInterval(() => { // ambulances move every second 
  for (const a of ambulances.values()) { 
    if (QUIET.has(a.id)) continue; 
    a.lng += jitter(0.002); a.lat += jitter(0.002); a.updatedAt = Date.now(); 
    broadcast({ type: 'ambulance.position', ambulance: a }); 
  } 
}, 1000); 
 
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
  console.log('Dropped all WebSocket connections'); 
}, 60000); 
