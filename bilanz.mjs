// Signal-Bilanz und Verkaufs-Hinweise. Merkt sich in bilanz.json jedes Kaufsignal der AY-Regeln und verfolgt es mit denselben Verkaufsregeln wie die Seite:
// Limit, Notfall-Stop, erster Tagesschluss über dem 5-Tage-Schnitt, spätestens der fünfte Handelstag danach. Ist der Verkauf fällig, kommt bei gemeldeten Aktien eine Mitteilung aufs Handy.
// Gerechnet wird, was erreichbar war: Einstieg ist der erste Kurs der Viertelstunde nach der Mitteilung. Steht die Aktie dann schon über der Kaufmarke oder ist der Handel vorbei, zählt das Signal nicht als Kauf.
// Was du wirklich kaufst, weiß der Server nicht. Der Themenname von ntfy ist wie ein Passwort, siehe melden.mjs.
// Aufruf: node bilanz.mjs <Ordner der Seite> <Adresse der bisherigen bilanz.json> <Sicherung der letzten bilanz.json> <Signale dieses Laufs aus melden.mjs>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Engine, lies, nf, sg, geld, tagL, uhr, tagNach, THEMA, angekommen, schicke } from './melden.mjs';
const P = { ...Engine.DEF, ...Engine.AY }, VOR = 35, r4 = x => Math.round(x * 1e4) / 1e4, warte = ms => new Promise(r => setTimeout(r, ms)), exVon = s => s.endsWith('.DE') ? 'DE' : 'US', kz = s => s.replace(/\.DE$/, ''); // VOR = so viele Minuten vor Handelsschluss zählt „kurz vor Schluss“
const sek = (d, min, ex) => { const t = Date.parse(d + 'T12:00Z') / 1e3; return t + (min - Engine.ny(t, ex).m) * 60; }, schluss = (d, ex) => sek(d, Engine.dayEnd(d, ex), ex);
// Eintrag: s Kürzel, n Name, d Tag, t Zeitpunkt des Signals, h = 1 aufs Handy gemeldet, p Kurs, z Limit, o Notfall-Stop, g Kaufmarke, i Index, v [Tag davor, Schluss davor]
// e, te, ie = Einstieg, Zeit, Indexstand. a, ta, ia = Verkauf oder letzter Kurs. b = zuletzt geprüfte Kerze, f = Tag, an dem zum Schluss verkauft werden soll, m = 1 Hinweis erledigt, 'f' Hinweis „heute zum Schluss“ verschickt
// w = '' offen, sonst ziel, stop, schnitt, zeit, teuer (schon über der Kaufmarke), spaet (kein Handel mehr am selben Tag)
export const zu = x => !!x.w, gekauft = x => x.e != null;
export function weiter(x, K, I, jetzt) { // K = { m: Viertelstunden, d: Tageskerzen, at }, I = Indexstand zu einem Zeitpunkt
  const ex = exVon(x.s), nun = Engine.ny(jetzt, ex), fertig = d => d < nun.d || (nun.m >= Engine.dayEnd(d, ex) + 20 && (da.has(d) || K.at >= schluss(d, ex) - 120)), da = new Set(K.d.map(y => y[0])), m = [...K.m].sort((a, b) => a[0] - b[0]);
  const neu = x.v && K.d.find(y => y[0] === x.v[0])?.[4], f = neu / x.v?.[1]; if (neu && Math.abs(f - 1) > .2) { for (const k of ['p', 'z', 'o', 'g', 'e', 'a']) if (x[k] != null) x[k] = r4(x[k] * f); x.v[1] = neu; } // Aktiensplit
  const T = Engine.splitDays(m, ex); if (x.e == null) {
    const b = (T.get(x.d) || []).find(b => b[0] >= x.t); if (!b) { if (fertig(x.d)) x.w = 'spaet'; return x; }
    if (b[1] > x.g || b[1] >= x.z) { x.w = 'teuer'; return x; } x.e = b[1]; x.te = b[0]; x.ie = I(b[0]); x.b = b[0]; }
  const D = Engine.mergeDaily(K.d, m, ex), F = Engine.features(D), ende = tagNach(x.d, 5, ex), aus = (w, a, t) => { Object.assign(x, { w, a: r4(a), ta: t, ia: I(t) }); for (const k of ['b', 'v', 'g', 'f', 's4']) delete x[k]; return x; };
  for (let j = D.findIndex(y => y[0] >= Engine.ny(x.b, ex).d); j >= 0 && j < D.length; j++) {
    const d = D[j][0]; if (!Engine.dayEnd(d, ex)) continue; for (const b of T.get(d) || []) { if (b[0] < x.b) continue; x.b = b[0]; const t = Math.min(b[0] + 900, Math.max(K.at, b[0])); // in derselben Kerze zählt der Stop zuerst, nach einer Kurslücke der Eröffnungskurs
      if (b[3] <= x.o) return aus('stop', Math.min(b[1], x.o), t); if (b[2] >= x.z) return aus('ziel', Math.max(b[1], x.z), t); x.a = b[4]; x.ta = t; }
    if (d <= x.d) continue; const s4 = F[j - 1]?.s4, ueber = s4 != null && F[j].c > s4; if (fertig(d)) { if (ueber || d >= ende || (x.f === d && (!x.h || x.m === 'f'))) return aus(d >= ende && !ueber ? 'zeit' : 'schnitt', F[j].c, schluss(d, ex)); continue; }
    if (d === nun.d && nun.m >= Engine.dayEnd(d, ex) - VOR && nun.m < Engine.dayEnd(d, ex) && x.a != null && (x.a > s4 || d >= ende)) { x.f = d; x.s4 = r4(s4); }
  }
  x.ia = I(x.ta); return x;
}
export const erg = x => 100 * (x.a / x.e - 1); // Ergebnis ohne Kosten in %
// ---------- Kurse ----------
const kurz = n => n.replace(/\s{2,}.*$/, '').replace(/,? (Inc\.?|Incorporated|Corp\.?|Corporation|Ltd\.?|Limited|plc|PLC|N\.V\.|S\.A\.|AG|SE|KGaA|Holdings?|Common Stock)(?=[ ,.]|$)/g, '').replace(/[\s,.&]+$/, '').slice(0, 32);
async function yahoo(sym, iv, range) { let f; for (let i = 0; i < 2; i++) try {
  const a = await fetch(`${process.env.YAHOO || `https://query${1 + i % 2}.finance.yahoo.com`}/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000) }); if (!a.ok) throw new Error('HTTP ' + a.status);
  const j = (await a.json()).chart.result[0], q = j.indicators.quote[0]; return { at: j.meta.regularMarketTime, n: kurz(j.meta.shortName || j.meta.longName || ''), b: j.timestamp.map((t, n) => [t, q.open[n], q.high[n], q.low[n], q.close[n]]).filter(b => b.slice(1).every(v => v > 0)).map(b => b.map(r4)) };
} catch (e) { f = e; await warte(800); } throw f; }
const letzterSchluss = (jetzt, ex) => { let { d, m } = Engine.ny(jetzt, ex), i = 0; while ((!Engine.dayEnd(d, ex) || (i === 0 && m < Engine.dayEnd(d, ex))) && i++ < 15) d = new Date(Date.parse(d + 'T12:00Z') - 864e5).toISOString().slice(0, 10); return schluss(d, ex); };
export async function kerzen(s, ab, ordner, KU, jetzt) { // aus den Dateien der Seite, sonst von Yahoo. ab = Zeitpunkt, ab dem die Viertelstunden gebraucht werden
  const ex = exVon(s), k = kz(s), eigen = KU?.s?.[k]?.x === ex ? KU.s[k] : null, x = eigen || lies(`${ordner}/a/${s}.json`), tag = Engine.ny(ab, ex).d;
  const n = Engine.ny(jetzt, ex), offen = n.m >= Engine.EX[ex].open + 25 && n.m < Engine.dayEnd(n.d, ex), frisch = x && (jetzt - x.at < 3000 || (!offen && x.at >= letzterSchluss(jetzt, ex) - 600));
  if (frisch && x.m?.length && x.d?.length > 20 && Engine.ny(x.m[0][0], ex).d <= tag) return x;
  if (eigen?.o === 'F') return x.m?.length ? x : null; const [M, T] = [await yahoo(s, '15m', '1mo'), await yahoo(s, '1d', '6mo')]; // o = F: Kurse aus Frankfurt, das Kürzel gibt es bei Yahoo so nicht
  return { n: M.n, m: M.b.filter(b => b[0] % 900 === 0), at: M.at, d: T.b.map(b => [Engine.ny(b[0], ex).d, ...b.slice(1)]).filter(b => b[0] < n.d || (b[0] === n.d && n.m >= Engine.EX[ex].end + 30)) };
}
const IC = {}; async function indexStand(k, KU) { // Zeitpunkt -> Stand des Index
  return IC[k] ??= (async () => { let m = KU?.j?.[k]?.m; if (k === 'QQQ' || k === 'SPY') try { m = (await yahoo(k, '15m', '1mo')).b.filter(b => { const z = Engine.ny(b[0], 'US'); return z.m >= Engine.EX.US.open && z.m < Engine.dayEnd(z.d, 'US'); }).map(b => [b[0] + 900, r4(b[4])]); } catch { m = null; } if (!m?.length) return () => null; return t => { const w = m.findLast(y => y[0] <= t + 60); return w && t - w[0] < 5 * 86400 ? w[1] : null; }; })();
}
// ---------- Mitteilungen ----------
const sicher = x => `${x.n}${x.n === kz(x.s) ? '' : ` (${kz(x.s)})`}`, art = (x, heute) => x.w ? x.w : x.f === heute ? 'heute' : '', G = (v, x) => geld(v, { ex: exVon(x.s) });
const wann = (x, jetzt) => { const ex = exVon(x.s), d = Engine.ny(x.ta - 1, 'DE').d; return d === Engine.ny(jetzt, 'DE').d ? `um ${uhr(x.ta)} Uhr` : `am ${tagL(d)}`; }, seit = x => `${sg(100 * (x.a / x.p - 1))} % seit dem Kaufsignal vom ${tagL(x.d)}`;
const grund = (x, jetzt) => ({ ziel: `Verkaufskurs ${G(x.z, x)} ${wann(x, jetzt)} erreicht`, stop: `Notfall-Stop ${G(x.o, x)} ${wann(x, jetzt)} erreicht`, schnitt: `Schluss ${wann(x, jetzt)} bei ${G(x.a, x)} und damit über dem 5-Tage-Schnitt`, zeit: `Fünfter Handelstag nach dem Signal vorbei, Schluss bei ${G(x.a, x)}`,
  heute: x.a > x.s4 ? `Kurz vor Schluss steht der Kurs mit ${G(x.a, x)} über dem 5-Tage-Schnitt von ${G(x.s4, x)}` : `Heute ist der fünfte Handelstag nach dem Signal, Kurs ${G(x.a, x)}` }[x.w || 'heute']);
const rat = x => ({ ziel: 'Hattest du das Limit gesetzt, ist schon verkauft. Sonst jetzt verkaufen.', stop: 'Nach den AY-Regeln jetzt verkaufen und den Verlust begrenzen.', schnitt: 'Nach den AY-Regeln ist der Verkauf fällig.', zeit: 'Nach den AY-Regeln ist der Verkauf fällig.' }[x.w] || `Heute zum Schluss verkaufen, ${exVon(x.s) === 'DE' ? 'Xetra' : 'die Wall Street'} schließt um ${uhr(schluss(x.f, exVon(x.s)))} Uhr.`);
export function hinweise(L, jetzt) { // je Land bis drei Verkäufe einzeln, sonst eine Mitteilung für alle
  return ['DE', 'US'].flatMap(ex => { const A = L.filter(x => exVon(x.s) === ex), fuss = 'Kurs verzögert: vor dem Verkauf prüfen. Gilt nur, wenn du nach dem Signal gekauft hast.'; if (!A.length) return [];
    if (A.length <= 3) return A.map(x => ({ um: [x], title: `Verkaufen: ${sicher(x)}`, message: `${grund(x, jetzt)}.\n${rat(x)}\n${seit(x)}\n${fuss}` }));
    const Z = A.slice(0, 12); return [{ um: A, title: `${A.length} Verkaufs-Hinweise bei ${ex === 'US' ? 'US-Aktien' : 'deutschen Aktien'}`, message: `${Z.map(x => `${x.n}: ${x.w ? '' : 'Heute zum Schluss verkaufen. '}${grund(x, jetzt)}, ${seit(x)}`).join('\n')}${A.length > 12 ? `\nund ${A.length - 12} weitere auf der Seite` : ''}\n${fuss}` }]; });
}
const schonDa = (x, M) => M.some(m => m.message.split('\n').some(z => z.includes(`seit dem Kaufsignal vom ${tagL(x.d)}`) && (m.title === `Verkaufen: ${sicher(x)}` || (/^\d+ Verkaufs-Hinweise /.test(m.title) && z.startsWith(x.n + ': ')))));
export async function melde(S, jetzt, thema) { // verschickt fällige Hinweise und hakt sie ab. Was älter ist als der Handelstag davor, kommt nicht mehr
  const L = []; for (const x of S) { if (!x.h || !x.e || x.m === 1) continue; const ex = exVon(x.s), heute = Engine.ny(jetzt, ex).d, a = art(x, heute); if (!a) continue; if (!x.w) { if (x.m !== 'f' && Engine.ny(jetzt, ex).m < Engine.dayEnd(heute, ex)) L.push(x); continue; }
    if (x.m === 'f' || tagNach(Engine.ny(x.ta - 1, ex).d, 1, ex) < heute) { x.m = 1; continue; } L.push(x); }
  if (!L.length || !THEMA.test(thema)) return 0; const M = await angekommen(thema), ok = x => { x.m = x.w ? 1 : 'f'; }, neu = L.filter(x => { if (!schonDa(x, M)) return true; ok(x); return false; }); let n = 0;
  for (const { um, ...t } of hinweise(neu, jetzt)) try { await schicke(thema, t); um.forEach(ok); n += um.length; console.log('Verkaufs-Hinweis verschickt:', um.map(x => kz(x.s)).join(', ')); } catch (e) { console.log(`::warning::Verkaufs-Hinweis nicht verschickt (${um.map(x => kz(x.s)).join(', ')}): ${e.message}. Der nächste Abruf versucht es wieder.`); } return n;
}
// ---------- Neue Signale ----------
const aus = (x, h, jetzt) => ({ s: x.s, n: x.name, d: x.tag, t: jetzt, h, p: r4(x.p), z: r4(x.ziel), o: r4(x.stop), g: r4(x.bis), i: x.ixk, v: x.vor });
export function aufnehmen(S, N, G, jetzt) { // N = Signale dieses Laufs, G = signale.json. Je Aktie und Tag ein Eintrag, ein zweiter nur, wenn sie erst später zu einem anderen Kurs gemeldet wurde
  const da = (s, d, h) => S.some(x => x.s === s && x.d === d && (h == null || x.h === h)); let n = 0;
  for (const x of N) { const g = G.find(y => y[0] === x.s && y[1] === x.tag), jetztGemeldet = g && g[2] === x.at; if (jetztGemeldet ? da(x.s, x.tag, 1) : da(x.s, x.tag)) continue; if (g && !jetztGemeldet) continue; S.push(aus(x, g ? 1 : 0, jetzt)); n++; } return n;
}
// gemeldete Signale, die in der Bilanz fehlen: beim ersten Lauf oder nach verlorenem Stand. Limit, Stop und Kaufmarke entstehen aus den Tageskerzen neu
export function nachtragen([s, d, t, p], K, name, i) {
  const D = K.d.filter(y => y[0] < d), f = Engine.features(D).at(-1); if (!f || f.n < 21) return null; const a = f.adr / 100; return { s, n: name, d, t, h: 1, p: r4(p), z: r4(p * (1 + P.ziel * a)), o: r4(p * (1 - P.stopAdr * a)), g: r4(Engine.marke(f, P)), i, v: [f.d, f.c] };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ordner, alt, sicherung, signale] = process.argv.slice(2), jetzt = Math.floor((+process.env.JETZT || Date.now()) / 1e3), thema = (process.env.NTFY_THEMA || '').trim(), gut = j => j?.v === 1 && Array.isArray(j.S) ? j : null, start = Date.now();
  let netz = null, code = 0; for (let i = 0; i < 4 && !netz && code !== 404; i++) try { const a = await fetch(`${alt}?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) }); code = a.status; if (a.ok) netz = gut(await a.json()); } catch { await warte(2000 * (i + 1)); }
  const lokal = gut(lies(sicherung)), war = [netz, lokal].filter(Boolean).sort((a, b) => b.t - a.t)[0]; // nach gescheitertem Veröffentlichen ist die Sicherung neuer
  if (!war && code !== 404) { console.log('::error::Die bisherige bilanz.json ist nicht erreichbar und es gibt keine Sicherung. Dieser Lauf endet ohne Veröffentlichen, damit die Bilanz nicht verloren geht.'); process.exit(1); }
  const B = war ? structuredClone(war) : { v: 1, t: 0, ab: '', S: [] }, schreib = j => { const t = JSON.stringify(j); fs.writeFileSync(ordner + '/bilanz.json', t); if (sicherung) { fs.mkdirSync(path.dirname(sicherung), { recursive: true }); fs.writeFileSync(sicherung, t); } };
  setTimeout(() => { console.log('::warning::Die Signal-Bilanz brauchte zu lange und bleibt auf dem alten Stand.'); schreib(war || B); process.exit(0); }, 110000).unref(); // die Kurse sollen trotzdem veröffentlicht werden
  try {
    const KU = lies(ordner + '/kurse.json'), MA = lies(ordner + '/markt.json'), PU = lies(ordner + '/puls.json'), N = lies(signale), GE = (lies(ordner + '/signale.json')?.L || []).filter(Array.isArray), neu = aufnehmen(B.S, N && jetzt - N.t < 1800 ? N.L : [], GE, jetzt);
    const name = (s, K) => MA?.s?.[s]?.[0] || PU?.s?.[s]?.n || MA?.k?.[s]?.[6] || KU?.s?.[kz(s)]?.n || K.n || kz(s), heim = s => { if (exVon(s) === 'US') return KU?.s?.[s]?.ix || Engine.heimUS(s); return KU?.s?.[kz(s)]?.ix || ['DAX', 'MDAX', 'SDAX'].find(k => (MA?.x?.[k] || '').split(' ').includes(kz(s))) || 'MDAX'; };
    const fehlt = GE.filter(y => !B.S.some(x => x.s === y[0] && x.d === y[1] && x.h) && jetzt - y[2] < 7 * 86400), arbeit = new Map(); for (const x of B.S) if (!zu(x)) (arbeit.get(x.s) ?? arbeit.set(x.s, { L: [], N: [] }).get(x.s)).L.push(x); for (const y of fehlt) (arbeit.get(y[0]) ?? arbeit.set(y[0], { L: [], N: [] }).get(y[0])).N.push(y);
    const q = [...arbeit].sort((a, b) => b[1].L.some(x => x.h) - a[1].L.some(x => x.h)); let aussen = 0, offen = 0, nach = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const [s, { L, N }] = q.shift(); if (Date.now() - start > 75000) { offen++; continue; } // Rest beim nächsten Lauf
      try { const K = await kerzen(s, Math.min(...L.map(x => x.b ?? x.t), ...N.map(y => y[2])), ordner, KU, jetzt); if (!K?.m?.length) throw new Error('keine Kerzen'); for (const y of N) { const x = nachtragen(y, K, name(s, K), heim(s)); if (!x) continue; weiter(x, K, await indexStand(x.i, KU), jetzt); if (x.w) x.m = 1; B.S.push(x); nach++; } for (const x of L) weiter(x, K, await indexStand(x.i, KU), jetzt); } catch (e) { aussen++; console.log(`::notice::Signal-Bilanz ${kz(s)}: ${e.message}`); } } }));
    const n = await melde(B.S, jetzt, thema); B.S.sort((a, b) => a.t - b.t || (a.s < b.s ? -1 : 1)); const Z = B.S.filter(zu); if (Z.length > 4000) { const weg = new Set(Z.slice(0, Z.length - 4000)); B.S = B.S.filter(x => !weg.has(x)); } B.t = jetzt; B.ab ||= B.S[0]?.d || Engine.ny(jetzt, 'DE').d; schreib(B);
    const K = B.S.filter(gekauft); console.log(`bilanz.json: ${B.S.length} Signale (${neu} neu, ${nach} nachgetragen), ${B.S.length - Z.length} offen, im Schnitt ${K.length ? sg(K.reduce((a, x) => a + erg(x), 0) / K.length, 2) + ' %' : '–'} vor Kosten, ${n} Verkaufs-Hinweise, ${aussen + offen} ohne neue Kurse, ${Math.round(fs.statSync(ordner + '/bilanz.json').size / 1024)} KB, ${Math.round((Date.now() - start) / 1e3)} s`);
  } catch (e) { console.log('::warning::Signal-Bilanz: ' + e.message); schreib(war || B); }
  process.exit(0);
}
