// Regel-Motor: identischer Code für Live-Scanner und Rücktest.
// Tageskerze: [Datum 'YYYY-MM-DD', o, h, l, c]   15-Min-Kerze: [Unix-Sek., o, h, l, c]
const Engine = (() => {
  const EX = { US: { tz: 'America/New_York', open: 570, end: 960 }, DE: { tz: 'Europe/Berlin', open: 540, end: 1050 } }; // Minuten seit Mitternacht Ortszeit
  for (const k in EX) { EX[k].fmt = new Intl.DateTimeFormat('en-CA', { timeZone: EX[k].tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' }); EX[k].cache = new Map(); EX[k].ends = new Map(); }
  function ny(sec, ex = 'US') { // Datum + Minuten seit Mitternacht am Börsenort, Standard New York
    const E = EX[ex], k = Math.floor(sec / 900); let v = E.cache.get(k);
    if (!v) { const p = {}; for (const x of E.fmt.formatToParts(new Date(k * 9e5))) p[x.type] = x.value; v = { d: `${p.year}-${p.month}-${p.day}`, m: +p.hour * 60 + +p.minute, w: p.weekday }; E.cache.set(k, v); }
    return { d: v.d, w: v.w, m: v.m + Math.floor((sec - k * 900) / 60) };
  }
  // AY-Regeln: gelten für die Seite und für die Mitteilungen aufs Handy (melden.mjs). Tagesspanne, Index und Sturz in %, reihe in Tagen, tief, dreh, stopAdr und ziel in üblichen Tagesspannen
  const AY = { tief: 2.5, ixab: .3, ix5: 1, ixmuss: true, dreh: .2, minAdr: 2, market: false, stopAdr: 3, part: 100, ziel: 1, trail: 0, s5: true, days: 6, maxPos: 10, sturz: 15, reihe: 3 };
  const DEF = { minAdr: 5, stopAdr: 0.5, stopMax: 5, risk: 0.3, maxPos: 25, part: 15, partR: 3, trail: 9, market: true, lastEntry: 930, orMin: 15, stopMode: 'lod', slip: 0.05, loose: false };

  function features(daily) { // je Tag: EMA 9/21/50, ADR20, Tief und Hoch der letzten 50 und 5 Tage, jeweils inkl. dieses Tages; dn, up = Tage in Folge mit tieferem oder höherem Schluss; s4 = Schnitt der letzten 4 Schlüsse
    const k9 = 2 / 10, k21 = 2 / 22, k50 = 2 / 51; let a, b, c, dn = 0, up = 0; const out = [];
    daily.forEach((x, i) => {
      const p = x[4], v = i ? daily[i - 1][4] : p; dn = p < v ? dn + 1 : 0; up = p > v ? up + 1 : 0; a = i ? a + k9 * (p - a) : p; b = i ? b + k21 * (p - b) : p; c = i ? c + k50 * (p - c) : p;
      let s = 0, n = 0; for (let j = Math.max(0, i - 19); j <= i; j++) { s += daily[j][2] / daily[j][3] - 1; n++; }
      let lo = x[3], hi = x[2]; for (let j = Math.max(0, i - 49); j < i; j++) { if (daily[j][3] < lo) lo = daily[j][3]; if (daily[j][2] > hi) hi = daily[j][2]; }
      let l5 = x[3], h5 = x[2], z = 0; for (let j = Math.max(0, i - 4); j < i; j++) { if (daily[j][3] < l5) l5 = daily[j][3]; if (daily[j][2] > h5) h5 = daily[j][2]; } for (let j = Math.max(0, i - 3); j <= i; j++) z += daily[j][4];
      out.push({ d: x[0], c: p, h: x[2], l: x[3], e9: a, e21: b, e50: c, adr: 100 * s / n, n: i + 1, lo50: lo, hi50: hi, lo5: l5, hi5: h5, dn, up, s4: z / Math.min(4, i + 1), s5: (z + (i > 3 ? daily[i - 4][4] : 0)) / Math.min(5, i + 1) });
    });
    return out;
  }
  // Rücksetzer kaufen (AY-Regeln): P.tief übliche Tagesspannen unter dem Hoch der letzten 5 Tage,
  // dazu heftig gefallen: mindestens P.sturz % unter diesem Hoch oder heute den P.reihe-ten Tag in Folge tiefer,
  // erste Erholung vom Tagestief. index = der eigene Index mindestens P.ixab % unter seinem letzten Schluss und P.ix5 % unter dem vor 5 Handelstagen, zählt nur mit P.ixmuss.
  // im, i5 = Index gegen Vortag und gegen den Schluss vor 5 Handelstagen in %. Verkauf per Limit P.ziel Tagesspannen über dem Einstieg
  const unter = (s, x, g) => x != null && s * Math.round(x * 100) <= -Math.round(g * 100);
  // Kurs, ab dem beide Bedingungen zum Rücksetzer erfüllt sind. f = Merkmale des Vortags
  function marke(f, P, s = 1) {
    const ref = s > 0 ? f.hi5 : f.lo5, a = P.tief * f.adr, tief = ref * (1 - s * a / 100); if (!P.sturz || a >= P.sturz) return tief;
    const sturz = ref * (1 - s * P.sturz / 100), n = s > 0 ? f.dn : f.up; if (n < P.reihe - 1) return sturz;
    const knapp = f.c * (1 - s * 1e-4), reihe = s * (tief - knapp) < 0 ? tief : knapp; return s * (reihe - sturz) > 0 ? reihe : sturz; // in Folge gefallen: Es genügt jeder Kurs unter dem letzten Schluss
  }
  function dip(f, bars, side, P, px, im, i5) {
    const s = side, far = b => s > 0 ? b[3] : b[2], live = bars.length > 0, price = px ?? (live ? bars[bars.length - 1][4] : f.c), a = f.adr / 100, index = unter(s, im, P.ixab) && (!P.ix5 || unter(s, i5, P.ix5)), ref = s > 0 ? f.hi5 : f.lo5, lvl = ref * (1 - s * P.tief * a);
    let ext = null; for (const b of bars) ext = ext == null || s * (far(b) - ext) < 0 ? far(b) : ext; if (live && px != null && s * (px - ext) < 0) ext = px;
    const turn = live ? ext * (1 + s * P.dreh * a) : null, stop = live ? price * (1 - s * P.stopAdr * a) : null, sturz = 100 * s * (1 - price / ref), reihe = live && s * (price - f.c) < 0 ? (s > 0 ? f.dn : f.up) + 1 : 0, c = {
      spanne: f.adr >= P.minAdr, fall: live && s * (price - lvl) <= 0, ...(P.sturz ? { heftig: live && (sturz >= P.sturz || reihe >= P.reihe) } : {}), ...(P.ixmuss ? { index } : {}) };
    c.dreh = c.fall && bars.length > 1 && s * (price - turn) >= 0; // erst nach der ersten Kerze und nur, solange der Kurs noch jenseits der Marke steht
    return { c, n: Object.values(c).filter(Boolean).length, signal: Object.values(c).every(Boolean), price, stop, index, width: live ? 100 * P.stopAdr * a : null, maxW: 100 * P.stopAdr * a, orLvl: null, lvl, gilt: marke(f, P, s), sturz, reihe, lname: null, side, live, f, target: live && P.ziel ? price * (1 + s * P.ziel * a) : null, ref, ext, turn, tage: s * (ref - price) / (ref * a) };
  }
  // f = Merkmale des Vortags, bars = heutige 15-Min-Kerzen bis jetzt, side = +1 Long / -1 Short
  function check(f, bars, mkt, side, P, px, rs, im, i5) { // rs = Vorsprung der Aktie vor ihrem Index in 3 Monaten
    if (P.tief) return dip(f, bars, side, P, px, im, i5);
    const s = side, far = b => s > 0 ? b[3] : b[2], near = b => s > 0 ? b[2] : b[3];
    const price = px ?? (bars.length ? bars[bars.length - 1][4] : f.c);
    let ext = null; for (const b of bars) ext = ext == null || s * (far(b) - ext) < 0 ? far(b) : ext;
    const live = bars.length > 0; if (live && px != null && s * (px - ext) < 0) ext = px;
    const orb = live ? bars[0] : null, orLvl = orb ? near(orb) : null, orDone = bars.length > 1;
    const tol = 0.1 * f.adr / 100, prevExt = s > 0 ? f.l : f.h;
    const touched = lvl => (live && s * (ext - lvl * (1 + s * tol)) <= 0) || s * (prevExt - lvl * (1 + s * tol)) <= 0;
    const t21 = touched(f.e21), t9 = touched(f.e9), lvl = t21 ? f.e21 : t9 ? f.e9 : null, lname = t21 ? 'EMA 21' : t9 ? 'EMA 9' : null;
    const tooDeep = live && s * (ext - f.e21) < -f.adr / 100 * f.e21;
    const stop = !live ? null : P.stopMode === 'or' ? far(orb) : ext;
    const width = stop == null ? null : 100 * s * (price - stop) / price, maxW = Math.min(P.stopAdr * f.adr, P.stopMax);
    const mk = !P.market || !mkt ? null : s * (mkt.e9 - mkt.e21) > 0;
    const c = {
      trend: s * (f.e9 - f.e21) > 0 && (f.n < 50 || ((P.loose || s * (f.e21 - f.e50) > 0) && s * (f.c - f.e50) > 0)),
      adr: f.adr >= P.minAdr,
      market: mk == null ? true : mk,
      rs: !P.rs || (rs != null && s * rs > 0),
      pull: lvl != null && !tooDeep,
      reclaim: lvl != null && s * (price - lvl) > 0,
      orb: orDone && s * (price - orLvl) > 0,
      stop: width != null && width > 0.15 && width <= maxW
    };
    const n = Object.values(c).filter(Boolean).length;
    return { c, n, signal: Object.keys(c).every(k => c[k] || P.skip?.includes(k)), price, stop, width, maxW, orLvl, lvl, lname, tooDeep, side, live, f,
      target: stop == null ? null : price + P.partR * (price - stop) };
  }
  // Entwicklung über 60 Handelstage gegen den Index, beide am selben Tag gemessen; jüngere Aktien seit ihrem ersten Tag
  const upTo = (x, d) => { let a = 0, b = x.length - 1, r = -1; while (a <= b) { const m = (a + b) >> 1; if (x[m][0] <= d) { r = m; a = m + 1; } else b = m - 1; } return r; };
  function rel(daily, i, ix) {
    if (!ix?.length || i < 1) return null; const end = ix[ix.length - 1][0]; while (i > 0 && daily[i][0] > end) i--;
    const j = Math.max(0, i - 60), a = upTo(ix, daily[j][0]), b = upTo(ix, daily[i][0]); if (a < 0 || i - j < 10) return null;
    const v = r => r[r.length - 1], own = daily[i][4] / daily[j][4] - 1, idx = v(ix[b]) / v(ix[a]) - 1; return { own, idx, diff: own - idx, d: daily[i][0], from: daily[j][0], young: i < 60 };
  }
  // Börsenkalender New York: Hyperliquid handelt rund um die Uhr, zählen dürfen nur echte Handelstage
  EX.US.hol = new Set(('2025-01-01 2025-01-09 2025-01-20 2025-02-17 2025-04-18 2025-05-26 2025-06-19 2025-07-04 2025-09-01 2025-11-27 2025-12-25 ' +
    '2026-01-01 2026-01-19 2026-02-16 2026-04-03 2026-05-25 2026-06-19 2026-07-03 2026-09-07 2026-11-26 2026-12-25 ' +
    '2027-01-01 2027-01-18 2027-02-15 2027-03-26 2027-05-31 2027-06-18 2027-07-05 2027-09-06 2027-11-25 2027-12-24').split(' '));
  EX.US.half = new Map('2025-07-03 2025-11-28 2025-12-24 2026-11-27 2026-12-24 2027-11-26'.split(' ').map(d => [d, 780]));
  EX.DE.hol = new Set('2026-01-01 2026-04-03 2026-04-06 2026-05-01 2026-12-24 2026-12-25 2026-12-31 2027-01-01 2027-03-26 2027-03-29 2027-12-24 2027-12-31'.split(' '));
  EX.DE.half = new Map([['2026-12-30', 840], ['2027-12-30', 840]]);
  function dayEnd(d, ex = 'US') { const E = EX[ex]; let v = E.ends.get(d); if (v == null) { const w = new Date(d + 'T12:00Z').getUTCDay(); E.ends.set(d, v = w === 0 || w === 6 || E.hol.has(d) ? 0 : E.half.get(d) ?? E.end); } return v; } // Handelsschluss in Minuten, 0 = kein Handel
  function splitDays(bars, ex = 'US') { const m = new Map(); for (const b of bars) { const t = ny(b[0], ex); if (t.m < EX[ex].open || t.m >= dayEnd(t.d, ex)) continue; if (!m.has(t.d)) m.set(t.d, []); m.get(t.d).push(b); } return m; }

  // fehlende Tageskerzen aus den 15-Min-Kerzen bauen (Lücken der Datenquelle, neue Tage)
  function mergeDaily(daily, bars, ex) {
    const m = new Map(daily.map(x => [x[0], x])), last = daily.length ? daily[0][0] : '';
    for (const [d, b] of splitDays(bars, ex)) if (d >= last && !m.has(d)) m.set(d, [d, b[0][1], Math.max(...b.map(x => x[2])), Math.min(...b.map(x => x[3])), b[b.length - 1][4]]);
    return [...m.values()].sort((a, b) => a[0] < b[0] ? -1 : 1);
  }

  const takt = b => { let m = 3600; for (let i = 1; i < b.length; i++) m = Math.min(m, b[i][0] - b[i - 1][0]); return b.length > 1 ? m : 900; }; // Kerzenlänge in Sekunden
  // Gang eines Index: (Tag, Zeitpunkt, n) -> Stand gegen den n-ten Schluss davor in % (n = 1: Vortag), nur mit Kursen, die da schon feststanden. Ohne Zeitpunkt: letzter Stand des Tages
  // enden = [[Ende der Kerze, Schluss], …], schluss = [[Tag, …, Schluss], …], beides aufsteigend
  function gang(enden, schluss, ex = 'US') {
    const T = new Map(), tag = new Map(schluss.map((x, i) => [x[0], i])); for (const e of enden) { const d = ny(e[0] - 1, ex).d; T.has(d) ? T.get(d).push(e) : T.set(d, [e]); }
    return (d, t, n = 1) => { const L = T.get(d); if (!L) return null; let p = t == null ? L[L.length - 1][1] : null; if (t != null) for (const e of L) { if (e[0] > t) break; if (t - e[0] < 3600) p = e[1]; } if (p == null) return null;
      let i = tag.get(d); if (i == null) i = upTo(schluss, d) + 1; const v = schluss[i - n]; return v ? 100 * (p / v[v.length - 1] - 1) : null; };
  }
  // Eine Aktie Kerze für Kerze durchgehen. z = Zustand (offene Position, letzte Kerze, letzter abgeschlossener Tag), damit das
  // Übungsdepot später genau dort weitermacht, wo es aufgehört hat. o.offen = heutiger Tag, dessen Schlusskurs noch nicht feststeht
  function walk(sym, D, s, P, mk, z, out, o = {}) {
    const ex = D.ex || 'US', daily = D.d, F = D.F ??= features(daily), idx = D.idx ??= new Map(daily.map((x, i) => [x[0], i])), days = D.days ??= splitDays(D.m, ex), R = P.rs ? D.R ??= daily.map((_, i) => rel(daily, i, D.ix)?.diff ?? null) : null;
    const late = ex === 'US' ? P.lastEntry : EX[ex].end - 30, far = b => s > 0 ? b[3] : b[2], near = b => s > 0 ? b[2] : b[3], from = o.from || '';
    const close = (px, t, why) => { const p = z.pos, gross = p.side * (px * (1 - p.side * P.slip / 100) - p.entry) / p.R; p.r += p.left * gross; p.exit = px; p.t2 = t; p.why = why; out.push(p); z.pos = null; };
    for (const d of o.luecke ? daily.map(x => x[0]).filter(d => d > (z.day || '') && (days.has(d) || z.pos)) : days.keys()) {
      if (z.day && d <= z.day) continue; const i = idx.get(d); if (i == null || i < 25) continue; const f = F[i - 1], today = F[i]; let bars = days.get(d); if (o.luecke && bars && ny(bars[0][0], ex).m !== EX[ex].open) bars = null;
      if (!bars) { // nur Tageskerze bekannt (lange nicht geöffnet): offene Position damit weiterführen, keine neuen Käufe
        if (d === o.offen) break; if (!z.pos) { z.day = d; continue; } const b = daily[i], p = z.pos, t = o.ende(d); if (d === p.d) { z.day = d; continue; }
        if (s * (far(b) - p.stop) <= 0) { close(s * (b[1] - p.stop) < 0 ? b[1] : p.stop, t, 'Stop'); z.day = d; continue; }
        if (P.part && !p.partDone && s * (near(b) - p.target) >= 0) { teil(d, b); if (P.part === 100) { close(p.target, t, 'Ziel erreicht'); z.day = d; continue; } }
      } else for (let k = 0; k < bars.length; k++) {
        const b = bars[k]; if (z.last && b[0] <= z.last) continue; z.last = b[0]; const pos = z.pos;
        if (pos) {
          if (s * (far(b) - pos.stop) <= 0) { close(s * (b[1] - pos.stop) < 0 ? b[1] : pos.stop, b[0], 'Stop'); continue; }
          if (P.part && !pos.partDone && s * (near(b) - pos.target) >= 0) { teil(d, b); if (P.part === 100) { close(pos.target, b[0] + (bars[1] ? bars[1][0] - bars[0][0] : 900), 'Ziel erreicht'); continue; } }
          const r = s * (near(b) - pos.entry) / pos.R; if (r > pos.mfe) pos.mfe = r;
        } else if (z.ein !== d && d >= from && k >= 1 && ny(b[0], ex).m + 15 <= late) {
          const q = check(f, bars.slice(0, k + 1), mk(d), s, P, undefined, R?.[i - 1], D.im?.(d, b[0] + takt(bars)), P.ix5 ? D.im?.(d, b[0] + takt(bars), 5) : null);
          if (q.signal) { const e = q.price * (1 + s * P.slip / 100), p = z.pos = { sym, side: s, t: b[0] + 900, d, entry: e, stop: q.stop, R: Math.abs(e - q.stop), left: 1, r: 0, mfe: 0, lname: q.lname, width: 100 * Math.abs(e - q.stop) / e }; p.target = P.pct ? e * (1 + s * P.pct / 100) : P.ziel ? e * (1 + s * P.ziel * f.adr / 100) : e + s * P.partR * p.R; p.n = 0; z.ein = d; }
        }
      }
      if (d === o.offen) break; z.day = d; const p = z.pos; if (!p) continue;
      // EMA 9 gilt als Ausstieg, sobald der Kurs einmal jenseits der EMA 9 geschlossen hat; davor (EMA-21-Einstieg) die EMA 21
      const te = bars ? bars[bars.length - 1][0] + 900 : o.ende(d); if (++p.n >= (P.days || Infinity)) { close(today.c, te, P.days === 1 ? 'Tagesschluss' : P.s5 ? `Schluss am ${P.days - 1}. Tag danach` : `Schluss am ${P.days}. Tag`); continue; }
      if (P.s5 && s * (today.c - f.s4) > 0) { close(today.c, te, `Schluss ${s > 0 ? 'über' : 'unter'} 5-Tage-Schnitt`); continue; } // Schluss über dem Schnitt der letzten 5 Schlüsse heißt: über dem Schnitt der 4 davor
      if (s * (today.c - today.e9) >= 0) p.over9 = true;
      const n = P.trail === 50 ? 50 : P.trail === 9 && p.over9 ? 9 : 21, e = n === 50 ? (s > 0 ? f.lo50 : f.hi50) : n === 9 ? today.e9 : today.e21; // 50 = Tief der 50 Tage davor
      if (P.trail && s * (today.c - e) < 0) close(today.c, te, 'Schluss ' + (s > 0 ? 'unter ' : 'über ') + (n === 50 ? '50-Tage-' + (s > 0 ? 'Tief' : 'Hoch') : 'EMA ' + n));
    }
    function teil(d, b) { const p = z.pos; if (P.ziel && s * (b[1] - p.target) > 0) p.target = b[1]; p.partDone = true; p.pd = d; p.pg = P.part / 100 * s * (p.target / p.entry - 1); p.r += P.part / 100 * s * (p.target - p.entry) / p.R; p.left = 1 - P.part / 100; }
    return z;
  }
  const fin = (p, px, P) => { p.r += p.left * p.side * (px * (1 - p.side * P.slip / 100) - p.entry) / p.R; p.exit = px; p.t2 = null; p.why = 'offen'; return p; };
  function backtest(data, mktDaily, from, sides, P) {
    const mf = new Map(features(mktDaily).map((f, i, a) => [a[i + 1]?.d, f])), trades = [];
    for (const sym in data) for (const s of sides) { const z = walk(sym, data[sym], s, P, d => mf.get(d), {}, trades, { from }); if (z.pos) { const d = data[sym].d; trades.push(fin(z.pos, d[d.length - 1][4], P)); } }
    trades.sort((a, b) => a.t - b.t || (a.sym < b.sym ? -1 : 1)); return trades;
  }
  function stats(tr) {
    const w = tr.filter(t => t.r > 0), l = tr.filter(t => t.r <= 0), sum = a => a.reduce((s, t) => s + t.r, 0), tot = sum(tr);
    const top = [...tr].sort((a, b) => b.r - a.r); let eq = 0, pk = 0, dd = 0, run = 0, mx = 0;
    for (const t of tr) { eq += t.r; pk = Math.max(pk, eq); dd = Math.min(dd, eq - pk); run = t.r <= 0 ? run + 1 : 0; mx = Math.max(mx, run); }
    return { n: tr.length, win: w.length, loss: l.length, rate: tr.length ? 100 * w.length / tr.length : 0, total: tot, avg: tr.length ? tot / tr.length : 0, avgW: w.length ? sum(w) / w.length : 0, avgL: l.length ? sum(l) / l.length : 0, best: top[0], ex3: tot - sum(top.slice(0, 3)), dd, streak: mx };
  }
  // Kontowirkung: Risiko je Trade, Obergrenze je Position, kein Kredit; offene Positionen werden täglich zum Schluss bewertet
  function account(tr, data, days, risk, maxPos) {
    const on = new Map(), off = d => d.t2 ? ny(d.t2 - 1).d : '9'; for (const t of tr) on.has(t.d) ? on.get(t.d).push(t) : on.set(t.d, [t]);
    let cash = 1, eq = 1, pk = 1, dd = 0, taken = 0, op = [];
    for (const d of days) {
      const nu = on.get(d) || []; if (!nu.length && !op.length) continue; const ev = nu.map(t => [t.t, 1, t]); for (const t of [...op.map(o => o.t), ...nu]) if (off(t) <= d) ev.push([t.t2, 0, t]); ev.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
      for (const [, buy, t] of ev) {
        if (buy) { const sz = eq * Math.min(risk / t.width, maxPos / 100); if (op.reduce((s, o) => s + o.sz, 0) + sz > eq * 1.0001) continue; taken++; op.push({ t, sz }); }
        else { const i = op.findIndex(o => o.t === t); if (i >= 0) { cash += op[i].sz * t.width / 100 * t.r; op.splice(i, 1); } }
      }
      eq = cash; for (const { t, sz } of op) { const D = data[t.sym], c = D.d[D.idx.get(d)]?.[4] ?? t.entry, part = t.pd && t.pd <= d; eq += sz * ((part ? t.pg : 0) + (part ? t.left : 1) * t.side * (c / t.entry - 1)); }
      pk = Math.max(pk, eq); dd = Math.min(dd, eq / pk - 1);
    }
    for (const { t, sz } of op) cash += sz * t.width / 100 * t.r; return { ret: 100 * (cash - 1), dd: 100 * dd, taken };
  }
  // Meldung zu einem Signal aus einem Eintrag von gruende.json. art: schlecht, neu, keine (geprüft, nichts gefunden) oder offen (nicht geprüft)
  // Eine schlechte geht vor, sonst die neueste der letzten sechs Tage. Eingeordnet nach festen Regeln, deshalb nur als Hinweis
  const UEBEL = /^(Gewinnwarnung|Prognose gesenkt|Analysten (senken|stufen die Aktie herab)|Neue Aktien oder Anleihen|Bericht eines Leerverkäufers|Störung, Rückruf)/;
  function meldung(e, jetzt) {
    if (!Array.isArray(e) || !(jetzt - e[1] < 2 * 86400)) return { art: 'offen' }; const L = (e[3] || []).filter(n => Array.isArray(n) && jetzt - n[0] < 6 * 86400 && n[5] !== 'Branche' && n[5] !== 'Gesamtmarkt' && /^https:/.test(n[3])).sort((a, b) => b[0] - a[0]);
    const x = L.find(n => n[5] && (n[6] < 0 || (UEBEL.test(n[5]) && n[6] <= 0))); return x ? { art: 'schlecht', n: x } : L.length ? { art: 'neu', n: L[0] } : { art: 'keine' };
  }
  // Vergleichsindex der US-Aktien: Mitglieder des Nasdaq 100, Stand 21.12.2026
  const NDX = new Set('AAPL ABNB ADBE ADI ADP ADSK AEP ALAB AMAT AMD AMGN AMZN ANT APP ARM ASML AVGO AXON BKNG BKR CCEP CDNS CEG CMCSA COST CPRT CRWD CSCO CSX CTAS DASH DDOG EXC FANG FAST FER FTNT GEHC GILD GM GOOG GOOGL HLT HON HONA IDXX INTC INTU ISRG KDP KLAC KMB LIN LITE LRCX MAR MDLN MDLZ MELI META MNST MPWR MRNA MRVL MSFT MSTR MU NBIS NFLX NVDA NXPI ORLY PANW PAYX PCAR PDD PEP PLTR PYPL QCOM REGN RKLB ROP ROST SBUX SHOP SNDK SNPS SPCX STX TER TMUS TRI TSLA TTWO TXN VRTX WDAY WDC WMT XEL'.split(' '));
  const R1K = new Set(['IONQ', 'AAOI', 'CRDO', 'CRWV']); // im Russell 1000, aber weder im Nasdaq 100 noch im S&P 500. Alle übrigen US-Aktien: S&P 500 als breiter Markt
  const heimUS = s => R1K.has(s) ? 'IWB' : NDX.has(s) ? 'QQQ' : 'SPY';
  return { NDX, R1K, heimUS, meldung, marke, gang, ny, EX, dayEnd, DEF, AY, features, check, splitDays, mergeDaily, backtest, stats, account, rel, walk };
})();
if (typeof module !== 'undefined') module.exports = Engine;
