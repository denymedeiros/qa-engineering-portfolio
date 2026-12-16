const { createServer } = require('node:http');

// Synthetic booking state. Identity headers are test fixtures, not authentication.
function createLab({ now = () => Date.now() } = {}) {
  let state = 'awaiting_auth';
  let slot = 'slot-1';
  let receipt;
  const replays = new Map();
  const deadline = now() + 60_000;

  return createServer((req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(body));
    };
    if (req.url !== '/booking/recover' || req.method !== 'POST') {
      return reply(404, { error: 'Not found' });
    }
    if (req.headers['x-demo-user'] !== 'customer-1') {
      return reply(403, { error: 'Forbidden' });
    }
    const key = req.headers['idempotency-key'];
    if (!key) return reply(400, { error: 'Request key required' });
    if (replays.has(key)) return reply(200, replays.get(key));
    if (state === 'confirmed') return reply(409, { error: 'Already confirmed' });
    if (now() >= deadline) {
      state = 'expired';
      slot = null;
      return reply(410, { error: 'Expired', slotReleased: true });
    }
    // The demo treats the request as successful authentication.
    state = 'confirmed';
    receipt = { booking: 'demo-1', state, slot, reference: 'demo-receipt-1' };
    replays.set(key, receipt);
    return reply(201, receipt);
  });
}

module.exports = { createLab };
