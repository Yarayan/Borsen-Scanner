// Sucht in den frisch geholten Dateien nach Kaufsignalen deutscher und US-Aktien (AY-Regeln, wie im Bereich „Jetzt kaufen“ der Seite)
// und schickt sie über ntfy.sh aufs Handy. Verschickt werden nur Aktie, Kurse, Termine und die neueste Meldung zur Aktie aus gruende.json, nichts über den Nutzer.
// Der Themenname ist wie ein Passwort: Er steht nur als Secret NTFY_THEMA in den Einstellungen des Projekts, nie im Code.
// signale.json merkt sich, was schon verschickt wurde: je Aktie und Tag höchstens eine Mitteilung. Scheitert danach das Veröffentlichen,
// fehlt dieser Vermerk. Deshalb fragt das Skript vor dem Verschicken zusätzlich bei ntfy nach, was dort in den letzten zwölf Stunden ankam.
// Aus den USA kommen höchstens fünf Aktien am Tag, siehe auswahl(). Deutsche Signale kommen alle.
// Aufruf: node melden.mjs <Ordner mit kurse.json, markt.json, termine.json, puls.json, gruende.json, erklaerung.json und a/> <Adresse der bisherigen signale.json> [Datei für alle Signale dieses Laufs, für bilanz.mjs]
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { gruende } from './nachrichten.mjs';
export const Engine = createRequire(import.meta.url)('./quelle/engine.js'); const SEITE = 'https://yarayan.github.io/Borsen-Scanner/';
export const lies = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }, warte = ms => new Promise(r => setTimeout(r, ms));
export const nf = (x, n = 2) => x.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }), sg = (x, n = 1) => (x < 0 ? '−' : '+') + nf(Math.abs(x), n), geld = (v, x) => nf(v) + (x.ex === 'US' ? ' $' : ' €');
export const tagL = d => new Date(d + 'T12:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }), uhr = t => new Date(t * 1e3).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
export const tagNach = (d, n, ex) => { for (let i = 0; n && i < 40; i++) { d = new Date(Date.parse(d + 'T12:00Z') + 864e5).toISOString().slice(0, 10); if (Engine.dayEnd(d, ex)) n--; } return d; };

export const IXN = { QQQ: 'Nasdaq 100', SPY: 'S&P 500', IWB: 'Russell 1000', HSI: 'Hang Seng' };
// Nasdaq 100 und S&P 500 stehen nicht in kurse.json, weil die Seite sie live holt. Hier genügen Tagesschlüsse und der letzte Kurs, geholt nur bei Bedarf: [Kurs, Zeitpunkt, [[Tag, Schluss], …]]
async function yahooIndex(k, jetzt) {
  const hol = async range => { let f; for (let i = 0; i < 3; i++) try {
    const a = await fetch(`${process.env.YAHOO || `https://query${1 + i % 2}.finance.yahoo.com`}/v8/finance/chart/${k}?interval=1d&range=${range}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) }); if (!a.ok) throw new Error('HTTP ' + a.status); return (await a.json()).chart.result[0];
  } catch (e) { f = e; await warte(1500 * (i + 1)); } throw f; };
  const j = await hol('1mo'), c = j.indicators.quote[0].close, C = j.timestamp.map((t, n) => [Engine.ny(t, 'US').d, c[n]]).filter(x => x[1] > 0);
  let d = Engine.ny(jetzt, 'US').d, i = 0; do d = new Date(Date.parse(d + 'T12:00Z') - 864e5).toISOString().slice(0, 10); while (!Engine.dayEnd(d, 'US') && i++ < 12);
  if (!C.some(x => x[0] === d)) { const v = (await hol('1d')).meta.chartPreviousClose; if (!(v > 0)) throw new Error('Schluss vom ' + d + ' fehlt'); C.push([d, v]); C.sort((a, b) => a[0] < b[0] ? -1 : 1); } // Yahoo trägt den Schluss des Vortags manchmal später nach
  return [j.meta.regularMarketPrice, j.meta.regularMarketTime, C];
}
// Alle Aktien, die jetzt ein Kaufsignal haben, deutsche zuerst, je Land die mit der größten Tagesspanne vorn
export async function suche(ordner, jetzt) {
  const K = lies(ordner + '/kurse.json'), M = lies(ordner + '/markt.json'), T = lies(ordner + '/termine.json')?.s || {}, B = lies(ordner + '/puls.json')?.s || {}, P = { ...Engine.DEF, ...Engine.AY }, aus = [], U = {}; if (!K?.j || !M?.s) return aus;
  const heim = {}; for (const k of ['DAX', 'MDAX', 'SDAX']) for (const s of (M.x?.[k] || '').split(' ').filter(Boolean)) heim[s] ??= k;
  for (const ex of ['DE', 'US']) {
    const heute = Engine.ny(jetzt, ex).d; if (!Engine.dayEnd(heute, ex)) continue;
    const gegen = (p, at, C, n) => { const V = C.filter(x => x[0] < heute), v = V[V.length - n]?.at(-1); return p > 0 && v && jetzt - at < 3000 && Engine.ny(at, ex).d === heute ? 100 * (p / v - 1) : null; }; // Stand gegen den n-ten Schluss davor
    const index = async k => { let p, at, C = []; if (k === 'QQQ' || k === 'SPY') { U[k] ??= yahooIndex(k, jetzt).catch(e => { console.log(`::warning::${IXN[k]}: ${e.message}. US-Kaufsignale fehlen diesmal.`); return [0, 0, []]; }); [p, at, C] = await U[k]; } else if (K.j[k]) { ({ p, at } = K.j[k]); C = K.i?.[k] || []; } return [gegen(p, at, C, 1), gegen(p, at, C, 5)]; };
    const namen = ex === 'DE' ? Object.keys(M.s).filter(y => M.s[y][1] === 'DE' && /^[A-Z0-9]{1,10}\.DE$/.test(y)) : [...new Set([...Object.keys(K.s || {}).filter(s => K.s[s].x === 'US'), ...(M.f || [])])].filter(y => /^[A-Z]{1,5}(-[A-Z])?$/.test(y) && B[y]?.a !== 'F'); // US-Aktien mit Kerzen, ohne Fonds
    const L = []; for (const y of namen) {
      const kz = ex === 'DE' ? y.slice(0, -3) : y, eigen = K.s?.[kz]?.x === ex, x = eigen ? K.s[kz] : lies(`${ordner}/a/${y}.json`); if (!x?.m?.length || !x.d?.length || !(jetzt - x.at < 3000)) continue;
      const m = [...x.m].sort((a, b) => a[0] - b[0]), tage = Engine.splitDays(m, ex), daily = Engine.mergeDaily(x.d, m, ex), F = Engine.features(daily), tag = [...tage.keys()].pop(); if (tag !== heute) continue;
      const i = daily.findIndex(q => q[0] === tag), f = i > 0 ? F[i - 1] : F[F.length - 1]; if (!f || f.n < 21) continue;
      const pruef = (im, i5) => Engine.check(f, tage.get(tag), null, 1, P, undefined, null, im, i5); if (!pruef(-99, -99).signal) continue; // ohne Rücksicht auf den Index: Fehlt schon eine andere Regel, wird er nicht gebraucht
      const ix = (eigen && x.ix) || (ex === 'US' ? Engine.heimUS(y) : K.i?.[heim[kz]] ? heim[kz] : 'MDAX'), [im, i5] = await index(ix), q = pruef(im, i5); if (!q.signal) continue;
      const z = T[eigen ? kz : y] || x.z, ende = tagNach(tag, 5, ex); L.push({ s: y, ex, kz, name: String(M.s[y]?.[0] || B[y]?.n || x.name || x.n || kz), tag, at: x.at, p: q.price, bis: q.gilt, ixk: ix, vor: [f.d, f.c], sturz: q.sturz, reihe: q.reihe, ziel: q.target, stop: q.stop, adr: f.adr, ende, ix: IXN[ix] || ix, im, i5, zahlen: z?.[0] >= tag && z[0] <= ende ? [z[0], !!z[1]] : null });
    } aus.push(...L.sort((a, b) => b.adr - a.adr));
  }
  return aus;
}
// Welche US-Signale aufs Handy kommen: mindestens 10 % unter dem 5-Tage-Hoch, der stärkste Rückgang zuerst, Aktien mit womöglich schlechter Nachricht zuletzt.
// Im Test brachten die fünf mit dem stärksten Rückgang mehr als alle zusammen. Die Mindestgrenze hält Plätze frei, denn Signale kommen über den Tag verteilt.
// Wer hier durchfällt, wird nicht vermerkt und kann später am Tag noch gemeldet werden
export const USA = { platz: 5, tief: 10 };
export const tiefGenug = x => x.ex !== 'US' || x.sturz >= USA.tief;
export function auswahl(L, schon) { // schon = heute bereits gemeldete US-Aktien
  const schlecht = x => x.neu?.art === 'schlecht', U = L.filter(x => x.ex === 'US' && tiefGenug(x)).sort((a, b) => schlecht(a) - schlecht(b) || b.sturz - a.sturz).slice(0, Math.max(0, USA.platz - schon));
  if (U.length && schon + U.length >= USA.platz) U.at(-1).voll = true; return [...L.filter(x => x.ex !== 'US'), ...U];
}
const usHeute = (stand, M, tag) => Math.max(stand.L.filter(y => y[1] === tag && !/\.DE$/.test(y[0])).length, // aus signale.json oder, falls die Datei nicht veröffentlicht wurde, aus den Mitteilungen selbst
  M.filter(m => m.d === tag).reduce((n, m) => n + (+/^(\d+) Kaufsignale bei US-Aktien/.exec(m.title)?.[1] || (/^Kaufsignal: /.test(m.title) && /^Kaufen um [\d.,]+ \$/.test(m.message) ? 1 : 0)), 0));
const zahlen = x => x.zahlen ? `Achtung: Quartalszahlen ${x.zahlen[1] ? 'am' : 'voraussichtlich um den'} ${tagL(x.zahlen[0])}\n` : '';
// Meldungen, die älter als 45 Minuten geprüft sind, für die gefundenen Aktien neu holen. Gelingt das nicht, zählt der letzte Stand
export async function meldungen(L, ordner, jetzt) {
  let G = lies(ordner + '/gruende.json'); const key = x => G?.s?.[x.s] ? x.s : G?.s?.[x.kz] && x.kz === 'TUI1' ? x.kz : x.s, alt = L.filter(x => !(jetzt - (G?.s?.[key(x)]?.[1] || 0) < 2700));
  if (alt.length && !process.env.OHNE_YAHOO) try { G = await gruende(alt.slice(0, 40).map(x => ({ s: key(x), y: x.s, name: x.name, eigen: true })), G, { bis: 15000 }); } catch { console.log('Meldungen ließen sich nicht nachladen.'); }
  const E = lies(ordner + '/erklaerung.json')?.u || {}, wo = u => { try { return decodeURIComponent(u.split('?')[0].replace(/\/$/, '').split('/').pop()).slice(-70); } catch { return ''; } }; // deutsche Fassung einer englischen Überschrift, wie auf der Seite
  for (const x of L) { x.neu = Engine.meldung(G?.s?.[key(x)], jetzt); const n = x.neu.n, de = n && !n[4] && E[wo(n[3])]?.[0]; x.titel = n ? (de || n[1]) : ''; x.von = n ? n[2] + (de ? ', übersetzt' : '') : ''; } return L;
}
const kurz = (t, n = 150) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t, meldung = x => { const m = x.neu || { art: 'offen' }, n = m.n; return m.art === 'offen' ? '' : !n ? `Keine neue Meldung zum Unternehmen gefunden${x.im == null ? '' : `, der ${x.ix} fällt ${Math.round(x.im * 100) <= -100 * Engine.AY.ixab ? 'mit' : 'nicht mit'}`}.\n` : `${m.art === 'schlecht' ? 'Achtung, womöglich schlechte Nachricht: ' : 'Neueste Meldung: '}${n[5] ? n[5] + ': ' : ''}„${kurz(x.titel)}“ (${x.von}, ${tagL(Engine.ny(n[0], 'DE').d)})\n`; };
const heftig = x => `${nf(x.sturz, 1)} % unter dem 5-Tage-Hoch${x.reihe > 1 ? `, ${x.reihe} Tage in Folge gefallen` : ''}\n`;
const titel = x => `Kaufsignal: ${x.name}${x.name === x.kz ? '' : ` (${x.kz})`}`;
export function texte(L, jetzt) { // je Land bis drei Signale einzeln, sonst eine Mitteilung für alle. Dazu die Aktien, um die es geht
  return ['DE', 'US'].flatMap(ex => land(L.filter(x => x.ex === ex), ex, jetzt));
}
function land(L, ex, jetzt) {
  const n = Engine.ny(jetzt, ex), voll = L.some(x => x.voll) ? `\nDas waren die ${USA.platz} US-Aktien für heute. Weitere Signale stehen nur auf der Seite.` : '', zu = n.m >= Engine.dayEnd(n.d, ex) ? (ex === 'US' ? ' Die Wall Street hat schon geschlossen.' : ' Xetra hat schon geschlossen.') : ''; if (!L.length) return [];
  if (L.length <= 3) return L.map(x => ({ um: [x], title: titel(x), ...(x.neu?.n ? { actions: [{ action: 'view', label: 'Meldung öffnen', url: x.neu.n[3] }] } : {}), message: `Kaufen um ${geld(x.p, x)}, gilt bis ${geld(x.bis, x)}\nVerkaufen per Limit bei ${geld(x.ziel, x)} (${sg(100 * (x.ziel / x.p - 1))} %)\nNotfall-Stop ${geld(x.stop, x)}\nSpätestens verkaufen am ${tagL(x.ende)}\n${zahlen(x)}${meldung(x)}${heftig(x)}${x.im == null || x.i5 == null ? '' : `${x.ix} heute ${sg(x.im)} %, in 5 Tagen ${sg(x.i5)} %\n`}Kurs von ${uhr(x.at)} Uhr, verzögert: vor dem Kauf prüfen.${zu}${x.voll ? voll : ''}` }));
  const Z = L.slice(0, 12); return [{ um: L, title: `${L.length} Kaufsignale bei ${ex === 'US' ? 'US-Aktien' : 'deutschen Aktien'}`, message: `${Z.map(x => `${x.name}: ${geld(x.p, x)}${ex === 'US' ? `, ${nf(x.sturz, 1)} % unter dem 5-Tage-Hoch` : ''}, Limit ${geld(x.ziel, x)}, Stop ${geld(x.stop, x)}${x.zahlen ? ', Zahlen am ' + tagL(x.zahlen[0]) : ''}${x.neu?.art === 'schlecht' ? ', Achtung: ' + x.neu.n[5] : ''}`).join('\n')}${L.length > 12 ? `\nund ${L.length - 12} weitere auf der Seite` : ''}\nSpätestens verkaufen am ${tagL(L[0].ende)} ${ex === 'US' ? `Oben steht der stärkste Rückgang${L.some(x => x.neu?.art === 'schlecht') ? ', Aktien mit womöglich schlechter Nachricht stehen unten' : ''}.` : 'Oben steht die größte Tagesspanne.'} So viele Käufe an einem Tag sind fast eine einzige Wette.\nKurse von ${uhr(Math.min(...L.map(x => x.at)))} Uhr, verzögert: vor dem Kauf prüfen.${zu}${voll}` }];
}
export const THEMA = /^[\w-]{12,64}$/; const server = process.env.NTFY_SERVER || 'https://ntfy.sh/';
export async function angekommen(thema) { // Mitteilungen der letzten zwölf Stunden. Antwortet ntfy nicht, zählt nur signale.json
  try { const a = await fetch(`${server}${thema}/json?poll=1&since=12h`, { signal: AbortSignal.timeout(15000) }); if (!a.ok) throw 0; return (await a.text()).split('\n').flatMap(z => { try { const m = JSON.parse(z); return m.event === 'message' ? [{ d: Engine.ny(m.time, 'DE').d, title: String(m.title || ''), message: String(m.message || '') }] : []; } catch { return []; } }); }
  catch { console.log('Bereits verschickte Mitteilungen ließen sich nicht abfragen.'); return []; }
}
const gemeldet = (x, M) => M.some(m => m.d === x.tag && (m.title === titel(x) || (/^\d+ Kaufsignale /.test(m.title) && m.message.split('\n').some(z => z.startsWith(x.name + ': ')))));
export async function schicke(thema, t) {
  let grund; for (let i = 0; i < 4; i++) {
    try { const a = await fetch(server, { method: 'POST', body: JSON.stringify({ topic: thema, priority: 4, click: SEITE, ...t }), signal: AbortSignal.timeout(15000) }); if (a.ok) return; grund = 'HTTP ' + a.status; if (a.status < 500 && a.status !== 429) break; } catch (e) { grund = e.name; }
    if (i < 3) await warte(3000 * (i + 1));
  } throw new Error(grund);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ordner, alt, fuerBilanz] = process.argv.slice(2), thema = (process.env.NTFY_THEMA || '').trim(), jetzt = Math.floor((+process.env.JETZT || Date.now()) / 1e3), L = await suche(ordner, jetzt); for (const [ex, wer] of [['DE', 'deutschen Aktien'], ['US', 'US-Aktien']]) console.log(`Kaufsignale bei ${wer}: ${L.filter(x => x.ex === ex).map(x => x.kz).join(', ') || 'keine'}`);
  if (fuerBilanz) fs.writeFileSync(fuerBilanz, JSON.stringify({ t: jetzt, L }));
  if (!thema) console.log('Kein Secret NTFY_THEMA hinterlegt, es wird nichts verschickt.');
  else if (!THEMA.test(thema)) console.log('::warning::NTFY_THEMA passt nicht: nötig sind 12 bis 64 Buchstaben, Ziffern, - oder _.');
  else {
    let war, da = false; for (let i = 0; i < 3 && !da; i++) try { const a = await fetch(`${alt}?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) }); if (a.ok) war = await a.json(); da = a.ok || a.status === 404; } catch { await warte(2000); }
    if (!da) { console.log('::warning::Die bisherige signale.json ist nicht erreichbar. Diesmal wird nichts verschickt, damit nichts doppelt kommt.'); process.exit(0); }
    const kenn = createHash('sha256').update(thema).digest('hex').slice(0, 10), stand = { v: 1, t: jetzt, an: war?.v === 1 ? war.an : '', L: (war?.v === 1 && Array.isArray(war.L) ? war.L : []).filter(x => Array.isArray(x) && jetzt - x[2] < 40 * 86400) };
    const sende = async (t, was) => { try { await schicke(thema, t); console.log('Verschickt:', was); return true; } catch (e) { console.log(`::warning::Mitteilung nicht verschickt (${was}): ${e.message}. Der nächste Abruf versucht es wieder.`); return false; } };
    const offen = L.filter(x => !stand.L.some(y => y[0] === x.s && y[1] === x.tag)), vorher = offen.length || stand.an !== kenn ? await angekommen(thema) : [], merke = x => stand.L.push([x.s, x.tag, x.at, +x.p.toFixed(3)]);
    if (stand.an !== kenn && vorher.some(m => m.title === 'AY-Börsenbarometer')) stand.an = kenn;
    if (stand.an !== kenn && await sende({ title: 'AY-Börsenbarometer', message: 'Die Mitteilungen sind eingerichtet. Ab jetzt kommen hier Kaufsignale für deutsche und US-Aktien an.', priority: 3 }, 'Begrüßung')) stand.an = kenn;
    const neu = offen.filter(x => { if (!gemeldet(x, vorher)) return true; merke(x); console.log('Schon verschickt:', x.kz); return false; });
    const tagUS = neu.find(x => x.ex === 'US')?.tag, schon = tagUS ? usHeute(stand, vorher, tagUS) : 0, passt = neu.filter(x => x.ex !== 'US' || (schon < USA.platz && tiefGenug(x))), wahl = auswahl(await meldungen(passt, ordner, jetzt), schon), nicht = neu.filter(x => !wahl.includes(x)).map(x => x.kz), T = texte(wahl, jetzt);
    if (nicht.length) console.log(`Nur auf der Seite, nicht gemeldet: ${nicht.join(', ')} (heute schon ${schon} US-Aktien gemeldet)`);
    for (const { um, ...t } of T) if (await sende(t, um.map(x => x.kz).join(', '))) um.forEach(merke);
    fs.writeFileSync(ordner + '/signale.json', JSON.stringify(stand));
  }
}
