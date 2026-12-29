// Holt verzögerte Kurse für Aktien, die es bei Hyperliquid nicht gibt, und schreibt sie als Datei neben die Seite.
// Danach entsteht puls.json: übliche Bewegung, üblicher Umsatz und Auffälligkeiten der US-Aktien bei Hyperliquid und der Aktien aus aktien.json.
// Aufruf: node kurse.mjs <Zieldatei> [Adresse der bisherigen Datei]
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [ziel, alt] = process.argv.slice(2), liste = JSON.parse(fs.readFileSync(new URL('aktien.json', import.meta.url), 'utf8'));
const EX = { US: ['America/New_York', 570, 960], DE: ['Europe/Berlin', 540, 1050] };
const ort = (sec, ex) => { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: EX[ex][0], year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(sec * 1e3))) p[x.type] = x.value; return { d: `${p.year}-${p.month}-${p.day}`, m: +p.hour * 60 + +p.minute }; };
const r4 = x => Math.round(x * 1e4) / 1e4, warte = ms => new Promise(r => setTimeout(r, ms));
async function yahoo(sym, iv, range, mal = 4) {
  let fehler; for (let i = 0; i < mal; i++) {
    try {
      const a = await fetch(`https://query${1 + i % 2}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      if (a.status === 404 || a.status === 400) i = mal; if (!a.ok) throw new Error('HTTP ' + a.status); // dieses Kürzel gibt es nicht, kein weiterer Versuch
      const j = (await a.json()).chart.result[0], q = j.indicators.quote[0];
      return { meta: j.meta, b: j.timestamp.map((t, n) => [t, q.open[n], q.high[n], q.low[n], q.close[n], q.volume?.[n] || 0]).filter(b => b.slice(1, 5).every(v => v > 0)) };
    } catch (e) { fehler = e; if (i < mal - 1) await warte(1500 * (i + 1)); }
  } throw fehler;
}
// Vergleichsindizes. Nasdaq 100 und S&P 500 holt die Seite selbst live, deshalb fehlen sie hier.
const INDEX = { IWB: ['IWB', 'US'], MDAX: ['^MDAXI', 'DE'], DAX: ['^GDAXI', 'DE'] };
const fertig = (b, ex) => { const h = ort(Date.now() / 1e3, ex); return b.map(x => [ort(x[0], ex).d, ...x.slice(1, 5).map(r4)]).filter(x => x[0] < h.d || (x[0] === h.d && h.m >= EX[ex][2] + 30)); };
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
const aus = { t: Math.floor(Date.now() / 1e3), s: {}, i: {} }; let ging = 0;
for (const a of liste) try { aus.s[a.s] = await hole(a); ging++; console.log(a.s, 'ok, Stand', new Date(aus.s[a.s].at * 1e3).toISOString()); } catch (e) { console.log(`::warning::${a.s}: ${e.message}`); if (bisher[a.s]) aus.s[a.s] = bisher[a.s]; }
for (const k of new Set(['IWB', 'MDAX', ...liste.map(a => a.index)])) if (INDEX[k]) try { aus.i[k] = await index(k); console.log(k, 'ok, Stand', aus.i[k].at(-1)[0]); } catch (e) { console.log(`::warning::${k}: ${e.message}`); if (alti[k]) aus.i[k] = alti[k]; }
if (Object.keys(aus.s).length) fs.writeFileSync(ziel, JSON.stringify(aus));

// ---------- Auffälligkeiten (puls.json). Ein Fehler hier darf die Kursdatei oben nicht gefährden ----------
try {
  const req = createRequire(import.meta.url), Engine = req('./quelle/engine.js'), Puls = req('./quelle/puls.js'), V = 1, jetzt = Math.floor(Date.now() / 1e3), zielP = ziel.replace(/kurse\.json$/, 'puls.json'); if (zielP === ziel) throw new Error('Zieldatei muss kurse.json heißen');
  let war = {}, kein = []; const tag = new Date().toISOString().slice(0, 10); if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'puls.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); if (j.v === V) { war = j.s || {}; if (j.w?.[0] === tag) kein = j.w[1]; } } } catch {}
  const KERN = 'NVDA SPCX SNDK MU WDC STX DELL MRVL ARM GLW NBIS CRWV AMD AVGO AAOI LITE RKLB PLTR TSLA HOOD ANT'.split(' '), KEIN = new Set(['CL']); let hl = new Map(); // CL ist bei Hyperliquid Rohöl, bei Yahoo Colgate. hl: Kürzel -> Kurs bei Hyperliquid
  try { const a = await (await fetch('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'metaAndAssetCtxs', dex: 'xyz' }), signal: AbortSignal.timeout(15000) })).json(); hl = new Map(a[0].universe.map((u, i) => [u.name.replace(/^xyz:/, ''), +a[1][i].markPx, +a[1][i].dayNtlVlm, u.isDelisted]).filter(x => !x[3] && /^[A-Z]{1,5}$/.test(x[0]) && !KEIN.has(x[0])).sort((x, y) => y[2] - x[2]).map(x => [x[0], x[1]])); } catch (e) { console.log('::notice::Hyperliquid-Liste fehlt: ' + e.message); }
  const eigen = liste.map(a => ({ s: a.s, y: a.yahoo, ex: a.boerse, ix: a.boerse === 'US' ? 'QQQ' : a.index })), da = new Set(eigen.map(a => a.s)), alle = [...eigen, ...[...new Set([...KERN, ...hl.keys()])].filter(s => !da.has(s)).slice(0, 120).map(s => ({ s, y: s, ex: 'US', ix: 'QQQ', px: hl.get(s) }))];
  const lage = ex => { const n = Engine.ny(jetzt, ex), e = Engine.dayEnd(n.d, ex), offen = e > 0 && n.m >= Engine.EX[ex].open && n.m < e + 20, z = new Date(n.d + 'T12:00Z'); z.setUTCDate(z.getUTCDate() + 1); // bis 20 Minuten nach Schluss nachladen
    const vorbei = e > 0 && n.m >= e; let d = n.d, i = 0; if (!vorbei) do { const v = new Date(d + 'T12:00Z'); v.setUTCDate(v.getUTCDate() - 1); d = v.toISOString().slice(0, 10); } while (!Engine.dayEnd(d, ex) && i++ < 12); return { offen, fuer: vorbei ? z.toISOString().slice(0, 10) : n.d, letzter: d }; }; // letzter = letzter abgeschlossener Handelstag
  const L = { US: lage('US'), DE: lage('DE') }, IX = { QQQ: 'QQQ', MDAX: '^MDAXI', DAX: '^GDAXI' }, ixb = {}, ohne = new Set(kein), puls = { v: V, t: jetzt, s: {} }; let neu = 0, alte = 0, reihe = ging ? 0 : 6; // ohne = Kürzel ohne passende Aktie bei Yahoo, erst morgen wieder versuchen
  const einer = async a => {
    const w = war[a.s], z = L[a.ex]; if (!w && ohne.has(a.s)) return; if (w && !z.offen && w.fuer === z.fuer && w.qd >= z.letzter) { puls.s[a.s] = w; alte++; return; } // Börse zu und schon alles ausgewertet
    if (reihe >= 6) { if (w) puls.s[a.s] = w; return; }
    try {
      const Y = await yahoo(a.y, '15m', '60d', da.has(a.s) ? 3 : 2), M = Y.meta; reihe = 0;
      if (a.ex === 'US' && (M.currency !== 'USD' || M.exchangeTimezoneName !== 'America/New_York' || !['EQUITY', 'ETF'].includes(M.instrumentType) || (a.px && Math.abs(a.px / M.regularMarketPrice - 1) > .25))) { ohne.add(a.s); return; } // gleiches Kürzel, anderes Papier
      const ib = await (ixb[a.ix] ??= yahoo(IX[a.ix], '15m', '60d')), p = Puls.profil(Y.b, ib.b, a.ex, z.fuer), r = Puls.lauf(Y.b, ib.b, a.ex, Math.min(M.regularMarketTime, ib.meta.regularMarketTime) + 5); if (!p || !r.qd) { ohne.add(a.s); return; }
      puls.s[a.s] = { x: a.ex, ix: a.ix, at: M.regularMarketTime, fuer: z.fuer, ...p, q: r.q, qd: r.qd, l: r.l, e: r.e }; neu++;
    } catch (e) { const da = /HTTP 40[04]|undefined|null/.test(e.message); if (!da) reihe++; if (w) { puls.s[a.s] = w; alte++; } else if (da) ohne.add(a.s); }
  };
  for (const a of eigen) await einer(a); const rest = alle.slice(eigen.length); await Promise.all([0, 1, 2].map(async () => { while (rest.length) { await einer(rest.shift()); await warte(60); } }));
  if (reihe >= 6) console.log('::warning::Yahoo antwortet gerade nicht, Auffälligkeiten bleiben zum Teil auf dem alten Stand.');
  puls.w = [tag, [...ohne]]; if (Object.keys(puls.s).length) { fs.writeFileSync(zielP, JSON.stringify(puls)); console.log(`puls.json: ${neu} neu, ${alte} übernommen, ${ohne.size} ohne passende Kurse, ${Object.values(puls.s).reduce((n, x) => n + x.e.length, 0)} Auffälligkeiten, ${Math.round(fs.statSync(zielP).size / 1024)} KB`); }
} catch (e) { console.log('::warning::Auffälligkeiten: ' + e.message); }
