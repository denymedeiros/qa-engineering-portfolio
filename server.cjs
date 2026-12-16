const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');

const page = readFileSync(__dirname + '/index.html');

// Each test starts a fresh process-local box office. No external payments.
function boxOffice() {
  const tickets = new Map();
  return createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.url === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    }
    const json = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    };
    if (req.url !== '/tickets') return json(404, { error: 'Not found' });
    if (req.method === 'GET') return json(200, { remaining: 1 - tickets.size });
    if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });
    const key = req.headers['idempotency-key'];
    if (!key || !key.trim()) return json(400, { error: 'Missing request key' });

    // No await between checking availability and committing the ticket.
    // A distributed service would need a transactional storage constraint.
    if (tickets.has(key)) return json(200, tickets.get(key));
    if (tickets.size) return json(409, { error: 'Sold out' });
    const ticket = { seat: 'A12', receipt: crypto.randomUUID() };
    tickets.set(key, ticket);
    return json(201, ticket);
  });
}

module.exports = { boxOffice };
if (require.main === module) boxOffice().listen(4173, '127.0.0.1', () => {
  console.log('Box office: http://127.0.0.1:4173');
});
