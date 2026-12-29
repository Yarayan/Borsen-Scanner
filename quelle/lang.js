// Langer Rücktest: 34 Aktien mit Stundenkursen seit Mai 2024 und 14 Zusatzaktien mit 15-Minuten-Kursen, kompakt gepackt
const fs = require('fs'), zlib = require('zlib');
const B = 'IONQ APP COIN INTC SMCI ORCL META GOOGL AMZN MSFT AAPL NFLX COHR CRDO'.split(' '), FROM = '2024-05-01', D0 = '2023-07-01';
module.exports = (E, dir, A, t0, tEnd, Z) => { // Z = ausgeloste Aktien (Unterordner z), dann nur diese und QQQ
  const L = f => JSON.parse(fs.readFileSync(`${dir}/${f}.json`)), out = [], v = n => { n = n < 0 ? -2 * n - 1 : 2 * n; while (n > 127) { out.push(n % 128 | 128); n = Math.floor(n / 128); } out.push(n); };
  const day = d => Date.parse(d + 'T00:00Z') / 864e5, series = (rows, key, f) => { // Zeiten und Kurse spaltenweise
    let p = key.base; v(rows.length); for (const r of rows) { const t = key.of(r); if ((t - p) % key.unit) throw Error('Zeitraster'); v((t - p) / key.unit); p = t; }
    const c = [[], [], [], []]; let q = 0; for (const r of rows) { const [o, h, l, k] = r.slice(1, 5).map(x => Math.round(x * f)); c[0].push(o - q); c[1].push(h - Math.max(o, k)); c[2].push(Math.min(o, k) - l); c[3].push(k - o); q = k; } c.flat().forEach(v);
  };
  const h0 = Date.parse(FROM + 'T13:30Z') / 1e3, head = { from: FROM, d0: D0, h0, q0: t0, im: 1, los: Z ? 1 : 0, s: [] }, zuletzt = []; // im = am Ende folgen die Indexkurse je Stunde, dort stören sie eine ältere Seite nicht
  for (const s of Z ? [...Z, 'QQQ', 'SPY'] : [...A, ...B, 'QQQ', 'SPY', 'IWB']) {
    const ix = ['QQQ', 'SPY', 'IWB'].includes(s), z = Z && !ix ? 'z/' : '';
    const m = L(z + s + '_1h').filter(b => { const t = E.ny(b[0]); return t.d >= FROM && b[0] < tEnd && t.m >= 570 && t.m < E.dayEnd(t.d) && (t.m - 570) % 60 === 0; }), hd = E.mergeDaily([], m).filter(x => x[0] <= E.ny(tEnd).d);
    const have = new Map(L(z + s + '_5y').map(b => [E.ny(b[0]).d, b.slice(1, 5)])); for (const x of hd) if (!have.has(x[0])) have.set(x[0], x.slice(1));
    const last = hd.at(-1)[0], d = [...have].filter(([k]) => k >= D0 && k <= last).map(([k, r]) => [k, ...r]).sort((a, b) => a[0] < b[0] ? -1 : 1), f = Math.min(...d.map(x => x[3])) < 60 ? 1000 : 100, x = !ix && (z || B.includes(s)) ? 1 : 0;
    head.s.push([s, f, x]); series(d, { base: day(D0), unit: 1, of: r => day(r[0]) }, f); if (ix) zuletzt.push([m.map(b => [b[0], b[4], b[4], b[4], b[4]]), f]); else series(m, { base: h0, unit: 1800, of: r => r[0] }, f);
    if (x) series(L(z + s + '_15m').filter(b => { const t = E.ny(b[0]); return b[0] >= t0 && b[0] < tEnd && b[0] % 900 === 0 && t.m >= 570 && t.m < E.dayEnd(t.d); }), { base: t0, unit: 900, of: r => r[0] }, f);
  }
  for (const [m, f] of zuletzt) series(m, { base: h0, unit: 1800, of: r => r[0] }, f);
  const H = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4); n.writeUInt32LE(H.length); return zlib.gzipSync(Buffer.concat([n, H, Buffer.from(out)]), { level: 9 });
};
