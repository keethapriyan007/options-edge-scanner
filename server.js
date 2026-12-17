// Options Edge Scanner API backend. No private API keys are required.
const http = require('http');
const { URL } = require('url');
const PORT = process.env.PORT || 10000;
const IV = ['5m', '15m', '30m', '1h', '1d'];
const RANGE = { '5m': '1mo', '15m': '1mo', '30m': '1mo', '1h': '3mo', '1d': '1y' };
const SYM = /^[A-Za-z0-9.\-^=&]{1,20}$/;
const cache = new Map();
function cors(req, res) {
  const origin = req.headers.origin || '';
  const allowed = process.env.ALLOWED_ORIGIN || '*';
  if (allowed === '*' || origin === allowed) res.setHeader('Access-Control-Allow-Origin', allowed === '*' ? '*' : origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}
async function getBars(symbol, interval) {
  const key = `${symbol}:${interval}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < 30000) return cached.data;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${RANGE[interval]}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 OptionsEdgeScanner/1.0' } });
  if (!response.ok) throw new Error(`Market data provider returned HTTP ${response.status}`);
  const json = await response.json();
  const chart = json.chart && json.chart.result && json.chart.result[0];
  if (!chart || !chart.timestamp) throw new Error((json.chart && json.chart.error && json.chart.error.description) || 'No candle data returned for this symbol/timeframe');
  const quote = chart.indicators.quote[0], bars = { t: [], o: [], h: [], l: [], c: [], v: [] };
  chart.timestamp.forEach((time, i) => {
    if ([quote.open[i], quote.high[i], quote.low[i], quote.close[i]].some(x => x == null)) return;
    bars.t.push(time); bars.o.push(quote.open[i]); bars.h.push(quote.high[i]); bars.l.push(quote.low[i]); bars.c.push(quote.close[i]); bars.v.push(quote.volume && quote.volume[i] ? quote.volume[i] : 0);
  });
  if (!bars.t.length) throw new Error('No usable candles returned for this symbol');
  cache.set(key, { at: Date.now(), data: bars }); return bars;
}
const server = http.createServer(async (req, res) => {
  cors(req, res);
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) return send(200, { ok: true, service: 'Options Edge Scanner API', message: 'Backend is running' });
  if (req.method === 'GET' && url.pathname === '/api/chart') {
    const symbol = url.searchParams.get('symbol') || '', interval = url.searchParams.get('interval') || '';
    if (!SYM.test(symbol) || !IV.includes(interval)) return send(400, { error: 'Invalid symbol or interval' });
    try { return send(200, await getBars(symbol, interval)); }
    catch (error) { return send(502, { error: error.message || 'Market data request failed' }); }
  }
  return send(404, { error: 'Route not found' });
});
server.listen(PORT, '0.0.0.0', () => console.log(`Options Edge Scanner API listening on port ${PORT}`));
