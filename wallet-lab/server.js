// Wallet Lab: a tiny payments app for UI, API and network testing labs.
// Training sandbox only: no real money, no database, nothing is stored.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 3000);
const paymentDelay = Number(process.env.PAYMENT_DELAY_MS || 2000);
const pages = {
  '/': 'index.html', '/index.html': 'index.html',
  '/login': 'login.html', '/login.html': 'login.html'
};

const DEMO_USER = { email: 'asha@walletlab.test', password: 'Wallet@2026', name: 'Asha' };
const ACCOUNT = { name: 'Asha', balance: 25000 };
const PAYEES = [
  { id: 'ravi', name: 'Ravi Kumar', account: '••4821' },
  { id: 'meera', name: 'Meera Shah', account: '••1907' },
  { id: 'power', name: 'City Power Ltd', account: '••0042' }
];
const TRANSACTIONS = [
  { date: '2026-12-19', description: 'City Power bill', amount: -1850 },
  { date: '2026-12-17', description: 'From Meera Shah', amount: 2500 },
  { date: '2026-12-15', description: 'Grocery Mart', amount: -1240 }
];
const LIMIT = 10000;

const send = (res, status, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readJson = (req) => new Promise((resolve) => {
  let data = '';
  req.on('data', (chunk) => { data += chunk; if (data.length > 10000) req.destroy(); });
  req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve(null); } });
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://127.0.0.1');

  if (pathname === '/api/login') {
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
    const body = await readJson(req);
    if (!body || !body.email || !body.password) return send(res, 400, { error: 'Email and password are required.' });
    if (body.email !== DEMO_USER.email || body.password !== DEMO_USER.password) return send(res, 401, { error: 'Email or password is incorrect.' });
    return send(res, 200, { user: { name: DEMO_USER.name, email: DEMO_USER.email } });
  }

  if (pathname === '/api/payments') {
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
    const body = await readJson(req);
    const payee = body && PAYEES.find((p) => p.id === body.payeeId);
    if (!payee) return send(res, 400, { error: 'Unknown payee.' });
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > LIMIT || Math.round(amount * 100) !== amount * 100) {
      return send(res, 400, { error: 'Amount must be between ₹0.01 and ₹10,000.' });
    }
    await sleep(paymentDelay);   // a real network wait, on purpose
    const reference = 'PAY-' + String(1000 + Math.floor(Math.random() * 9000));
    return send(res, 201, { reference, payee: payee.name, amount, status: 'SUCCESS' });
  }

  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
  if (pathname === '/api/account') return send(res, 200, ACCOUNT);
  if (pathname === '/api/payees') return send(res, 200, PAYEES);
  if (pathname === '/api/transactions') return send(res, 200, TRANSACTIONS);
  if (pathname === '/favicon.ico') { res.writeHead(204); return res.end(); }
  if (pages[pathname]) return send(res, 200, fs.readFileSync(path.join(__dirname, 'app', pages[pathname])), 'text/html; charset=utf-8');
  send(res, 404, 'Not found', 'text/plain; charset=utf-8');
});

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${port} is busy. Stop the other server first.` : err.message);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => console.log(`Wallet Lab ready: http://127.0.0.1:${port}`));
