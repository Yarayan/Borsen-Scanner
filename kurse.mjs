// Holt verzögerte Kurse für Aktien, die es bei Hyperliquid nicht gibt, und schreibt sie als Datei neben die Seite.
// Danach entsteht puls.json: übliche Bewegung, üblicher Umsatz und Auffälligkeiten der US-Aktien bei Hyperliquid und der Aktien aus aktien.json.
// markt.json nennt dazu die stärksten Tagesbewegungen im ganzen US-Markt (ab 2 Mrd. $ Börsenwert) und bei großen deutschen Aktien.
// a/<Kürzel>.json enthält die letzten Kerzen der Aktien, die in markt.json und puls.json vorn stehen, l/<Kürzel>.json dazu bis zu 5 Jahre Verlauf und Unternehmensdaten.
// Einmal am Tag entsteht termine.json: nächster Termin für Quartalszahlen je Aktie. Dazu gehört je Aktie eine Kalenderdatei t/<Kürzel>.ics.
// Aufruf: node kurse.mjs <Zieldatei> [Adresse der bisherigen Datei]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { gruende } from './nachrichten.mjs';
const KERN = 'NVDA SPCX SNDK MU WDC STX DELL MRVL ARM GLW NBIS CRWV AMD AVGO AAOI LITE RKLB PLTR TSLA HOOD ANT'.split(' '); // diese US-Aktien immer auf Auffälligkeiten prüfen
const WUNSCH = ['NVDA', 'ANT']; // voreingestellte Aktien der Liste, die nicht in aktien.json stehen
const INDIZES = JSON.parse(fs.readFileSync(new URL('indizes.json', import.meta.url), 'utf8')), INDEXE = ['DAX', 'MDAX', 'SDAX', 'TECDAX'], MITGLIED = Object.fromEntries(INDEXE.map(k => [k, INDIZES[k].split(' ').filter(Boolean)])); // Zusammensetzung der deutschen Indizes, ändert sich etwa alle drei Monate
const FRUEHER = (INDIZES.frueher || '').split(' ').filter(Boolean); // aus einem Index ausgeschieden: weiter abrufen, weil sie in eigenen Listen stehen können
const HEIM = {}; for (const k of ['DAX', 'MDAX', 'SDAX']) for (const s of MITGLIED[k]) HEIM[s + '.DE'] ??= k; // Vergleichsindex je Aktie. Der TecDAX überschneidet sich mit den anderen drei
const [ziel, alt] = process.argv.slice(2), liste = JSON.parse(fs.readFileSync(new URL('aktien.json', import.meta.url), 'utf8'));
const EX = { US: ['America/New_York', 570, 960], DE: ['Europe/Berlin', 540, 1050], HK: ['Asia/Hong_Kong', 570, 960] };
const ort = (sec, ex) => { const p = {}; for (const x of new Intl.DateTimeFormat('en-CA', { timeZone: EX[ex][0], year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(sec * 1e3))) p[x.type] = x.value; return { d: `${p.year}-${p.month}-${p.day}`, m: +p.hour * 60 + +p.minute }; };
const r4 = x => Math.round(x * 1e4) / 1e4, warte = ms => new Promise(r => setTimeout(r, ms));
async function yahoo(sym, iv, range, mal = 4) {
  let fehler; for (let i = 0; i < mal; i++) {
    try {
      const a = await fetch(`https://query${1 + i % 2}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) });
      if (a.status === 404 || a.status === 400) i = mal; if (!a.ok) throw new Error('HTTP ' + a.status); // dieses Kürzel gibt es nicht, kein weiterer Versuch
      const j = (await a.json()).chart.result[0], q = j.indicators.quote[0];
      if (/\.F$/.test(sym)) { const z = ort(j.meta.regularMarketTime, 'DE').m - EX.DE[2]; if (z > 0) j.meta.regularMarketTime -= z * 60; } // Frankfurt handelt bis 22 Uhr, die Seite rechnet mit den Xetra-Zeiten
      return { meta: j.meta, b: j.timestamp.map((t, n) => [t, q.open[n], q.high[n], q.low[n], q.close[n], q.volume?.[n] || 0]).filter(b => b.slice(1, 5).every(v => v > 0)) };
    } catch (e) { fehler = e; if (i < mal - 1) await warte(1500 * (i + 1)); }
  } throw fehler;
}
// Vergleichsindizes. Nasdaq 100 und S&P 500 holt die Seite selbst live, deshalb fehlen sie hier.
const INDEX = { IWB: ['IWB', 'US'], MDAX: ['^MDAXI', 'DE'], DAX: ['^GDAXI', 'DE'], SDAX: ['^SDAXI', 'DE'], TECDAX: ['^TECDAX', 'DE'], HSI: ['^HSI', 'HK'] };
const fertig = (b, ex) => { const h = ort(Date.now() / 1e3, ex); return b.map(x => [ort(x[0], ex).d, ...x.slice(1, 5).map(r4)]).filter(x => x[0] < h.d || (x[0] === h.d && h.m >= EX[ex][2] + 30)); };
async function index(k) { const [sym, ex] = INDEX[k], d = fertig((await yahoo(sym, '1d', '1y')).b, ex).map(x => [x[0], x[4]]).slice(-170); if (d.length < 21) throw new Error('zu wenige Kurse'); return d; }
// Index im Tagesverlauf für die AY-Regeln: Ende und Schluss jeder fertigen Viertelstunde der letzten 20 Sitzungen, dazu der letzte Kurs
// Hongkong schließt, wenn Xetra öffnet: den Stand des Tages auf die Viertelstunden der Xetra-Sitzung fortschreiben. Ist dort Feiertag, fehlt der Tag
const uhrEx = k => INDEX[k][1] === 'US' ? 'US' : 'DE';
function aufXetra(m, jetzt) { const T = new Map(), L = []; for (const x of m) { const d = ort(x[0] - 1, 'HK').d; T.has(d) ? T.get(d).push(x) : T.set(d, [x]); }
  for (const [d, K] of T) { let o = Date.parse(d + 'T08:00Z') / 1e3; o -= (ort(o, 'DE').m - EX.DE[1]) * 60; for (let e = o + 900; e <= o + (EX.DE[2] - EX.DE[1]) * 60 && e <= jetzt; e += 900) { const w = K.findLast(x => x[0] <= e); if (w) L.push([e, w[1]]); } } return L; }
async function gang(k) { const [sym, ex] = INDEX[k], [, auf, zu] = EX[ex], q = await yahoo(sym, '15m', '1mo'), at = q.meta.regularMarketTime, m = q.b.filter(b => { const z = ort(b[0], ex).m; return b[0] % 900 === 0 && z >= auf && z < zu && b[0] + 900 <= at + 60; }).map(b => [b[0] + 900, r4(b[4])]).slice(-20 * Math.ceil((zu - auf) / 15)); if (!m.length) throw new Error('keine Viertelstunden'); if (ex === 'HK') { const n = Math.floor(Date.now() / 1e3); return { at: ort(at, ex).d === ort(n, 'DE').d ? n : at, p: r4(q.meta.regularMarketPrice ?? m.at(-1)[1]), m: aufXetra(m, n) }; } return { at, p: r4(q.meta.regularMarketPrice ?? m.at(-1)[1]), m }; }
// Yahoo liefert den Schluss des Vortags morgens bei manchen Werten erst später: fehlende Tage aus den Viertelstunden ergänzen
function luecke(d, m, ex) { const da = new Set(d.map(x => x[0])), h = ort(Date.now() / 1e3, ex), T = new Map(); for (const [t, c] of m) T.set(ort(t - 1, ex).d, c); for (const [tag, c] of T) if (tag > d[0][0] && !da.has(tag) && (tag < h.d || h.m >= EX[ex][2] + 30)) d.push([tag, c]); d.sort((a, b) => a[0] < b[0] ? -1 : 1); }
function viertel(b, ex, tage) { // Viertelstunden der regulären Sitzung, höchstens so viele Tage
  const [, auf, zu] = EX[ex], m = new Map();
  for (const [t, o, h, l, c] of b) { const k = Math.floor(t / 900) * 900, z = ort(k, ex).m; if (z < auf || z >= zu) continue; const v = m.get(k); if (v) { v[2] = Math.max(v[2], h); v[3] = Math.min(v[3], l); v[4] = c; } else m.set(k, [k, o, h, l, c]); }
  return [...m.values()].sort((a, b) => a[0] - b[0]).slice(-tage * Math.ceil((zu - auf) / 15)).map(b => [b[0], ...b.slice(1).map(r4)]);
}
async function hole({ s, yahoo: sym, name, boerse: ex, index: ix, wkn, isin }) {
  const [T, M] = [await yahoo(sym, '1d', '2y'), await yahoo(sym, '15m', '1mo')], bars = viertel(M.b, ex, 20);
  // Der laufende Tag gehört in die 15-Minuten-Kerzen, nicht in die Tageskerzen
  const d = fertig(T.b, ex).slice(-340); // lang genug, damit der 50-Tage-Durchschnitt eingeschwungen ist
  if (!bars.length || d.length < 21) throw new Error('zu wenige Kurse');
  return { n: name, x: ex, ix, ...(wkn || isin ? { k: [wkn || '', isin || ''] } : {}), ...(/\.F$/.test(sym) ? { o: 'F' } : {}), at: M.meta.regularMarketTime, d, m: bars }; // k = WKN und ISIN für das Eingabefeld, o = F: Kurse aus Frankfurt statt Xetra
}
let bisher = {}, alti = {}, altj = {}; if (alt) try { const a = await fetch(alt, { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); bisher = j.s || {}; alti = j.i || {}; altj = j.j || {}; } } catch {}
const aus = { t: Math.floor(Date.now() / 1e3), s: {}, i: {}, j: {} }; let ging = 0;
for (const a of liste) try { aus.s[a.s] = await hole(a); ging++; console.log(a.s, 'ok, Stand', new Date(aus.s[a.s].at * 1e3).toISOString()); } catch (e) { console.log(`::warning::${a.s}: ${e.message}`); if (bisher[a.s]) aus.s[a.s] = bisher[a.s]; }
for (const k of new Set(['IWB', 'MDAX', 'DAX', 'SDAX', ...liste.map(a => a.index)])) if (INDEX[k]) try { aus.i[k] = await index(k); console.log(k, 'ok, Stand', aus.i[k].at(-1)[0]); } catch (e) { console.log(`::warning::${k}: ${e.message}`); if (alti[k]) aus.i[k] = alti[k]; }
for (const k of Object.keys(aus.i)) try { aus.j[k] = await gang(k); luecke(aus.i[k], aus.j[k].m, uhrEx(k)); console.log(k, 'im Tagesverlauf ok, Stand', new Date(aus.j[k].at * 1e3).toISOString()); } catch (e) { console.log(`::warning::${k} im Tagesverlauf: ${e.message}`); if (altj[k]) aus.j[k] = altj[k]; }
if (Object.keys(aus.s).length) fs.writeFileSync(ziel, JSON.stringify(aus));

// Kennzahlen aus Tageskerzen [Tag, o, h, l, c], alle vor dem betrachteten Handelstag: Schluss davor, übliche Tagesbewegung gegen den Index in %, übliche Tagesspanne in %, Hoch der letzten 5 Tage, Tage in Folge mit tieferem Schluss
const reihen = new Map(); // Tage in Folge mit tieferem amtlichen Schluss vor dem betrachteten Handelstag, gezählt aus den Tageskerzen der Detaildateien
const kenn = (d, ix, Engine, Puls) => { if (d.length < 21) return null; const f = Engine.features(d).at(-1), td = Puls.tagsd(d, ix); return td ? [r4(f.c), +(100 * td).toFixed(2), +f.adr.toFixed(2), r4(f.hi5), f.dn] : null; };
const kurzDE = s => s.replace(/\.DE$/, '');
const gross = n => n.length > 5 && n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s.-])(\S)/g, (_, a, b) => a + b.toUpperCase()) : n; // Yahoo schreibt deutsche Namen oft groß und hängt nach Leerzeichen die Aktienart an
const kurz = n => gross((n || '').replace(/\s{2,}.*$/, '').replace(/,? (Inc\.?|Incorporated|Corp\.?|Corporation|Aktiengesellschaft|Ltd\.?|Limited|plc|PLC|N\.V\.|S\.A\.|AG|SE|KGaA|Co\.|PBC|Holdings?|Group|Common Stock|& Co\.?|St|O\.N\.|Class [A-C]|\(The\))(?=[ ,.]|$)/gi, '').replace(/[\s,.&]+$/, '').trim()).slice(0, 32);
// Terminkalender von Yahoo für einige Kürzel, a und b in Tagen ab heute. roh: Kürzel -> Map(Datum -> [geschätzt, Tageszeit, Zeitpunkt]). Gibt zurück, ob es geklappt hat
async function kalender(a, b, y, roh) { const T = 864e5, jetzt = Date.now(); for (let i = 0; i < 3; i++) try {
  const r = await fetch(`https://query${1 + i % 2}.finance.yahoo.com/ws/screeners/v1/finance/calendar-events?countPerDay=100&modules=earnings&startDate=${jetzt + a * T}&endDate=${jetzt + b * T}&tickersFilter=${encodeURIComponent(y.join())}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('HTTP ' + r.status);
  // Datum am Börsenort: der Tag im Kalender ist nach New York gerechnet und liegt bei deutschen Aktien einen Tag zu früh
  for (const tag of (await r.json()).finance.result.earnings || []) for (const x of tag.records) (roh[x.ticker] ??= new Map()).set(ort(x.startDateTime / 1e3, x.ticker.includes('.') ? 'DE' : 'US').d, [x.dateIsEstimate, x.startDateTimeType, x.startDateTime]); return true; } catch { await warte(800 * (i + 1)); } return false; }
const tageszeit = ([, art, t], ex) => { if (art === 'BMO') return 'v'; if (art === 'AMC') return 'n'; if (art !== 'TAS') return ''; const z = ort(t / 1e3, ex).m; return z <= EX[ex][1] ? 'v' : z >= EX[ex][2] ? 'n' : ''; }; // TAS = Uhrzeit bekannt
const kuerzel = new Map(liste.map(a => [a.s, a.yahoo])); // Kürzel der Seite -> Kürzel bei Yahoo, für die Termine unten
const AUSL = Object.fromEntries(liste.filter(a => a.boerse === 'DE' && !a.yahoo.endsWith('.DE')).map(a => [a.s + '.DE', a])), yq = s => AUSL[s]?.yahoo || s; // ausländische Aktien mit Kursen aus Frankfurt: in der Marktdatei heißen sie wie die übrigen deutschen
for (const s in AUSL) if (INDEX[AUSL[s].index]) HEIM[s] = AUSL[s].index;
const montag = d => { const t = new Date(d + 'T12:00Z'); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); return t.toISOString().slice(0, 10); };
const BRANCHE = { Technology: 'Technologie', 'Communication Services': 'Kommunikation und Medien', 'Consumer Cyclical': 'Konsum und Freizeit', 'Consumer Defensive': 'Täglicher Bedarf', Healthcare: 'Gesundheit', 'Financial Services': 'Finanzen', Industrials: 'Industrie', Energy: 'Energie', 'Basic Materials': 'Grundstoffe', 'Real Estate': 'Immobilien', Utilities: 'Versorger' };
const NAMEN = new Map(liste.map(a => [a.s, a.name || a.s])); // für die Kalenderdateien, die Marktübersicht ergänzt den Rest
let fuerGruende = null; // Ergebnis der Marktübersicht für gruende.json
// ---------- Auffälligkeiten (puls.json). Ein Fehler hier darf die Kursdatei oben nicht gefährden ----------
try {
  const req = createRequire(import.meta.url), Engine = req('./quelle/engine.js'), Puls = req('./quelle/puls.js'), V = 1, jetzt = Math.floor(Date.now() / 1e3), zielP = ziel.replace(/kurse\.json$/, 'puls.json'); if (zielP === ziel) throw new Error('Zieldatei muss kurse.json heißen');
  let war = {}, kein = []; const tag = new Date().toISOString().slice(0, 10); if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'puls.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); if (j.v === V) { war = j.s || {}; if (j.w?.[0] === tag) kein = j.w[1]; } } } catch {}
  const KEIN = new Set(['CL']); let hl = new Map(); // CL ist bei Hyperliquid Rohöl, bei Yahoo Colgate. hl: Kürzel -> Kurs bei Hyperliquid
  try { const a = await (await fetch('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'metaAndAssetCtxs', dex: 'xyz' }), signal: AbortSignal.timeout(15000) })).json(); hl = new Map(a[0].universe.map((u, i) => [u.name.replace(/^xyz:/, ''), +a[1][i].markPx, +a[1][i].dayNtlVlm, u.isDelisted]).filter(x => !x[3] && /^[A-Z]{1,5}$/.test(x[0]) && !KEIN.has(x[0])).sort((x, y) => y[2] - x[2]).map(x => [x[0], x[1]])); } catch (e) { console.log('::notice::Hyperliquid-Liste fehlt: ' + e.message); }
  const eigen = liste.map(a => ({ s: a.s, y: a.yahoo, ex: a.boerse, ix: a.boerse === 'US' ? 'QQQ' : /DAX$/.test(a.index) ? a.index : 'MDAX', tix: a.boerse === 'DE' && !/DAX$/.test(a.index) && INDEX[a.index]?.[0] })), da = new Set(eigen.map(a => a.s)), alle = [...eigen, ...[...new Set([...KERN, ...hl.keys()])].filter(s => !da.has(s)).slice(0, 120).map(s => ({ s, y: s, ex: 'US', ix: 'QQQ', px: hl.get(s) }))];
  const lage = ex => { const n = Engine.ny(jetzt, ex), e = Engine.dayEnd(n.d, ex), offen = e > 0 && n.m >= Engine.EX[ex].open && n.m < e + 20, z = new Date(n.d + 'T12:00Z'); z.setUTCDate(z.getUTCDate() + 1); // bis 20 Minuten nach Schluss nachladen
    const vorbei = e > 0 && n.m >= e; let d = n.d, i = 0; if (!vorbei) do { const v = new Date(d + 'T12:00Z'); v.setUTCDate(v.getUTCDate() - 1); d = v.toISOString().slice(0, 10); } while (!Engine.dayEnd(d, ex) && i++ < 12); return { offen, fuer: vorbei ? z.toISOString().slice(0, 10) : n.d, letzter: d }; }; // letzter = letzter abgeschlossener Handelstag
  const L = { US: lage('US'), DE: lage('DE') }, IX = { QQQ: 'QQQ', MDAX: '^MDAXI', DAX: '^GDAXI', SDAX: '^SDAXI' }, ixb = {}, ohne = new Set(kein), puls = { v: V, t: jetzt, s: {} }, roh15 = new Map(); let neu = 0, alte = 0, reihe = ging ? 0 : 6; // ohne = Kürzel ohne passende Aktie bei Yahoo, erst morgen wieder versuchen
  const einer = async a => {
    const w = war[a.s], z = L[a.ex]; if (!w && ohne.has(a.s)) return; if (w && w.a && !z.offen && w.fuer === z.fuer && w.qd >= z.letzter) { puls.s[a.s] = w; alte++; return; } // Börse zu und schon alles ausgewertet
    if (reihe >= 6) { if (w) puls.s[a.s] = w; return; }
    try {
      const Y = await yahoo(a.y, '15m', '60d', da.has(a.s) ? 3 : 2), M = Y.meta; reihe = 0;
      if (a.ex === 'US' && (M.currency !== 'USD' || M.exchangeTimezoneName !== 'America/New_York' || !['EQUITY', 'ETF'].includes(M.instrumentType) || (a.px && Math.abs(a.px / M.regularMarketPrice - 1) > .25))) { ohne.add(a.s); return; } // gleiches Kürzel, anderes Papier
      const ib = await (ixb[a.ix] ??= yahoo(IX[a.ix], '15m', '60d')), p = Puls.profil(Y.b, ib.b, a.ex, z.fuer), tg = kenn(Engine.mergeDaily([], Y.b, a.ex).filter(x => x[0] < z.fuer), a.tix ? new Map((await yahoo(a.tix, '1d', '3mo')).b.map(x => [ort(x[0], a.ex).d, x[4]])) : new Map(Engine.mergeDaily([], ib.b, a.ex).map(x => [x[0], x[4]])), Engine, Puls), r = Puls.lauf(Y.b, ib.b, a.ex, Math.min(M.regularMarketTime, ib.meta.regularMarketTime) + 5); if (!p || !r.qd) { ohne.add(a.s); return; }
      puls.s[a.s] = { n: kurz(M.shortName || M.longName), a: M.instrumentType === 'ETF' ? 'F' : 'E', tg, x: a.ex, ix: a.ix, at: M.regularMarketTime, fuer: z.fuer, ...p, q: r.q, qd: r.qd, l: r.l, e: r.e }; roh15.set(a.s, Y); neu++;
    } catch (e) { const da = /HTTP 40[04]|undefined|null/.test(e.message); if (!da) reihe++; if (w) { puls.s[a.s] = w; alte++; } else if (da) ohne.add(a.s); }
  };
  for (const a of eigen) await einer(a); const rest = alle.slice(eigen.length); await Promise.all([0, 1, 2].map(async () => { while (rest.length) { await einer(rest.shift()); await warte(60); } }));
  if (reihe >= 6) console.log('::warning::Yahoo antwortet gerade nicht, Auffälligkeiten bleiben zum Teil auf dem alten Stand.');
  for (const a of alle) if (puls.s[a.s]) kuerzel.set(a.s, a.y);
  puls.w = [tag, [...ohne]]; if (Object.keys(puls.s).length) { fs.writeFileSync(zielP, JSON.stringify(puls)); console.log(`puls.json: ${neu} neu, ${alte} übernommen, ${ohne.size} ohne passende Kurse, ${Object.values(puls.s).reduce((n, x) => n + x.e.length, 0)} Auffälligkeiten, ${Math.round(fs.statSync(zielP).size / 1024)} KB`); }
  await markt(Engine, Puls, puls, roh15, da); await warum(puls, roh15);
} catch (e) { console.log('::warning::Auffälligkeiten: ' + e.message); }
// ---------- Stärkste Bewegungen im ganzen Markt (markt.json) ----------
async function markt(Engine, Puls, puls, roh15, eigen) {
  const zielM = ziel.replace(/kurse\.json$/, 'markt.json'), jetzt = Math.floor(Date.now() / 1e3), ende = Date.now() + 60000; let war = null;
  if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'markt.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); if (j.v === 1 && j.s) war = j; } } catch {}
  try {
    const DE = 'ADS AIR ALV BAS BAYN BEI BMW BNR CBK CON DTG DBK DB1 DHL DTE EOAN FRE FME G1A HNR1 HEI HEN3 IFX MBG MRK MTX MUV2 PAH3 QIA RHM RWE SAP G24 SIE ENR SHL SY1 VOW3 VNA ZAL P911 SRT3 AIXA AG1 NDA BC8 GBF BFSA EVD DHER TMV EVK FRA FNTN FPE3 HFG HAG HOT BOSS IOS JEN JUN3 SDF KGX KBX KRN LXS LEG LHA NEM NDX1 PSM PUM RAA R3NK RRTL SHA0 SAX TEG TKA TUI1 TLX UTDI WAF WCH AMV0 TKMS EVT SMHN AFX GXI ADN1 SZG S92 VBK DEZ NA9 1U1 DRW3 DUE FIE HDD JST KCO SGL SIX2 YSN KTN DOU COK SFQ ECV PNE3 GFT'.split(' '), alleDE = [...new Set([...INDEXE.flatMap(k => MITGLIED[k]), ...FRUEHER, ...DE])].map(s => s + '.DE').concat(Object.keys(AUSL)); // erst die Aktien der vier Indizes, dann weitere bekannte
    const NAME = { HNR1: 'Hannover Rück', MUV2: 'Münchener Rück', FRA: 'Fraport', SAX: 'Ströer', DB1: 'Deutsche Börse', DUE: 'Dürr', DRW3: 'Drägerwerk', HDD: 'Heidelberger Druck', SGL: 'SGL Carbon', P911: 'Porsche AG', PAH3: 'Porsche Holding', BMW: 'BMW', MRK: 'Merck', SFQ: 'SAF-Holland', AT1: 'Aroundtown', SPG: 'Springer Nature', '1SXP': 'Schott Pharma', SZU: 'Südzucker', BVB: 'Borussia Dortmund', IXX: 'init', KWS: 'KWS Saat', HABA: 'Hamborner REIT', HBH: 'Hornbach Holding', DWS: 'DWS', LHA: 'Lufthansa', EVK: 'Evonik', IFX: 'Infineon', DEZ: 'Deutz', CWC: 'Cewe', EIN: 'Einhell', '1AST': 'ASTA Energy', DBAN: 'Dt. Beteiligungs AG', YSN: 'Secunet', SMHN: 'Süss MicroTec', FPE3: 'Fuchs', ELG: 'Elmos', S92: 'SMA Solar', LPK: 'LPKF', PBB: 'Pfandbriefbank', GFT: 'GFT', ADN1: 'Adesso', ADV: 'Adtran Networks', TNIE: 'tonies', HLE: 'Hella', KSB3: 'KSB', KSB: 'KSB', NOEJ: 'Norma', JST: 'Jost Werke', INH: 'Indus', AOF: 'Atoss', ILM1: 'Medios', AMV0: 'Aumovio', BNR: 'Brenntag', ECV: 'Encavis', NA9: 'Nagarro' }; // lesbarer als bei Yahoo
    const vorTag = (d, ex) => { let i = 0; do { const v = new Date(d + 'T12:00Z'); v.setUTCDate(v.getUTCDate() - 1); d = v.toISOString().slice(0, 10); } while (!Engine.dayEnd(d, ex) && i++ < 12); return d; }, vorC = q => q[2] / (1 + q[3] / 100); // Handelstag davor, Schlusskurs davor
    const holJ = async pfad => { let f; for (let i = 0; i < 3; i++) try { const a = await fetch(`https://query${1 + i % 2}.finance.yahoo.com/${pfad}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }); if (!a.ok) throw new Error('HTTP ' + a.status); return await a.json(); } catch (e) { f = e; await warte(1000 * (i + 1)); } throw f; };
    for (const s in AUSL) NAME[kurzDE(s)] = AUSL[s].name;
    const info = new Map(), M = new Map(), IX = { US: ['SPY', 'SPY'], DE: ['^MDAXI', 'MDAX'], DAX: ['^GDAXI', 'DAX'], SDAX: ['^SDAXI', 'SDAX'], TECDAX: ['^TECDAX', 'TECDAX'], ...Object.fromEntries(Object.values(AUSL).filter(a => INDEX[a.index] && !/DAX$/.test(a.index)).map(a => [a.index, [INDEX[a.index][0], a.index]])) }, ix = {}, heim = (s, ex) => ex === 'DE' && ix[HEIM[s]] ? HEIM[s] : ex; // M: Kürzel -> [Name, Börse, Kurs, Tagesänderung in %, Zeitpunkt, Umsatz in Stück]
    for (const ex in IX) try { const q = await yahoo(IX[ex][0], '1d', '3mo'), n = ort(q.meta.regularMarketTime, ex === 'US' ? 'US' : 'DE'), T = new Map(q.b.map(b => [ort(b[0], ex === 'US' ? 'US' : 'DE').d, b[4]])), vor = [...T.keys()].filter(d => d < n.d).at(-1), soll = vorTag(n.d, ex === 'US' ? 'US' : 'DE'); if (vor !== soll) T.set(soll, (await yahoo(IX[ex][0], '1d', '1d')).meta.chartPreviousClose); ix[ex] = { d: n.d, m: n.m, at: q.meta.regularMarketTime, r: +(100 * (q.meta.regularMarketPrice / T.get(soll) - 1)).toFixed(2), p: r4(q.meta.regularMarketPrice), T }; if (ix.DE && ex !== 'US' && ix[ex].d !== ix.DE.d) delete ix[ex]; } catch (e) { if (ex === 'US' || ex === 'DE') throw e; console.log(`::notice::${ex}: ${e.message}`); } // ohne eigenen Index gilt der MDAX
    for (const art of ['day_losers', 'day_gainers']) for (const q of (await holJ(`v1/finance/screener/predefined/saved?scrIds=${art}&count=250&formatted=false`)).finance.result[0].quotes)
      if (q.quoteType === 'EQUITY' && q.currency === 'USD' && /^[A-Z]{1,5}(-[A-Z])?$/.test(q.symbol) && q.regularMarketPrice >= 3 && q.regularMarketPrice * q.averageDailyVolume3Month >= 1e7 && ort(q.regularMarketTime, 'US').d === ix.US.d) M.set(q.symbol, [kurz(q.displayName || q.shortName || q.longName), 'US', q.regularMarketPrice, q.regularMarketChangePercent, q.regularMarketTime, q.regularMarketVolume]), q.marketCap > 0 && info.set(q.symbol, [Math.round(q.marketCap / q.regularMarketPrice), q.trailingPE > 0 ? q.regularMarketPrice / q.trailingPE : q.epsTrailingTwelveMonths ?? null]);
    for (let i = 0; i < alleDE.length; i += 20) { const j = await holJ(`v8/finance/spark?symbols=${alleDE.slice(i, i + 20).map(yq).join()}&range=1d&interval=15m`).catch(() => ({})); for (const s of alleDE.slice(i, i + 20)) { const q = j[yq(s)]; if (!q) continue; const k = q.close?.findLastIndex((c, n) => c > 0 && ort(q.timestamp[n], 'DE').m < EX.DE[2]) ?? -1; if (k >= 0 && q.previousClose > 0 && ort(q.timestamp[k], 'DE').d === ix.DE.d) M.set(s, ['', 'DE', q.close[k], 100 * (q.close[k] / q.previousClose - 1), Math.min(q.timestamp[k] + 900, ix.DE.at), null]); } }
    // Zeile in k: Tag, Schluss davor, übliche Bewegung, Tagesspanne, 5-Tage-Hoch, Umsatz, Name, Index ('' = der übliche), Zeitpunkt, Tage in Folge gefallen. Der Zeitpunkt ist gesetzt, wenn der Schluss davor bei Yahoo noch fehlte: dann bald noch einmal versuchen
    // Kennzahlen je Aktie einmal am Handelstag holen, danach aus der bisherigen Datei übernehmen. Deutsche Aktien immer alle, US-Aktien nach Stärke der Bewegung
    const K = war?.k || {}, k = {}, offen = []; for (const [s, q] of M) { const w = K[s]; if (w && w[0] === ix[q[1]].d && (w.length < 6 || (w.length > 9 && (w[7] || 'DE') === (q[1] === 'DE' ? heim(s, 'DE') : 'DE') && (w[8] ? jetzt - w[8] < 2400 : Math.abs(w[1] / vorC(q) - 1) < .003)))) k[s] = w; else offen.push(s); } offen.sort((a, b) => Math.abs(M.get(b)[3]) - Math.abs(M.get(a)[3]));
    let zu = 0; await Promise.all([0, 1, 2].map(async () => { while (offen.length && Date.now() < ende && zu < 8) { const s = offen.shift(), ex = M.get(s)[1], d = ix[ex].d; try { const Y = await yahoo(yq(s), '1d', '3mo', 2), b = Y.b.filter(x => ort(x[0], ex).d < d), g = kenn(b.map(x => [ort(x[0], ex).d, ...x.slice(1, 5)]), ix[heim(s, ex)].T, Engine, Puls), v = Puls.med(b.slice(-20).map(x => x[5]).filter(Boolean)), vor = vorC(M.get(s)), passt = !g || Math.abs(g[0] / vor - 1) < .003; if (!passt && ort(b.at(-1)[0], ex).d < vorTag(d, ex) && Math.abs(g[0] / vor - 1) < .25) { g[4] = vor < b.at(-1)[4] ? g[4] + 1 : 0; g[0] = r4(vor); g[3] = Math.max(g[3], g[0]); } k[s] = g && v ? [d, ...g.slice(0, 4), Math.round(v), kurz(Y.meta.shortName || Y.meta.longName), heim(s, ex) === ex ? '' : heim(s, ex), passt ? 0 : jetzt, g[4]] : [d]; } catch (e) { if (/HTTP 40[04]|undefined|null/.test(e.message)) k[s] = [d]; else zu++; } await warte(50); } }));
    // üblicher Anteil am Tagesumsatz bis zu dieser Uhrzeit, aus den Viertelstunden der US-Aktien in puls.json
    const teil = m => { const n = Math.min(26, Math.max(0, (m - 570) / 15)), A = Object.values(puls.s).filter(x => x.x === 'US' && x.mv?.every(v => v > 0)).map(x => x.mv.reduce((a, v, i) => a + v * Math.min(1, Math.max(0, n - i)), 0) / x.mv.reduce((a, v) => a + v, 0)); return A.length > 9 ? Puls.med(A) : null; }, anteil = ix.US.m >= 960 ? 1 : teil(ix.US.m);
    const aus = { v: 1, t: jetzt, ix: {}, n: { US: 0, DE: 0 }, x: Object.fromEntries(INDEXE.map(k => [k, MITGLIED[k].join(' ')])), xs: INDIZES.stand, s: {}, k }; for (const ex in ix) aus.ix[ex] = [IX[ex][1], ix[ex].d, ix[ex].r, ix[ex].at, ix[ex].p]; // x = Aktien je Index, xs = Stand der Zusammensetzung
    for (const [s, q] of M) { const g = k[s]; if (!g || g.length < 6 || !(q[2] > 0)) continue; const [, c, td, adr, h5, mv, name, , , dn] = g, I = ix[heim(s, q[1])]; if (Math.abs(q[2] / c - 1 - q[3] / 100) > .02) continue; aus.n[q[1]]++; // Schluss davor passt nicht zur Tagesänderung (Split, Dividende): weglassen
      const z = 100 * (Math.log(1 + q[3] / 100) - Math.log(1 + I.r / 100)) / td, v = q[1] === 'US' && anteil > .02 && q[5] ? q[5] / (mv * anteil) : null;
      aus.s[s] = [q[0] || (q[1] === 'DE' && NAME[kurzDE(s)]) || name, q[1], r4(q[2]), +q[3].toFixed(2), +z.toFixed(2), v == null ? null : +v.toFixed(2), q[4], adr, h5, dn]; }
    if (!Object.keys(aus.s).length) throw new Error('keine Kurse');
    // Detaildateien: alle US-Aktien aus puls.json, alle Aktien der vier deutschen Indizes, dazu US-Aktien an der Kaufmarke (höchstens 60) und die stärksten Bewegungen je Börse
    const plan = Object.entries(puls.s).filter(([s]) => !eigen.has(s)).map(([s, p]) => ({ s, y: s, ex: p.x, at: p.at, fonds: p.a === 'F', Y: roh15.get(s) })), kraft = x => x[5] >= 3 && Math.abs(x[4]) >= 1.5 ? Math.max(2, Math.abs(x[4])) : Math.abs(x[4]);
    const marke = x => x[7] >= Engine.AY.minAdr && x[2] <= 1.01 * Engine.marke({ hi5: x[8], c: x[2] / (1 + x[3] / 100), dn: x[9] }, Engine.AY) ? 1 : 0; // nahe oder unter der Kaufmarke: Ohne Kerzen könnten Seite und melden.mjs diese Aktien nicht prüfen
    const inDE = new Set(alleDE.slice(0, new Set([...INDEXE.flatMap(k => MITGLIED[k]), ...FRUEHER]).size)); for (const ex of ['US', 'DE']) plan.push(...Object.entries(aus.s).filter(([s, x]) => x[1] === ex && !puls.s[s] && !eigen.has(s.replace(/\.DE$/, ''))).sort((a, b) => inDE.has(b[0]) - inDE.has(a[0]) || marke(b[1]) - marke(a[1]) || kraft(b[1]) - kraft(a[1])).slice(0, ex === 'DE' ? inDE.size + 15 : 40 + Math.min(60, Object.entries(aus.s).filter(([s, x]) => x[1] === 'US' && marke(x) && !puls.s[s]).length)).map(([s, x]) => ({ s, y: s, ex, at: x[6], nah: true, info: info.get(s) })));
    try { const a = alt && await fetch(alt.replace(/kurse\.json$/, 'bilanz.json'), { signal: AbortSignal.timeout(10000) }), im = new Set(plan.map(p => p.s)); for (const s of a?.ok ? new Set((await a.json()).S.filter(x => !x.w).map(x => x.s)) : []) if (!im.has(s) && !eigen.has(kurzDE(s)) && /^[A-Z0-9-]{1,10}(\.DE)?$/.test(s)) plan.push({ s, y: yq(s), ex: s.endsWith('.DE') ? 'DE' : 'US' }); } catch {} // offene Kaufsignale: Detaildatei behalten, bis sie in der Signal-Bilanz abgeschlossen sind
    plan.unshift(...liste.map(a => ({ s: a.s, y: a.yahoo, ex: a.boerse, nurLang: true })));
    try { aus.f = await details(plan, Object.fromEntries(['US', 'DE'].map(ex => [ex, ix[ex].d])), Object.fromEntries(['US', 'DE'].map(ex => [ex, vorTag(ix[ex].d, ex)]))); } catch (e) { console.log('::warning::Detaildateien: ' + e.message); aus.f = []; }
    let anders = 0; for (const [s, n] of reihen) { const p = puls.s[s]; if (p?.tg && p.fuer === ix[p.x].d && p.tg[4] !== n) { p.tg[4] = n; anders++; } } // puls.json rechnet aus Viertelstunden: Deren letzter Kurs weicht vom amtlichen Schluss etwas ab
    if (anders) { fs.writeFileSync(ziel.replace(/kurse\.json$/, 'puls.json'), JSON.stringify(puls)); console.log(`puls.json: Tage in Folge bei ${anders} Aktien nach dem amtlichen Schluss berichtigt`); }
    fs.writeFileSync(zielM, JSON.stringify(aus)); console.log(`markt.json: ${aus.n.US} US-Aktien und ${aus.n.DE} deutsche, ${offen.length} offen, ${Math.round(fs.statSync(zielM).size / 1024)} KB, ${Math.round((Date.now() - ende + 60000) / 1e3)} s`);
    fuerGruende = { m: aus.s, ix }; for (const s in aus.s) if (!NAMEN.has(s)) NAMEN.set(s, aus.s[s][0]); for (const s in puls.s) if (!NAMEN.has(s) && puls.s[s].n) NAMEN.set(s, puls.s[s].n);
  } catch (e) { console.log('::warning::Marktübersicht: ' + e.message); if (war) fs.writeFileSync(zielM, JSON.stringify(war)); }
}
// ---------- Gründe für Kursbewegungen (gruende.json), siehe nachrichten.mjs ----------
async function warum(puls, roh15) {
  if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'erklaerung.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const t = await a.text(); if (JSON.parse(t).v === 1) fs.writeFileSync(ziel.replace(/kurse\.json$/, 'erklaerung.json'), t); } } catch {} // Erklärungen des letzten Laufs behalten, neue schreibt ki/erklaeren.mjs
  const zielG = ziel.replace(/kurse\.json$/, 'gruende.json'); let war = null; if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'gruende.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); if (j.v === 1 && j.s) war = j; } } catch {}
  try {
    const m = fuerGruende?.m || {}, I = fuerGruende?.ix || {}, stark = x => !x ? null : Math.max(Math.abs(x[4]) / 2, Math.abs(x[4]) >= 1.5 && x[5] >= 3 ? 1 : 0), L = [], da = new Set();
    const lauf = (s, p) => { const b = roh15.get(s)?.b; if (!b?.length || !p.tg?.[1] || !I[p.x]) return null; const d = ort(b.at(-1)[0], p.x).d, v = b.filter(x => ort(x[0], p.x).d < d).at(-1); return v ? { z: Math.abs(100 * (Math.log(b.at(-1)[4] / v[4]) - Math.log(1 + I[p.x].r / 100)) / p.tg[1]) / 2, r: 100 * (b.at(-1)[4] / v[4] - 1), tag: d } : null; }, ausM = x => x ? { z: stark(x), r: x[3], tag: ort(x[6], x[1]).d } : null; // Tagesbewegung im Verhältnis zur Schwelle für Anomalien
    const rein = x => { if (!da.has(x.y)) { da.add(x.y); L.push(x); } };
    for (const a of liste) rein({ s: a.s, y: a.yahoo, name: a.name || a.s, eigen: true, ...(ausM(m[a.boerse === 'DE' ? a.s + '.DE' : a.yahoo]) || (puls.s[a.s] ? lauf(a.s, puls.s[a.s]) : null)) });
    for (const [s, p] of Object.entries(puls.s)) if (p.a !== 'F') rein({ s, y: s, name: p.n || m[s]?.[0] || s, eigen: WUNSCH.includes(s), ...(ausM(m[s]) || lauf(s, p)) });
    for (const [s, x] of Object.entries(m)) rein({ s, y: yq(s), name: x[0], mitglied: s in HEIM || MITGLIED.TECDAX.includes(kurzDE(s)), ...ausM(x) });
    const { z, ...G } = await gruende(L, war); fs.writeFileSync(zielG, JSON.stringify(G)); console.log(`gruende.json: ${z.gefragt} von ${L.length} Aktien gefragt, ${z.mit} mit Meldungen, ${G.b.length} Branchen, ${z.fehler} Fehler, ${Math.round(fs.statSync(zielG).size / 1024)} KB, ${z.sek} s`);
  } catch (e) { console.log('::warning::Gründe: ' + e.message); if (war) fs.writeFileSync(zielG, JSON.stringify(war)); }
}

// ---------- Dateien je Aktie für die Detailansicht ----------
// a/<Kürzel>.json: h = Zeitpunkt des Abrufs, tag = letzter Handelstag, at = Stand der Kurse, d = 150 Tageskerzen, m = Viertelstunden der letzten fünf Tage, z = nahe Quartalszahlen wie in termine.json
// l/<Kürzel>.json: tag, d = Tageskerzen eines Jahres, w = Wochenkerzen davor bis 5 Jahre zurück, u = Umsatz [Tag, Stück, üblich], b = [Aktienzahl, Gewinn je Aktie, Branche, geholt am]
async function firma(sym, waehrung) { // Aktienzahl, Gewinn je Aktie der letzten vier Quartale, Branche
  const j = async u => { const a = await fetch('https://query1.finance.yahoo.com/' + u, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000) }); if (!a.ok) throw new Error('HTTP ' + a.status); return a.json(); }, n = Math.floor(Date.now() / 1e3), y = encodeURIComponent(sym);
  const [F, S] = await Promise.all([j(`ws/fundamentals-timeseries/v1/finance/timeseries/${y}?symbol=${y}&type=quarterlyOrdinarySharesNumber,trailingNetIncome&period1=${n - 5e7}&period2=${n}`), j(`v1/finance/search?q=${y}&quotesCount=1&newsCount=0`)]), W = {};
  for (const r of F.timeseries?.result || []) { const t = r.meta.type[0], a = (r[t] || []).filter(Boolean).at(-1); if (a && a.currencyCode === waehrung && Date.now() - Date.parse(a.asOfDate) < 4e10) W[t] = a.reportedValue.raw; } // andere Währung: oft ein Hinterlegungsschein mit anderem Verhältnis, dann lieber keine Zahl
  const sh = W.quarterlyOrdinarySharesNumber || null, q = S.quotes?.[0]; return [sh, sh && W.trailingNetIncome != null ? +(W.trailingNetIncome / sh).toFixed(4) : null, q?.symbol === sym ? BRANCHE[q.sector || q.sectorDisp] || '' : ''];
}
async function details(plan, tage, davor) {
  const ordner = o => ziel.replace(/kurse\.json$/, o + '/'), basis = o => alt.replace(/kurse\.json$/, o + '/'), jetzt = Math.floor(Date.now() / 1e3), heute = new Date().toISOString().slice(0, 10), start = Date.now(), ende = start + 90000, da = [], zahl = { neu: 0, lang: 0, firma: 0, fehlt: 0 }; for (const o of ['a', 'l']) fs.mkdirSync(ordner(o), { recursive: true });
  const reihum = async (n, L, f) => { const q = [...L]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); }, hol = async (o, s) => { try { const a = await fetch(basis(o) + s + '.json', { signal: AbortSignal.timeout(8000) }); if (a.ok) { const j = await a.json(); if (j.v === 1 && j.d?.length) return j; } } catch {} return null; };
  const spaet = (sec, ex) => { const h = ort(sec, ex); return h.d > tage[ex] || (h.d === tage[ex] && h.m >= EX[ex][2] + 15); }; // nach Börsenschluss: Viertelstunden ändern sich nicht mehr
  if (alt) await reihum(10, plan, async p => { [p.lang, p.war] = await Promise.all([hol('l', p.s), !p.nurLang && spaet(jetzt, p.ex) ? hol('a', p.s) : null]); });
  const nah = plan.filter(p => p.nah && p.lang?.zd !== heute).map(p => p.s), Z = {}, zOk = new Set(); // Termine einmal am Tag
  for (let i = 0; i < nah.length; i += 50) { const L = nah.slice(i, i + 50); if (await kalender(-10, 11, L, Z)) L.forEach(s => zOk.add(s)); }
  let zu = 0; await reihum(4, plan, async p => {
    const tag = tage[p.ex], geht = () => Date.now() < ende && zu < 10, fehler = e => { if (/HTTP 40[04]|wenige/.test(e.message)) return; if (!zu++) console.log(`::notice::Detaildatei ${p.s}: ${e.message}`); }; let L = p.lang, A = p.war;
    if ((L?.tag !== tag || L.n !== 2 || (L.d.at(-1)[0] < davor[p.ex] && !(jetzt - L.h < 2400))) && geht()) try { // auch, wenn der Schluss des Vortags noch fehlt
      // n: Fassung der Datei, ältere werden neu geholt
      const Y = await yahoo(p.y, '1d', '5y', 2), T = fertig(Y.b, p.ex), d = T.slice(-265), w = new Map(), ab = d.length ? montag(d[0][0]) : ''; if (d.length < 21) throw new Error('zu wenige Kurse');
      for (const x of T) { const k = montag(x[0]); if (k >= ab) break; const v = w.get(k); if (v) { v[2] = Math.max(v[2], x[2]); v[3] = Math.min(v[3], x[3]); v[4] = x[4]; } else w.set(k, [k, ...x.slice(1)]); }
      const V = new Map(Y.b.map(x => [ort(x[0], p.ex).d, x[5]])), u = T.slice(-21).map(x => V.get(x[0]) || 0); L = { v: 1, n: 2, tag, d, w: [...w.values()], u: u.length > 20 && u.at(-1) ? [T.at(-1)[0], u.at(-1), Math.round(u.slice(0, -1).sort((a, b) => a - b)[10])] : null, b: L?.b, z: L?.z, zd: L?.zd, c: Y.meta.currency, h: jetzt }; zahl.lang++; await warte(40);
    } catch (e) { fehler(e); }
    if (!L) { zahl.fehlt++; return; }
    if (p.info) L.b = [p.info[0], p.info[1] == null ? null : +p.info[1].toFixed(4), L.b?.[2], L.b?.[3]];
    if (!p.fonds && !(L.b?.[2] && L.b[3] > new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)) && L.b?.[3] !== heute && zahl.firma < 90 && geht()) { zahl.firma++; try { const b = await firma(p.y, L.c); L.b = [p.info ? L.b[0] : b[0], p.info ? L.b[1] : b[1], b[2], heute]; } catch (e) { fehler(e); } } // Unternehmensdaten einmal in der Woche
    if (zOk.has(p.s)) { const T = Z[p.s] || new Map(), D = [...T.keys()].sort(), n = D.find(x => x >= heute), v = D.filter(x => x < heute).at(-1); L.z = [n || '', n && !T.get(n)[0] ? 1 : 0, n ? tageszeit(T.get(n), p.ex) : '', v || '']; L.zd = heute; }
    fs.writeFileSync(ordner('l') + p.s + '.json', JSON.stringify(L)); if (p.nurLang) return;
    if (!(A && A.tag === tag && A.m?.length && spaet(A.h, p.ex)) && geht()) try {
      const Y = p.Y || await yahoo(p.y, '15m', '5d', 2), m = viertel(Y.b, p.ex, 5); if (!m.length) throw new Error('zu wenige Kurse'); A = { v: 1, h: jetzt, tag, x: p.ex, at: Y.meta.regularMarketTime, m }; zahl.neu++; if (!p.Y) await warte(40);
    } catch (e) { fehler(e); A ??= alt ? await hol('a', p.s) : null; }
    if (!A) { zahl.fehlt++; return; } fs.writeFileSync(ordner('a') + p.s + '.json', JSON.stringify({ ...A, d: L.d.slice(-150), z: L.z })); da.push(p.s);
    const T = L.d.filter(x => x[0] < tag); if (T.at(-1)?.[0] === davor[p.ex]) { let n = 0; while (n + 1 < T.length && T.at(-1 - n)[4] < T.at(-2 - n)[4]) n++; reihen.set(p.s, n); }
  });
  console.log(`Detaildateien: ${da.length} Aktien, ${zahl.neu} mit neuen Kerzen, ${zahl.lang} mit neuem Verlauf, ${zahl.firma} mit neuen Unternehmensdaten, ${zahl.fehlt} fehlen, ${Math.round((Date.now() - start) / 1e3)} s`); return da.sort();
}

// t/<Kürzel>.ics: ein ganztägiger Termin je Aktie zum Abonnieren. Verschiebt sich der Termin, bleibt die Kennung gleich und der Kalender zieht ihn nach. Ohne Termin ein leerer Kalender, damit ein Abo nicht ins Leere läuft
function kalenderdateien(S, ordner) {
  const text = t => String(t).replace(/[\\;,]/g, '\\$&').replace(/[\r\n]+/g, ' '), falt = z => { const B = Buffer.from(z), o = []; let i = 0; while (i < B.length) { let j = Math.min(B.length, i + (i ? 73 : 74)); while (j < B.length && (B[j] & 192) === 128) j--; o.push(B.subarray(i, j).toString()); i = j; } return o.join('\r\n '); }; // höchstens 75 Byte je Zeile
  const stempel = new Date().toISOString().slice(0, 10).replace(/-/g, '') + 'T000000Z', plus = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10), kompakt = d => d.replace(/-/g, ''); fs.mkdirSync(ordner, { recursive: true }); let n = 0;
  for (const s in S) {
    if (!/^[A-Z0-9][A-Z0-9.-]{0,11}$/.test(s)) continue; const [d, fest, wann, vor] = S[s] || [], kurz = s.replace(/\.DE$/, ''), name = NAMEN.get(s) || '', titel = name && name.toUpperCase() !== kurz ? `${name} (${kurz})` : kurz, gut = /^\d{4}-\d\d-\d\d$/.test(d || '');
    const Z = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AY-Boersenbarometer//Quartalszahlen//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + text('Zahlen ' + (name || kurz)), 'REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D'];
    if (gut) Z.push('BEGIN:VEVENT', `UID:zahlen-${s.toLowerCase()}-${kompakt(vor || 'erste')}@ay-boersenbarometer`, 'DTSTAMP:' + stempel, 'DTSTART;VALUE=DATE:' + kompakt(d), 'DTEND;VALUE=DATE:' + kompakt(plus(d)), 'SUMMARY:' + text(`Quartalszahlen ${titel}${fest ? '' : ', geschätzt'}`), 'DESCRIPTION:' + text(`${fest ? 'Termin bestätigt' : 'Termin geschätzt, noch nicht bestätigt'}${wann === 'v' ? ', vor Handelsbeginn' : wann === 'n' ? ', nach Handelsschluss' : ''}. Quelle: Kalender von Yahoo Finance.`), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + text(`Morgen Quartalszahlen ${titel}`), 'TRIGGER:-PT6H', 'END:VALARM', 'END:VEVENT'), n++;
    fs.writeFileSync(ordner + s + '.ics', [...Z, 'END:VCALENDAR'].map(falt).join('\r\n') + '\r\n');
  }
  console.log(`Kalenderdateien: ${Object.keys(S).length}, davon ${n} mit Termin`);
}

// ---------- Quartalszahlen (termine.json): je Aktie [Datum, bestätigt 1/0, v = vor Handelsbeginn / n = nach Handelsschluss / '', letzter Termin] ----------
// Der Kalender nennt künftige Termine erst, wenn sie feststehen. Sonst gilt der Termin vor einem Jahr plus 364 Tage als Schätzung.
try {
  const T = 864e5, jetzt = Date.now(), heute = new Date(jetzt).toISOString().slice(0, 10), zielT = ziel.replace(/kurse\.json$/, 'termine.json'); if (zielT === ziel) throw new Error('Zieldatei muss kurse.json heißen');
  const schreib = j => { j.k = 1; fs.writeFileSync(zielT, JSON.stringify(j)); kalenderdateien(j.s, ziel.replace(/kurse\.json$/, 't/')); }; // k = Kalenderdateien liegen daneben
  let war = null; if (alt) try { const a = await fetch(alt.replace(/kurse\.json$/, 'termine.json'), { signal: AbortSignal.timeout(10000) }); if (a.ok) { const j = await a.json(); if (j.v === 1 && j.s) war = j; } } catch {}
  for (const s of new Set([...INDEXE.flatMap(k => MITGLIED[k]), ...FRUEHER])) if (![...kuerzel.values()].includes(s + '.DE')) kuerzel.set(s + '.DE', s + '.DE'); // die deutschen Index-Aktien heißen auf der Seite wie bei Yahoo
  const fehlen = [...kuerzel.keys()].filter(s => !(war && s in war.s)); let fertigT = null;
  if (war?.d === heute && !fehlen.length) { fertigT = war; console.log('termine.json: von heute übernommen'); }
  else {
    const Y = [...new Set(kuerzel.values())], roh = {}, plan = []; let offen = 0;
    for (let i = 0; i < Y.length; i += 50) { for (let k = 0; k < 14; k++) plan.push([-(k + 1) * 30, -k * 30, Y.slice(i, i + 50)]); for (let k = 0; k < 4; k++) plan.push([k * 30, (k + 1) * 30, Y.slice(i, i + 50)]); }
    const holT = async ([a, b, y]) => { if (!await kalender(a, b, y, roh)) offen++; };
    await Promise.all([0, 1, 2].map(async () => { while (plan.length) await holT(plan.shift()); }));
    if (offen > 3 || !Object.keys(roh).length) { if (war) schreib(war); throw new Error(`${offen} Abfragen ohne Antwort${war ? ', alte Termine bleiben' : ''}`); }
    const plus = (d, n) => new Date(Date.parse(d) + n * T).toISOString().slice(0, 10), aus = { v: 1, d: heute, s: {} }; let fest = 0, etwa = 0;
    for (const [s, y] of kuerzel) {
      const m = roh[y], ex = y.includes('.') ? 'DE' : 'US'; if (!m) { aus.s[s] = null; continue; } const A = [...m.keys()].sort(), vor = A.filter(d => d < heute), nach = A.filter(d => d >= heute), letzter = vor.at(-1) || '';
      const wann = d => tageszeit(m.get(d), ex);
      if (nach.length) { aus.s[s] = [nach[0], m.get(nach[0])[0] ? 0 : 1, wann(nach[0]), letzter]; m.get(nach[0])[0] ? etwa++ : fest++; continue; }
      const g = vor.map(d => plus(d, 364)).filter(d => d >= plus(letzter, 60) && d <= plus(letzter, 130) && d >= plus(heute, -10))[0] || plus(letzter, 91); // ohne Vorjahr: ein Quartal nach dem letzten Termin
      aus.s[s] = g < plus(heute, -10) ? ['', 0, '', letzter] : [g, 0, wann(letzter), letzter]; if (aus.s[s][0]) etwa++;
    }
    fertigT = aus; console.log(`termine.json: ${fest} bestätigt, ${etwa} geschätzt, ${Object.values(aus.s).filter(x => !x?.[0]).length} ohne Termin`);
  }
  schreib(fertigT);
} catch (e) { console.log('::warning::Termine: ' + e.message); }
