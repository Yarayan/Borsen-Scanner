// Sucht in den frisch geholten Dateien nach Kaufsignalen deutscher Aktien (AY-Regeln, wie im Bereich „Jetzt kaufen“ der Seite)
// und schickt sie über ntfy.sh aufs Handy. Verschickt werden nur Aktie, Kurse, Termine und die neueste Meldung zur Aktie aus gruende.json, nichts über den Nutzer.
// Der Themenname ist wie ein Passwort: Er steht nur als Secret NTFY_THEMA in den Einstellungen des Projekts, nie im Code.
// signale.json merkt sich, was schon verschickt wurde: je Aktie und Tag höchstens eine Mitteilung. Scheitert danach das Veröffentlichen,
// fehlt dieser Vermerk. Deshalb fragt das Skript vor dem Verschicken zusätzlich bei ntfy nach, was dort in den letzten zwölf Stunden ankam.
// Aufruf: node melden.mjs <Ordner mit kurse.json, markt.json, termine.json, gruende.json und a/> <Adresse der bisherigen signale.json>
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { gruende } from './nachrichten.mjs';
const Engine = createRequire(import.meta.url)('./quelle/engine.js'), SEITE = 'https://yarayan.github.io/Borsen-Scanner/';
const lies = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }, warte = ms => new Promise(r => setTimeout(r, ms));
const nf = (x, n = 2) => x.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }), sg = (x, n = 1) => (x < 0 ? '−' : '+') + nf(Math.abs(x), n), eur = x => nf(x) + ' €';
const tagL = d => new Date(d + 'T12:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' }), uhr = t => new Date(t * 1e3).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
const tagNach = (d, n) => { for (let i = 0; n && i < 40; i++) { d = new Date(Date.parse(d + 'T12:00Z') + 864e5).toISOString().slice(0, 10); if (Engine.dayEnd(d, 'DE')) n--; } return d; };

// Alle deutschen Aktien, die jetzt ein Kaufsignal haben, die mit der größten Tagesspanne zuerst
export function suche(ordner, jetzt) {
  const K = lies(ordner + '/kurse.json'), M = lies(ordner + '/markt.json'), T = lies(ordner + '/termine.json')?.s || {}, heute = Engine.ny(jetzt, 'DE').d, P = { ...Engine.DEF, ...Engine.AY }, aus = []; if (!K?.j || !M?.s || !Engine.dayEnd(heute, 'DE')) return aus;
  const heim = {}; for (const k of ['DAX', 'MDAX', 'SDAX']) for (const s of (M.x?.[k] || '').split(' ').filter(Boolean)) heim[s] ??= k;
  const index = (k, n) => { const j = K.j[k], C = (K.i?.[k] || []).filter(x => x[0] < heute), v = C[C.length - n]?.at(-1); return j && v && jetzt - j.at < 3000 && Engine.ny(j.at, 'DE').d === heute ? 100 * (j.p / v - 1) : null; }; // Stand gegen den n-ten Schluss davor
  for (const y in M.s) {
    if (M.s[y][1] !== 'DE' || !/^[A-Z0-9]{1,10}\.DE$/.test(y)) continue; const kz = y.slice(0, -3), eigen = K.s?.[kz]?.x === 'DE', x = eigen ? K.s[kz] : lies(`${ordner}/a/${y}.json`); if (!x?.m?.length || !x.d?.length || !(jetzt - x.at < 3000)) continue;
    const m = [...x.m].sort((a, b) => a[0] - b[0]), tage = Engine.splitDays(m, 'DE'), daily = Engine.mergeDaily(x.d, m, 'DE'), F = Engine.features(daily), tag = [...tage.keys()].pop(); if (tag !== heute) continue;
    const i = daily.findIndex(q => q[0] === tag), f = i > 0 ? F[i - 1] : F[F.length - 1]; if (!f || f.n < 21) continue;
    const ix = (eigen && x.ix) || (K.i?.[heim[kz]] ? heim[kz] : 'MDAX'), q = Engine.check(f, tage.get(tag), null, 1, P, undefined, null, index(ix, 1), index(ix, 5)); if (!q.signal) continue;
    const z = T[eigen ? kz : y] || x.z, ende = tagNach(tag, 5); aus.push({ s: y, kz, name: String(M.s[y][0] || x.name || kz), tag, at: x.at, p: q.price, bis: q.gilt, sturz: q.sturz, reihe: q.reihe, ziel: q.target, stop: q.stop, adr: f.adr, ende, ix, im: index(ix, 1), i5: index(ix, 5), zahlen: z?.[0] >= tag && z[0] <= ende ? [z[0], !!z[1]] : null });
  }
  return aus.sort((a, b) => b.adr - a.adr);
}
const zahlen = x => x.zahlen ? `Achtung: Quartalszahlen ${x.zahlen[1] ? 'am' : 'voraussichtlich um den'} ${tagL(x.zahlen[0])}\n` : '';
// Meldungen, die älter als 45 Minuten geprüft sind, für die gefundenen Aktien neu holen. Gelingt das nicht, zählt der letzte Stand
export async function meldungen(L, ordner, jetzt) {
  let G = lies(ordner + '/gruende.json'); const key = x => G?.s?.[x.s] ? x.s : G?.s?.[x.kz] && x.kz === 'TUI1' ? x.kz : x.s, alt = L.filter(x => !(jetzt - (G?.s?.[key(x)]?.[1] || 0) < 2700));
  if (alt.length && !process.env.OHNE_YAHOO) try { G = await gruende(alt.slice(0, 40).map(x => ({ s: key(x), y: x.s, name: x.name, eigen: true })), G, { bis: 15000 }); } catch { console.log('Meldungen ließen sich nicht nachladen.'); }
  for (const x of L) x.neu = Engine.meldung(G?.s?.[key(x)], jetzt); return L;
}
const kurz = (t, n = 150) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t, meldung = x => { const m = x.neu || { art: 'offen' }, n = m.n; return m.art === 'offen' ? '' : !n ? `Keine neue Meldung zum Unternehmen gefunden${x.im == null ? '' : `, der ${x.ix} fällt ${Math.round(x.im * 100) <= -100 * Engine.AY.ixab ? 'mit' : 'nicht mit'}`}.\n` : `${m.art === 'schlecht' ? 'Achtung, womöglich schlechte Nachricht: ' : 'Neueste Meldung: '}${n[5] ? n[5] + ': ' : ''}„${kurz(n[1])}“ (${n[2]}, ${tagL(Engine.ny(n[0], 'DE').d)})\n`; };
const heftig = x => `${nf(x.sturz, 1)} % unter dem 5-Tage-Hoch${x.reihe > 1 ? `, ${x.reihe} Tage in Folge gefallen` : ''}\n`;
const titel = x => `Kaufsignal: ${x.name}${x.name === x.kz ? '' : ` (${x.kz})`}`;
export function texte(L, jetzt) { // bis drei Signale einzeln, sonst eine Mitteilung für alle
  const n = Engine.ny(jetzt, 'DE'), zu = n.m >= Engine.dayEnd(n.d, 'DE') ? ' Xetra hat schon geschlossen.' : ''; if (!L.length) return [];
  if (L.length <= 3) return L.map(x => ({ title: titel(x), ...(x.neu?.n ? { actions: [{ action: 'view', label: 'Meldung öffnen', url: x.neu.n[3] }] } : {}), message: `Kaufen um ${eur(x.p)}, gilt bis ${eur(x.bis)}\nVerkaufen per Limit bei ${eur(x.ziel)} (${sg(100 * (x.ziel / x.p - 1))} %)\nNotfall-Stop ${eur(x.stop)}\nSpätestens verkaufen am ${tagL(x.ende)}\n${zahlen(x)}${meldung(x)}${heftig(x)}${x.im == null || x.i5 == null ? '' : `${x.ix} heute ${sg(x.im)} %, in 5 Tagen ${sg(x.i5)} %\n`}Kurs von ${uhr(x.at)} Uhr, verzögert: vor dem Kauf prüfen.${zu}` }));
  const Z = L.slice(0, 12); return [{ title: `${L.length} Kaufsignale bei deutschen Aktien`, message: `${Z.map(x => `${x.name}: ${eur(x.p)}, Limit ${eur(x.ziel)}, Stop ${eur(x.stop)}${x.zahlen ? ', Zahlen am ' + tagL(x.zahlen[0]) : ''}${x.neu?.art === 'schlecht' ? ', Achtung: ' + x.neu.n[5] : ''}`).join('\n')}${L.length > 12 ? `\nund ${L.length - 12} weitere auf der Seite` : ''}\nSpätestens verkaufen am ${tagL(L[0].ende)} Oben steht die größte Tagesspanne. So viele Käufe an einem Tag sind fast eine einzige Wette.\nKurse von ${uhr(Math.min(...L.map(x => x.at)))} Uhr, verzögert: vor dem Kauf prüfen.${zu}` }];
}
const server = process.env.NTFY_SERVER || 'https://ntfy.sh/';
async function angekommen(thema) { // Mitteilungen der letzten zwölf Stunden. Antwortet ntfy nicht, zählt nur signale.json
  try { const a = await fetch(`${server}${thema}/json?poll=1&since=12h`, { signal: AbortSignal.timeout(15000) }); if (!a.ok) throw 0; return (await a.text()).split('\n').flatMap(z => { try { const m = JSON.parse(z); return m.event === 'message' ? [{ d: Engine.ny(m.time, 'DE').d, title: String(m.title || ''), message: String(m.message || '') }] : []; } catch { return []; } }); }
  catch { console.log('Bereits verschickte Mitteilungen ließen sich nicht abfragen.'); return []; }
}
const gemeldet = (x, M) => M.some(m => m.d === x.tag && (m.title === titel(x) || (/^\d+ Kaufsignale /.test(m.title) && m.message.split('\n').some(z => z.startsWith(x.name + ': ')))));
async function schicke(thema, t) {
  let grund; for (let i = 0; i < 4; i++) {
    try { const a = await fetch(server, { method: 'POST', body: JSON.stringify({ topic: thema, priority: 4, click: SEITE, ...t }), signal: AbortSignal.timeout(15000) }); if (a.ok) return; grund = 'HTTP ' + a.status; if (a.status < 500 && a.status !== 429) break; } catch (e) { grund = e.name; }
    if (i < 3) await warte(3000 * (i + 1));
  } throw new Error(grund);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ordner, alt] = process.argv.slice(2), thema = (process.env.NTFY_THEMA || '').trim(), jetzt = Math.floor((+process.env.JETZT || Date.now()) / 1e3), L = suche(ordner, jetzt); console.log(`Kaufsignale bei deutschen Aktien: ${L.length ? L.map(x => x.kz).join(', ') : 'keine'}`);
  if (!thema) console.log('Kein Secret NTFY_THEMA hinterlegt, es wird nichts verschickt.');
  else if (!/^[\w-]{12,64}$/.test(thema)) console.log('::warning::NTFY_THEMA passt nicht: nötig sind 12 bis 64 Buchstaben, Ziffern, - oder _.');
  else {
    let war, da = false; for (let i = 0; i < 3 && !da; i++) try { const a = await fetch(`${alt}?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) }); if (a.ok) war = await a.json(); da = a.ok || a.status === 404; } catch { await warte(2000); }
    if (!da) { console.log('::warning::Die bisherige signale.json ist nicht erreichbar. Diesmal wird nichts verschickt, damit nichts doppelt kommt.'); process.exit(0); }
    const kenn = createHash('sha256').update(thema).digest('hex').slice(0, 10), stand = { v: 1, t: jetzt, an: war?.v === 1 ? war.an : '', L: (war?.v === 1 && Array.isArray(war.L) ? war.L : []).filter(x => Array.isArray(x) && jetzt - x[2] < 40 * 86400) };
    const sende = async (t, was) => { try { await schicke(thema, t); console.log('Verschickt:', was); return true; } catch (e) { console.log(`::warning::Mitteilung nicht verschickt (${was}): ${e.message}. Der nächste Abruf versucht es wieder.`); return false; } };
    const offen = L.filter(x => !stand.L.some(y => y[0] === x.s && y[1] === x.tag)), vorher = offen.length || stand.an !== kenn ? await angekommen(thema) : [], merke = x => stand.L.push([x.s, x.tag, x.at, +x.p.toFixed(3)]);
    if (stand.an !== kenn && vorher.some(m => m.title === 'AY-Börsenbarometer')) stand.an = kenn;
    if (stand.an !== kenn && await sende({ title: 'AY-Börsenbarometer', message: 'Die Mitteilungen sind eingerichtet. Ab jetzt kommen hier Kaufsignale für deutsche Aktien an.', priority: 3 }, 'Begrüßung')) stand.an = kenn;
    const neu = offen.filter(x => { if (!gemeldet(x, vorher)) return true; merke(x); console.log('Schon verschickt:', x.kz); return false; }), T = texte(await meldungen(neu, ordner, jetzt), jetzt); let i = 0; for (const t of T) { const teil = T.length === neu.length ? [neu[i++]] : neu; if (await sende(t, teil.map(x => x.kz).join(', '))) teil.forEach(merke); }
    fs.writeFileSync(ordner + '/signale.json', JSON.stringify(stand));
  }
}
