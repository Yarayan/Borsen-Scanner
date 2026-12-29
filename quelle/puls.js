// Auffälligkeiten: identischer Code für die Seite und für den Kursabruf (kurse.mjs).
// 15-Min-Kerze: [Unix-Sek., o, h, l, c, Umsatz]. Verglichen wird immer mit derselben Uhrzeit an den 20 Sitzungen davor.
const Puls = (() => {
  const En = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const LIM = { z: 3, v: 3, live: 4, vorMin: 3, vorSd: 1.5, n: 20, min: 15, ruhe: 3600 }; // Kerze: 3-fache Bewegung und 3-facher Umsatz. Live ohne Umsatz: 4-fach
  const med = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n ? (n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2) : null; };
  const std = a => { const m = a.reduce((p, q) => p + q, 0) / a.length; return Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / (a.length - 1)); };
  const slots = ex => (En.EX[ex].end - En.EX[ex].open) / 15, stellen = (x, n) => x == null || !isFinite(x) ? null : +x.toPrecision(n), rund = x => x == null || !isFinite(x) ? null : Math.round(x * 100) / 100;

  function tage(bars, ex = 'US') { // Handelstag -> Kerzen nach Viertelstunde seit Eröffnung
    const m = new Map(), o = En.EX[ex].open;
    for (const b of bars) {
      const n = En.ny(b[0], ex); if (n.m < o || n.m >= En.dayEnd(n.d, ex)) continue; const k = Math.floor((n.m - o) / 15); let d = m.get(n.d); if (!d) m.set(n.d, d = []);
      const v = d[k]; if (v) { v[2] = Math.max(v[2], b[2]); v[3] = Math.min(v[3], b[3]); v[4] = b[4]; v[5] += b[5] || 0; } else d[k] = [b[0], b[1], b[2], b[3], b[4], b[5] || 0];
    } return m;
  }
  const vor = (b, i) => b && i ? Math.log(b[4] / b[1]) - Math.log(i[4] / i[1]) : null; // Vorsprung vor dem Index in dieser Kerze
  function mass(T, I, D, ex) { // übliche Bewegung, üblicher Umsatz und übliche Spanne der folgenden Stunde je Viertelstunde
    const sd = [], mv = [], sp = []; for (let k = 0; k < slots(ex); k++) {
      const r = [], v = [], s = []; for (const d of D) { const t = T.get(d), x = vor(t[k], I.get(d)?.[k]); if (x != null) r.push(x); if (t[k]?.[5]) v.push(t[k][5]);
        const w = [1, 2, 3, 4].map(j => t[k + j]).filter(Boolean); if (t[k] && w.length) s.push((Math.max(...w.map(b => b[2])) - Math.min(...w.map(b => b[3]))) / t[k][4]); }
      sd.push(r.length >= LIM.min ? std(r) || null : null); mv.push(v.length >= LIM.min ? med(v) : null); sp.push(s.length >= LIM.min ? med(s) : null);
    } return { sd, mv, sp };
  }
  function profil(bars, ixb, ex, heute) { // gilt für den Handelstag „heute“
    const T = tage(bars, ex), I = tage(ixb, ex), D = [...T.keys()].filter(d => d < heute && I.has(d)).sort().slice(-LIM.n); if (D.length < LIM.min) return null;
    const p = mass(T, I, D, ex); return { sd: p.sd.map(x => stellen(x, 3)), mv: p.mv.map(x => stellen(x, 3)), sp: p.sp.map(x => stellen(x, 3)) };
  }
  // Alle abgeschlossenen Kerzen durchgehen. e = Auffälligkeiten mit dem Verlauf danach, q = Umsatz des letzten Tages im Verhältnis, l = letzte Kerze
  function lauf(bars, ixb, ex, bis) {
    const T = tage(bars.filter(b => b[0] + 900 <= bis), ex), I = tage(ixb, ex), D = [...T.keys()].filter(d => I.has(d)).sort(), e = []; let q = [], qd = null, l = null;
    for (let i = LIM.min; i < D.length; i++) {
      const d = D[i], t = T.get(d), ix = I.get(d), M = mass(T, I, D.slice(Math.max(0, i - LIM.n), i), ex), n = Math.floor((En.dayEnd(d, ex) - En.EX[ex].open) / 15); let still = -9; q = []; qd = d;
      for (let k = 0; k < n; k++) {
        const b = t[k], r = vor(b, ix[k]); if (r == null || !M.sd[k]) { q[k] = null; continue; } const z = r / M.sd[k], v = M.mv[k] ? b[5] / M.mv[k] : null, pc = 100 * (b[4] / b[1] - 1); q[k] = rund(v); l = [b[0], rund(pc), rund(pc - 100 * (ix[k][4] / ix[k][1] - 1)), rund(z), rund(v)];
        if (v == null || v < LIM.v || Math.abs(z) < LIM.z || k - still < 4) continue; still = k;
        const an = t[k + 1]?.[1], nach = j => { const m = Math.min(k + j, n - 1), fertig = t[m]; return an && m - k >= 2 && fertig ? rund(100 * (fertig[4] / an - 1)) : null; }; // ab der nächsten Kerze, höchstens bis Börsenschluss
        e.push([...l, nach(4), nach(12), k > n - 4 ? 1 : 0]); // letzter Wert 1: zu spät am Tag für eine Auswertung
      }
      while (q.length < n) q.push(null);
    } return { e, q, qd, l };
  }
  // übliche Bewegung in den 15 Minuten vor Minute m seit Eröffnung (zwei Viertelstunden anteilig)
  function ueblich(sd, m) { const k = Math.min(sd.length - 1, Math.floor(m / 15)), f = (m % 15) / 15, a = sd[k], b = sd[k - 1]; return m < 15 || !b ? a : !a ? b : a * f + b * (1 - f); }
  function tagsd(daily, ix) { // übliche Tagesbewegung gegen den Index in den letzten 20 Handelstagen; ix = Map Datum -> Schluss
    const r = []; for (let i = Math.max(1, daily.length - LIM.n); i < daily.length; i++) { const a = ix.get(daily[i][0]), b = ix.get(daily[i - 1][0]); if (a && b) r.push(Math.log(daily[i][4] / daily[i - 1][4]) - Math.log(a / b)); } return r.length >= LIM.min ? std(r) : null;
  }
  return { LIM, slots, tage, profil, lauf, ueblich, tagsd, med };
})();
if (typeof module !== 'undefined') module.exports = Puls;
