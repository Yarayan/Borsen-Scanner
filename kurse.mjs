// Holt verzögerte Kurse für Aktien, die es bei Hyperliquid nicht gibt, und schreibt sie als Datei neben die Seite.
// Aufruf: node kurse.mjs <Zieldatei> [Adresse der bisherigen Datei]
import fs from 'node:fs';
const [ziel, alt] = process.argv.slice(2), liste = JSON.parse(fs.readFileSync(new URL('aktien.json', import.meta.url), 'utf8'));
const EX = { US: ['America/New_York', 570, 960], DE: ['Europe/Berlin', 540, 1050] };
const ort = (sec, ex) => { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: EX[ex][0], year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(sec * 1e3))) p[x.type] = x.value; return { d: `${p.year}-${p.month}-${p.day}`, m: +p.hour * 60 + +p.minute }; };
const r4 = x => Math.round(x * 1e4) / 1e4, warte = ms => new Promise(r => setTimeout(r, ms));
async function yahoo(sym, iv, range) {
  let fehler; for (let i = 0; i < 4; i++) {
    try {
      const a = await fetch(`https://query${1 + i % 2}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      if (!a.ok) throw new Error('HTTP ' + a.status);
      const j = (await a.json()).chart.result[0], q = j.indicators.quote[0];
      return { meta: j.meta, b: j.timestamp.map((t, n) => [t, q.open[n], q.high[n], q.low[n], q.close[n]]).filter(b => b.slice(1).every(v => v > 0)) };
    } catch (e) { fehler = e; await warte(1500 * (i + 1)); }
  } throw fehler;
}
// Vergleichsindizes. Nasdaq 100 und S&P 500 holt die Seite selbst live, deshalb fehlen sie hier.
const INDEX = { IWB: ['IWB', 'US'], MDAX: ['^MDAXI', 'DE'], DAX: ['^GDAXI', 'DE'] };
const fertig = (b, ex) => { const h = ort(Date.now() / 1e3, ex); return b.map(x => [ort(x[0], ex).d, ...x.slice(1).map(r4)]).filter(x => x[0] < h.d || (x[0] === h.d && h.m >= EX[ex][2] + 30)); };
async function index(k) { const [sym, ex] = INDEX[k], d = fertig((await yahoo(sym, '1d', '1y')).b, ex).map(x => [x[0], x[4]]).slice(-170); if (d.length < 21) throw new Error('zu wenige Kurse'); return d; }
async function hole({ s, yahoo: sym, name, boerse: ex, index: ix }) {
  const [T, M] = [await yahoo(sym, '1d', '2y'), await yahoo(sym, '15m', '1mo')], [, auf, zu] = EX[ex], m = new Map();
  for (const [t, o, h, l, c] of M.b) { const k = Math.floor(t / 900) * 900, z = ort(k, ex).m; if (z < auf || z >= zu) continue; const v = m.get(k); if (v) { v[2] = Math.max(v[2], h); v[3] = Math.min(v[3], l); v[4] = c; } else m.set(k, [k, o, h, l, c]); }
  const bars = [...m.values()].sort((a, b) => a[0] - b[0]).slice(-20 * Math.ceil((zu - auf) / 15)).map(b => [b[0], ...b.slice(1).map(r4)]);
  // Der laufende Tag gehört in die 15-Minuten-Kerzen, nicht in die Tageskerzen
  const d = fertig(T.b, ex).slice(-340); // lang genug, damit der 50-Tage-Durchschnitt eingeschwungen ist
  if (!bars.length || d.length < 21) throw new Error('zu wenige Kurse');
  return { n: name, x: ex, ix, at: M.meta.regularMarketTime, d, m: bars };
}
let bisher = {}, alti = {}; if (alt) try { const a = await fetch(alt, { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); bisher = j.s || {}; alti = j.i || {}; } } catch {}
const aus = { t: Math.floor(Date.now() / 1e3), s: {}, i: {} };
for (const a of liste) try { aus.s[a.s] = await hole(a); console.log(a.s, 'ok, Stand', new Date(aus.s[a.s].at * 1e3).toISOString()); } catch (e) { console.log(`::warning::${a.s}: ${e.message}`); if (bisher[a.s]) aus.s[a.s] = bisher[a.s]; }
for (const k of new Set(['IWB', 'MDAX', ...liste.map(a => a.index)])) if (INDEX[k]) try { aus.i[k] = await index(k); console.log(k, 'ok, Stand', aus.i[k].at(-1)[0]); } catch (e) { console.log(`::warning::${k}: ${e.message}`); if (alti[k]) aus.i[k] = alti[k]; }
if (Object.keys(aus.s).length) fs.writeFileSync(ziel, JSON.stringify(aus));
