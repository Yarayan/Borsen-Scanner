{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const nf = (x, n = 2) => (x ?? 0).toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n }).replace(/^-(?=[0,.]+$)/, '').replace('-', '−');
const sg = (x, n = 1) => (x > 0 ? '+' : '') + nf(x, n), EXC = SNAP.x || {}, exOf = s => EXC[s] || (s.endsWith('.DE') ? 'DE' : 'US'), kz = s => s.replace(/\.DE$/, ''), // Aktien außerhalb der Liste heißen wie bei Yahoo, deutsche also mit .DE
   cur = s => exOf(s) === 'DE' ? '€' : '$', usd = (x, s = S.sel) => nf(x) + ' ' + cur(s), dt = d => d.slice(8) + '.' + d.slice(5, 7) + '.';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMES = { SPCX: 'SpaceX', SNDK: 'SanDisk', MU: 'Micron', WDC: 'Western Digital', STX: 'Seagate', DELL: 'Dell', MRVL: 'Marvell', ARM: 'Arm', GLW: 'Corning', NBIS: 'Nebius', CRWV: 'CoreWeave', NVDA: 'Nvidia', AVGO: 'Broadcom', AAOI: 'Applied Optoelectronics', LITE: 'Lumentum', RKLB: 'Rocket Lab', PLTR: 'Palantir', TSLA: 'Tesla', HOOD: 'Robinhood', COIN: 'Coinbase', MSTR: 'Strategy', AAPL: 'Apple', MSFT: 'Microsoft', META: 'Meta', GOOGL: 'Alphabet', AMZN: 'Amazon', APP: 'AppLovin', INTC: 'Intel', ORCL: 'Oracle', NFLX: 'Netflix', COHR: 'Coherent',
  AMD: 'AMD', ACN: 'Accenture', AMAT: 'Applied Materials', ASML: 'ASML', BABA: 'Alibaba', BB: 'BlackBerry', BE: 'Bloom Energy', CBRS: 'Cerebras', COST: 'Costco', CRCL: 'Circle', CRWD: 'CrowdStrike', CVX: 'Chevron', DKNG: 'DraftKings', EBAY: 'eBay', GEV: 'GE Vernova', GME: 'GameStop', HIMS: 'Hims & Hers', IBM: 'IBM', LLY: 'Eli Lilly', LRCX: 'Lam Research', MELI: 'MercadoLibre', MRNA: 'Moderna', NET: 'Cloudflare', NOK: 'Nokia', NOW: 'ServiceNow', NU: 'Nubank', PANW: 'Palo Alto Networks', QCOM: 'Qualcomm', RBLX: 'Roblox', RDDT: 'Reddit', RIVN: 'Rivian', SMCI: 'Super Micro', SNAP: 'Snap', SNOW: 'Snowflake', TSM: 'TSMC', TTWO: 'Take-Two', WULF: 'TeraWulf', ZM: 'Zoom', SPY: 'S&P 500', QQQ: 'Nasdaq 100', IONQ: 'IonQ', TUI1: 'TUI', ANT: 'Anthropic', CRDO: 'Credo' };
const ALIAS = { google: 'GOOGL', facebook: 'META', microstrategy: 'MSTR', 'space x': 'SPCX', supermicro: 'SMCI', 'eli lilly': 'LLY', lilly: 'LLY', 'taiwan semiconductor': 'TSM', 'western': 'WDC' };
// WKN und ISIN -> Kürzel. Erste Liste: Kürzel und WKN deutscher Aktien, die ISIN ergibt sich daraus (DE000 + WKN + Prüfziffer). Zweite Liste: Kürzel, WKN (- = nicht geprüft), ISIN. Aktien aus aktien.json bringen ihre Nummern mit
const KENN = new Map(), KN1 = '1SXP A3ENQ5 1U1 554550 8TRA TRAT0N ACT0 A41YHG ADN1 A0Z23Q ADS A1EWWW ADV 510300 AFX 531370 AG1 A2LQ88 AIXA A0WMPJ ALV 840400 AMV0 AUM0V1 AOF 510440 BAS BASF11 BAYN BAY001 BC8 515870 BEI 520000 BMW 519000 BNR A1DAHH BOSS A1PHFF BSL 510200 BVB 549309 CBK CBK100 COK 541910 CON 543900 CWC 540390 DB1 581005 DBAN A1TNUT DBK 514000 DEQ 748020 DEZ 630500 DHER A2E4K4 DHL 555200 DMP A2GS5D DOU BEAU1Y DRW3 555063 DTE 555750 DTG DTR0CK DUE 556520 DWS DWS100 EIN A40ESU ELG 567710 ENR ENER6Y EOAN ENAG99 EUZ 565970 EVD 547030 EVK EVNK01 EVT 566480 F3C 756857 FIE 577220 FME 578580 FNTN A0Z2ZZ FPE3 A3E5D6 FRA 577330 FRE 578560 FTK FTG111 G1A 660200 G24 A12DM8 GBF 590900 GFT 580060 GLJ A161N3 GXI A0LD6E HABA A3H233 HAG HAG000 HBH 608340 HDD 731400 HEI 604700 HEN3 604843 HFG A16140 HLE A13SX2 HNR1 840221 HOT 607000 HYQ 549336 IFX 623100 INH 620010 IOS A3E00M IXX 575980 JEN A2NB60 JST JST400 JUN3 621993 KBX KBX100 KGX KGX888 KRN 633500 KSB3 629203 KWS 707400 LEG LEG111 LHA 823212 LPK 645000 LXS 547040 MBB A0ETBQ MBG 710000 MLP 656990 MRK 659990 MTX A0D9PT MUV2 843002 MUX A2NB65 NA9 A3H220 NDA 676650 NDX1 A0D655 NEM 645290 NOEJ A1H8BV OBCK BCK222 OHB 593612 P911 PAG911 PAH3 PAH003 PBB 801900 PCZ 622340 PNE3 A0JBPG PSM PSM777 PUM 696960 R3NK RENK73 RAA 701080 RHM 703000 RWE 703712 S92 A0DJ6J SAP 716460 SAX 749399 SDF KSAG88 SFQ SAFH00 SGL 723530 SHA0 SHA010 SHL SHL100 SIE 723610 SIX2 723132 SMHN A1K023 SPG SPG100 SRT3 716563 STM STAB1L STO3 727413 SY1 SYM999 SZG 620200 SZU 729700 TEG 830350 TKA 750000 TKMS TKMS00 TLX TLX100 TMV A2YN90 TPE 746100 TUI1 TUAG50 UTDI 508903 V1NC VNC001 VBK A0JL9W VH2 A255F1 VNA A1ML7J VOS 766710 VOW3 766403 WAC WACK01 WAF WAF300 WCH WCH888 YSN 727650 ZAL ZAL111'.split(' '),
  KN2 = '1AST.DE A4214T AT100ASTA001 AIR.DE 938914 NL0000235190 AT1.DE A2DW8Z LU1673108939 BFSA.DE A2H5Z1 LU1704650164 GYC.DE A1JXCV LU0775917882 KTN.DE A0X9EJ AT0000A0E9W5 QIA.DE A41HBE NL0015002SN0 RDC.DE A2AR94 NL0012044747 RRTL.DE 861149 LU0061462528 SLYG.DE A2DGX9 BG1100003166 TNIE.DE A3CM2W LU2333563281 AAOI - US03823U1025 AAPL 865985 US0378331005 ACN - IE00B4BNMY34 AMAT - US0382221051 AMD 863186 US0079031078 AMZN 906866 US0231351067 APP - US03831W1080 ARM - US0420682058 ASML - USN070592100 AVGO A2JG9Z US11135F1012 BABA A117ME US01609W1027 BE - US0937121079 BMNR - US09175A2069 BX - US09260D1072 COHR - US19247G1076 COIN A2QP7J US19260Q1076 COST - US22160K1051 CRCL - US1725731079 CRWD - US22788C1053 CRWV - US21873S1087 CVX - US1667641005 DELL - US24703L2025 DKNG - US26142V1052 EBAY - US2786421030 GEV - US36828A1016 GLW - US2193501051 GME - US36467W1099 GOOGL A14Y6F US02079K3059 HIMS - US4330001060 HOOD - US7707001027 IBM - US4592001014 INTC - US4581401001 IONQ - US46222L1089 IREN - AU0000185993 LITE - US55024U1097 LLY - US5324571083 LRCX - US5128073062 MELI - US58733R1023 META A1JWVX US30303M1027 MRNA - US60770K1079 MRVL - US5738741041 MSFT 870747 US5949181045 MSTR 722713 US5949724083 MU 869020 US5951121038 NBIS - NL0009805522 NET - US18915M1071 NFLX 552484 US64110L1061 NOK - US6549022043 NOW - US81762P1021 NU - KYG6683N1034 NVDA 918422 US67066G1040 ORCL - US68389X1054 PANW - US6974351057 PLTR A2QA4J US69608A1088 QCOM - US7475251036 RBLX - US7710491033 RDDT - US75734B1008 RIVN - US76954A1034 RKLB - US7731211089 SMCI - US86800U3023 SNDK - US80004C2008 SNOW - US8334451098 STX - IE00BKVD2N49 TSLA A1CX3T US88160R1014 TTWO - US8740541094 TWST - US90184D1000 U - US91332U1016 UMC - US9108734057 USAR - US91733P1075 WDC - US9581021055 WULF - US88080T1043 ZM - US98980L1017'.split(' ');
for (let i = 0; i < KN1.length; i += 2) KENN.set(KN1[i + 1], KN1[i] + '.DE'); for (let i = 0; i < KN2.length; i += 3) for (const n of KN2.slice(i + 1, i + 3)) if (n !== '-') KENN.set(n, KN2[i]);
const nummer = t => { const u = t.toUpperCase().replace(/^\s*(WKN|ISIN)\b/, '').replace(/[^A-Z0-9]/g, ''); return /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(u) ? { art: 'ISIN', n: u, ok: isinOk(u), s: KENN.get(u) || (u.startsWith('DE000') && isinOk(u) ? KENN.get(u.slice(5, 11)) : '') || '' } : /^(?=.*\d)[A-Z0-9]{6}$/.test(u) ? { art: 'WKN', n: u, ok: true, s: KENN.get(u) || '' } : null; }; // sieht die Eingabe wie eine Kennnummer aus?
const isinOk = u => { let s = 0; [...[...u].map(c => parseInt(c, 36)).join('')].reverse().forEach((c, i) => { const n = +c * (i % 2 ? 2 : 1); s += n > 9 ? n - 9 : n; }); return s % 10 === 0; };
const nm = s => NAMES[s] && NAMES[s].toUpperCase() !== kz(s) ? NAMES[s] : ''; // Name nur zeigen, wenn er mehr sagt als das Kürzel

// ---------- Datensatz auspacken ----------
const dec = (s, f = 100) => { const a = s.split(',').map(Number), o = []; let p = 0; for (let i = 0; i < a.length; i += 4) { const op = p + a[i], c = op + a[i + 3]; o.push([op / f, (Math.max(op, c) + a[i + 1]) / f, (Math.min(op, c) - a[i + 2]) / f, c / f]); p = c; } return o; };
const times = []; SNAP.t.split(',').reduce((p, x) => { const t = p + x * 900; times.push(t); return t; }, SNAP.t0);
const BASE = {};
for (const s in SNAP.s) { const x = SNAP.s[s], dd = x.dd.split(' ').map(d => `20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`); BASE[s] = { d: dec(x.d).map((r, i) => [dd[i], ...r]), m: dec(x.m).map((r, i) => [times[i], ...r]) }; }
for (const s in SNAP.e) { const x = SNAP.e[s], dd = x.dd.split(' ').map(d => `20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`), tt = []; x.t.split(',').reduce((p, q) => { const t = p + q * 900; tt.push(t); return t; }, x.t0); BASE[s] = { d: dec(x.d, 1000).map((r, i) => [dd[i], ...r]), m: dec(x.m, 1000).map((r, i) => [tt[i], ...r]) }; }
// ---------- Welcher Index gehört zu welcher Aktie ----------
const IXN = { QQQ: 'Nasdaq 100', SPY: 'S&P 500', IWB: 'Russell 1000', MDAX: 'MDAX', DAX: 'DAX', SDAX: 'SDAX', TECDAX: 'TecDAX', HSI: 'Hang Seng' }, HLI = { QQQ: 'XYZ100', SPY: 'SP500' }; // die ersten beiden kommen live
const vonMarkt = s => s.endsWith('.DE'), zk = s => S.watch.includes(kz(s)) ? s : kz(s); // Kurse und Kerzen aus der Marktdatei, auch wenn die Aktie in der eigenen Liste steht. zk = Anzeige, mit .DE nur, wenn das Kürzel sonst doppelt wäre
let heim = {}; // deutsche Aktie -> DAX, MDAX oder SDAX, aus der Marktdatei
const idxOf = s => FILE?.s[s]?.ix || (exOf(s) === 'DE' ? (FILE?.i?.[heim[kz(s)]] ? heim[kz(s)] : 'MDAX') : Engine.heimUS(s));
const IXS = {}; for (const k in SNAP.ix) { let p = 0; const dd = SNAP.ix[k].dd.split(' '); IXS[k] = SNAP.ix[k].c.split(',').map((v, i) => [`20${dd[i].slice(0, 2)}-${dd[i].slice(2, 4)}-${dd[i].slice(4)}`, (p += +v) / 100]); }
const idxDays = k => HLI[k] ? calc(k)?.daily || BASE[k].d : FILE?.i?.[k] || IXS[k];
const BTS = Object.keys(SNAP.s).filter(s => s !== 'QQQ'), MINE = ['IONQ', 'TUI1', 'NVDA', 'ANT'], STOCKS = [...MINE], endNy = Engine.ny(times[times.length - 1] + 900), asofDE = endNy.d.split('-').reverse().join('.') + (endNy.m < 960 ? `, ${endNy.m / 60 | 0}:${String(endNy.m % 60).padStart(2, 0)} Uhr New York` : '');

// ---------- Zustand ----------
const KEY = 'luk-scanner-1'; let S = { watch: STOCKS, mine: MINE, ixa: ['DAX'], ixs: 'k', side: 1, prof: 'ay', sel: 'NVDA', mode: '3M', acct: 10000, risk: 0.3, alarm: false, key: '' };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
Object.assign(EXC, S.boerse); // damit eine eigene Aktie aus der Projektdatei schon vor dem Laden als deutsche gilt
let avail, FILE = null; // Kürzel, die Hyperliquid gerade führt
function resolve(t) { // Kürzel oder Firmenname -> Kürzel
  const u = t.trim().replace(/^\$/, '').toUpperCase().replace(/[^A-Z0-9.]/g, ''), l = t.trim().toLowerCase(); if (!u) return ''; for (const k in HLI) if (HLI[k] === u) return k;
  for (const k in FILE?.s) if (FILE.s[k].n?.toUpperCase() === t.trim().toUpperCase()) return k; // zuerst die Namen aus der Projektdatei: BYD ist dort der Autobauer, in den USA das Kürzel von Boyd Gaming
  if (BASE[u] || NAMES[u] || avail?.has(cn(u))) return u; const z = nummer(t); if (z?.s) return z.s; if (ALIAS[l]) return ALIAS[l];
  const e = Object.entries(NAMES), hit = e.find(([, n]) => n.toLowerCase() === l) || (l.length > 2 && e.find(([, n]) => n.toLowerCase().startsWith(l))); return hit ? hit[0] : u;
}
S.watch = Array.isArray(S.watch) && S.watch.length ? [...new Set(S.watch.map(w => resolve(String(w))).filter(Boolean))] : STOCKS;
if (!(S.v >= 3)) { // gespeicherte Liste aus einer früheren Fassung: die vier Wunschaktien einmalig nach vorn, selbst hinzugefügte dahinter
  const own = [...(S.mine === MINE || !Array.isArray(S.mine) ? [] : S.mine), ...S.watch.filter(s => !STOCKS.includes(s))].filter(s => S.watch.includes(s));
  S.mine = [...new Set([...MINE, ...own])]; S.watch = [...new Set([...S.mine, ...S.watch])]; S.v = 3;
}
if (S.v < 4) { S.prof = 'ay'; S.v = 4; } // AY-Regeln sind jetzt voreingestellt; danach gilt wieder die eigene Wahl
if (S.v < 5) { const own = (Array.isArray(S.mine) ? S.mine : MINE).filter(s => S.watch.includes(s)); S.watch = own.length ? own : [...MINE]; S.mine = [...S.watch]; S.v = 5; delete S.hide; } // statt der früheren Vorschläge stehen die Tabellen der deutschen Indizes unter den eigenen Aktien
if (!Array.isArray(S.ixa)) S.ixa = ['DAX']; if (!['k', 'r', 'n'].includes(S.ixs)) S.ixs = 'k';
S.mine = (Array.isArray(S.mine) ? S.mine : MINE).filter(s => S.watch.includes(s));
{ // eigene Preisalarme: { Kürzel: [{ p Kurs, r -1 fällt auf | 1 steigt auf, t ab wann geprüft wird, b und x laufende Kerze beim Setzen, e erreicht um, g gesehen }] }
  const P = {}, n = Date.now() / 1e3, gut = a => a && typeof a.p === 'number' && a.p > 0 && isFinite(a.p) && Math.abs(a.r) === 1 && a.t > 0 && !(a.e && n - a.e > 14 * 86400); // erreichte verschwinden nach zwei Wochen
  for (const s in S.preis && typeof S.preis === 'object' ? S.preis : {}) if (/^[A-Z0-9][A-Z0-9.-]{0,11}$/.test(s) && Array.isArray(S.preis[s])) { const L = S.preis[s].filter(gut).slice(0, 10); if (L.length) P[s] = L; } S.preis = P;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const PROF = { post: { minAdr: 0, market: false, loose: true }, luk: { minAdr: 5, market: true, loose: false }, ay: Engine.AY }; if (!PROF[S.prof]) S.prof = 'ay';
const PN = { post: 'Luk-Regeln', luk: 'Strenger', ay: 'AY-Regeln' };
const params = () => ({ ...Engine.DEF, ...PROF[S.prof], risk: S.risk });
const st = {}; // je Aktie: {d, m:Map, px, src, err}
const mk = s => st[s] ??= { d: BASE[s] ? BASE[s].d : [], m: new Map((BASE[s] ? BASE[s].m.slice(-26 * 6) : []).map(b => [b[0], b])), px: null, src: BASE[s] ? 'snap' : 'load', ver: 0 };

// ---------- Börsenzeiten New York ----------
function sess(now = Date.now(), ex = 'US') {
  const o = Engine.EX[ex].open, N = ex === 'DE' ? 'Xetra' : 'Wall Street';
  const day = t => { const n = Engine.ny(t / 1e3, ex), e = Engine.dayEnd(n.d, ex); return { ...n, open: e > 0, end: e }; };
  const n = day(now), left = m => m >= 60 ? `${m / 60 | 0} Std. ${m % 60} Min.` : `${m} Min.`;
  if (n.open && n.m >= o && n.m < n.end) return { open: true, d: n.d, m: n.m, txt: `${N} offen, schließt in ${left(n.end - n.m)}` };
  let t = now, k = n; for (let i = 0; i < 12 * 24 && !(k.open && k.m < o && (k.d !== n.d || n.m < o)); i++) { t += 36e5; k = day(t); }
  const at = new Date(t + (o - k.m) * 6e4);
  return { open: false, d: n.d, m: n.m, txt: N + ' geschlossen, öffnet ' + at.toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' Uhr' };
}

// ---------- Auswertung einer Aktie ----------
function calc(s) {
  const x = st[s]; if (!x) return null;
  if (!x.c || x.c.ver !== x.ver) {
    const bars = [...x.m.values()].sort((a, b) => a[0] - b[0]), days = Engine.splitDays(bars, exOf(s)), daily = Engine.mergeDaily(x.d, bars, exOf(s)), F = Engine.features(daily);
    const last = [...days.keys()].pop(), i = daily.findIndex(q => q[0] === last);
    x.c = { ver: x.ver, bars, days, daily, F, last, today: last ? days.get(last) : [], f: i > 0 ? F[i - 1] : F[F.length - 1] };
  }
  return x.c;
}
const mkF = {}; function market(d, k) { let F; if (k) { const T = idxDays(k); if (!T?.length) return null; if (mkF[k]?.T !== T) mkF[k] = { T, F: Engine.features(T.map(x => [x[0], x[1], x[1], x[1], x[1]])) }; F = mkF[k].F; } else F = calc('QQQ')?.F; if (!F) return null; let r = null; for (const f of F) if (f.d < d) r = f; return r; }
// ---------- Der eigene Index im Tagesverlauf (AY-Regeln: Markt gibt nach) ----------
const ixEx = k => /DAX$|^HSI$/.test(k) ? 'DE' : 'US', ixG = {};
function ixGang(k) { // Nasdaq 100 und S&P 500 live, die übrigen aus der Kursdatei
  const h = HLI[k] && calc(k), key = h ? 'h' + st[k].ver : 'f' + (FILE?.t || 0); if (ixG[k]?.key === key) return ixG[k].f;
  const f = h ? Engine.gang(h.bars.map(b => [b[0] + 900, b[4]]), h.daily) : FILE?.j?.[k] ? Engine.gang(FILE.j[k].m, idxDays(k), ixEx(k)) : () => null; ixG[k] = { key, f }; return f;
}
const ixBis = k => HLI[k] ? (st[k]?.src === 'live' ? Infinity : 0) : FILE?.j?.[k]?.m.at(-1)?.[0] || 0; // so weit reichen die Indexkurse
function ixStand(k, d, live, n = 1) { // Index gegen den n-ten Schluss davor in % (1 = Vortag): während der Sitzung jetzt, sonst zum Schluss von Tag d
  const T = idxDays(k), v = x => x[x.length - 1]; if (!T?.length) return null; let i = T.length; while (i && T[i - 1][0] >= d) i--; const vor = T[i - n], am = T[i]; if (!vor) return null;
  if (!live) return am?.[0] === d ? 100 * (v(am) / v(vor) - 1) : ixGang(k)(d, null, n);
  if (HLI[k]) { const x = st[k]; return x?.src === 'live' && x.px && calc(k).last === d ? 100 * (x.px / v(vor) - 1) : null; }
  const j = FILE?.j?.[k]; return j && Date.now() / 1e3 - j.at < 3000 && Engine.ny(j.at, ixEx(k)).d === d ? 100 * (j.p / v(vor) - 1) : null;
}
function judge(s, side = S.side) {
  const c = calc(s), x = st[s]; if (!c || !c.f || c.f.n < 21) return null;
  const P = params(), now = sess(Date.now(), exOf(s)), live = now.open && c.last === now.d && x.src !== 'snap' && (x.src !== 'file' || Date.now() / 1e3 - x.at < 3000), px = live && x.px ? x.px : undefined, m = market(c.last, exOf(s) === 'DE' && idxOf(s)), rel = Engine.rel(c.daily, c.F.indexOf(c.f), idxDays(idxOf(s))), im = P.ixab ? ixStand(idxOf(s), c.last, live) : null, i5 = P.ix5 ? ixStand(idxOf(s), c.last, live, 5) : null, q = Engine.check(c.f, c.today, m, side, P, px, rel?.diff, im, i5);
  return { ...q, liveNow: live, day: c.last, m, P, rel, im, i5, info: { rs: !!rel && side * rel.diff > 0, trend: side * (c.f.e9 - c.f.e21) > 0, adr: c.f.adr >= 5, market: m ? side * (m.e9 - m.e21) > 0 : null } };
}
// Kaufmarke der AY-Regeln: in der laufenden Sitzung die von heute, sonst schon die für die nächste. fJ = Merkmale des letzten abgeschlossenen Tages
const fJ = s => { const c = calc(s), z = sess(Date.now(), exOf(s)); return !c?.F.length ? null : z.open && c.last === z.d ? c.f : c.F[c.F.length - 1]; };
const fehlt = (m, L = S.side > 0) => m.da ? 'erreicht' : Math.abs(m.weg) < .05 ? 'fast erreicht' : `muss noch ${nf(Math.abs(m.weg), 1)}\u00a0% ${L ? 'fallen' : 'steigen'}`; // Abstand zur Kaufmarke in Worten
function marke(s, side = S.side) { const f = fJ(s), px = pxOf(s); if (!f) return null; const v = Engine.marke(f, PROF.ay, side); return { v, weg: px ? 100 * (v / px - 1) : null, da: px ? side * (px - v) <= 0 : false, s4: f.s4 }; }
const tagNach = (d, n, ex) => { for (let i = 0; n && i < 40; i++) { d = tagPlus(d, 1); if (Engine.dayEnd(d, ex)) n--; } return d; }; // n-ter Handelstag nach d
function menge(q) { const R = Math.abs(q.price - q.stop), r = S.acct * S.risk / 100 / R, cap = S.acct * q.P.maxPos / 100 / q.price; return { n: Math.floor(Math.min(r, cap)), geld: Math.min(r, cap) * q.price, R, voll: cap < r }; } // Stückzahl nach Risiko, höchstens maxPos % des Kontos
function kaufText(s, q) { // ein Kaufsignal in einem Satz, für Hinweise und Mitteilungen
  const L = q.side > 0, V = L ? 'verkaufen' : 'zurückkaufen'; if (S.prof !== 'ay') return `${L ? 'Einstieg' : 'Leerverkauf'} ${usd(q.price, s)}, Stop ${usd(q.stop, s)}, 15 % ${V} bei ${usd(q.target, s)}`;
  return `${L ? 'Kaufsignal, kaufen' : 'Signal, leerverkaufen'} um ${usd(q.price, s)}, ${V} per Limit bei ${usd(q.target, s)}, Notfall-Stop ${usd(q.stop, s)}, spätestens ${V} am ${tagL(tagNach(q.day, 5, exOf(s)))}`;
}
function explain(s, q) {
  const L = q.side > 0, f = q.f, up = L ? 'über' : 'unter', ext = L ? 'Tief' : 'Hoch', N = need(), wait = q.live && !(q.orLvl != null && calc(s).today.length > 1);
  const I = {
    spanne: [q.c.spanne, 'Schwankt genug', `Tagesspanne im Schnitt ${nf(f.adr, Math.abs(f.adr - PROF.ay.minAdr) < .05 ? 2 : 1)} %, nötig ab ${PROF.ay.minAdr} %`],
    heftig: [q.c.heftig, L ? 'Heftig gefallen' : 'Heftig gestiegen', `${nf(Math.max(0, q.sturz), 1)} % ${L ? 'unter dem 5-Tage-Hoch' : 'über dem 5-Tage-Tief'}, nötig ${PROF.ay.sturz} %. Oder ${PROF.ay.reihe} Tage in Folge ${L ? 'gefallen' : 'gestiegen'}, ${q.reihe ? `bisher ${q.reihe}` : `heute ist der Kurs nicht ${L ? 'tiefer' : 'höher'}`}`],
    index: [q.im == null || q.i5 == null ? undefined : q.c.index, L ? 'Markt gibt nach' : 'Markt steigt', q.im == null || q.i5 == null ? `Keine aktuellen Kurse für ${IXN[idxOf(s)]}` : `${IXN[idxOf(s)]} ${q.liveNow ? 'jetzt' : 'am ' + dt(q.day)} ${sg(q.im, 2)} % gegen den Vortag, nötig ${L ? '−' : '+'}${nf(PROF.ay.ixab, 2)} %. In 5 Handelstagen ${sg(q.i5, 2)} %, nötig ${L ? '−' : '+'}${nf(PROF.ay.ix5, 2)} %, jeweils oder ${L ? 'tiefer' : 'höher'}`],
    dreh: [q.c.heftig && calc(s).today.length < 2 ? undefined : q.c.dreh, L ? 'Gegenbewegung beginnt' : 'Dreht wieder nach unten', !q.c.heftig ? `Erst prüfbar, wenn die Aktie heftig ${L ? 'gefallen' : 'gestiegen'} ist` : calc(s).today.length < 2 ? 'Erste Viertelstunde läuft noch' : `${L ? 'Tagestief' : 'Tageshoch'} ${usd(q.ext)}, nötig ${L ? 'ab' : 'unter'} ${usd(q.turn)}, Kurs ${usd(q.price)}`],
    trend: [q.c.trend, L ? 'Aktie ist stark' : 'Aktie ist schwach', `EMA 9 bei ${usd(f.e9)}, EMA 21 bei ${usd(f.e21)}${f.n < 50 ? '' : `, EMA 50 bei ${usd(f.e50)}`}`],
    pull: [q.c.pull, L ? 'Rücksetzer an den Durchschnitt' : 'Erholung an den Durchschnitt', q.lname ? (q.tooDeep ? (L ? 'Zu weit unter die EMA 21 gefallen' : 'Zu weit über die EMA 21 gestiegen') : `${q.lname} (${usd(q.lvl)}) wurde heute oder am Vortag berührt`) : `Weder EMA 9 noch EMA 21 berührt`],
    reclaim: [q.lvl != null && q.c.reclaim, L ? 'Zurückerobert' : 'Abgeprallt', q.lvl != null ? `Kurs ${usd(q.price)} ${q.c.reclaim ? up : (L ? 'unter' : 'über')} ${usd(q.lvl)}` : (L ? 'Erst nach einem Rücksetzer prüfbar' : 'Erst nach einer Erholung prüfbar')],
    orb: [wait ? undefined : q.c.orb, L ? 'Über dem Hoch der ersten 15 Minuten' : 'Unter dem Tief der ersten 15 Minuten', q.orLvl == null ? 'Noch keine Sitzung geladen' : wait ? 'Erste Viertelstunde läuft noch' : `Marke ${usd(q.orLvl)}, Kurs ${usd(q.price)}`],
    stop: [q.c.stop, 'Stop nah genug', q.stop == null ? 'Noch kein Stop bestimmbar' : `${ext} ${usd(q.stop)}, Abstand ${nf(Math.max(0, q.width), 1)} %, erlaubt ${nf(q.maxW, 1)} %`],
    adr: [q.info.adr, 'Aktie bewegt sich genug', `Tagesspanne im Schnitt ${nf(f.adr, 1)} %, Richtwert ab 5 %`],
    rs: [q.info.rs, L ? 'Stärker als ihr Index' : 'Schwächer als ihr Index', q.rel ? `${q.rel.young ? `Seit ${dt(q.rel.from)}` : 'In 3 Monaten'} ${sg(100 * q.rel.own)} %, ${IXN[idxOf(s)]} ${sg(100 * q.rel.idx)} %${q.rel.young ? ', noch keine 3 Monate an der Börse' : ''}${q.rel.d < f.d ? `, Stand ${dt(q.rel.d)}` : ''}` : 'Zu wenig Kurshistorie für den Vergleich'],
    market: [!!q.info.market, 'Markt zieht mit', q.m ? `${exOf(s) === 'DE' ? IXN[idxOf(s)] : 'Nasdaq 100'}: EMA 9 ${q.m.e9 > q.m.e21 ? 'über' : 'unter'} EMA 21` : 'Keine Marktdaten']
  };
  return [...N.map(k => [...I[k], I[k][0]]), ...Object.keys(I).filter(k => !N.includes(k) && (S.prof === 'ay' ? ['rs'] : ['adr', 'rs', 'market']).includes(k)).map(k => [null, I[k][1], I[k][2], I[k][0]])]; // erst was zählt, dann nur zur Information
}

// ---------- Kopf und Liste ----------
let conn = 'wait', lastTick = 0;
function head() {
  const z = sess(Date.now(), exOf(S.sel)); $('sess').textContent = z.txt;
  $('dot').className = 'dot' + (conn === 'live' ? ' on' : '');
  $('feed').textContent = conn === 'live' ? 'Live, ' + new Date(lastTick || Date.now()).toLocaleTimeString('de-DE') + ' Uhr' : conn === 'poll' ? 'Kurse alle 10 Sekunden' : conn === 'off' ? 'Keine Verbindung, Stand ' + asofDE : 'Verbinde …';
}
function sprung(s) { // zur Eröffnung heute mindestens eine übliche Tagesspanne (und 2 %) über dem letzten Schluss: { g Sprung in %, n in Tagesspannen }
  const c = calc(s), z = sess(Date.now(), exOf(s)); if (S.side < 0 || !z.open || !c?.f || c.last !== z.d || !c.today.length || Engine.ny(c.today[0][0], exOf(s)).m !== Engine.EX[exOf(s)].open || st[s].src === 'snap') return null;
  const g = 100 * (c.today[0][1] / c.f.c - 1), n = g / c.f.adr; return n >= 1 && g >= 2 ? { g, n } : null;
}
const need = () => S.prof === 'ay' ? ['spanne', 'heftig', 'index', 'dreh'] : S.prof === 'luk' ? ['trend', 'pull', 'reclaim', 'orb', 'stop', 'adr', 'market'] : ['trend', 'pull', 'reclaim', 'orb', 'stop'];
const cnt = q => need(q).filter(k => q.c[k]).length;
const pxOf = (s, q) => st[s].px ?? calc(s)?.F.at(-1)?.c ?? q?.price; // ohne Livekurs der Schlusskurs
function chg(s, q) { const c = calc(s); if (!c || !c.F.length) return null; const x = st[s], i = c.F.findIndex(f => f.d === c.last), z = sess(Date.now(), exOf(s)), ref = z.open && c.last === z.d ? c.F[i - 1] : c.F[c.F.length - 1]; const p = x.px ?? c.F[c.F.length - 1].c, r = x.px ? ref : c.F[c.F.length - 2]; return r ? 100 * (p / r.c - 1) : null; }
let order = [];
const row = s => `<button class="row" data-s="${esc(s)}"><span><b>${esc(zk(s))}</b> <span class="pz" hidden></span><span class="chg nm"></span></span><span class="px"><span class="p"></span></span><span class="dots"></span><span class="chip"></span></button>`;
// Eigene Aktien immer oben, alle anderen darunter; in beiden Gruppen die mit den meisten erfüllten Kriterien zuerst, bei Gleichstand wie eingegeben
function rank() {
  const v = Object.fromEntries(S.watch.map(s => { const q = judge(s); return [s, q ? (q.signal ? 100 + q.f.adr / 100 : 0) + cnt(q) : -1]; })), by = l => l.sort((a, b) => v[b] - v[a]);
  return [by(S.mine.filter(s => S.watch.includes(s))), by(S.watch.filter(s => !S.mine.includes(s)))];
}
function sortList() {
  const [mine, rest] = rank(), foc = document.activeElement?.closest?.('#list .row')?.dataset.s; order = [...mine, ...rest];
  $('list').innerHTML = mine.map(row).join('') + rest.map(row).join('');
  $('ln').textContent = 'Deine Aktien'; $('rs').hidden = S.watch.length === STOCKS.length && STOCKS.every(s => S.watch.includes(s)) && S.mine.join() === MINE.join(); $('cu').textContent = cur(S.sel); rows(); ixUi();
  if (foc) [...$('list').querySelectorAll('.row')].find(r => r.dataset.s === foc)?.focus({ preventScroll: true });
}
function rows() {
  for (const el of $('list').querySelectorAll('.row')) {
    const s = el.dataset.s, x = st[s], q = judge(s), n = q && need(q), k = q && cnt(q);
    el.setAttribute('aria-current', s === S.sel); const N = el.querySelector('.nm'), z = asof(s), za = zahlen(s), nt = [sprung(s) && 'Kurssprung', nm(s), z, za?.warn && za.kurz].filter(Boolean).join(' · '); if (N.textContent !== nt) N.textContent = nt;
    const p = pxOf(s, q), ch = chg(s, q), t = p ? nf(p) : '…', pe = el.querySelector('.p');
    if (pe.dataset.t !== t) { pe.innerHTML = `${t} <span class="chg">${ch == null ? '' : sg(ch) + ' %'}</span>`; if (pe.dataset.t && !calm) { pe.classList.remove('fl'); void pe.offsetWidth; pe.classList.add('fl'); } pe.dataset.t = t; }
    const A = el.querySelector('.pz'), an = pulsAktiv(s), at = an ? pfeil(an.z) : ''; if (A.textContent !== at) { A.textContent = at; A.hidden = !an; A.className = 'pz' + (an?.z > 0 ? ' g' : ''); A.title = an ? 'Anomalie' : ''; A.setAttribute('aria-label', an ? `auffällig ${an.z > 0 ? 'nach oben' : 'nach unten'}` : ''); }
    const D = el.querySelector('.dots'), key = q ? n.map(c => +!!q.c[c]).join('') : 'x';
    if (D.dataset.k !== key) { if (q && D.children.length - 1 === n.length) n.forEach((c, i) => D.children[i].className = q.c[c] ? 'y' : ''), D.lastChild.textContent = `${k} von ${n.length}`; else D.innerHTML = q ? n.map(c => `<i class="${q.c[c] ? 'y' : ''}"></i>`).join('') + `<span>${k} von ${n.length}</span>` : `<span>${x.err ? esc(x.err) : 'lädt …'}</span>`; D.dataset.k = key; }
    const C = el.querySelector('.chip'), mk = q && S.prof === 'ay' && !q.signal && q.c.spanne ? marke(s) : null, lab = !q ? '' : q.signal ? (q.liveNow ? (q.side > 0 ? 'Kaufsignal' : 'Signal') : 'Signal ' + dt(q.day)) : mk ? (vorwarnung(q) ? 'Vorwarnung' : mk.da ? (q.liveNow && k === n.length - 1 ? 'Fast' : 'Marke erreicht') : mk.weg == null ? 'Kein Einstieg' : `Marke ${sg(mk.weg)} %`) : S.prof !== 'ay' && k === n.length - 1 ? 'Fast' : 'Kein Einstieg';
    if (C.textContent !== lab) { C.textContent = lab; C.className = 'chip' + (q?.signal ? ' sig' : /^(Marke|Fast|Vorw)/.test(lab) ? ' mk' : ''); C.hidden = !lab; }
  }
}

// ---------- Live-Chart für deutsche Aktien ----------
// TradingView zeigt Kurse der Börse gettex in Echtzeit, gibt sie aber nicht an die Seite weiter: nur zum Ansehen.
// Als fremder Rahmen statt als Skript eingebunden, damit TradingView nicht an den gespeicherten Datenschlüssel kommt.
function tv(s) {
  const el = $('tv'), z = exOf(s) === 'DE' && navigator.onLine ? s : ''; if ((el.dataset.s || '') === z) return;
  el.dataset.s = z; el.hidden = !z; if (!z) { el.innerHTML = ''; return; }
  const o = { autosize: true, symbol: 'GETTEX:' + kz(z), interval: '15', timezone: 'Europe/Berlin', theme: 'dark', style: '1', backgroundColor: getComputedStyle($('det')).backgroundColor, gridColor: 'rgba(255, 255, 255, 0.08)', hide_top_toolbar: true, hide_volume: true, allow_symbol_change: false, save_image: false };
  const rahmen = `<iframe title="Live-Chart ${esc(nm(z) || z)}" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" src="https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=de_DE#${esc(encodeURIComponent(JSON.stringify(o)))}"></iframe>`;
  el.innerHTML = `<div class="tvf">Live-Chart lädt …</div><p>Live von der Börse gettex, nur zum Ansehen. Kriterien und Alarme rechnen mit den verzögerten ${platz(z)} darunter. Chart von <a href="https://de.tradingview.com/" target="_blank" rel="noopener nofollow">TradingView</a>.</p>`;
  const f = el.firstChild; setTimeout(() => { if (f.isConnected) f.innerHTML = rahmen; }, 900); // erst laden, wenn die Seite zur Aktie gescrollt ist
}
// ---------- Detail ----------
function detail(anim) {
  const s = S.sel, x = st[s], q = judge(s), c = calc(s); if (!x) return; tv(s); pulsUi(); grundUi();
  detKnopf(s); $('dn').textContent = kz(s) + (nm(s) ? ' · ' + nm(s) : ''); const p = pxOf(s, q), ch = chg(s, q);
  $('dp').textContent = p ? usd(p) : '…'; $('dc').textContent = ch == null ? '' : sg(ch) + ' % zum letzten Schluss';
  if (!q) { $('vt').textContent = x.err || 'Kurse werden geladen'; $('vs').textContent = c && c.F.length ? 'Zu kurze Kurshistorie für die Durchschnitte.' : ''; zahlenUi(s); sprungUi(s); paUi(); $('ck').innerHTML = $('plan').innerHTML = $('cq').innerHTML = $('cq').dataset.h = ''; $('ck').dataset.h = ''; draw(anim); fakten(s); return; }
  const N = need(), cq = `<span class="dots" aria-hidden="true">${N.map(k => `<i class="${q.c[k] ? 'y' : ''}"></i>`).join('')}</span><b>${cnt(q)} von ${N.length} Kriterien erfüllt</b><span class="mut">${PN[S.prof]}</span>`; if ($('cq').dataset.h !== cq) { $('cq').innerHTML = cq; $('cq').dataset.h = cq; }
  const E = explain(s, q), miss = E.filter(e => e[0] === false).map(e => e[1]), open = E.some(e => e[0] === undefined);
  $('vt').textContent = vorwarnung(q) ? `Vorwarnung: Nur ${q.side > 0 ? 'die Gegenbewegung' : 'die Drehung nach unten'} fehlt noch` : (q.signal && q.liveNow ? (q.side > 0 ? 'Kaufsignal: ' : 'Signal: ') : '') + (S.prof === 'ay' ? 'Die AY-Regeln würden ' : 'Die Regel würde ') + (q.signal ? 'einsteigen' : 'nicht einsteigen');
  $('vs').textContent = (q.liveNow ? (x.src === 'file' && fhFrisch(x) ? `Kurs live, Kerzen von ${uhr(x.at)} Uhr. ` : x.src === 'file' ? `Kurs von ${asof(s)} Uhr, verzögert. ` : 'Stand jetzt. ') : x.src === 'snap' && asof(s) ? `Kein Livekurs für diese Aktie. Stand vom ${dt(q.day)} ` : `Stand der Sitzung vom ${dt(q.day)} `) + (q.signal ? 'Alle Kriterien sind erfüllt.' : miss.length ? 'Es fehlt: ' + miss.join(', ') + '.' : open ? 'Die erste Viertelstunde läuft noch.' : '') + (q.f.n < 50 && S.prof !== 'ay' ? ` Erst ${q.f.n} Handelstage Kurshistorie, die Durchschnitte sind noch unsicher.` : '');
  const h = E.map(([ok, t, d, soft], i) => { const sub = ok === null && E[i - 1][0] !== null ? `<li class="sub">Nur zur Information, zählt bei „${PN[S.prof]}“ nicht</li>` : ''; const y = ok ?? (ok === null ? soft : undefined); return sub + `<li><span class="ic ${ok ? 'y' : ok === false ? '' : 'o'}" aria-label="${y === undefined ? 'offen' : y ? 'erfüllt' : 'nicht erfüllt'}">${y === undefined ? '…' : y ? '✓' : '×'}</span><span>${esc(t)}<small>${esc(d)}</small></span></li>`; }).join('');
  if ($('ck').dataset.h !== h) { $('ck').innerHTML = h; $('ck').dataset.h = h; }
  zahlenUi(s); sprungUi(s); plan(q); paUi(); draw(anim); fakten(s);
}
function sprungUi(s) { const x = sprung(s), e = $('spr'), t = x ? `<b>Achtung, Kurssprung:</b> Die Aktie hat heute ${sg(x.g)}\u00a0% höher eröffnet, das sind ${nf(x.n, 1)} übliche Tagesspannen. Käufe zur Eröffnung verloren an solchen Tagen im Test bis zum Schluss im Schnitt rund 0,5\u00a0%. Warte lieber einen Rücksetzer ab.` : ''; e.hidden = !x; if (e.dataset.h !== t) { e.innerHTML = t; e.dataset.h = t; } }
function plan(q) {
  const L = q.side > 0, ay = S.prof === 'ay', V = L ? 'verkaufen' : 'zurückkaufen', un = L ? 'unter' : 'über', M = ay ? marke(S.sel) : null;
  const raus = M && `${L ? 'Verkauft' : 'Zurückgekauft'} wird per Limit eine Tagesspanne (${nf(q.f.adr, 1)} %) ${L ? 'über' : 'unter'} dem Einstieg. Klappt das nicht, dann beim ersten Tagesschluss ${L ? 'über' : 'unter'} dem 5-Tage-Schnitt, spätestens zum Schluss des 5. Handelstags danach.`;
  if (!q.signal) { $('plan').innerHTML = ay ? `<div><span>${q.liveNow ? (L ? 'Kaufmarke heute' : 'Marke heute') : L ? 'Nächste Kaufmarke' : 'Nächste Marke'}</span><b>${usd(M.v)}</b></div><div><span>Bis zur ${L ? 'Kaufmarke' : 'Marke'}</span><b>${M.weg == null ? '–' : fehlt(M, L)}</b></div><p>Einstieg erst, wenn alle vier Kriterien erfüllt sind. Dann stehen hier Verkaufskurs, Stop und Stückzahl. ${raus}</p>` : `<p>Einstieg, Stop und Stückzahl erscheinen hier, sobald alle Kriterien erfüllt sind. Danach gilt: 15 % ${V}, wenn der Gewinn dreimal so groß ist wie der Abstand zum Stop (3 R), den Rest beim ersten Tagesschluss ${un} der EMA 9.</p>`; return; }
  const { n, R, voll, geld } = menge(q);
  $('plan').innerHTML = `<div><span>${L ? 'Einstieg' : 'Leerverkauf'}</span><b>${usd(q.price)}</b></div>${ay ? `<div><span>${L ? 'Verkauf' : 'Rückkauf'} per Limit</span><b>${usd(q.target)}</b></div>` : ''}<div><span>${ay ? 'Notfall-Stop' : 'Stop'}</span><b>${usd(q.stop)}</b></div>${ay ? '' : `<div><span>15 % ${V} bei 3 R</span><b>${usd(q.target)}</b></div>`}<div><span>Stückzahl</span><b>${nf(n, 0)}</b></div><p>${n ? `Position ${nf(n * q.price, 0)} ${cur(S.sel)}, Verlust am Stop etwa ${nf(n * R, 0)} ${cur(S.sel)}.${voll ? ` Begrenzt auf ${q.P.maxPos} % des Kontos.` : ''}` : `Bei ${nf(S.risk, 1)}\u00a0% Risiko sind höchstens ${nf(geld, 0)}\u00a0${cur(S.sel)} Einsatz drin, das ist weniger als eine Aktie.`} ${ay ? `Der Verkaufskurs liegt eine Tagesspanne (${nf(q.f.adr, 1)} %) ${L ? 'über' : 'unter'} dem Einstieg. Wird er nicht erreicht, alles ${V} beim ersten Tagesschluss ${L ? 'über' : 'unter'} dem 5-Tage-Schnitt, derzeit ${usd(M.s4)}, spätestens zum Schluss am ${tagL(tagNach(q.day, 5, exOf(S.sel)))} ${L ? 'Trage den Kauf ins Tagebuch ein, dann erinnert dich die Seite an den Verkauf.' : ''}` : `Den Rest hält die Regel bis zum ersten Tagesschluss ${un} der EMA 9.`}</p>`;
}

// ---------- Kerzenchart ----------
// Zeiträume: [0 Viertelstunden | 1 Tage | 2 Wochen, Länge in Tagen oder Monaten, Name]
const ZR = { '1T': [0, 0, 'am letzten Handelstag'], '1W': [0, 7, 'in einer Woche'], '1M': [1, 1, 'in einem Monat'], '3M': [1, 3, 'in 3 Monaten'], '6M': [1, 6, 'in 6 Monaten'], '1J': [1, 12, 'in einem Jahr'], '5J': [2, 60, 'in 5 Jahren'] };
if (!ZR[S.mode]) S.mode = S.mode === 'm' ? '1T' : '3M';
const dtJ = d => dt(d) + d.slice(0, 4), tagPlus = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), montag = d => tagPlus(d, -(new Date(d + 'T12:00Z').getUTCDay() + 6) % 7);
const monatMinus = (d, n) => { const [y, m, t] = d.split('-').map(Number), z = new Date(Date.UTC(y, m - 1 - n, 1)), l = new Date(Date.UTC(z.getUTCFullYear(), z.getUTCMonth() + 1, 0)).getUTCDate(); z.setUTCDate(Math.min(t, l)); return z.toISOString().slice(0, 10); };
// Langer Verlauf und Unternehmensdaten: l/<Kürzel>.json vom Server, sonst Hyperliquid oder Twelve Data. d = Tage, w = Wochen davor, u = Umsatz, b = [Aktienzahl, Gewinn je Aktie, Branche]
const LG = {};
async function langHolen(s) {
  const a = LG[s] ??= {}, t = FILE?.t ? Math.floor(FILE.t / 21600) : 0; if (a.lauf || (a.t === t && (a.d || Date.now() - a.um < 600000))) return; a.lauf = true; a.um = Date.now();
  try {
    let j = null; if (!(avail?.has(cn(s)) && PU && !PU.s[s] && !gast(s))) try { const r = await fetch(`${WEB ? '' : 'https://yarayan.github.io/Borsen-Scanner/'}l/${s}.json?${t}`, { cache: 'no-cache' }); if (r.ok) j = await r.json(); } catch {} // gleiches Kürzel, anderes Papier: dann nur Hyperliquid
    const p = pxOf(s); if (j?.v === 1 && j.d?.length && (!p || Math.abs(j.d[j.d.length - 1][4] / p - 1) < .45)) Object.assign(a, { d: j.d, w: j.w || [], u: j.u, b: j.b });
    else if (avail?.has(cn(s))) { const d = (await candles(s, '1d', Date.now() - 1830 * DAY)).map(b => [new Date(b[0] * 1e3).toISOString().slice(0, 10), ...b.slice(1)]).filter(b => Engine.dayEnd(b[0]) && b[0] < Engine.ny(Date.now() / 1e3).d); if (d.length) Object.assign(a, { d: d.slice(-265), w: wochen(d.slice(0, -265)) }); }
    else if (S.key && exOf(s) === 'US') { const r = await (await fetch(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(s)}&interval=1week&outputsize=262&apikey=${encodeURIComponent(S.key)}`)).json(), D = calc(s)?.daily || []; if (r.status === 'ok' && D.length) Object.assign(a, { d: D.slice(), w: r.values.reverse().map(v => [montag(v.datetime.slice(0, 10)), +v.open, +v.high, +v.low, +v.close]).filter(b => b[0] < montag(D[0][0])) }); }
  } catch {} finally { a.t = t; a.lauf = false; if (s === S.sel) detail(); }
}
const wochen = D => { const W = new Map(); for (const [d, o, h, l, c] of D) { const k = montag(d), v = W.get(k); if (v) { v[2] = Math.max(v[2], h); v[3] = Math.min(v[3], l); v[4] = c; } else W.set(k, [k, o, h, l, c]); } return [...W.values()]; };
function tageAlle(s) { const D = calc(s)?.daily || [], L = LG[s]?.d; if (!L) return D; const e = L[L.length - 1][0]; return D.length && D[0][0] < L[0][0] && D[D.length - 1][0] >= e ? D : [...L, ...D.filter(b => b[0] > e)]; }
function reihe(s, z) { // Kerzen des Zeitraums, Kurs davor und, falls die Aktie jünger ist, ihr erster Tag
  const c = calc(s), [art, n] = ZR[z]; if (!c) return null; const q = judge(s), px = q?.liveNow ? st[s].px : null; let rows, ref = null;
  if (!art) { const K = [...c.days.keys()], e = K[K.length - 1]; if (!e) return null; const T = n ? K.filter(d => d > tagPlus(e, -n)) : [e]; rows = T.flatMap(d => c.days.get(d).map((b, i) => ({ t: b[0], o: b[1], h: b[2], l: b[3], c: b[4], d, first: !i }))); const D = tageAlle(s), g = D[D.length - 1]; ref = D.filter(b => b[0] < T[0]).pop()?.[4] ?? null; if (g?.[0] === e && !px) rows[rows.length - 1].c = g[4]; }
  else { const D = tageAlle(s); if (!D.length) return null; const ab = monatMinus(D[D.length - 1][0], n), F = new Map(c.F.map(f => [f.d, f])); let R = D; if (art === 2) { const m = montag(D[0][0]), W = (LG[s]?.w || []).filter(b => b[0] < m); R = [...W, ...wochen(D)]; }
    ref = R.filter(b => b[0] <= ab).pop()?.[4] ?? null; rows = R.filter(b => b[0] > ab).map(b => ({ t: b[0], o: b[1], h: b[2], l: b[3], c: b[4], f: art === 1 ? F.get(b[0]) : null })); }
  if (!rows.length) return null; if (px) { const k = rows[rows.length - 1]; k.c = px; k.h = Math.max(k.h, px); k.l = Math.min(k.l, px); }
  const l = rows[rows.length - 1].c, a = ref ?? rows[0].o; return { rows, art, ref: a, seit: ref != null ? null : art === 2 && !LG[s]?.w?.length ? tageAlle(s)[0][0] : rows[0].t, p: 100 * (l / a - 1), hi: Math.max(...rows.map(r => r.h)), lo: Math.min(...rows.map(r => r.l)), q };
}
let scale = null;
function tbMarken(s, rows, art) { // Käufe und Verkäufe aus dem Handelstagebuch: Kerze -> { K: [Text], V: [Text], i }
  const M = new Map(), k = eigKey(s), T = TB.t.filter(t => t.s === s || t.s === k), w = cur(s), tag = r => art ? r.t : r.d;
  const setze1 = (d, kurs, t, typ) => { let e = null; for (const r of rows) { if (tag(r) > d) break; e = tag(r); } if (e == null) return; let I = rows.map((r, i) => i).filter(i => tag(rows[i]) === e), i = I[I.length - 1];
    if (!art && e === d) { const p = um(kurs, t.w, w); i = p == null ? I[0] : I.find(i => rows[i].l <= p && rows[i].h >= p) ?? I.reduce((a, b) => Math.abs(rows[b].c - p) < Math.abs(rows[a].c - p) ? b : a); } // die Uhrzeit steht nicht im Tagebuch: erste Kerze, in der dieser Kurs gehandelt wurde
    const m = M.get(rows[i]) || { K: [], V: [], i }; m[typ].push(`Dein ${typ === 'K' ? 'Kauf' : 'Verkauf'} am ${dl(d)}: ${stk(t.n)} Stück zu ${nf(kurs)}\u00a0${esc(t.w)}`); M.set(rows[i], m); };
  for (const t of T) { setze1(t.d, t.k, t, 'K'); if (t.vd) setze1(t.vd, t.vk, t, 'V'); } return M;
}
function kaufSchnitt(s) { // mittlerer Kaufkurs der offenen Einträge in der Währung der Aktie
  const k = eigKey(s); let n = 0, g = 0; for (const t of TB.t) if (!t.vd && (t.s === s || t.s === k)) { const p = um(t.k, t.w, cur(s)); if (p == null) return null; n += t.n; g += t.n * p; } return n ? g / n : null;
}
function draw(anim) {
  const s = S.sel, z = S.mode, svg = $('ch'), W = svg.clientWidth, H = svg.clientHeight; langHolen(s); if (!W) return; const Q = reihe(s, z), zs = $('zs'); if (!Q) { svg.innerHTML = ''; zs.textContent = ''; scale = null; return; }
  const { rows, art, q } = Q, daily = art === 1, laedt = LG[s]?.lauf && Q.seit && art, tag = d => typeof d === 'number' ? uhr(d) + ' Uhr' : dtJ(d);
  const zt = laedt ? 'Der Verlauf wird geladen …' : `<b>${Q.p > 0 ? '▲' : Q.p < 0 ? '▼' : ''} ${sg(Q.p)}\u00a0%</b> ${Q.seit && art ? `seit ${dtJ(Q.seit)}, länger reichen die Kurse nicht zurück.` : z === '1T' ? (q?.liveNow ? 'heute.' : 'am ' + dt(rows[0].d)) : ZR[z][2] + '.'} Hoch ${usd(Q.hi)}, Tief ${usd(Q.lo)}`; if (zs.innerHTML !== zt) zs.innerHTML = zt; svg.setAttribute('aria-label', `Kurs von ${kz(s)}, ${zs.textContent}`);
  const ay = S.prof === 'ay', lv = [], R = 92, B = 26, N = z === '1T' ? Math.max(rows.length, Math.ceil((Engine.dayEnd(rows[0].d, exOf(s)) - Engine.EX[exOf(s)].open) / 15)) : rows.length, br = (W - R) / N, linie = br < 3.4, regeln = q && z !== '1J' && z !== '5J';
  if (regeln) { if (ay) { lv.push([q.side > 0 ? 'Kaufmarke' : 'Marke', daily ? marke(s).v : q.gilt, '#b4c1e0', 1]); if (!daily) lv.push(['5 Tage', q.f.s4, '#fff', 0]); } else if (!daily) lv.push(['EMA 9', q.f.e9, '#fff', 0], ['EMA 21', q.f.e21, 'var(--e21)', 0]);
    if (q.orLvl != null && z === '1T') lv.push([q.side > 0 ? '15-Min-Hoch' : '15-Min-Tief', q.orLvl, '#b4c1e0', 1]); if (q.stop != null && (q.signal || !daily)) lv.push(['Stop', q.stop, '#b4c1e0', 1]); }
  { const k = kaufSchnitt(s); if (k) lv.push(['Kauf', k, '#fff', 1]); const T = TB.t.filter(t => !t.vd && !t.b && tbK(t) === eigKey(s)).at(-1), V = T && tbLage(T), v = V && um(V.ziel, T.w, cur(s)); if (v) lv.push(['Verkauf', v, '#fff', 1]); for (const a of S.preis[eigKey(s)] || []) if (!a.e) lv.push(['Alarm', a.p, '#ffc93c', 1]); }
  let lo = Q.lo, hi = Q.hi; if (linie) { lo = Math.min(...rows.map(r => r.c)); hi = Math.max(...rows.map(r => r.c)); } const span = hi - lo || hi * .01; for (const l of lv) if (l[1] > lo - span * .6 && l[1] < hi + span * .6) { lo = Math.min(lo, l[1]); hi = Math.max(hi, l[1]); }
  const ln = !daily || !regeln || linie ? [] : (ay ? [['5 Tage', 's5', '#fff']] : [['EMA 21', 'e21', 'var(--e21)'], ['EMA 9', 'e9', '#fff']]).filter(([, k]) => rows[rows.length - 1].f && (!ay || rows.every(r => !r.f || (r.f[k] > lo - span * .6 && r.f[k] < hi + span * .6))));
  for (const r of rows) for (const [, k] of ln) if (r.f) { lo = Math.min(lo, r.f[k]); hi = Math.max(hi, r.f[k]); }
  const pad = (hi - lo || hi * .01) * .05; lo -= pad; hi += pad;
  const x = i => (i + .5) * br, y = v => 6 + (hi - v) / (hi - lo) * (H - B - 6), cw = Math.max(2, Math.min(13, br * .66));
  const step = [.005, .01, .02, .05, .1, .2, .25, .5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(k => (hi - lo) / k <= 5) || 2000; let g = '', gt = '';
  for (let v = Math.ceil(lo / step) * step; v < hi; v += step) g += `<line x1="0" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(255,255,255,.12)"/>`, y(v) > 16 && (gt += `<text x="4" y="${y(v) - 4}" fill="#b4c1e0" font-size="12" stroke="var(--navy2)" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${nf(v, step < 1 ? 2 : 0)}</text>`);
  const pfad = (k, L) => { let d = '', an = false; L.forEach((r, i) => { const v = k(r); if (v == null) { an = false; return; } d += `${an ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; an = true; }); return d; }, farbe = Q.p >= 0 ? 'var(--up)' : 'var(--down)', last = rows[rows.length - 1];
  const cs = linie ? `<path d="${pfad(r => r.c, rows)}L${x(rows.length - 1).toFixed(1)} ${H - B}L${x(0).toFixed(1)} ${H - B}Z" fill="${farbe}" opacity=".14"/><path d="${pfad(r => r.c, rows)}" fill="none" stroke="${farbe}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x(rows.length - 1)}" cy="${y(last.c)}" r="4" fill="${farbe}" stroke="var(--navy2)" stroke-width="2"/>`
    : rows.map((r, i) => { const u = r.c >= r.o, k = u ? 'var(--up)' : 'var(--down)', a = y(Math.max(r.o, r.c)), b = y(Math.min(r.o, r.c)); return `<g${anim && !calm ? ` style="animation-delay:${Math.min(i, 70) * 7}ms"` : ' style="animation:none"'}><line x1="${x(i)}" x2="${x(i)}" y1="${y(r.h)}" y2="${y(r.l)}" stroke="${k}" stroke-width="1.5"/><rect x="${x(i) - cw / 2}" y="${a}" width="${cw}" height="${Math.max(1.5, b - a)}" rx="1" fill="${u ? 'var(--navy2)' : k}" stroke="${k}" stroke-width="1.5"/></g>`; }).join('');
  let lines = '', ends = [];
  for (const [n, k, col] of ln) { lines += `<path d="${pfad(r => r.f?.[k], rows)}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`; ends.push([n, y(last.f[k]), col]); }
  const from = art ? 0 : Math.max(0, rows.findIndex(r => r.d === q?.day));
  for (const [n, v, col, dash] of lv) { if (v == null || v < lo || v > hi) continue; lines += `<line x1="${art ? x(Math.max(0, rows.length - Math.max(8, Math.round(rows.length / 8)))) : x(from) - cw}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${col}" stroke-width="${dash ? 1.5 : 2}"${dash ? ' stroke-dasharray="6 4"' : ''}/>`; ends.push([n, y(v), col]); }
  ends.push([nf(last.c), y(last.c), 'px']); ends.sort((a, b) => a[1] - b[1]); for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i][1], (ends[i - 1].y ?? ends[i - 1][1]) + 17);
  let over = (ends[ends.length - 1].y ?? ends[ends.length - 1][1]) - (H - B); if (over > 0) for (let i = ends.length - 1; i >= 0; i--) { const yy = (ends[i].y ?? ends[i][1]) - over; ends[i].y = yy; if (i && (ends[i - 1].y ?? ends[i - 1][1]) + 17 <= yy) break; if (i) over = (ends[i - 1].y ?? ends[i - 1][1]) + 17 - yy; }
  const lab = ends.map(e => { const Y = e.y ?? e[1]; return e[2] === 'px' ? `<rect x="${W - R + 6}" y="${Y - 11}" width="${R - 8}" height="21" rx="5" fill="#fff"/><text x="${W - R + 12}" y="${Y + 4.5}" fill="#0b1f4b" font-weight="700">${e[0]}</text>` : `<circle cx="${W - R + 11}" cy="${Y}" r="4" fill="${e[2]}"/><text x="${W - R + 20}" y="${Y + 4.5}" fill="#dfe6f8">${e[0]}</text>`; }).join('');
  // Zeitachse: Uhrzeiten, Tage, Monate oder Jahre
  let ax = '', wo = -99; const text = (i, t, strich) => { const X = x(i); if (X - wo < 44 || X > W - R - 14) return; wo = X; ax += `${strich ? `<line x1="${X - br / 2}" x2="${X - br / 2}" y1="0" y2="${H - B}" stroke="rgba(255,255,255,.16)"/>` : ''}<text x="${strich ? X : Math.max(16, X)}" y="${H - 5}"${strich ? '' : ' text-anchor="middle"'} fill="#b4c1e0">${t}</text>`; };
  if (z === '1T') { const t0 = rows[0].t; for (let i = 0; i < N; i++) if ((t0 + i * 900) % 3600 === 0 && new Date((t0 + i * 900) * 1e3).getHours() % 2 === 0) text(i, uhr(t0 + i * 900)); }
  else if (!art) rows.forEach((r, i) => { if (r.first) text(i, dt(r.d), 1); });
  else if (z === '5J' || z === '1J' || z === '6M') { const jahr = z === '5J' && rows.length > 80; rows.forEach((r, i) => { const v = rows[i - 1]?.t; if (v && (jahr ? v.slice(0, 4) !== r.t.slice(0, 4) : v.slice(0, 7) !== r.t.slice(0, 7))) text(i, jahr ? r.t.slice(0, 4) : new Date(r.t + 'T12:00Z').toLocaleDateString('de-DE', { month: 'short', timeZone: 'UTC' }).replace('.', ''), 1); }); }
  else { const n = W < 500 ? 3 : 6; for (let k = 0; k < n; k++) { const i = Math.min(rows.length - 1, Math.round((k + .5) * rows.length / n)); text(i, dt(rows[i].t)); } }
  const marks = tbMarken(s, rows, art), knopf = (i, Y, t) => `<g class="tbm"><circle cx="${x(i)}" cy="${Y}" r="9" fill="${t === 'K' ? '#fff' : 'var(--navy2)'}" stroke="#fff" stroke-width="2"/><text x="${x(i)}" y="${Y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${t === 'K' ? '#0b1f4b' : '#fff'}">${t}</text></g>`; let mt = '';
  for (const [r, m] of marks) { if (m.K.length) mt += knopf(m.i, Math.min(y(linie ? r.c : r.l) + 17, H - B - 10), 'K'); if (m.V.length) mt += knopf(m.i, Math.max(y(linie ? r.c : r.h) - 17, 11), 'V'); }
  const ht = (marks.size ? 'K ist dein Kauf, V dein Verkauf aus dem Handelstagebuch. ' : '') + (matchMedia('(pointer: coarse)').matches ? 'Lege zwei Finger auf den Chart, um die Veränderung dazwischen zu messen.' : 'Ziehe mit gedrückter Maustaste über den Chart, um die Veränderung dazwischen zu messen.'); if ($('chh').textContent !== ht) $('chh').textContent = ht;
  svg.innerHTML = g + ax + `<g class="cs">${cs}</g>` + lines + gt + mt + lab + `<line id="xh" y1="0" y2="${H - B}" stroke="#fff" stroke-opacity=".5" visibility="hidden"/>`;
  scale = { s, rows, x, W, H, R, B, N, art, ref: Q.ref, marks }; if (mess) messen();
}
// Aktiendetails: aus Kursen und l/<Kürzel>.json
function fakten(s) {
  const c = calc(s), D = tageAlle(s), L = LG[s], E = []; const h = D.length ? D[D.length - 1] : null, px = pxOf(s); if (!c || !h || !px) { $('fkw').hidden = true; return; } const q = judge(s), live = q?.liveNow, vor = D[D.length - 2], tag = live || h[0] === Engine.ny(Date.now() / 1e3, exOf(s)).d ? 'heute' : dt(h[0]);
  const gr = v => v >= 1e12 ? nf(v / 1e12, 2) + ' Bio.' : v >= 1e9 ? nf(v / 1e9, v >= 1e11 ? 0 : 1) + ' Mrd.' : v >= 1e6 ? nf(v / 1e6, v >= 1e8 ? 0 : 1) + ' Mio.' : nf(v, 0), J = D.filter(b => b[0] > monatMinus(h[0], 12)), voll = D[0][0] <= monatMinus(h[0], 12), hi = Math.max(...J.map(b => b[2]), live ? px : 0), lo = Math.min(...J.map(b => b[3]), live ? px : Infinity);
  E.push([`Eröffnung ${tag}`, usd(h[1])], [`Tief und Hoch ${tag}`, `${nf(live ? Math.min(h[3], px) : h[3])} bis ${usd(live ? Math.max(h[2], px) : h[2])}`]); if (vor) E.push(['Schluss am Tag davor', usd(vor[4])]); if (c.f) E.push(['Übliche Tagesspanne', nf(c.f.adr, 1) + ' %']);
  E.push([voll ? '52-Wochen-Hoch' : `Hoch seit ${dtJ(D[0][0])}`, `${usd(hi)} <small>${sg(100 * (px / hi - 1), 0)} %</small>`], [voll ? '52-Wochen-Tief' : `Tief seit ${dtJ(D[0][0])}`, `${usd(lo)} <small>${sg(100 * (px / lo - 1), 0)} %</small>`]);
  if (L?.u) E.push([`Umsatz am ${dt(L.u[0])}`, `${gr(L.u[1])} Stück <small>${mal(L.u[1] / L.u[2])} üblich</small>`]); const b = L?.b; if (b?.[0]) E.push(['Börsenwert', `${gr(b[0] * px)} ${cur(s)}`]); if (b && b[1] != null) E.push(['KGV', b[1] > 0 ? nf(px / b[1], px / b[1] < 100 ? 1 : 0) : 'kein Gewinn']); if (b?.[2]) E.push(['Branche', esc(b[2])]);
  $('fkw').hidden = false; const t = E.map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('').replace(/ %/g, '\u00a0%'); if ($('fk').dataset.h !== t) { $('fk').innerHTML = t; $('fk').dataset.h = t; } $('fkn').hidden = !(b?.[0] || b?.[1] != null);
}
function hover(svg, tip, pick, html) {
  svg.addEventListener('pointermove', e => { const b = svg.getBoundingClientRect(), k = pick(e.clientX - b.left, e.clientY - b.top); if (!k) return out(); tip.innerHTML = html(k.item); tip.style.opacity = 1; const w = tip.offsetWidth; tip.style.left = Math.min(b.width - w, Math.max(0, k.x - w / 2)) + 'px'; tip.style.top = (k.y ?? 0) + 'px'; k.on?.(); });
  const out = () => { tip.style.opacity = 0; svg.querySelector('#xh')?.setAttribute('visibility', 'hidden'); }; svg.addEventListener('pointerleave', out);
}
hover($('ch'), $('ct'), mx => { if (!scale || mess || mx > scale.W - scale.R) return; const i = Math.min(scale.rows.length - 1, Math.max(0, Math.floor(mx / (scale.W - scale.R) * scale.N))), X = scale.x(i); return { item: scale.rows[i], x: X, on() { const h = $('ch').querySelector('#xh'); h.setAttribute('x1', X); h.setAttribute('x2', X); h.setAttribute('visibility', 'visible'); } }; },
  r => `<b>${scale.art === 2 ? 'Woche ab ' + dtJ(r.t) : scale.art ? dtJ(r.t) : dt(r.d) + ' ' + uhr(r.t) + ' Uhr'}</b><br>Schluss ${nf(r.c)}, ${sg(100 * (r.c / scale.ref - 1))} % im Zeitraum<br>Hoch ${nf(r.h)}, Tief ${nf(r.l)}${r.f ? (S.prof === 'ay' ? `<br>Schnitt der letzten 5 Tage ${nf(r.f.s5)}` : `<br>EMA 9 ${nf(r.f.e9)}, EMA 21 ${nf(r.f.e21)}`) : ''}${(m => m ? [...m.K, ...m.V].map(t => '<br>' + t).join('') : '')(scale.marks.get(r))}`);
// ---------- Zeitraum messen: zwei Finger auf dem Chart oder mit gedrückter Maustaste ziehen ----------
let mess = null, messAb = null; const kerzeBei = cx => { const b = $('ch').getBoundingClientRect(); return Math.min(scale.rows.length - 1, Math.max(0, Math.floor((cx - b.left) / (scale.W - scale.R) * scale.N))); };
function messen() { // mess = die beiden Kerzen; gemessen wird von Schluss zu Schluss
  const svg = $('ch'), tip = $('cm'); svg.querySelector('#ms')?.remove(); tip.style.opacity = 0; if (!mess || !scale) return; $('ct').style.opacity = 0; svg.querySelector('#xh')?.setAttribute('visibility', 'hidden');
  const { rows, x, W, H, B, art } = scale, [i, j] = mess.map(k => Math.min(k, rows.length - 1)).sort((a, b) => a - b), a = rows[i], b = rows[j]; if (i === j) return;
  const X = x(i), Y = x(j), p = 100 * (b.c / a.c - 1), adr = art < 2 ? calc(scale.s)?.f?.adr : 0, zeit = r => art === 2 ? 'Woche ab ' + dtJ(r.t) : art ? dtJ(r.t) : `${dt(r.d)} ${uhr(r.t)} Uhr`;
  svg.insertAdjacentHTML('beforeend', `<g id="ms"><rect x="${X}" y="0" width="${Y - X}" height="${H - B}" fill="#fff" opacity=".12"/><line x1="${X}" x2="${X}" y1="0" y2="${H - B}" stroke="#fff" stroke-width="1.5"/><line x1="${Y}" x2="${Y}" y1="0" y2="${H - B}" stroke="#fff" stroke-width="1.5"/></g>`);
  tip.innerHTML = `<b>${p > 0 ? '▲' : p < 0 ? '▼' : ''} ${sg(p)}\u00a0%</b>, von ${nf(a.c)} auf ${usd(b.c, scale.s)}<br>${zeit(a)} bis ${zeit(b)}${adr ? `<br>${nf(Math.abs(p) / adr, 1)} übliche Tagesspannen` : ''}`;
  const w = tip.offsetWidth; tip.style.left = Math.min(W - w, Math.max(0, (X + Y) / 2 - w / 2)) + 'px'; tip.style.top = '0px'; tip.style.opacity = 1;
}
{ const c = $('ch'), zwei = e => [...e.touches].filter(t => c.contains(t.target)), weg = () => { if (mess) { mess = null; messen(); } messAb = null; };
  const f = e => { const T = zwei(e); if (T.length !== 2 || !scale) return weg(); if (e.cancelable) e.preventDefault(); mess = T.map(t => kerzeBei(t.clientX)); messen(); };
  c.addEventListener('touchstart', f, { passive: false }); c.addEventListener('touchmove', e => { if (mess || e.touches.length > 1) f(e); }, { passive: false }); for (const t of ['touchend', 'touchcancel']) c.addEventListener(t, e => { if (zwei(e).length < 2) weg(); });
  c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && scale) { messAb = kerzeBei(e.clientX); e.preventDefault(); } }); c.addEventListener('pointermove', e => { if (messAb == null || e.pointerType !== 'mouse') return; if (!(e.buttons & 1)) return weg(); const k = kerzeBei(e.clientX); mess = k === messAb ? null : [messAb, k]; messen(); });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(t, e => { if (e.pointerType === 'mouse') weg(); }); }

// ---------- Alarm ----------
const fired = new Set(); let ac;
const vorwarnung = q => S.prof === 'ay' && !!q?.liveNow && !q.signal && q.c.spanne && q.c.heftig && q.c.index; // drei von vier: nur die Gegenbewegung fehlt noch
function alarm() {
  const V = []; let sig = false; for (const s of S.watch) { const q = judge(s); if (!q || !q.liveNow) continue; const k = s + q.day + S.side + S.prof; if (fired.has(k)) continue;
    if (!q.signal) { if (vorwarnung(q) && !fired.has('v' + k)) { fired.add('v' + k); if (armed) V.push([zk(s), `${zk(s)}: Vorwarnung. Marke ${usd(q.gilt, s)} erreicht${q.im == null ? '' : `, ${IXN[idxOf(s)]} ${sg(q.im, 2)} %`}. ${S.side > 0 ? 'Die Gegenbewegung' : 'Die Drehung nach unten'} fehlt noch, derzeit nötig ${S.side > 0 ? 'ab' : 'unter'} ${usd(q.turn, s)}${st[s].src === 'file' && !fhFrisch(st[s]) ? ` (Kurs von ${asof(s)} Uhr, verzögert)` : ''}.${zahlen(s)?.warn ? ` Achtung: ${zahlen(s).text}` : ''}`]); } continue; }
    fired.add(k); if (!armed) continue; sig = true;
    const hoch = sprung(s), t = `${zk(s)}: ${kaufText(s, q)}${zahlen(s)?.warn ? `. Achtung: ${zahlen(s).text}` : ''}${meldKurz(s)}${hoch ? `. Achtung: heute ${sg(hoch.g)} % höher eröffnet` : ''}`; toast(t); if (S.alarm) { beep(); notify(t); } }
  if (V.length) { const t = V.length < 3 ? V.map(x => x[1]).join(' ') : `Vorwarnung für ${V.length} Aktien: ${V.map(x => x[0]).join(', ')}. ${S.side > 0 ? 'Nur die Gegenbewegung' : 'Nur die Drehung nach unten'} fehlt noch.`; if (!sig) toast(t); if (S.alarm) { if (!sig) beep(); notify(t); } } // ein Kaufsignal geht vor
}
// ---------- Eigene Preisalarme (S.preis): geprüft gegen den letzten Kurs und gegen die Kerzen seit dem Setzen, damit Verpasstes beim nächsten Öffnen auffällt ----------
const paOffen = () => Object.keys(S.preis).filter(s => S.preis[s].some(a => !a.e)), paWann = t => { const h = new Date(t * 1e3); return `${h.toDateString() === new Date().toDateString() ? 'heute' : 'am ' + h.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} gegen ${uhr(t)} Uhr`; };
const paGeht = s => S.watch.includes(s) || exOf(s) === 'DE' || !!avail?.has(cn(s)), paName = (a, s) => `${a.r < 0 ? 'Fällt auf' : 'Steigt auf'} ${usd(a.p, s)}`;
function paStand(s) { // letzter bekannter Kurs einer Aktie: [Kurs, Zeitpunkt, live]
  const x = st[s], n = Date.now() / 1e3, v = +MID[cn(s)]; if (pxLebt(s)) return [x.px, n, true]; if (exOf(s) !== 'DE' && !HLI[s] && v && Date.now() - lastTick < 30000) return [v, n, true];
  const b = x && ['file', 'td', 'live'].includes(x.src) ? calc(s)?.bars.at(-1) : null; if (b) return [pxOf(s), x.src === 'file' && x.at ? x.at : x.src === 'live' && x.px && lastTick ? lastTick / 1e3 : Math.min(n, b[0] + 900), false];
  const m = MA?.s[s] || MA?.s[s + '.DE']; return m && m[1] === exOf(s) ? [m[2], m[6], false] : null;
}
function paSetzen() {
  const s = eigKey(S.sel), q = paStand(s), p = +zahl($('pai').value).toFixed(4), nein = t => { $('pam').textContent = t; $('pai').focus(); }; if (!(p > 0)) return nein(`Bitte einen Kurs eingeben${q ? `, zum Beispiel ${nf(q[0] * .95)}` : ''}.`);
  if (!q) return nein('Für diese Aktie gibt es gerade keinen Kurs. Versuche es gleich noch einmal.'); if (Math.abs(p / q[0] - 1) < 5e-4) return nein(`Bei ${usd(q[0], s)} steht der Kurs jetzt schon. Wähle einen Kurs darunter oder darüber.`); if (p > 3 * q[0] || p < q[0] / 3) return nein(`Das ist sehr weit weg vom jetzigen Kurs ${usd(q[0], s)}. Stimmt das Komma?`);
  const L = (S.preis[s] || []).filter(a => !a.e || a.p !== p); if (L.some(a => a.p === p)) return nein('Diesen Preisalarm gibt es schon.'); if (L.length >= 10) { const i = L.findIndex(a => a.e); if (i < 0) return nein('Mehr als zehn Preisalarme je Aktie gehen nicht. Lösche zuerst einen.'); L.splice(i, 1); }
  const r = p < q[0] ? -1 : 1, b = calc(s)?.bars.at(-1), a = { p, r, t: Math.round(q[1]) }; if (b) { a.b = b[0]; a.x = r < 0 ? b[3] : b[2]; } S.preis[s] = [...L, a]; save(); $('pai').value = ''; $('pai').blur(); paUi(); $('pam').textContent = `Gesetzt: ${paName(a, s)}.`; draw();
  if (!st[s]) { mk(s); (FILE?.s[s] && !avail?.has(cn(s)) ? Promise.resolve(fromFile(s)) : load(s).then(() => sub(s))).catch(() => {}); }
}
function preisLauf() {
  if (booting || filling) return; const T = [], n = Date.now() / 1e3;
  for (const s in S.preis) for (const a of S.preis[s]) { if (a.e) continue; const x = st[s], q = paStand(s), da = v => a.r < 0 ? v <= a.p : v >= a.p; let um = 0;
    if (x && ['file', 'td', 'live'].includes(x.src)) for (const b of calc(s)?.bars || []) { const v = a.r < 0 ? b[3] : b[2]; if (da(v) && (b[0] >= a.t || (b[0] === a.b && a.r * (v - a.x) > 0))) { um = Math.max(b[0], a.t); break; } }
    if (!um && q && q[1] > a.t && da(q[0])) um = q[1]; if (!um) continue; a.e = Math.round(um); const alt = n - um > 2700; // länger her: beim Öffnen nachgeholt
    T.push([s, a, `${zk(s)}: Preisalarm ${usd(a.p, s)} erreicht${alt ? ' ' + paWann(um) : ''}${q ? `, Kurs ${q[2] ? 'jetzt' : `von ${uhr(q[1])} Uhr`} ${usd(q[0], s)}` : ''}.`]); }
  if (!T.length) return; save(); const t = T.length < 3 ? T.map(x => x[2]).join(' ') : `${T.length} Preisalarme erreicht: ${T.map(([s, a]) => `${zk(s)} ${usd(a.p, s)}`).join(', ')}.`; toast(t); if (S.alarm) { beep(); notify(t); } paUi(); draw();
}
function paUi() { // Kasten in den Details und die Zeile oben, die stehen bleibt, bis man sie antippt
  const s = eigKey(S.sel), L = S.preis[s] || [], q = paStand(s), geht = paGeht(s), box = $('pak'), M = S.prof === 'ay' ? marke(S.sel) : null; if (box.dataset.s !== s) { box.dataset.s = s; $('pai').value = ''; $('pam').textContent = ''; }
  $('paf').hidden = $('paq').hidden = !geht; $('pai').placeholder = `Kurs in ${cur(s)}`; $('pamk').hidden = !(M && !M.da && M.weg != null); setze('pal', L.map((a, i) => `<li><span><b>${paName(a, s)}</b><small data-pv="${i}"></small></span><button type="button" class="btn" data-pw="${i}" aria-label="Preisalarm ${usd(a.p, s)} löschen">Löschen</button></li>`).join('')); $('pal').hidden = !L.length;
  for (const e of $('pal').querySelectorAll('[data-pv]')) { const a = L[e.dataset.pv], t = a.e ? `erreicht ${paWann(a.e)}` : q ? `noch ${sg(100 * (a.p / q[0] - 1))} %` : 'zurzeit kein Kurs'; if (e.textContent !== t) e.textContent = t; }
  const h = !geht ? 'Diese US-Aktie beobachtet die Seite nicht laufend. Ein Preisalarm wäre deshalb nicht verlässlich.' : `${S.alarm ? '' : 'Für Ton und Mitteilung schalte oben „Alarm“ ein. '}Geprüft wird, solange die Seite offen ist${exOf(s) === 'DE' ? ', mit 15 bis 30 Minuten Verzögerung' : ''}. Was dazwischen in den letzten Handelstagen erreicht wurde, meldet sie beim nächsten Öffnen.`; if ($('pah').textContent !== h) $('pah').textContent = h;
  const W = Object.keys(S.preis).filter(k => k !== s); setze('paw', W.length ? 'Weitere Preisalarme: ' + W.map(k => `${akn(k)}${S.preis[k].map(a => `<span>${usd(a.p, k)}${a.e ? ' (erreicht)' : ''}</span>`).join(', ')}`).join(' ') : ''); $('paw').hidden = !W.length;
  const E = Object.keys(S.preis).flatMap(k => S.preis[k].filter(a => a.e && !a.g).map(a => `${zk(k)} ${usd(a.p, k)}`)), z = $('paz'), t = E.length ? `${E.length > 1 ? `${E.length} Preisalarme` : 'Preisalarm'} erreicht: ${E.join(', ')}` : ''; z.hidden = !E.length; if (z.firstChild.textContent !== t) z.firstChild.textContent = t;
}
let armed = false, tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 9000); }
async function notify(t) { // iPhone kennt nur Mitteilungen über den Service Worker
  try { if (Notification.permission !== 'granted') return; let r; try { r = await navigator.serviceWorker.getRegistration(); } catch {}
    if (r) await r.showNotification('AY-Börsenbarometer', { body: t, icon: 'icon-192.png', tag: t.slice(0, 12) }); else new Notification('AY-Börsenbarometer', { body: t }); } catch {}
}
let wl; async function lock() { try { if (S.alarm && !document.hidden) { if (!wl || wl.released) wl = await navigator.wakeLock.request('screen'); } else if (wl) { await wl.release(); wl = null; } } catch {} } // Display anlassen, solange der Alarm an ist
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), APP = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
addEventListener('click', () => { if (S.alarm) try { ac ??= new AudioContext(); if (ac.state !== 'running') ac.resume(); } catch {} });
function beep() { try { ac ??= new AudioContext(); if (ac.state !== 'running') ac.resume(); [660, 880].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.15, ac.currentTime + i * .18); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + i * .18 + .3); o.connect(g).connect(ac.destination); o.start(ac.currentTime + i * .18); o.stop(ac.currentTime + i * .18 + .32); }); } catch {} }

// ---------- Livedaten: Hyperliquid ----------
const DEX = 'xyz', cn = s => DEX + ':' + (HLI[s] || s), HLREV = c => { const s = c.slice(4); for (const k in HLI) if (HLI[k] === s) return k; return s; }, IK = {}, mitlauf = () => [...S.watch, ...depotOffen(), ...depotWart(), ...paOffen(), ...tbOffen()], all = () => [...new Set([...mitlauf(), ...Object.keys(HLI)])]; // mitlauf = alles, was laufend Kurse braucht // IK = Maßstab Index zu Fonds
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function hl(body) { for (let i = 0; i < 5; i++) { try { const r = await fetch('https://api.hyperliquid.xyz/info', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (r.ok) { const j = await r.json(); if (j) return j; } } catch (e) { if (i > 1) throw e; } await sleep(1500 * (i + 1)); } throw new Error('keine Antwort'); }
const candles = (s, iv, from, to) => hl({ type: 'candleSnapshot', req: { coin: cn(s), interval: iv, startTime: from, endTime: to || Date.now() } }).then(a => a.map(c => [c.t / 1e3, +c.o, +c.h, +c.l, +c.c]));
const DAY = 864e5, snapEnd = BASE.QQQ.m[BASE.QQQ.m.length - 1][0] * 1e3;
async function load(s) {
  if ((gast(s) || vonMarkt(s)) && !hlOk(s)) return aktieHolen(s); const x = mk(s), now = Date.now(), base = BASE[s];
  if (avail && !avail.has(cn(s))) { if (S.key && exOf(s) === 'US') { await td(s); if (!x.err) return; const e = x.err; if (FILE?.s[s]) fromFile(s); if (base || FILE?.s[s]) { x.err = e; x.ver++; return; } } if (FILE?.s[s]) return fromFile(s); if (base) { x.err = ''; return; } return td(s); }
  const luecke = base ? now - snapEnd : 0, ein = luecke > 5 * DAY && luecke < 30 * DAY; // ein Abruf für Tage und Viertelstunden, sonst bremst Hyperliquid den Start
  const ab = ein ? snapEnd - DAY : Math.max(now - 6 * DAY, base ? snapEnd - 2 * DAY : 0); let intr = await candles(s, '15m', ab), daily = base ? base.d : [], ganz = [];
  if (base) { // Maßstab (nur Index) und Aktiensplits prüfen
    const ref = new Map(base.m.map(b => [b[0], b[4]])); let hit = intr.filter(b => ref.has(b[0])).pop();
    if (!hit) { const o = await candles(s, '15m', snapEnd - 2 * DAY).catch(() => []); hit = o.filter(b => ref.has(b[0])).pop(); }
    const k = hit ? ref.get(hit[0]) / hit[4] : 1;
    if (HLI[s]) { IK[s] = k; intr = intr.map(b => [b[0], ...b.slice(1).map(v => v * k)]); }
    else if (hit && Math.abs(k - 1) > .2) { daily = []; x.m.clear(); }
    ganz = intr; const old = new Set(base.m.map(b => b[0])); if (daily.length) intr = intr.filter(b => !old.has(b[0]));
    if (daily.length && luecke > 5 * DAY) { const half = (ein ? ganz : (await candles(s, '30m', snapEnd - DAY)).map(b => HLI[s] ? [b[0], ...b.slice(1).map(v => v * IK[s])] : b)).filter(b => !sess().open || Engine.ny(b[0]).d !== sess().d); daily = Engine.mergeDaily(daily, half); }
  }
  if (!daily.length) { const [old, half] = [await candles(s, '1d', now - 330 * DAY), await candles(s, '30m', now - 104 * DAY)]; const h = Engine.mergeDaily([], half), first = h[0]?.[0] || '9'; daily = [...old.map(b => [new Date(b[0] * 1e3).toISOString().slice(0, 10), ...b.slice(1)]).filter(b => b[0] < first && Engine.dayEnd(b[0])), ...h]; const c = Engine.ny(now / 1e3).d; daily = daily.filter(b => b[0] !== c || !sess().open);
    let D = x.src === 'file' ? x.d : []; if (WEB && daily.length < 21 && D.length < 21) try { const r = await fetch(`a/${s}.json?${MA?.t || 0}`, { cache: 'no-store' }), j = r.ok ? await r.json() : null; if (Array.isArray(j?.d)) D = j.d; } catch {} // Hyperliquid führt manche Aktien erst seit Tagen
    if (D.length > daily.length) daily = [...D, ...daily.filter(b => b[0] > D[D.length - 1][0])]; } // amtliche Tage aus der Kerzendatei zählen, wenn sie weiter zurückreichen
  x.d = daily; x.ab = ab; if (base && daily.length) { const von = Math.min(base.m[Math.max(0, base.m.length - 26 * 6)][0], (depotAb(s) - DAY) / 1e3); for (const b of base.m) if (b[0] >= von) x.m.set(b[0], b); if (ab <= snapEnd) x.ab = base.m[0][0] * 1e3; } for (const b of intr) x.m.set(b[0], b); x.src = 'live'; x.err = ''; x.ver++;
}
// ---------- Kursdatei der Webseite (verzögert, wird vom Server alle rund 15 Minuten erneuert) ----------
async function getFile() {
  if (!WEB) return; try { const r = await fetch('kurse.json?' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (FILE && FILE.t === j.t) { if (!PU) await getPuls(); if (!MA) await getMarkt(); if (!BI) getBilanz(); if (!GR) await getGruende(); getErkl(); return; } FILE = j;
    for (const s in j.s) { for (const n of j.s[s].k || []) if (n) KENN.set(n, s); if (j.s[s].x !== 'US') { EXC[s] = j.s[s].x; if (S.boerse?.[s] !== j.s[s].x) { S.boerse = { ...S.boerse, [s]: j.s[s].x }; save(); } } } await Promise.all([getPuls(), getMarkt(), getBilanz()]); getGruende().then(getErkl);
    for (const s in j.s) { NAMES[s] ??= j.s[s].n; if ((st[s] || S.preis[s]) && !['live', 'td'].includes(st[s]?.src)) fromFile(s); } } catch {}
}
function fromFile(s) { const x = mk(s), k = FILE.s[s]; x.d = k.d; x.m = new Map(k.m.map(b => [b[0], b])); x.at = k.at; x.px = fhFrisch(x) ? x.fh.p : null; x.src = 'file'; x.err = ''; x.ver++; dirty = true; }
const asof = s => { const x = st[s], c = calc(s); if (!x || !c || fhFrisch(x) || (x.src !== 'file' && !(x.src === 'snap' && avail && !avail.has(cn(s))))) return ''; const t = new Date((x.at || c.bars[c.bars.length - 1][0] + 900) * 1e3), h = t.toDateString() === new Date().toDateString(); return h ? t.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : t.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }); };
// ---------- Ersatzquelle: Twelve Data ----------
async function td(s) {
  const x = mk(s); if (!S.key) { x.err = 'Nicht auf Hyperliquid, Schlüssel nötig'; x.ver++; return; }
  const g = async (iv, n) => { const r = await (await fetch(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(s)}&interval=${iv}&outputsize=${n}&timezone=${iv === '1day' ? 'Exchange' : 'UTC'}&apikey=${encodeURIComponent(S.key)}`)).json(); if (r.status !== 'ok') throw new Error(r.code === 401 ? 'Schlüssel ungültig' : r.code === 429 ? 'Limit erreicht, gleich erneut' : 'Kürzel nicht gefunden'); return r.values.reverse().map(v => [v.datetime, +v.open, +v.high, +v.low, +v.close, +v.volume || 0]); };
  try { const von = Date.now() / 1e3 - 20, neu = x.src !== 'td', d = neu || !x.d.length ? (await g('1day', 270)).filter(b => b[0] !== sess().d || !sess().open).map(b => b.slice(0, 5)) : x.d, m = await g('15min', 130); if (neu) x.m = new Map(); x.d = d; for (const b of m) { const t = Date.parse(b[0].replace(' ', 'T') + 'Z') / 1e3; x.m.set(t, [t, ...b.slice(1, 5)]); (x.vol ??= new Map()).set(t, b[5]); } x.volAt = von; x.px = fhFrisch(x) ? x.fh.p : m[m.length - 1][4]; x.src = 'td'; x.err = ''; } catch (e) { x.err = e.message; } x.ver++;
}
let ws, wsN = 0, lastMsg = 0;
function sub(s) { if (ws?.readyState === 1 && !vonMarkt(s) && (!avail || avail.has(cn(s)))) ws.send(JSON.stringify({ method: 'subscribe', subscription: { type: 'candle', coin: cn(s), interval: '15m' } })); }
let MID = {}; function mids(m) { MID = m; let any; for (const s of new Set([...all(), ...Object.keys(AK).filter(s => st[s] && hlOk(s))])) { const v = +m[cn(s)]; if (v && st[s] && st[s].src !== 'td') { any = 1; if (!HLI[s]) st[s].px = v; else if (IK[s]) st[s].px = v * IK[s]; } } if (any) { lastTick = Date.now(); dirty = true; } }
function connect() {
  try { ws = new WebSocket('wss://api.hyperliquid.xyz/ws'); } catch { return; }
  ws.onopen = () => { wsN = 0; if (lastMsg && Date.now() - lastMsg > 40000) refresh(); ws.send(JSON.stringify({ method: 'subscribe', subscription: { type: 'allMids', dex: DEX } })); all().forEach(sub); if (gast(S.sel)) sub(S.sel); };
  ws.onmessage = e => { lastMsg = Date.now(); let j; try { j = JSON.parse(e.data); } catch { return; }
    if (j.channel === 'allMids') { conn = 'live'; mids(j.data.mids); }
    if (j.channel === 'candle') for (const c of [].concat(j.data)) { const s = HLREV(c.s), x = st[s]; if (!x || x.src !== 'live') continue; const t = c.t / 1e3, k = HLI[s] ? IK[s] || 1 : 1, n = Engine.ny(t); if (n.m < 570 || n.m >= Engine.dayEnd(n.d)) continue; x.m.set(t, [t, +c.o * k, +c.h * k, +c.l * k, +c.c * k]); x.ver++; dirty = true; } };
  ws.onclose = () => { if (conn === 'live') conn = 'poll'; setTimeout(connect, Math.min(30000, 1500 * 2 ** wsN++)); };
}
let dirty = true;
let booting = false;
async function boot() { // Kursliste und Kerzen laden, klappt auch nachträglich, wenn das Netz erst später da ist
  if (booting || avail) return; booting = true;
  try { const m = await hl({ type: 'allMids', dex: DEX }); avail = new Set(Object.keys(m)); mids(m); if (conn !== 'live') conn = 'poll'; if ($('am').textContent === NOLIVE) say(''); $('tl').innerHTML = [...avail].map(c => c.slice(4)).filter(s => !Object.values(HLI).includes(s)).map(s => `<option value="${esc(s)}">${esc(nm(s))}</option>`).join(''); } catch { conn = 'off'; say(NOLIVE); }
  if (avail) { armed = false; await reload(); } else await getFile(); // ohne Livekurse der letzte Stand der Kursdatei, deutsche Aktien laufen damit normal weiter
  if (avail || (FILE && !armed)) { sortList(); depotAlle(true); alarm(); armed = true; if (avail) depotNach(); }
  booting = false;
}
async function reload() { await getFile(); for (const s of new Set(['QQQ', S.sel, 'SPY', ...mitlauf()])) { try { await load(s); } catch { mk(s).err = 'Laden fehlgeschlagen'; } dirty = true; if (s === S.sel) detail(); if (!vonMarkt(s)) await sleep(140); } }
let filling = false;
async function refresh() { // nach einer Pause fehlende Kerzen nachladen, erst danach wieder Alarm geben
  if (filling || booting) return; if (!avail) return boot(); filling = true; armed = false; await reload(); filling = false; sortList(); depotAlle(true); armed = true; depotNach();
}
function start() { depotDabei(); all().forEach(mk); if (!S.watch.includes(S.sel)) S.sel = S.watch[0]; ui(); head(); sortList(); detail(true); depotUi(); tbUi(); kaufUi(); pulsListe(); getTermine(); connect(); boot(); if (DPalt) { depotSave(); toast('Neue AY-Regeln: strenger beim Kaufen, Verkauf per Limit. Das Übungsdepot für die AY-Regeln beginnt neu.'); } }
let away = 0; // iOS hält die Seite im Hintergrund an: Verbindung danach neu aufbauen
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = Date.now(); return; }
  lock(); if (away && Date.now() - away > 20000) { fassung(!S.alarm); conn = 'wait'; wsN = 0; if (ws) { ws.onclose = null; try { ws.close(); } catch {} } connect(); if (S.fkey) { fwN = 0; fhAuf(); } refresh(); $('tv').dataset.s = ''; tv(S.sel); } away = 0;
});
addEventListener('online', () => refresh());
// ---------- Neue Fassung der Seite: eine offene Seite oder App lädt sich sonst nie von selbst neu ----------
const FASSUNG = '%FASSUNG%', frei = () => !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') && !['tick', 'q', 'gn', 'gk', 'pai'].some(i => $(i).value.trim()) && Date.now() - hand > 1500;
async function fassung(selbst) { // selbst = darf ohne Rückfrage neu laden: kurz nach dem Öffnen und nach einer Pause, nie mitten in einer Eingabe und je Fassung nur einmal
  if (!WEB || !/^[0-9a-f]{10}$/.test(FASSUNG)) return; let v = ''; try { const r = await fetch('fassung.json?' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }); if (r.ok) v = String((await r.json()).v); } catch {}
  if (!/^[0-9a-f]{10}$/.test(v)) return; if (v === FASSUNG) { $('neu').hidden = true; return; } let war = v; try { war = sessionStorage.getItem('ay-fassung'); } catch {}
  if (selbst && war !== v && !document.hidden && frei()) { try { sessionStorage.setItem('ay-fassung', v); } catch {} return location.reload(); } $('neu').hidden = false;
}
$('neub').addEventListener('click', () => location.reload()); setTimeout(() => fassung(true), 2500); setInterval(() => { if (!document.hidden) fassung(false); }, 3e5);
setInterval(preisLauf, 2000);
setInterval(() => { head(); if (dirty && !document.hidden) { dirty = false; rows(); detail(); depotUi(); tbUi(); } if (armed) { alarm(); depotWach(); tbWach(); } }, 1000);
setInterval(() => { if (armed && !filling && !nachLauf) depotAlle(); }, 5000);
setInterval(() => { if (ws?.readyState === 1) ws.send('{"method":"ping"}'); if (conn === 'live' && Date.now() - lastMsg > 45000) { conn = 'poll'; ws.close(); } }, 20000);
setInterval(async () => { if (conn === 'live' || document.hidden) return; if (!avail) return boot(); try { mids(await hl({ type: 'allMids', dex: DEX })); if (conn !== 'live') conn = 'poll'; } catch { conn = 'off'; } }, 10000);
setInterval(async () => { if (document.hidden) return; await getFile(); for (const s of new Set([...S.watch, ...tbOffen()])) { if (!st[s] || exOf(s) === 'DE' || !sess(Date.now(), exOf(s)).open) continue; if (st[s].src === 'td' || (avail && !avail.has(cn(s)))) { if (S.key) { await load(s); await sleep(8000); } } else if (conn !== 'live' || st[s].err) try { await load(s); await sleep(200); } catch {} } }, 120000);
// Ändert sich die Zahl der erfüllten Kriterien, rückt die Aktie nach. Nicht, während gerade getippt oder gescrollt wird
let hand = 0; for (const e of ['pointerdown', 'touchmove', 'scroll', 'keydown']) addEventListener(e, () => { hand = Date.now(); }, { passive: true, capture: true });
setInterval(() => { if (!document.hidden && !booting && !filling && Date.now() - hand > 3000 && rank().flat().join() !== order.join()) sortList(); }, 5000);

// ---------- Bedienung ----------
const seg = (id, get, set) => { const el = $(id), up = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(get()))); el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set(b.dataset.v); up(); } }); up(); return up; };
function ui() {
  $('acct').value = nf(S.acct, 0); $('risk').value = String(S.risk); $('key').value = S.key; bell();
}
seg('side', () => S.side, v => { S.side = +v; save(); sortList(); detail(); marktUi(); kaufSuche(); }); seg('prof', () => S.prof, v => { S.prof = v; save(); sortList(); detail(); marktUi(); kaufSuche(); }); seg('mode', () => S.mode, v => { S.mode = v; save(); draw(true); });
$('list').addEventListener('click', e => { const b = e.target.closest('.row'); if (!b) return; vonIx = ''; S.sel = b.dataset.s; save(); rows(); head(); $('cu').textContent = cur(S.sel); detail(true);  if (innerWidth <= 900) $('det').scrollIntoView(); });
const act = (inp, btn, fn) => { $(btn).addEventListener('click', fn); $(inp).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fn(); } }); }; // ohne <form>, weil Vorschauen Formulare sperren
const say = t => { $('am').textContent = t; }, akn = s => `<button type="button" class="akn" data-ak="${esc(s)}"><b>${esc(zk(s))}</b></button>`; // antippbare Aktie
addEventListener('click', e => { const b = e.target.closest?.('[data-ak]'); if (b) zeigAktie(akKey(b.dataset.ak)); });
const akKey = s => S.watch.includes(s) || HLI[s] || MA?.s[s] || !MA?.s[s + '.DE'] || avail?.has(cn(s)) ? s : s + '.DE';
const WEB = /^http/.test(location.protocol), NOLIVE = WEB ? 'Hier kommen keine Livekurse an. Prüfe deine Internetverbindung. Manche Werbeblocker und Firmennetze sperren api.hyperliquid.xyz.' : 'Hier kommen keine Livekurse an. Entweder sperrt diese Ansicht die Verbindung oder du bist offline. Öffne die Datei direkt in Chrome, Edge, Firefox oder Safari.';
let adding = false;
const GEHT = () => `Es gehen alle Aktien aus DAX, MDAX, SDAX und TecDAX und gut 150 Werte von Hyperliquid, vor allem US-Aktien${(L => L.length ? `, außerdem ${L.join(', ').replace(/, ([^,]*)$/, ' und $1')}` : '')(Object.values(FILE?.s || {}).filter(x => !/DAX$/.test(x.ix)).map(x => x.n))}.`;
async function addStock() {
  const raw = $('tick').value, z = nummer(raw); let s = eigKey(resolve(raw)); if (adding) return;
  if (!s) return say('Gib ein Börsenkürzel oder einen Namen ein, zum Beispiel AAPL oder Apple.');
  const show = t => { S.sel = s; save(); sortList(); detail(true); $('tick').value = ''; say(t); [...$('list').querySelectorAll('.row')].find(r => r.dataset.s === s)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  if (z && !z.s && s === z.n && !avail?.has(cn(s))) return say(!z.ok ? `„${z.n}“ ist keine gültige ISIN. Prüfe, ob ein Zeichen fehlt oder vertauscht ist.` : `Zur ${z.art} ${z.n} habe ich keine Kurse. ${GEHT()} Versuche es auch mit dem Namen, denn bei manchen US-Aktien kenne ich die Nummer nicht.`);
  const de = !S.watch.includes(s) && !BASE[s] && !FILE?.s[s] && !avail?.has(cn(s)) && deutsche(s, raw); if (de) s = eigKey(de);
  if (S.watch.includes(s)) { const neu = !S.mine.includes(s); if (neu) S.mine = [...S.mine, s]; return show(neu ? `${kz(s)} steht jetzt bei deinen Aktien.` : `${kz(s)} ist schon in deiner Liste.`); }
  if (de && !kannRein(s)) { $('tick').value = ''; say(`${MA.s[de][0]} lässt sich nur ansehen, weil die Aktie in keinem der vier Indizes ist.`); return zeigAktie(de); }
  adding = true; $('addb').disabled = true; say(`Suche ${kz(s)} …`);
  try {
    if (vonMarkt(s)) { // deutsche Index-Aktie: Kurse und Kerzen aus der Marktdatei
      mk(s); await aktieHolen(s); if (!st[s].d.length) { delete AK[s]; delete st[s]; return say(`${kz(s)} konnte ich nicht hinzufügen: gerade keine Kurse. Versuche es in einer Viertelstunde noch einmal.`); }
      st[s].err = ''; S.watch = [...S.watch, s]; S.mine = [...S.mine, s]; depotDabei(); return show(`${kz(s)}${nm(s) ? ' (' + nm(s) + ')' : ''} ist jetzt in deiner Liste. Alarme und Übungsdepot rechnen mit den verzögerten Xetra-Kursen.`);
    }
    if (!avail && !FILE?.s[s]) try { avail = new Set(Object.keys(await hl({ type: 'allMids', dex: DEX }))); } catch {}
    if (!avail && !BASE[s] && !FILE?.s[s]) return say(`${s} konnte ich nicht laden. ${NOLIVE}`);
    if (avail && !avail.has(cn(s)) && !S.key && !BASE[s] && !FILE?.s[s]) { $('kd').open = true; return say(`Zu „${raw.trim()}“ habe ich keine Kurse. ${GEHT()} Prüfe die Schreibweise. ${WEB ? 'Weitere Aktien lassen sich in der Projektdatei aktien.json ergänzen, US-Aktien auch mit einem eigenen Schlüssel. Das Feld dafür steht unter dem Scanner.' : 'Bei anderen US-Aktien hilft ein eigener Schlüssel, das Feld dafür steht unter dem Scanner.'}`); }
    if (gast(s)) { delete AK[s]; delete st[s]; } mk(s); if (avail) try { await load(s); } catch { st[s].err = 'Laden fehlgeschlagen'; } else if (FILE?.s[s]) fromFile(s);
    if (st[s].err && !BASE[s]) { const m = st[s].err; delete st[s]; return say(`${s} konnte ich nicht hinzufügen: ${m}.`); }
    S.watch = [...S.watch, s]; S.mine = [...S.mine, s]; depotDabei(); sub(s); if (S.fkey) { if (fw) fhSub(); else fhAuf(); } show(`${s}${nm(s) ? ' (' + nm(s) + ')' : ''} ist jetzt in deiner Liste.${FILE?.s[s]?.o ? ` Alarme und Übungsdepot rechnen mit den verzögerten ${platz(s)}.` : ''}`);
  } finally { adding = false; $('addb').disabled = false; }
}
act('tick', 'addb', addStock);
act('pai', 'pab', paSetzen); $('paq').addEventListener('click', e => { const b = e.target.closest('button'), q = paStand(eigKey(S.sel)); if (!b || !q) return; const v = b.id === 'pamk' ? marke(S.sel)?.v : q[0] * (1 + b.dataset.p / 100); if (v) $('pai').value = v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false }); $('pam').textContent = ''; });
$('pal').addEventListener('click', e => { const b = e.target.closest('[data-pw]'), s = eigKey(S.sel); if (!b) return; S.preis[s] = S.preis[s].filter((a, i) => i !== +b.dataset.pw); if (!S.preis[s].length) delete S.preis[s]; save(); $('pam').textContent = 'Preisalarm gelöscht.'; paUi(); draw(); });
$('paz').addEventListener('click', () => { const s = Object.keys(S.preis).find(k => S.preis[k].some(a => a.e && !a.g)); if (!s) return; for (const a of S.preis[s]) if (a.e) a.g = 1; save(); zeigAktie(s); $('pak').scrollIntoView({ block: 'center' }); });
$('hint').hidden = !(WEB && IOS && !APP && !S.hint); $('hx').addEventListener('click', () => { S.hint = 1; save(); $('hint').hidden = true; });
try { if (WEB) navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {} // wirft in abgeschotteten Vorschauen
$('rs').addEventListener('click', async () => { const neu = STOCKS.filter(s => !S.watch.includes(s)); S.watch = [...STOCKS]; S.mine = [...MINE]; vonIx = ''; S.sel = 'NVDA'; neu.forEach(mk); save(); sortList(); detail(true); say('Die voreingestellte Liste ist wieder da.'); if (avail) for (const s of neu) { try { await load(s); sub(s); } catch {} dirty = true; } });
$('rm').addEventListener('click', () => { if (gast(S.sel)) return inListe(S.sel, $('rm')); if (S.watch.length < 2) return toast('Eine Aktie muss in der Liste bleiben.'); const s = S.sel; S.watch = S.watch.filter(w => w !== s); S.mine = S.mine.filter(w => w !== s); vonIx = ''; S.sel = S.watch[0]; save(); sortList(); detail(true); toast(kz(s) + ' entfernt. Über das Feld oben kannst du sie wieder hinzufügen.'); });
function bell() { $('alarm').setAttribute('aria-pressed', S.alarm); $('alarm').textContent = S.alarm ? 'Alarm an' : 'Alarm aus'; }
$('alarm').addEventListener('click', async () => { S.alarm = !S.alarm; save(); bell(); lock(); if (S.alarm) { beep(); let p = 'x'; try { p = await Notification.requestPermission(); } catch {} toast(p === 'granted' ? 'Alarm an: Ton und Mitteilung bei Signalen, Vorwarnungen und Anomalien, solange die Seite offen ist.' : IOS && !APP ? 'Alarm an: Ton und Hinweis, solange diese Seite sichtbar ist. Für Mitteilungen lege sie zuerst auf den Home-Bildschirm.' : 'Alarm an: Ton und Hinweis auf dieser Seite. Mitteilungen erlaubt dein Browser hier nicht.'); } });
$('acct').addEventListener('change', e => { S.acct = Math.max(100, +e.target.value.replace(/[^\d]/g, '') || 10000); e.target.value = nf(S.acct, 0); save(); detail(); runBt(); }); $('risk').addEventListener('change', e => { S.risk = +e.target.value; save(); detail(); });
act('key', 'kfb', async () => { S.key = $('key').value.trim(); save(); toast(S.key ? 'Schlüssel gespeichert.' : 'Schlüssel gelöscht.'); if (avail) for (const s of S.watch) if (!avail.has(cn(s)) && exOf(s) === 'US') { await load(s); if (S.key && st[s].src !== 'td') { say(`${s}: ${st[s].err || 'Mit diesem Schlüssel kommen keine Kurse'}.`); st[s].err = ''; } } sortList(); detail(); });
act('q', 'askb', () => { const q = judge(S.sel), f = $('q').value.trim() || $('q').placeholder; const t = `${f}\n\nAktie: ${kz(S.sel)}${nm(S.sel) ? ' (' + nm(S.sel) + ')' : ''}, Richtung ${S.side > 0 ? 'Long' : 'Short'}, Stand ${new Date().toLocaleString('de-DE')}\n` + (q ? `Kurs ${usd(st[S.sel].px ?? q.price)}, ${S.prof === 'ay' ? `5-Tage-Schnitt ${usd(q.f.s5)}` : `EMA 9 ${nf(q.f.e9)}, EMA 21 ${nf(q.f.e21)}, EMA 50 ${nf(q.f.e50)}`}, Tagesspanne ${nf(q.f.adr, 1)} %\n${zahlen(S.sel)?.text || ''}\n` + explain(S.sel, q).map(([a, b, d, z]) => `- ${b}: ${(a ?? z) ? 'ja' : 'nein'} (${d})`).join('\n') : '') + `\n\nPrüfe das anhand dieser ${S.prof === 'ay' ? 'Regel für kurzfristige Gegenbewegungen: gekauft wird, wenn eine Aktie mit mindestens 2 % üblicher Tagesspanne mindestens 15 % unter ihrem 5-Tage-Hoch steht oder den dritten Tag in Folge fällt, auch ihr Index heute mindestens 0,3 % und in 5 Handelstagen mindestens 1 % verloren hat und sie sich vom Tagestief löst. Notfall-Stop drei Tagesspannen unter dem Einstieg, Verkauf per Limit eine Tagesspanne über dem Einstieg, sonst beim ersten Tagesschluss über dem 5-Tage-Schnitt, spätestens nach 5 Handelstagen. Bei Leerverkäufen gespiegelt.' : 'Rücksetzer-Regel (Rücksetzer an EMA 9 oder 21, Rückeroberung, 15-Minuten-Hoch, Stop am Tagestief).'} Antworte kurz auf Deutsch und nenne auch Gegenargumente. Keine Anlageberatung.`; window.open('https://claude.ai/new?q=' + encodeURIComponent(t), '_blank', 'noopener'); });
new ResizeObserver(() => { draw(); drawBt(); drawMc(); drawBil(); }).observe(document.body);

// ---------- Übungsdepot: kauft und verkauft ohne echtes Geld nach denselben Regeln wie der Rücktest ----------
const heuteUTC = () => new Date().toISOString().slice(0, 10), DK = 'ay-depot-1', jetzt = () => Math.floor(Date.now() / 1e3); let DP; try { DP = JSON.parse(localStorage.getItem(DK)); } catch {}
const depotNeu = () => ({ v: 4, t0: jetzt(), acct: S.acct, risk: S.risk, q0: null, z: {}, tr: [], w: {} }); if (!DP?.z || !Array.isArray(DP.tr)) DP = depotNeu();
const DPalt = !(DP.v >= 4); if (DPalt) { // neue AY-Regeln: nur ihr Depot beginnt von vorn, die anderen laufen weiter. Vom alten bleibt das Ergebnis stehen
  const A = DP.tr.filter(t => t.p === 'ay'); if (A.length) DP.vor = { n: A.length, v: A.filter(t => t.r <= 0).length, r: +A.reduce((x, t) => x + t.r, 0).toFixed(2), bis: heuteUTC() };
  for (const o of [DP.z, DP.w ??= {}]) for (const k in o) if (k.startsWith('ay|')) delete o[k]; DP.tr = DP.tr.filter(t => t.p !== 'ay'); DP.ab = { ay: jetzt() }; DP.qab = {}; DP.v = 4; }
const depotT0 = p => DP.ab?.[p] ?? DP.t0, depotQ0 = p => DP.ab?.[p] ? DP.qab?.[p] : DP.q0;
const depotSave = () => { try { localStorage.setItem(DK, JSON.stringify(DP)); } catch {} };
function depotOffen(p) { return [...new Set(Object.entries(DP.z).filter(([k, z]) => z.pos && (!p || k.startsWith(p + '|'))).map(([k]) => k.split('|')[1]))]; }
const depotWart = () => Object.keys(DP.z).filter(k => DP.z[k].markt && !DP.z[k].pos).map(k => k.split('|')[1]);
function depotAb(s) { let t = Infinity; for (const p in PROF) { const z = DP.z[p + '|' + s]; if (z) t = Math.min(t, z.last * 1e3); } return t; } // so weit zurück braucht das Depot Kerzen
function depotDabei() { let n = 0; for (const p in PROF) { for (const s of S.watch) if (!DP.z[p + '|' + s]) { DP.z[p + '|' + s] = { last: jetzt() }; n = 1; } for (const k in DP.z) if (k.startsWith(p + '|') && !DP.z[k].pos && !S.watch.includes(k.split('|')[1]) && !(DP.z[k].markt && DP.z[k].markt === Engine.ny(Date.now() / 1e3, exOf(k.split('|')[1])).d)) { delete DP.z[k]; n = 1; } } if (n) depotSave(); }
const depotStand = {}; let nachLauf = false;
const depotFehlt = s => { const x = st[s], ab = Math.max(depotAb(s) - DAY, Date.now() - 51 * DAY); return x?.src === 'live' && x.ab > ab ? ab : 0; }; // Kerzen zwischen letztem Besuch und dem, was schon geladen ist
async function depotNach() { // nach längerer Pause: ältere Kerzen gedrosselt holen, sonst sperrt die Kursquelle
  if (nachLauf) return; const L = [...new Set([...S.watch, ...depotOffen(), ...depotWart()])].filter(depotFehlt); if (!L.length) return; nachLauf = true; depotUi(); const von = Math.min(...L.map(depotFehlt));
  for (const k in HLI) { const x = st[k]; if (x?.src !== 'live' || !(x.ab > von)) continue; const bis = x.ab; try { for (const b of await candles(k, '15m', von, bis)) if (!x.m.has(b[0])) x.m.set(b[0], [b[0], ...b.slice(1).map(v => v * (IK[k] || 1))]); x.ab = von; x.ver++; } catch {} await sleep((20 + (bis - von) / DAY * 1.6) * 70); } // Indexkurse für denselben Zeitraum
  for (const s of L) { const ab = depotFehlt(s), x = st[s]; if (!ab) continue; const bis = x.ab; try { for (const b of await candles(s, '15m', ab, bis)) if (!x.m.has(b[0])) x.m.set(b[0], b); x.ab = ab; x.ver++; } catch {} await sleep((20 + (bis - ab) / DAY * 1.6) * 70); }
  nachLauf = false; depotAlle(true); depotUi();
}
function depotLauf(s) { // neue abgeschlossene Viertelstunden einer Aktie abarbeiten
  const c = calc(s), x = st[s]; if (!c?.last || !['live', 'file', 'td'].includes(x.src) || depotFehlt(s) || (!avail && exOf(s) !== 'DE')) return []; const ex = exOf(s), ik = idxOf(s), ib = ixBis(ik), alleK = c.bars.filter(b => b[0] + 900 <= (x.src === 'file' ? x.at : jetzt() - 10)), warten = alleK.filter(b => b[0] + 900 > ib).length <= 8; if (!ib && HLI[ik] && jetzt() - T0 / 1e3 < 300) return []; // erst mit den Indexkursen rechnen, aber höchstens zwei Stunden darauf warten
  const m = warten ? alleK.filter(b => b[0] + 900 <= ib) : alleK, lim = warten && m.length < alleK.length ? m.at(-1)?.[0] + 900 : x.src === 'file' ? x.at : jetzt() - 10; if (!m.length) return [];
  const L = Engine.ny(m[m.length - 1][0], ex).d, n = Engine.ny(lim, ex), offen = n.d > L || n.m >= Engine.dayEnd(L, ex) ? '' : L, key = m[m.length - 1][0] + offen; if (depotStand[s] === key) return []; depotStand[s] = key;
  const D = { d: c.daily.filter(q => q[0] <= L), m, ex, im: ixGang(ik) }, ev = [];
  for (const p in PROF) {
    const z = DP.z[p + '|' + s]; if (!z) continue; const alt = z.pos?.t, out = [], P = { ...Engine.DEF, ...PROF[p], partR: 3 };
    Engine.walk(s, D, 1, P, d => market(d, ex === 'DE' && ik), z, out, { offen, luecke: true, ende: d => Date.parse(d + (ex === 'DE' ? 'T16:30Z' : 'T21:00Z')) / 1e3 });
    for (const t of out) { DP.tr.push({ ...t, p }); for (const k in DP.w) if (k.startsWith(p + '|' + s + '|')) delete DP.w[k]; if (t.t !== alt) ev.push({ p, s, kauf: t }); ev.push({ p, s, verkauf: t }); }
    if (z.pos && z.pos.t !== alt) ev.push({ p, s, kauf: z.pos });
  }
  return ev;
}
function depotAlle(nach) {
  depotDabei(); if (DP.q0 == null && st.QQQ?.src === 'live' && st.QQQ.px) { DP.q0 = st.QQQ.px; depotSave(); } for (const p in DP.ab || {}) if (!DP.qab[p] && st.QQQ?.src === 'live' && st.QQQ.px) { DP.qab[p] = st.QQQ.px; depotSave(); }
  const da = new Set([...S.watch, ...depotOffen(), ...depotWart()]), ev = []; let lief = 0; for (const s of da) { const v = depotStand[s]; ev.push(...depotLauf(s)); if (depotStand[s] !== v) lief = 1; } if (!lief) return; depotSave(); depotUi();
  const mein = ev.filter(e => e.p === S.prof), k = mein.filter(e => e.kauf).length, v = mein.filter(e => e.verkauf); if (!mein.length) return;
  if (nach) return toast(`Übungsdepot nachgetragen: ${k} ${k === 1 ? 'Kauf' : 'Käufe'}, ${v.length} ${v.length === 1 ? 'Verkauf' : 'Verkäufe'}.`);
  const T = mein.map(e => e.kauf ? `${zk(e.s)} gekauft zu ${usd(e.kauf.entry, e.s)}` : `${zk(e.s)} verkauft zu ${usd(e.verkauf.exit, e.s)} (${e.verkauf.why}), ${sg(e.verkauf.r)} R`).join('. '); toast('Übungsdepot: ' + T + '.'); if (S.alarm && v.length) { beep(); notify('Übungsdepot: ' + T + '.'); }
}
const depotEma = (p, z) => PROF[p].s5 ? 5 : z.pos.over9 ? 9 : 21; // Ausstiegslinie: 5-Tage-Schnitt, EMA 9 oder EMA 21
function depotLage(p, s) { // was mit einer offenen Position gerade zu tun ist
  const z = DP.z[p + '|' + s], c = calc(s), x = st[s], ex = exOf(s), px = pxOf(s) ?? z.pos.entry, n = depotEma(p, z), ema = c?.f ? (n === 5 ? fJ(s).s4 : c.f['e' + n]) : null, letzter = n === 5 && z.pos.n >= PROF[p].days - 1, se = sess(Date.now(), ex), frisch = se.open && x?.px && c?.last === se.d, m = Engine.ny(Date.now() / 1e3, ex).m, teil = { ...Engine.DEF, ...PROF[p] }.part;
  const lage = frisch && px <= z.pos.stop ? 'stop' : frisch && teil && !z.pos.partDone && px >= z.pos.target ? 'ziel' : frisch && (letzter || (ema && m >= Engine.dayEnd(se.d, ex) - 15 && (n === 5 ? px > ema : px < ema))) ? 'schluss' : 'halten';
  return { pos: z.pos, px, ema, n, lage, letzter, r: z.pos.r + z.pos.left * (px * (1 - Engine.DEF.slip / 100) - z.pos.entry) / z.pos.R };
}
function depotWach() { // Verkaufshinweise, je Position und Tag einmal
  for (const s of depotOffen(S.prof)) { const q = depotLage(S.prof, s); if (q.lage === 'halten') continue; const k = [S.prof, s, q.lage, Engine.ny(Date.now() / 1e3, exOf(s)).d].join('|'); if (DP.w[k]) continue; DP.w[k] = 1; depotSave();
    const t = `Übungsdepot, ${zk(s)}: ` + { stop: `Stop ${usd(q.pos.stop, s)} erreicht, verkaufen.`, ziel: PROF[S.prof].ziel ? `Verkaufskurs ${usd(q.pos.target, s)} erreicht, verkaufen.` : '3 R erreicht, 15 % verkaufen.', schluss: q.letzter ? 'fünfter Handelstag nach dem Kauf. Heute zum Schluss verkaufen.' : `kurz vor Schluss ${q.n === 5 ? 'über dem 5-Tage-Schnitt' : `unter der EMA ${q.n}`} (${usd(q.ema, s)}). Heute zum Schluss verkaufen.` }[q.lage]; toast(t); if (S.alarm) { beep(); notify(t); } }
}
function depotKonto(p) { // Reihenfolge wie im Rücktest: Risiko je Trade, Obergrenze je Aktie, kein Kredit
  const cap = (PROF[p].maxPos || Engine.DEF.maxPos) / 100, zu = DP.tr.filter(t => t.p === p), auf = depotOffen(p).map(s => ({ s, ...depotLage(p, s) })), ev = [];
  for (const t of zu) ev.push([t.t, 1, t], [t.t2, 0, t]); for (const q of auf) ev.push([q.pos.t, 1, q.pos]); ev.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let k = DP.acct, inv = 0; const sz = new Map(); for (const [, kauf, t] of ev) { if (kauf) { const g = k * Math.min(DP.risk / t.width, cap); if (inv + g > k * 1.0001) continue; sz.set(t, g); inv += g; } else if (sz.has(t)) { const g = sz.get(t); inv -= g; k += g * t.width / 100 * t.r; } }
  let wert = k; for (const q of auf) { q.sz = sz.get(q.pos) || 0; wert += q.sz * q.pos.width / 100 * q.r; } return { zu, auf, wert, inv, k, sz, r: zu.reduce((x, t) => x + t.r, 0) + auf.reduce((x, q) => x + q.r, 0) };
}
let UP = S.prof; const uz = t => { const d = new Date(t * 1e3); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ', ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
function setze(id, h) { const e = $(id); if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; } }
function depotUi() {
  const K = depotKonto(UP), pr = 100 * (K.wert / DP.acct - 1), v = K.zu.filter(t => t.r <= 0).length, q = depotQ0(UP) && st.QQQ?.px ? 100 * (st.QQQ.px / depotQ0(UP) - 1) : null, n = K.zu.length, tag = p => dt(new Date(depotT0(p) * 1e3).toISOString().slice(0, 10)), start = uz(depotT0(UP));
  $('uh').textContent = !n && !K.auf.length ? 'Übungsdepot: noch kein Kauf' : `Übungsdepot: ${sg(pr)} % seit ${tag(UP)}`;
  setze('uk', [['Depotwert', nf(K.wert, 0) + ' $', `Start mit ${nf(DP.acct, 0)}\u00a0$`], ['Offen', K.auf.length, `${nf(100 * K.inv / K.k, 0)} % investiert`], ['Abgeschlossen', n, n ? `davon ${v} mit Verlust` : 'noch keiner'], ['Ergebnis', sg(K.r) + ' R', q == null ? 'Vergleich mit QQQ folgt' : `QQQ seit Start ${sg(q)} %`]].map(a => `<div><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join(''));
  const W = { stop: 'Stop erreicht, verkaufen', ziel: PROF[UP].ziel ? 'Verkaufskurs erreicht, verkaufen' : '3 R erreicht, 15 % verkaufen', schluss: 'Heute zum Schluss verkaufen', halten: 'Halten' };
  setze('uo', K.auf.length ? K.auf.sort((a, b) => (a.lage === 'halten') - (b.lage === 'halten') || b.r - a.r).map(o => `<article><div>${akn(o.s)} <span class="mut">${esc(nm(o.s) || '')}</span></div><div class="ur"><b>${sg(o.r)} R</b> <span class="mut">${sg(100 * (o.px / o.pos.entry - 1))} %</span></div><p>Kauf ${uz(o.pos.t)} zu ${usd(o.pos.entry, o.s)}, jetzt ${usd(o.px, o.s)}. Stop ${usd(o.pos.stop, o.s)}${o.ema ? (o.n === 5 ? `, Verkauf per Limit bei ${usd(o.pos.target, o.s)}, sonst bei Schluss über ${usd(o.ema, o.s)}` : `, EMA ${o.n} ${usd(o.ema, o.s)}`) : ''}.${zahlen(o.s)?.warn ? ` ${zahlen(o.s).text}` : ''} ${o.sz ? `Einsatz ${nf(o.sz, 0)}\u00a0$.` : 'Kein Geld mehr frei, zählt nur beim Ergebnis in R.'}</p><span class="us${o.lage === 'halten' ? '' : ' los'}">${W[o.lage]}</span></article>`).join('') : `<p class="mut">Zurzeit keine offene Position. Das Depot prüft seit ${start} Uhr jede Viertelstunde alle ${S.watch.length} Aktien deiner Liste${UP === 'ay' ? ' und kauft bei Kaufsignalen aus dem ganzen Markt mit, solange die Seite offen ist' : ''}.</p>`);
  $('ud').hidden = !n; if (n) { $('us').textContent = `${n} ${n === 1 ? 'abgeschlossener Trade' : 'abgeschlossene Trades'}`; setze('ub', [...K.zu].sort((a, b) => b.t2 - a.t2).map(t => `<tr><td>${uz(t.t)}</td><td>${akn(t.sym)}</td><td>${nf(t.entry)}</td><td>${nf(t.exit)}</td><td><b>${sg(t.r, 2)} R</b></td><td>${uz(t.t2)}, ${t.why}</td></tr>`).join('')); }
  const an = Object.keys(PROF).filter(p => p !== UP).map(p => { const k = depotKonto(p); return `${PN[p]} ${sg(100 * (k.wert / DP.acct - 1))} % seit ${tag(p)} (${k.zu.length + k.auf.length} ${k.zu.length + k.auf.length === 1 ? 'Kauf' : 'Käufe'})`; });
  $('un').textContent = `${nachLauf ? 'Die Seite trägt gerade verpasste Tage nach. ' : ''}Zum Vergleich: ${an.join(', ')}. Risiko ${nf(DP.risk, 1)} % pro Trade, höchstens ${PROF[UP].maxPos || Engine.DEF.maxPos} % je Aktie, kein Kredit, Beträge ohne Währungsumrechnung.${UP === 'ay' && DP.vor ? ` Mit den früheren AY-Regeln kam das Depot bis ${dt(DP.vor.bis)} auf ${sg(DP.vor.r)} R aus ${DP.vor.n} ${DP.vor.n === 1 ? 'Trade' : 'Trades'}.` : ''} Aussagekräftig wird das Ergebnis erst nach etwa 100 abgeschlossenen Trades.`;
}
seg('up', () => UP, v => { UP = v; depotUi(); });
{ let sicher = 0; $('ux').addEventListener('click', () => { if (Date.now() - sicher > 6000) { sicher = Date.now(); $('ux').textContent = 'Wirklich alles löschen?'; setTimeout(() => { $('ux').textContent = 'Depot neu starten'; sicher = 0; }, 6000); return; } sicher = 0; $('ux').textContent = 'Depot neu starten'; DP = depotNeu(); for (const s in depotStand) delete depotStand[s]; depotDabei(); depotSave(); depotUi(); toast(`Das Übungsdepot startet neu mit ${nf(DP.acct, 0)} $.`); }); }

// ---------- Auffälligkeiten: alle 10 Sekunden geprüft, unabhängig von den Kaufregeln ----------
// Vergleichswerte und ältere Auffälligkeiten kommen aus puls.json (alle rund 15 Minuten neu), die Bewegung selbst aus den Livekursen.
const PSK = 'ay-puls-1', PL = Puls.LIM, PH = {}, ZA = {}, T0 = Date.now(); let PU = null, PE = [], QB = null, eigenLauf = false, pulsZeit = 0;
try { const j = JSON.parse(localStorage.getItem(PSK)); if (j?.v === 1 && Array.isArray(j.e)) PE = j.e.filter(e => e && e.s && e.t); } catch {}
function pulsSave() { const n = Date.now() / 1e3; PE = [...PE.filter(e => !e.m && n - e.t < 40 * 86400).slice(-300), ...PE.filter(e => e.m && n - e.t < 5 * 86400).slice(-150)]; try { localStorage.setItem(PSK, JSON.stringify({ v: 1, e: PE })); } catch {} }
async function getPuls() { try { const r = await fetch('puls.json?' + FILE.t, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j?.v === 1 && j.s) { const neu = !!PU; PU = j; for (const s in j.s) if (j.s[s].n) NAMES[s] ??= j.s[s].n; dirty = true; pulsAbruf(neu); } } } catch {} }
const SEH = new Set(); function pulsAbruf(melden) { // neue Auffälligkeiten aus dem Kursabruf melden, für Aktien ohne Livekurs der einzige Weg
  const T = [], sicht = new Set(S.watch); for (const s of S.watch) for (const e of PU.s[s]?.e || []) { const k = s + e[0]; if (SEH.has(k)) continue; SEH.add(k); if (melden && armed && sicht.has(s) && Date.now() / 1e3 - e[0] < 6300 && !PE.some(p => p.s === s && p.a === 's' && p.t >= e[0] && p.t <= e[0] + 1800)) T.push([`${s} ${pfeil(e[3])}`, `${s} auffällig: ${sg(e[1])} % zwischen ${uhr(e[0])} und ${uhr(e[0] + 900)} Uhr, Umsatz ${mal(e[4])} üblich.${grundText(s, { r: e[1], ri: 0, d: Engine.ny(e[0], exOf(s)).d })}`]); }
  pulsMeld(T);
}
const pprof = s => PU?.s[s] || st[s]?.pp || null, fhFrisch = x => !!x?.fh && Date.now() - x.fh.t < 120000;
const pxLebt = s => { const x = st[s]; return !!x?.px && (fhFrisch(x) || (x.src === 'live' && Date.now() - lastTick < 30000)); };
const ixName = s => IXN[pprof(s)?.ix || (exOf(s) === 'DE' ? idxOf(s) : 'QQQ')];
function letzterTag(ex) { const n = Engine.ny(Date.now() / 1e3, ex), e = Engine.dayEnd(n.d, ex), zu = e > 0 && n.m >= e; let d = n.d, w = n.d; const um = (d, k) => { const v = new Date(d + 'T12:00Z'); v.setUTCDate(v.getUTCDate() + k); return v.toISOString().slice(0, 10); };
  if (!zu) do d = um(d, -1); while (!Engine.dayEnd(d, ex)); if (zu || !e) do w = um(w, 1); while (!Engine.dayEnd(w, ex)); return { letzter: d, naechster: w, nach: zu }; } // letzter abgeschlossener und nächster (oder laufender) Handelstag
function preisUm(s, t) { // Kurs zu einem früheren Zeitpunkt: gemerkter Livekurs, sonst aus der Viertelstunden-Kerze geschätzt
  let b = null; for (const p of PH[s] || []) if (Math.abs(p[0] - t) <= 40 && (!b || Math.abs(p[0] - t) < Math.abs(b[0] - t))) b = p; if (b) return b[1];
  const now = Date.now() / 1e3, k = st[s].m.get(Math.floor(t / 900) * 900); if (!k) return null; const lang = Math.min(900, now - k[0]); return k[1] + (k[4] - k[1]) * Math.min(1, (t - k[0]) / lang);
}
function pulsUmsatz(s, k, auf) { // Umsatz einer Viertelstunde im Verhältnis zum üblichen; null, solange sie nicht fertig oder nicht bekannt ist
  const p = pprof(s), x = st[s]; if (!p || k < 0) return null; const t = auf + k * 900, d = Engine.ny(t, exOf(s)).d, v = x?.vol?.get(t), ok = x?.volAt >= t + 900, q = v && p.mv[k] ? v / p.mv[k] : null; if (q && (ok || q >= PL.v)) return q; return p.qd === d ? p.q[k] ?? null : null;
}
function pulsJetzt(s) { // was die Aktie gerade macht: live | außerbörslich | letzte fertige Kerze
  const x = st[s], p = pprof(s), ex = exOf(s), now = Date.now() / 1e3; if (!x) return null; const n = Engine.ny(now, ex), z = sess(Date.now(), ex);
  if (ex === 'US' && pxLebt(s) && pxLebt('QQQ')) {
    const I = st.QQQ;
    if (z.open) { const m = n.m - Engine.EX[ex].open + now % 60 / 60, auf = Math.round((now - m * 60) / 900) * 900, frueh = m < 15, a = frueh ? x.m.get(auf)?.[1] : preisUm(s, now - 900), i = frueh ? I.m.get(auf)?.[1] : preisUm('QQQ', now - 900), sd = p && Puls.ueblich(p.sd, m);
      if (a && i && sd) { const k = Math.floor(m / 15); return { art: 'live', d: n.d, r: 100 * (x.px / a - 1), ri: 100 * (I.px / i - 1), z: (Math.log(x.px / a) - Math.log(I.px / i)) / sd, min: frueh ? Math.max(1, Math.floor(m)) : 15, v: pulsUmsatz(s, k - 1, auf), sp: p.sp[k], kurz: k > p.sd.length - 5 }; } }
    else { const T = letzterTag(ex), c = calc(s), q = calc('QQQ'), a = c?.F.at(-1), i = q?.F.at(-1); if (a?.d === T.letzter && i?.d === T.letzter) { c.tsd ??= Puls.tagsd(c.daily, new Map(q.daily.map(b => [b[0], b[4]]))) || .03; const rel = Math.log(x.px / a.c) - Math.log(I.px / i.c), ab = Math.max(PL.vorMin / 100, PL.vorSd * c.tsd); return { art: 'vor', d: T.naechster, nach: T.nach, r: 100 * (x.px / a.c - 1), ri: 100 * (I.px / i.c - 1), z: PL.live * rel / ab, ab: 100 * ab }; } }
  }
  if (p?.l) { const [t, r, rel, zz, v] = p.l, auf = Engine.ny(t, ex).m - Engine.EX[ex].open; return { art: 'kerze', t, r, ri: r - rel, z: zz, v, sp: z.open ? p.sp[auf / 15 + 1] : null, kurz: auf / 15 + 1 > p.sd.length - 5 }; }
  return null;
}
const pfeil = z => z > 0 ? '▲' : '▼', mal = x => nf(x, x < 10 ? 1 : 0) + '-fach';
function pulsMeld(L) { if (!L.length) return; const t = L.length < 3 ? L.map(x => x[1]).join(' ') : `${L.length} Aktien auffällig: ${L.map(x => x[0]).join(', ')}.`; toast(t); if (S.alarm) { beep(); notify(t); } }
function pulsLauf() {
  const now = Date.now() / 1e3, sicht = new Set(S.watch), T = []; let neu = 0; pulsZeit = Date.now();
  for (const s of new Set(['QQQ', ...S.watch])) { const x = st[s]; if (x?.fh && !fhFrisch(x) && x.src === 'file' && x.px != null) { x.px = null; dirty = true; } if (pxLebt(s)) { const h = PH[s] ??= []; h.push([now, x.px]); while (h[0][0] < now - 1000) h.shift(); } else delete PH[s]; }
  if (armed && !filling && !booting) for (const s of S.watch) {
    const q = pulsJetzt(s); if (!q || q.art === 'kerze' || Math.abs(q.z) < PL.live) { ZA[s] = 0; continue; } ZA[s] = (ZA[s] || 0) + 1; if (ZA[s] < 2) continue; // erst wenn zwei Prüfungen nacheinander dasselbe zeigen
    const g = Math.sign(q.z), a = q.art === 'live' ? 's' : 'v', stufe = a === 'v' && Math.abs(q.z) >= 2 * PL.live ? 2 : 1;
    if (PE.some(e => e.s === s && e.a === a && (a === 's' ? now - e.t < (Math.sign(e.z) === g ? PL.ruhe : 900) : e.d === q.d && Math.sign(e.z) === g && e.st >= stufe))) continue;
    PE.push({ s, t: Math.round(now), a, d: q.d, r: +q.r.toFixed(2), rel: +(q.r - q.ri).toFixed(2), z: +q.z.toFixed(2), p: st[s].px, st: stufe, ix: ixName(s) }); neu = 1;
    if (sicht.has(s)) T.push([`${s} ${pfeil(g)}`, a === 's' ? `${s} auffällig: ${sg(q.r)} % in ${q.min} Min., ${ixName(s)} ${sg(q.ri)} %.${grundText(s, q)} Umsatz wird noch geprüft.` : `${s} auffällig ${q.nach ? 'nach Börsenschluss' : 'vor Börsenöffnung'}: ${sg(q.r)} % seit dem letzten Schluss.${grundText(s, { ...q, vor: true })}`]);
  }
  marktLauf(now); for (const e of PE) {
    if (e.a === 's' && e.v == null && now - e.t < 5 * 86400) { const m = Engine.ny(e.t, exOf(e.s)).m - Engine.EX[exOf(e.s)].open, k = Math.floor(m / 15), auf = Math.floor(e.t / 900) * 900 - k * 900, a = pulsUmsatz(e.s, k, auf), b = pulsUmsatz(e.s, k - 1, auf); // die Bewegung kann in der Kerze davor begonnen haben
      if (a != null || b >= PL.v) { e.v = +Math.max(a ?? 0, b ?? 0).toFixed(2); neu = 1; if (e.v >= PL.v && now - e.t < 3600 && armed && sicht.has(e.s)) T.push([e.s + ' ' + pfeil(e.z), `${e.s}: Umsatz bestätigt, ${mal(e.v)} üblich.`]); } }
    if (e.h1 === undefined || e.h3 === undefined) { const v = e.h1, w = e.h3; pulsDanach(e, now); if (e.h1 !== v || e.h3 !== w) neu = 1; }
  }
  if (neu) pulsSave(); pulsMeld(T); pulsUi(); grundUi(); pulsListe(); rows();
}
function pulsDanach(e, now) { // wie es nach 1 und 3 Stunden stand; außerbörsliche ab Eröffnung, höchstens bis Börsenschluss
  if (!st[e.s]) { if (now - e.t > 21600) { e.h1 ??= null; e.h3 ??= null; } return; } // Aktien außerhalb der Liste wertet nur der Kursabruf aus
  const ex = exOf(e.s), x = st[e.s], b = calc(e.s)?.days.get(e.d), o = Engine.EX[ex].open, alt = now - e.t > 12 * 86400; if (!b?.length || Engine.ny(b[0][0], ex).m !== o) { if (alt) { e.h1 ??= null; e.h3 ??= null; } return; }
  const auf = b[0][0], ende = auf + (Engine.dayEnd(e.d, ex) - o) * 60, von = e.a === 'v' ? auf : e.t, p0 = e.a === 'v' ? b[0][1] : e.p, bis = x.src === 'file' ? x.at : now;
  for (const h of [1, 3]) { const k = 'h' + h; if (e[k] !== undefined) continue; const t = Math.min(von + h * 3600, ende); if (t - von < 1800) { e[k] = null; continue; } const c = b.find(c => c[0] < t && t <= c[0] + 900); if (c && bis >= c[0] + 900) e[k] = +(100 * ((c[1] + (c[4] - c[1]) * (t - c[0]) / 900) / p0 - 1)).toFixed(2); else if (alt) e[k] = null; }
}
function pulsAlle(markt) { // eigene Live-Hinweise und die aus dem Kursabruf, jede Anomalie nur einmal
  const da = new Set(S.watch); if (markt) for (const s in PU?.s || {}) if (PU.s[s].a !== 'F') da.add(s); const out = PE.filter(e => da.has(e.s)).map(e => ({ ...e }));
  for (const s of da) for (const [t, r, rel, z, v, h1, h3, zu] of PU?.s[s]?.e || []) { const l = out.find(e => e.s === s && e.a === 's' && e.t >= t && e.t <= t + 1800 && Math.sign(e.z) === Math.sign(z)); if (l) { l.v = Math.max(l.v || 0, v); if (h1 != null) l.h1 ??= h1; if (h3 != null) l.h3 ??= h3; continue; }
    const vorbei = Date.now() / 1e3 - t > 12 * 3600; out.push({ s, t, a: 'k', r, rel, z, v, h1: h1 ?? (zu || vorbei ? null : undefined), h3: h3 ?? (zu || vorbei ? null : undefined), ix: ixName(s) }); }
  return out.sort((a, b) => b.t - a.t);
}
const pulsAktiv = s => { const now = Date.now() / 1e3; let b = null; for (const e of PE) if (e.s === s && (e.a === 's' ? now - e.t < 3600 : now < e.t + 4 * 86400 && e.d === letzterTag(exOf(s)).naechster && !sess(Date.now(), exOf(s)).open)) b = e; for (const e of PU?.s[s]?.e || []) if (now - e[0] < 6300 && (!b || e[0] > b.t)) b = { s, t: e[0], a: 'k', z: e[3] }; if (!b && vonMarkt(s) && MA?.s[s]) { const q = ausMarkt(s); if (q.n >= 1 && q.d === Engine.ny(now, 'DE').d) b = { s, t: q.at, a: 't', z: q.z }; } return b; };
const uhr = t => new Date(t * 1e3).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
// ---------- Bewegung heute und ganzer Markt ----------
// Eine Tagesbewegung gegen den Index gilt als Anomalie ab dem 2-Fachen eines normalen Tages, mit dreifachem Umsatz ab dem 1,5-Fachen, jeweils ab 3 % (deutsche Aktien 2 %).
const TG = { z: 2, zv: 1.5, v: 3, r: { US: 3, DE: 2 } }, WO = n => n < .55 ? ['üblich', 'w0'] : n < 1 ? ['mehr als üblich', 'w1'] : ['Anomalie', 'w2'];
let MA = null, MS = null, MU = false, MQ = [], mqT = 0, ML = { neu: [], alt: [] }, marktMehr = false; const PM = {}, ZM = {}, MT = {}; const einmal = (s, g, now) => { const k = s + g, alt = MT[k]; if (alt && now - alt < PL.ruhe) return false; MT[k] = now; return true; }; // dieselbe Aktie in dieselbe Richtung höchstens einmal je Stunde melden
 // MA = markt.json, PM = Kurse der letzten Minuten für Aktien außerhalb der Liste
async function getMarkt() { try { const r = await fetch('markt.json?' + FILE.t, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j?.v === 1 && j.s) { MA = j; heim = {}; for (const k of ['DAX', 'MDAX', 'SDAX']) for (const s of ixAlle(k)) heim[s] ??= k; for (const s in FILE.s) if (FILE.s[s].x === 'DE') heim[s] ??= FILE.s[s].ix; } } } catch {} ML = marktListe(); marktUi(); await aktienHolen([...new Set(mitlauf())].filter(vonMarkt)); kaufSuche(); }
const staerke = q => { const z = Math.abs(q.z), r = Math.abs(q.r), an = q.vor ? Math.abs(q.r - q.ri) >= PL.vorMin && z >= PL.vorSd : r >= TG.r[q.ex] && (z >= TG.z || (z >= TG.zv && q.v >= TG.v)); return an ? Math.max(1, z / TG.z) : Math.min(.99, z / TG.z); };
const tagUmsatz = (p, d) => { if (p?.qd !== d) return null; let a = 0, b = 0; p.q.forEach((q, k) => { if (q != null && p.mv[k]) { a += q * p.mv[k]; b += p.mv[k]; } }); return b ? a / b : null; }; // bisheriger Tagesumsatz im Verhältnis zum üblichen
function qqqBasis() { const T = letzterTag('US'), f = pxLebt('QQQ') && calc('QQQ')?.F.find(f => f.d === T.letzter); return f ? { T, ri: 100 * (st.QQQ.px / f.c - 1), offen: sess().open } : null; }
function tagLive(s, B = qqqBasis()) { // Bewegung seit dem letzten Schluss mit Livekurs, auch für Aktien außerhalb der Liste
  const p = PU?.s[s], px = fhFrisch(st[s]) ? st[s].fh.p : Date.now() - lastTick < 30000 ? +MID[cn(s)] : 0; if (!B || !p?.tg || p.x !== 'US' || !px || !(p.fuer > B.T.letzter && p.fuer <= B.T.naechster)) return null;
  const [c, td, adr, h5, dn] = p.tg, q = { s, ex: 'US', live: 1, vor: !B.offen, px, r: 100 * (px / c - 1), ri: B.ri, ix: 'Nasdaq 100', adr, h5, dn, v: B.offen ? tagUmsatz(p, B.T.naechster) : null }; q.z = 100 * (Math.log(px / c) - Math.log(1 + B.ri / 100)) / td; q.n = staerke(q); return q;
}
function tagJetzt(s) { // dasselbe für eine Aktie der Liste, ohne Livekurs aus dem letzten Stand der Kursdatei
  const L = tagLive(s); if (L) return L; if ((gast(s) || vonMarkt(s)) && MA?.s[s]) return ausMarkt(s); const c = calc(s), x = st[s], r = chg(s), ex = exOf(s), k = ex === 'DE' ? idxOf(s) : 'QQQ', I = idxDays(k); if (!c?.last || r == null || !I?.length) return null;
  const ri = (x.src === 'file' ? ixGang(k)(c.last, x.at) : null) ?? ixStand(k, c.last, false), p = pprof(s), sd = Puls.tagsd(c.daily.filter(b => b[0] < c.last), new Map(I.map(b => [b[0], b[b.length - 1]]))), td = p?.tg?.[1] ?? (sd ? 100 * sd : null); if (ri == null || !td) return null;
  const q = { s, ex, d: c.last, at: x.at, px: pxOf(s), r, ri, ix: IXN[k], v: tagUmsatz(p, c.last), adr: c.f?.adr, h5: c.f?.hi5, dn: c.f?.dn }; q.z = 100 * (Math.log(1 + r / 100) - Math.log(1 + ri / 100)) / td; q.n = staerke(q); return q;
}
function ausMarkt(y) { const [n, ex, px, r, z, v, at, adr, h5, dn] = MA.s[y], I = (ex === 'DE' && MA.ix[heim[kz(y)]]) || MA.ix[ex], q = { s: kz(y), y, name: n, ex, d: I[1], at, px, r, ri: I[2], ix: IXN[I[0]], z, v, adr, h5, dn }; q.n = staerke(q); return q; }
const inListeQ = q => S.watch.includes(q.y || q.s) || (S.watch.includes(q.s) && (q.ex === 'DE') === (exOf(q.s) === 'DE')); // steht die Aktie dieser Zeile in der eigenen Liste?
function marktListe() { // neu = heutiger Handelstag oder live, alt = letzte Sitzung einer Börse, die heute noch nicht offen war
  const neu = [], alt = [], da = new Set(), B = qqqBasis(), heute = { US: Engine.ny(Date.now() / 1e3).d, DE: Engine.ny(Date.now() / 1e3, 'DE').d }, rein = q => (q.live || q.d === heute[q.ex] ? neu : alt).push(q);
  for (const s in PU?.s || {}) if (PU.s[s].a !== 'F') { const q = tagLive(s, B) || (S.watch.includes(s) ? tagJetzt(s) : null); if (q) { rein(q); da.add(s); } }
  for (const s of S.watch) if (!da.has(s) && !HLI[s]) { const q = tagJetzt(s); if (q) { rein(q); da.add(s); } }
  for (const y in MA?.s || {}) { const s = kz(y); if (!da.has(y) && !(da.has(s) && (MA.s[y][1] === 'DE') === (exOf(s) === 'DE'))) rein(ausMarkt(y)); }
  for (const L of [neu, alt]) L.sort((a, b) => b.n - a.n); return { neu, alt };
}
// ---------- Aktien außerhalb der Liste: Kerzen aus a/<Kürzel>.json, damit Regeln und Detailansicht auch für sie rechnen ----------
const AK = {}, gast = s => !S.watch.includes(s) && s in AK, hlOk = s => !!avail?.has(cn(s)) && !!PU?.s[s]?.tg && PU.s[s].a !== 'F'; // AK: Kürzel -> { t: Stand der Marktdatei, z: Termine, lauf, fehlt }
async function aktieHolen(s) {
  const a = AK[s] ??= {}, t = MA?.t || 0; if (a.t === t) return; if (a.lauf) return a.lauf;
  return a.lauf = (async () => { await null; try { const e = eigKey(s), hier = e !== s; if (!hier && !MA?.f?.includes(s)) throw 0; const r = hier ? null : await fetch(`a/${s}.json?${t}`, { cache: 'no-store' }), j = hier ? { v: 1, ...FILE.s[e], z: QT?.s[e] } : r.ok ? await r.json() : null; if (j?.v !== 1 || !j.m?.length) throw 0;
    a.z = j.z; a.fehlt = false; NAMES[s] ??= MA.s[s]?.[0]; const x = st[s] ??= { d: [], m: new Map(), px: null, src: 'load', ver: 0 }; if ((S.watch.includes(s) && !vonMarkt(s)) || ['live', 'td'].includes(x.src)) return;
    x.d = j.d; x.m = new Map(j.m.map(b => [b[0], b])); x.at = j.at; x.src = 'file'; x.err = ''; x.px = hlOk(s) && Date.now() - lastTick < 30000 ? +MID[cn(s)] || null : null; x.ver++; dirty = true;
  } catch { a.fehlt = !st[s]?.d.length; if (a.fehlt && S.watch.includes(s)) mk(s).err = 'Gerade keine Kurse'; } finally { a.t = t; a.lauf = null; } })();
}
async function aktienHolen(L) { L = L.filter(s => !(AK[s]?.t === (MA?.t || 0)) && !AK[s]?.lauf && (vonMarkt(s) || !S.watch.includes(s))); if (!L.length || !MA) return; const q = [...L]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await aktieHolen(q.shift()); })); marktUi(); }
async function zeigAktie(s, von = '') { // Detailansicht öffnen, auch für Aktien außerhalb der Liste. von = Indextabelle, aus der sie angetippt wurde
  vonIx = von;
  if (!S.watch.includes(s)) { AK[s] ??= {}; st[s] ??= { d: [], m: new Map(), px: null, src: 'load', ver: 0 }; NAMES[s] ??= MA?.s[s]?.[0]; }
  S.sel = s; save(); rows(); head(); $('cu').textContent = cur(s); detail(true); $('det').scrollIntoView(); if (!gast(s)) return;
  await aktieHolen(s); if (S.sel !== s) return; if (AK[s].fehlt && !hlOk(s)) st[s].err = 'Für diese Aktie gibt es gerade keine Kerzen'; detail(true);
  if (hlOk(s) && st[s].src !== 'live') { try { await load(s); sub(s); } catch {} if (S.sel === s) detail(); } // mit Livekursen auch die Kerzen live
}
// ---------- Tabellen der deutschen Indizes: Kurse aus markt.json, Regeln aus den Kerzen je Aktie, geladen nur für offene Tabellen ----------
const IXT = ['DAX', 'MDAX', 'SDAX', 'TECDAX'], ixO = {}; let vonIx = ''; // ixO = Reihenfolge je Tabelle, vonIx = Tabelle, aus der die gezeigte Aktie stammt
const ixAlle = k => (MA?.x?.[k] || '').split(' ').filter(Boolean), ixKey = s => S.watch.includes(s) && exOf(s) === 'DE' ? s : s + '.DE'; // eigene Aktien unter ihrem Kürzel der Liste
const deutsche = (s, t) => { const n = t.trim().toLowerCase(), D = Object.keys(MA?.s || {}).filter(y => MA.s[y][1] === 'DE'); return MA?.s[s] ? (MA.s[s][1] === 'DE' ? s : '') : MA?.s[s + '.DE'] ? s + '.DE' : n.length > 2 ? D.find(y => MA.s[y][0].toLowerCase() === n) || D.find(y => MA.s[y][0].toLowerCase().startsWith(n)) || D.find(y => MA.s[y][0].toLowerCase().includes(' ' + n)) || '' : ''; }; // Kürzel oder Name -> deutsche Aktie der Marktdatei
const ixRegel = k => st[k]?.d.length || st[k]?.m.size ? judge(k) : null;
function ixOrdnung(k, jetzt) { // erfüllte Regeln, Tagesänderung oder Name. Neu sortiert wird nur bei neuen Daten und nicht unter dem Finger
  const L = ixAlle(k), da = L.every(s => ixKey(s) === s || AK[ixKey(s)]?.t === MA.t), g = [S.ixs, MA.t, S.prof, S.side, da, L.length].join(); if (ixO[k]?.g === g || (!jetzt && ixO[k] && Date.now() - hand < 2500 && ixO[k].L.length === L.length)) return ixO[k].L;
  const W = Object.fromEntries(L.map(s => { const y = ixKey(s), q = S.ixs === 'k' ? ixRegel(y) : null, r = y === s ? chg(s) : MA.s[y]?.[3]; return [s, [q ? (q.signal ? 100 + q.f.adr / 100 : 0) + cnt(q) : -1, r ?? -999, (MA.s[s + '.DE']?.[0] || s).toLowerCase()]]; })), N = (a, b) => W[a][2].localeCompare(W[b][2], 'de');
  L.sort(S.ixs === 'n' ? N : S.ixs === 'r' ? (a, b) => W[b][1] - W[a][1] || N(a, b) : (a, b) => W[b][0] - W[a][0] || N(a, b)); ixO[k] = { g, L }; return L;
}
function ixZeile(s) {
  const y = ixKey(s), m = MA.s[s + '.DE'], eig = S.watch.includes(y), px = y === s ? pxOf(s) : m?.[2], r = y === s ? chg(s) : m?.[3], q = ixRegel(y), K = need(), a = m ? staerke(ausMarkt(s + '.DE')) : 0, n = m?.[0] || nm(s) || s;
  return `<tr data-y="${esc(s)}"${S.sel === y ? ' aria-current="true"' : ''}><td><button type="button">${esc(n)}</button><small>${esc(s)}${a >= 1 ? ` <span class="pz${m[4] > 0 ? ' g' : ''}">${pfeil(m[4])} Anomalie</span>` : ''}${eig ? ' deine Aktie' : ''}</small></td><td>${px ? nf(px) : '–'}</td><td class="${r > 0 ? 'g' : r < 0 ? 'r' : ''}">${r == null ? '–' : sg(r) + '\u00a0%'}</td><td>${q ? (q.signal ? `<b class="chip sig">${q.liveNow ? 'Signal' : 'Signal ' + dt(q.day)}</b>` : `${cnt(q)} von ${K.length}`) : AK[y] && AK[y].t === MA.t ? '–' : '…'}</td></tr>`;
}
function ixUi(jetzt) {
  const el = $('ixt'); if (!MA?.x) { setze('ixt', `<p class="mut">${WEB ? 'Die Tabellen für DAX, MDAX, SDAX und TecDAX laden noch.' : 'Die Tabellen für DAX, MDAX, SDAX und TecDAX zeigt nur die Webseite.'}</p>`); return; }
  if (el.dataset.h !== 'x') { el.dataset.h = 'x'; el.innerHTML = IXT.map(k => `<section data-i="${k}"><h3><button type="button" class="ixk" aria-expanded="false" aria-controls="ix${k}"><b>${IXN[k]}</b><span class="mut"></span><span class="num"></span></button></h3><table id="ix${k}" aria-label="Aktien im ${IXN[k]}" hidden><thead><tr><th><button type="button" data-o="n">Aktie</button></th><th>Kurs</th><th><button type="button" data-o="r"></button></th><th><button type="button" data-o="k">Regeln</button></th></tr></thead><tbody></tbody></table></section>`).join('') + '<p class="mut" id="ixf"></p>'; }
  const D = MA.ix.DE, heute = D?.[1] === Engine.ny(Date.now() / 1e3, 'DE').d, tag = heute ? 'Heute' : dt(D?.[1] || ''), soll = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  for (const sec of el.querySelectorAll('section')) {
    const k = sec.dataset.i, L = ixAlle(k), I = MA.ix[k] || (k === 'MDAX' ? D : null), auf = S.ixa.includes(k), b = sec.querySelector('.ixk'), T = sec.querySelector('table'), B = T.tBodies[0];
    soll(b.children[1], `${L.length} Aktien`); soll(b.children[2], I ? `${I[4] ? nf(I[4], 0) + ' ' : ''}${sg(I[2])}\u00a0%` : ''); b.setAttribute('aria-expanded', auf); T.hidden = !auf; if (!auf) continue;
    for (const h of T.querySelectorAll('[data-o]')) { if (h.dataset.o === 'r') soll(h, tag); h.closest('th').setAttribute('aria-sort', h.dataset.o !== S.ixs ? 'none' : h.dataset.o === 'n' ? 'ascending' : 'descending'); }
    const h = ixOrdnung(k, jetzt).map(ixZeile).join(''); if (B.dataset.h !== h) { const foc = B.contains(document.activeElement) ? document.activeElement.closest('tr').dataset.y : ''; B.innerHTML = h; B.dataset.h = h; if (foc) B.querySelector(`tr[data-y="${foc}"] button`)?.focus({ preventScroll: true }); }
    aktienHolen(L.map(ixKey).filter(y => y.endsWith('.DE')));
  }
  soll($('ixf'), `Kurse von Xetra, etwa 15 bis 30 Minuten verzögert${D ? `, Stand ${heute ? '' : dt(D[1]) + ', '}${uhr(D[3])} Uhr` : ''}. Zusammensetzung der Indizes vom ${(MA.xs || '').split('-').reverse().join('.')}. Die TecDAX-Aktien stehen auch in einer der anderen Tabellen. Mit „In meine Liste“ in der Detailansicht gelten Alarm und Übungsdepot auch für die gewählte Aktie.`);
}
function ixZurueck() { const k = vonIx, s = kz(S.sel); if (!S.ixa.includes(k)) { S.ixa = [...S.ixa, k]; save(); } ixUi(); const b = $('ix' + k)?.querySelector(`tr[data-y="${s}"] button`); if (!b) return $('ixt').scrollIntoView(); b.closest('tr').scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); }
$('ixt').addEventListener('click', e => { const sec = e.target.closest('section'); if (!sec) return; const k = sec.dataset.i, o = e.target.closest('[data-o]'), r = e.target.closest('tbody tr');
  if (e.target.closest('.ixk')) { S.ixa = S.ixa.includes(k) ? S.ixa.filter(x => x !== k) : [...S.ixa, k]; save(); ixUi(true); } else if (o) { S.ixs = o.dataset.o; save(); ixUi(true); } else if (r) zeigAktie(ixKey(r.dataset.y), k); });
{ const h = $('hoch'); let an = 0; const zeig = () => { an = 0; h.hidden = scrollY < 500; }; addEventListener('scroll', () => { an ||= requestAnimationFrame(zeig); }, { passive: true }); h.addEventListener('click', () => { scrollTo({ top: 0 }); $('scanner').focus({ preventScroll: true }); }); }
const eigKey = s => vonMarkt(s) && FILE?.s[kz(s)]?.x === 'DE' ? kz(s) : s; // TUI steht als TUI1 in der Kursdatei, die übrigen deutschen Aktien behalten .DE, weil es viele Kürzel auch in den USA gibt
const platz = s => FILE?.s[kz(s)]?.o === 'F' ? 'Kursen der Börse Frankfurt' : 'Xetra-Kursen';
const kannRein = s => exOf(s) === 'DE' ? !vonMarkt(eigKey(s)) || !!heim[kz(s)] || !!MA?.f?.includes(s) : !!(avail?.has(cn(s)) ? hlOk(s) : S.key || FILE?.s[s]); // lässt sich die Aktie dauerhaft übernehmen?
async function inListe(s, b) { const k = eigKey(s); b.disabled = true; $('tick').value = k; await addStock(); b.disabled = false; if (!S.watch.includes(k)) { toast($('am').textContent); return zeigAktie(s); } marktLauf(Date.now() / 1e3); $('det').scrollIntoView(); }
function detKnopf(s) { const g = gast(s), t = g ? 'In meine Liste' : 'Entfernen', kann = !g || kannRein(s); if ($('rm').textContent !== t) $('rm').textContent = t; $('rm').classList.toggle('rein', g); $('rm').hidden = !kann; $('rmn').hidden = kann || !avail || !PU || exOf(s) === 'DE'; $('zur').hidden = !g && !vonIx; const z = vonIx ? `Zurück zur ${IXN[vonIx]}-Tabelle` : 'Zurück zu den Anomalien'; if ($('zur').textContent !== z) $('zur').textContent = z; }
function regelStand(s) { // „2 von 4“ für die oben gewählten Regeln und Richtung
  const q = st[s]?.d.length || st[s]?.m.size ? judge(s) : null, N = PN[S.prof] + (S.side > 0 ? '' : ', Leerverkauf'); if (!q) return `<p class="rg mut">${N}: ${AK[s]?.fehlt || (AK[s] && AK[s].t === MA?.t) ? 'nicht prüfbar, Kerzen fehlen' : 'wird geprüft …'}</p>`;
  const z = sess(Date.now(), exOf(s)), K = need(), E = explain(s, q), miss = E.filter(e => e[0] === false).map(e => e[1]), za = zahlen(s), zt = za && (za.warn || za.war) ? za.text.replace(/^Quartalszahlen: kein Termin bekannt\. |^Quartalszahlen: in den nächsten zehn Tagen kein Termin bekannt\. /, '') : '';
  return `<p class="rg"><span class="dots" aria-hidden="true">${K.map(k => `<i class="${q.c[k] ? 'y' : ''}"></i>`).join('')}</span> <b>${N}: ${q.signal ? 'erfüllt' : `${cnt(q)} von ${K.length}`}</b>${q.signal ? (q.liveNow ? ', Einstieg jetzt' : ` am ${dt(q.day)}`) : vorwarnung(q) ? ', Vorwarnung' : ''}${!q.signal && z.open && q.day < z.d ? ` <span class="mut">Stand ${dt(q.day)}</span>` : ''}${miss.length ? `<br><span class="mut">${miss.length === K.length ? 'Kein Kriterium erfüllt' : `Es fehlt: ${esc(miss.join(', '))}`}</span>` : ''}${zt ? `<br>${esc(zt)}` : ''}</p>`;
}
function viertelMarkt(s, now) { // letzte 15 Minuten einer Aktie außerhalb der Liste, sobald die Seite 15 Minuten offen ist
  const p = PU.s[s], z = sess(), h = PM[s], m = z.m - 570 + now % 60 / 60; if (!z.open || !h || m < 15) return null; let b = null; for (const e of h) if (Math.abs(e[0] - now + 900) <= 40 && (!b || Math.abs(e[0] - now + 900) < Math.abs(b[0] - now + 900))) b = e;
  const i = preisUm('QQQ', now - 900), sd = Puls.ueblich(p.sd, m), px = h[h.length - 1][1]; return b && i && sd ? { d: z.d, px, r: 100 * (px / b[1] - 1), ri: 100 * (st.QQQ.px / i - 1), z: (Math.log(px / b[1]) - Math.log(st.QQQ.px / i)) / sd } : null;
}
function marktLauf(now) {
  const lebt = Date.now() - lastTick < 30000 && pxLebt('QQQ'), da = new Set(S.watch);
  for (const s in PU?.s || {}) { const p = PU.s[s], v = +MID[cn(s)]; if (p.x !== 'US' || p.a === 'F' || da.has(s) || !v || !lebt) { if (da.has(s) && PM[s] && !fhFrisch(st[s])) PH[s] = [...PM[s], ...(PH[s] || [])]; delete PM[s]; continue; } const h = PM[s] ??= []; h.push([now, v]); while (h[0][0] < now - 1000) h.shift();
    const q = viertelMarkt(s, now); if (!q || Math.abs(q.z) < PL.live) { ZM[s] = 0; continue; } ZM[s] = (ZM[s] || 0) + 1; const g = Math.sign(q.z); if (ZM[s] < 2 || PE.some(e => e.s === s && e.a === 's' && now - e.t < (Math.sign(e.z) === g ? PL.ruhe : 900))) continue;
    PE.push({ s, t: Math.round(now), a: 's', d: q.d, r: +q.r.toFixed(2), rel: +(q.r - q.ri).toFixed(2), z: +q.z.toFixed(2), p: q.px, st: 1, ix: 'Nasdaq 100', m: 1 }); pulsSave(); if (einmal(s, g, now)) MQ.push(`${s} ${pfeil(g)} ${sg(q.r)} % in 15 Min.`); }
  ML = marktListe(); const K = q => q.s + q.ex + (q.d || letzterTag('US').naechster) + Math.sign(q.z), A = ML.neu.filter(q => q.n >= 1), F = A.filter(q => !inListeQ(q)), E = A.filter(q => q.y && vonMarkt(q.y) && S.watch.includes(q.y)), T = []; // nach dem Laden nur melden, was neu dazukommt
  if (MA && PU && (lebt || MS || armed)) { const erst = !MS, erstUs = !MU; MS ??= new Set(); if (lebt) MU = true; /* deutsche Aktien brauchen die US-Livekurse nicht */ for (const q of F) { if (MS.has(K(q)) || (q.ex !== 'DE' && !MU)) continue; MS.add(K(q)); if (Math.abs(q.r) >= (q.ex === 'DE' ? 3 : 5) && einmal(q.s, Math.sign(q.z), now) && !(q.ex === 'DE' ? erst : erstUs)) MQ.push(`${q.s} ${pfeil(q.z)} ${sg(q.r)} % ${q.vor ? 'außerbörslich' : 'heute'}${(g => g ? ` (${g})` : '')(grundKurz(q.y || q.s, q))}`); }
    for (const q of E) { if (MS.has(K(q))) continue; MS.add(K(q)); if (!erst && armed) T.push([`${zk(q.y)} ${pfeil(q.z)}`, `${zk(q.y)} auffällig: heute ${sg(q.r)} %, ${q.ix} ${sg(q.ri)} %.${grundText(q.y, q)}`]); } pulsMeld(T); } // eigene deutsche Aktien aus der Marktdatei
  if (S.mm === false) MQ = []; if (MQ.length && Date.now() - mqT > 300000) { mqT = Date.now(); const L = MQ.splice(0), t = `Anomalien außerhalb deiner Liste: ${L.slice(0, 5).join(', ')}${L.length > 5 ? ` und ${L.length - 5} weitere` : ''}.`; toast(t); if (S.alarm) { beep(); notify(t); } }
  marktUi();
}
const balken = (z, n) => { const p = Math.min(1, Math.abs(n) / 1.5) * 50; return `left:${z > 0 ? 50 : 50 - p}%;width:${p}%`; }, zeitVon = q => { if (!q.at) return dt(q.d || Engine.ny(Date.now() / 1e3, q.ex).d); const d = new Date(q.at * 1e3), h = d.toDateString() === new Date().toDateString(); return `${h ? '' : dt(q.d) + ', '}${uhr(q.at)} Uhr`; };
function marktUi() {
  const nur = S.pa === 'm', da = new Set(S.watch), F = L => nur ? L.filter(inListeQ) : L, N = F(ML.neu), A = F(ML.alt), an = N.filter(q => q.n >= 1).length, z = Date.now(), key = q => q.y && !(da.has(q.s) && (q.ex === 'DE') === (exOf(q.s) === 'DE')) ? q.y : q.s;
  const art = q => { const [w, k] = WO(q.n), m = q.name ?? nm(q.s), x = Math.abs(q.z), k0 = key(q), t = [`${q.live && q.vor ? 'Seit dem letzten Schluss, außerbörslich' : q.live ? 'Heute, live' : q.d === Engine.ny(z / 1e3, q.ex).d ? 'Heute, Stand ' + zeitVon(q) : 'Stand ' + zeitVon(q)}.`, `Gegen den ${q.ix} (${sg(q.ri)} %) ${x < .1 ? 'kaum Unterschied' : `das ${nf(x, 1)}-Fache eines normalen Tages`}.`, q.v != null ? `Umsatz ${mal(q.v)} üblich.` : ''].filter(Boolean).join(' ').replace('.. ', '. ');
    return `<article data-s="${esc(k0)}"><div><button type="button" data-s="${esc(k0)}"><b>${esc(q.s)}</b> <span class="mut">${esc(m)}</span></button></div><div class="ur"><b class="${q.r > 0 ? 'g' : 'r'}">${q.r > 0 ? '▲' : '▼'} ${sg(q.r)} %</b></div><div class="pm"><i class="${q.z > 0 ? 'g' : ''}" style="${balken(q.z, q.n)}"></i></div><p><em class="wo ${k}">${w}</em> ${t}</p>${grundZeile(k0, q)}${regelStand(k0)}<span class="mehr" aria-hidden="true">Details</span></article>`.replace(/ %/g, '\u00a0%'); };
  const zeigen = marktMehr ? 40 : Math.max(4, Math.min(8, an)); setze('ml', N.length ? N.slice(0, zeigen).map(art).join('') : `<p class="mut">${WEB ? 'Die Marktdaten laden noch.' : 'Den ganzen Markt zeigt nur die Webseite.'}</p>`); $('mx').hidden = N.length <= 4; $('mx').textContent = marktMehr ? 'Weniger zeigen' : `Die stärksten ${Math.min(40, N.length)} zeigen`;
  const ruhig = !an, t = !N.length ? '' : `${N.length === 1 ? `Nur eine Aktie mit heutigen Kursen, sie bewegt sich ${an ? 'ungewöhnlich stark' : 'nicht ungewöhnlich stark'}.` : an ? `${an} von ${N.length} Aktien ${an === 1 ? 'bewegt' : 'bewegen'} sich heute ungewöhnlich stark.` : `Keine der ${N.length} Aktien bewegt sich heute ungewöhnlich stark.`} Geprüft um ${new Date(pulsZeit || z).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.`; if ($('mst').textContent !== t) $('mst').textContent = t;
  $('md').hidden = !A.length; const aa = A.filter(q => q.n >= 1); if (A.length) { $('mds').textContent = `Letzte ${A[0].ex === 'US' ? 'US-Sitzung' : 'Sitzung'} vom ${dt(A[0].d)}: ${aa.length} ${aa.length === 1 ? 'Anomalie' : 'Anomalien'}`; const L = (aa.length ? aa : A.slice(0, 4)).slice(0, 30); setze('mdl', L.map(art).join('')); if ($('md').open) aktienHolen(L.map(key)); }
  aktienHolen(N.slice(0, zeigen).map(key));
  const top = ML.neu.filter(q => q.n >= 1), alt = ML.alt.filter(q => q.n >= 1), J = $('mj'), jt = !ML.neu.length ? '' : top.length ? `${top.length} ${top.length === 1 ? 'Anomalie' : 'Anomalien'} im Markt: ${top.slice(0, 3).map(q => `${q.s} ${sg(q.r, 0)}\u00a0%`).join(', ')}${top.length > 3 ? ' …' : ''}` : `Gerade keine Anomalie im Markt${alt.length ? `, in der letzten US-Sitzung ${alt.length}` : ''}`; J.hidden = !jt; if (J.firstElementChild.textContent !== jt) J.firstElementChild.textContent = jt; ixUi();
}
function pulsUi() { // Kasten „Bewegung“ in der Detailansicht, unter den Regeln
  const s = S.sel, q = pulsJetzt(s), T = tagJetzt(s), el = $('pu'); el.hidden = !q && !T; if (el.hidden) return; const setz = (i, t) => { if ($(i).textContent !== t) $(i).textContent = t; }, V = q && q.art !== 'vor' && !(q.art === 'kerze' && T && Engine.ny(q.t, exOf(s)).d !== (T.d || Engine.ny(Date.now() / 1e3, exOf(s)).d)) ? q : null, I = ixName(s), ex = exOf(s), heute = Engine.ny(Date.now() / 1e3, ex).d;
  const zeile = (i, x, name, r, n, z, ix, ri) => { const e = $(i); e.hidden = !x; if (!x) return; const [w, k] = WO(n), [N, W, M, B] = e.children; for (const [a, t] of [[N, name], [W, sg(r, 2) + '\u00a0%'], [M, w]]) if (a.textContent !== t) a.textContent = t; M.className = 'wo ' + k; const b = B.firstElementChild, c = balken(z, n); if (b.dataset.c !== c) { b.style.cssText = c; b.dataset.c = c; } b.className = z > 0 ? 'g' : ''; B.classList.toggle('auf', n >= 1); B.setAttribute('aria-label', `${w}, ${n < .55 ? 'ähnlich wie der' : z > 0 ? 'stärker als der' : 'schwächer als der'} ${ix} mit ${sg(ri, 2)} %`); };
  const n1 = V ? (V.art === 'kerze' ? (Math.abs(V.z) >= PL.z && V.v >= PL.v ? Math.max(1, Math.abs(V.z) / PL.z) : Math.min(.99, Math.abs(V.z) / PL.z)) : Math.abs(V.z) / PL.live) : 0;
  zeile('mv1', V, V?.art === 'kerze' ? `Viertelstunde ab ${dt(Engine.ny(V.t, ex).d) === dt(heute) ? '' : dt(Engine.ny(V.t, ex).d) + ', '}${uhr(V.t)}` : `Letzte ${V?.min || 15} Minuten`, V?.r, n1, V?.z, I, V?.ri);
  zeile('mv2', T, T?.vor ? 'Seit dem letzten Schluss' : T?.live || T?.d === heute ? 'Heute' : `Am ${dt(T?.d || heute)}`, T?.r, T?.n, T?.z, T?.ix, T?.ri);
  const war = !(V?.art === 'live' || T?.live || T?.d === heute), n = Math.max(n1, T?.n || 0), X = T && T.n >= n1 ? T : V, hoch = X.z > 0, gleich = X.r > 0 === hoch, wann = X === T ? (T.live || T.d === heute ? 'heute' : `am ${dt(T.d)}`) : V.art === 'live' ? 'gerade' : 'zuletzt';
  setz('pb', n < .55 ? 'Die Bewegung ist üblich' : `${n >= 1 ? 'Anomalie: ' : ''}${gleich ? `${hoch ? (war ? 'Stieg' : 'Steigt') : war ? 'Fiel' : 'Fällt'} ${wann} ${n >= 1 ? 'ungewöhnlich stark' : 'mehr als üblich'}` : `${war ? 'Hielt' : 'Hält'} sich ${wann} ${n >= 1 ? 'ungewöhnlich ' : ''}${hoch ? 'besser' : 'schlechter'} als der Index`}`.replace(/^(Anomalie: )(.)/, (_, a, b) => a + b.toLowerCase()));
  setz('pz', V?.art === 'live' || T?.live ? `Geprüft um ${new Date(pulsZeit || Date.now()).toLocaleTimeString('de-DE')} Uhr` : T?.at ? `Stand ${zeitVon(T)}` : ''); el.classList.toggle('auf', n >= 1);
  const px = pxOf(s), A = [V && T && T.ix !== I ? `Im selben Zeitraum: ${I} ${sg(V.ri, 2)} %, ${T.ix} ${sg(T.ri, 2)} %.` : `${T && !V ? T.ix : I} im selben Zeitraum: ${[V && `${sg(V.ri, 2)} %`, T && `${sg(T.ri, 2)} %`].filter(Boolean).join(' und ')}.`]; if (T && Math.abs(T.z) >= .1) A.push(`Der Unterschied ${T.vor ? 'seit dem Schluss' : T.live || T.d === heute ? 'heute' : 'an diesem Tag'} ist das ${nf(Math.abs(T.z), 1)}-Fache eines normalen Tages.`);
  if (V) A.push(V.v == null ? 'Umsatz: noch keine Zahl.' : `Umsatz ${V.art === 'live' ? 'der letzten fertigen Viertelstunde' : 'dieser Viertelstunde'}: ${mal(V.v)} üblich.`); if (V?.sp && px) A.push(`Übliche Spanne ${V.kurz ? 'bis Börsenschluss' : 'der nächsten Stunde'}: ${nf(100 * V.sp, 1)} %, etwa ${usd(V.sp * px, s)}.${pulsAktiv(s) ? ' Nach einer Anomalie war sie im Test etwa doppelt so groß.' : ''}`);
  setz('pt', A.join(' ').replace(/ %/g, '\u00a0%'));
}
// ---------- Gründe für Kursbewegungen: Meldungen und Branchen aus gruende.json, dazu Quartalszahlen, Mitbewerber und Gesamtmarkt aus den Kursen der Seite ----------
let GR = null, ER = null, erZeit = 0; const grKey = s => GR?.s[s] ? s : exOf(s) === 'DE' && GR?.s[s + '.DE'] ? s + '.DE' : null;
async function getGruende() { try { const r = await fetch(`${WEB ? '' : 'https://yarayan.github.io/Borsen-Scanner/'}gruende.json?${FILE?.t || Math.floor(Date.now() / 9e5)}`, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j?.v === 1 && j.s) { GR = j; marktUi(); pulsListe(); grundUi(); } } } catch {} }
async function getErkl() { if (Date.now() - erZeit < 15e4) return; erZeit = Date.now(); try { const r = await fetch(`${WEB ? '' : 'https://yarayan.github.io/Borsen-Scanner/'}erklaerung.json?${Math.floor(Date.now() / 12e4)}`, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j?.v === 1 && j.s && j.u && j.t !== ER?.t) { ER = j; marktUi(); pulsListe(); grundUi(); } } } catch {} } // ausführliche Erklärungen, vom Sprachmodell auf dem GitHub-Rechner geschrieben
const erKey = url => { try { return decodeURIComponent(url.split('?')[0].replace(/\/$/, '').split('/').pop()).slice(-70); } catch { return ''; } }, deTitel = n => n[4] ? null : ER?.u[erKey(n[3])]?.[0] || null; // deutsche Fassung einer englischen Überschrift
const erFuer = (k, D, dir) => { const e = ER?.s[k]; return Array.isArray(e) && e[0] === D && e[3] && e[4] && Array.isArray(e[5]) && (!GR?.s[k]?.[5] || GR.s[k][6] !== D || Math.sign(GR.s[k][5]) === dir) ? e : null; };
const tagVor = (d, ex) => { do d = tagPlus(d, -1); while (!Engine.dayEnd(d, ex)); return d; }, zeitAm = (d, min, ex) => { const t = Date.parse(d + 'T12:00Z') / 1e3, n = Engine.ny(t, ex); return t + (min - n.m) * 60; }; // Uhrzeit am Börsenort in Sekunden
function grBranche(s, q, D) { // andere Aktien derselben Branche mit Kursen vom selben Tag: P alle, M in dieselbe Richtung
  const k = grKey(s), b = GR?.s[k]?.[0] ?? -1; if (b < 0) return null; const dir = Math.sign(q.r), wort = x => (x || '').toLowerCase().split(' ')[0], ich = wort(MA?.s[k]?.[0] || nm(s) || s), da = new Set([ich]), P = [];
  for (const x of [...ML.neu, ...ML.alt]) { const y = x.y || x.s, w = wort(x.name || nm(x.s) || x.s); if (x.ex !== q.ex || y === k || da.has(w) || grTag(x) !== D || GR.s[grKey(y)]?.[0] !== b) continue; da.add(w); P.push(x); }
  const M = P.filter(x => Math.sign(x.r) === dir && Math.sign(x.r - x.ri) === dir && Math.abs(x.r) >= Math.max(.7, .3 * Math.abs(q.r))).sort((x, y) => Math.abs(y.r) - Math.abs(x.r)); return { name: GR.b[b], P, M, schnitt: P.length ? P.reduce((g, x) => g + x.r, 0) / P.length : 0 };
}
const grTag = q => { if (q.d) return q.d; let d = Engine.ny(Date.now() / 1e3, q.ex).d; const e = Engine.dayEnd(d, q.ex); if (!e || (q.vor && Engine.ny(Date.now() / 1e3, q.ex).m >= e)) do d = tagPlus(d, 1); while (!Engine.dayEnd(d, q.ex)); return d; };
// q = Bewegung { r, ri, ex, d, vor, ix }. Ergebnis: [{ a: Art, sicher: Überschrift nennt die Bewegung selbst, t: Text, kurz, n: Meldung }], beste zuerst
function gruendeFuer(s, q, nurMeldung) {
  const ex = q.ex || exOf(s), k = grKey(s), e = k && GR.s[k], dir = Math.sign(q.r), D = grTag({ ...q, ex }), V = tagVor(D, ex), ab = zeitAm(V, Engine.dayEnd(V, ex) - 45, ex), bis = zeitAm(D, (Engine.dayEnd(D, ex) || 960) + 720, ex), L = [], za = QT?.s[s] ?? AK[s]?.z, klein = Math.abs(q.r) < .5;
  if (klein) return L;
  if (za?.[3] === D || za?.[3] === V) L.push({ a: 'zahlen', w: 9, t: `Quartalszahlen vom ${dt(za[3])}`, kurz: 'Quartalszahlen' }); else if (za?.[0] === D && za[1] && za[2] !== 'n') L.push({ a: 'zahlen', w: 9, t: 'Quartalszahlen heute', kurz: 'Quartalszahlen' });
  const breit = n => n[5] === 'Branche' || n[5] === 'Gesamtmarkt', N = (e?.[3] || []).filter(n => n[0] >= ab && n[0] <= bis && (n[6] === dir || (n[6] === 0 && !breit(n)))).map(n => ({ n, p: n[7] + (n[6] === dir ? 2 : 0) })).sort((x, y) => y.p - x.p), da = new Set();
  for (const { n } of N) { const g = n[5]; if (da.has(g) || (!g && da.size) || da.size > 1) continue; da.add(g); const de = n[4] ? n : N.find(x => x.n[4] && x.n[5] === g)?.n || n, sicher = n[6] === dir && !breit(n); L.push({ a: breit(n) ? 'umfeld' : 'meldung', w: sicher ? 8 : breit(n) ? 4 : 5, sicher, t: g === 'Branche' ? 'Meldung über die ganze Branche' : g === 'Gesamtmarkt' ? 'Meldung über den ganzen Markt' : g || 'Meldung zur Kursbewegung', kurz: breit(n) ? '' : g, n: de }); }
  const E = erFuer(k, D, dir); if (E) { const m = L.filter(x => x.a === 'meldung').sort((x, y) => y.w - x.w)[0]; if (m) { m.ki = E; if (E[2]) { m.sicher = true; m.w = 8.2; } } else { const n = E[5][0]; L.push({ a: 'meldung', w: E[2] ? 8.2 : 5.2, sicher: !!E[2], t: 'Meldung zum Unternehmen', kurz: '', n: [n[0], n[1], n[2], n[3], n[4], '', dir, 5], ki: E }); } }
  if (nurMeldung) return L.sort((x, y) => y.w - x.w);
  const B = grBranche(s, { ...q, ex }, D); if (B && Math.sign(q.r - (q.ri || 0)) === dir && B.M.length > 1 && B.M.length >= .7 * B.P.length) L.push({ a: 'branche', w: 6, t: `Auch andere Aktien der Branche ${dir > 0 ? 'steigen' : 'fallen'} (${B.name}, im Schnitt ${sg(B.schnitt)} %): ${B.M.slice(0, 4).map(x => `${x.s} ${sg(x.r)} %`).join(', ')}`, kurz: `Branche ${B.name}` });
  if (Math.sign(q.ri) === dir && Math.abs(q.ri) >= .6 && Math.abs(q.ri) >= .4 * Math.abs(q.r)) L.push({ a: 'markt', w: 4.5, t: `Der ganze Markt ${dir > 0 ? 'steigt' : 'fällt'}: ${q.ix} ${sg(q.ri)} %`, kurz: '' });
  return L.sort((x, y) => y.w - x.w);
}
// So wirkt ein solcher Auslöser meist. Feste Texte, unabhängig von der einzelnen Aktie
const WIRK = [
  [/^Aufnahme in den/, 'Fonds, die den Index nachbilden, müssen die Aktie bis zum Stichtag kaufen. Deshalb steigt der Kurs oft schon ab der Ankündigung. Nach dem Stichtag fällt diese Nachfrage weg, dann gibt der Kurs häufig einen Teil wieder ab.'],
  [/^Herausnahme aus dem/, 'Fonds, die den Index nachbilden, müssen die Aktie bis zum Stichtag verkaufen. Der Druck endet meist mit dem Stichtag.'],
  [/^Gewinnwarnung|^Prognose gesenkt/, 'Das Unternehmen erwartet schlechtere Geschäfte als bisher. Analysten senken danach oft ihre Schätzungen, der Druck kann deshalb mehrere Tage anhalten. Ein schneller Rücksetzer-Kauf ist hier riskanter als sonst.'],
  [/^Prognose angehoben/, 'Das Unternehmen erwartet bessere Geschäfte als bisher. Analysten heben danach oft ihre Schätzungen an, der Schub kann deshalb mehrere Tage nachwirken.'],
  [/^Neuer Ausblick/, 'Entscheidend ist, ob der Ausblick über oder unter den Erwartungen liegt. Viele Anleger ordnen ihn erst im Lauf des Tages ein, der Kurs kann dabei drehen.'],
  [/^Analysten stufen|^Analysten heben|^Analysten senken|^Neue Einschätzung/, 'Einschätzungen von Analysten bewegen den Kurs meist nur für ein bis zwei Tage, denn am Geschäft selbst ändert sich nichts. Stärker wirken sie, wenn mehrere Häuser gleichzeitig ihre Meinung ändern.'],
  [/^Studie oder Zulassung/, 'Bei Arzneimitteln und Medizintechnik hängt oft ein großer Teil des Firmenwerts an einzelnen Studien und Zulassungen. Solche Kurssprünge bleiben deshalb häufig bestehen, die Schwankung ist aber besonders hoch.'],
  [/^Urteil oder Rechtsstreit/, 'Ein Urteil oder Vergleich nimmt Unsicherheit weg oder schafft neue Kosten. Wichtig ist, ob noch Berufung möglich ist und wie hoch die Summe im Verhältnis zum Gewinn ausfällt.'],
  [/^Behörden/, 'Eingriffe von Behörden lassen sich schwer abschätzen, deshalb reagiert der Kurs oft heftig. Neue Einzelheiten können die Richtung schnell wieder ändern.'],
  [/^Neue Aktien oder Anleihen/, 'Neue Aktien verteilen den Gewinn auf mehr Anteile. Der Kurs nähert sich deshalb oft dem Ausgabepreis an, der meist unter dem letzten Schluss liegt.'],
  [/^Aktiensplit/, 'Ein Split ändert den Wert des Unternehmens nicht, jede Aktie wird nur kleiner. Der Kurs bewegt sich vor allem durch die zusätzliche Aufmerksamkeit.'],
  [/^Verkauf einer Beteiligung/, 'Der Verkauf bringt Geld in die Kasse, dafür fällt künftiger Gewinn weg. Entscheidend ist der Preis und was mit dem Geld geschieht.'],
  [/^Übernahme oder Fusion/, 'Beim Übernahmeziel springt der Kurs meist nahe an den gebotenen Preis und bewegt sich danach kaum noch. Beim Käufer fällt er oft, weil der Kauf Geld kostet.'],
  [/^Neue Geschäftszahlen|^Quartalszahlen/, 'Entscheidend ist nicht, ob die Zahlen gut sind, sondern ob sie besser oder schlechter ausfallen als erwartet. Auch der Ausblick zählt. Solche Bewegungen können mehrere Tage nachwirken, die Schwankung bleibt erhöht.'],
  [/^Aktienrückkauf/, 'Das Unternehmen kauft eigene Aktien und verringert so ihre Zahl. Das stützt den Kurs, wirkt aber meist langsam über Monate und erklärt einen großen Tagessprung selten allein.'],
  [/^Dividende/, 'Eine höhere Dividende macht die Aktie für viele Anleger attraktiver. Am Tag nach der Hauptversammlung oder am Ex-Tag sinkt der Kurs etwa um den ausgeschütteten Betrag.'],
  [/^Wechsel in der Führung/, 'Ein neuer Chef weckt Hoffnung oder Sorge, Ergebnisse gibt es noch keine. Die erste Reaktion dreht deshalb öfter wieder.'],
  [/^Kurse von Bitcoin/, 'Der Kurs folgt hier vor allem Bitcoin und Ethereum. Dreht der Kryptomarkt, dreht meist auch die Aktie, auch außerhalb der Handelszeiten.'],
  [/^Rohstoffpreise/, 'Der Gewinn hängt stark am Rohstoffpreis, die Aktie reagiert deshalb oft stärker als der Rohstoff selbst. Beobachte den Rohstoffpreis mit.'],
  [/^Insider oder Großanleger/, 'Käufe und Verkäufe von Großanlegern gelten als Signal, sie werden aber oft erst Tage oder Wochen später gemeldet. Die Wirkung verpufft deshalb häufig schnell.'],
  [/^Auftrag oder Partnerschaft/, 'Entscheidend ist, wie groß der Auftrag im Verhältnis zum Umsatz ist. Ohne genannte Summe lässt der erste Schwung oft bald nach.'],
  [/^Stellenabbau/, 'Ein Umbau kostet zuerst Geld und soll später sparen. Anleger werten ihn mal als Stärke, mal als Warnzeichen.'],
  [/^Bericht eines Leerverkäufers/, 'Leerverkäufer verdienen, wenn der Kurs fällt, ihre Berichte sind also nicht neutral. Der Kurs erholt sich manchmal, sobald das Unternehmen antwortet.'],
  [/^Störung, Rückruf/, 'Zuerst ist unklar, wie hoch der Schaden ist, deshalb fällt die erste Reaktion oft heftig aus. Klärt sich der Umfang, folgt häufig eine Gegenbewegung.'],
  [/^Neues Produkt/, 'Neue Produkte wecken Fantasie, Umsatz bringen sie erst später. Der Kurssprung hält oft nur, wenn weitere gute Nachrichten folgen.']];
const wirk = t => WIRK.find(([m]) => m.test(t))?.[1] || '';
function verlauf(s, q, D, ex) { // Wann am Tag entstand die Bewegung? Aus den Viertelstunden
  if (q.vor || !st[s]?.m?.size) return ''; const B = [...st[s].m.values()].filter(b => { const t = Engine.ny(b[0], ex); return t.d === D && t.m >= Engine.EX[ex].open && t.m < (Engine.dayEnd(D, ex) || 0); }).sort((a, b) => a[0] - b[0]); if (B.length < 3 || Engine.ny(B[0][0], ex).m !== Engine.EX[ex].open) return ''; const V = tagVor(D, ex), alt = [...st[s].m.values()].filter(b => { const t = Engine.ny(b[0], ex); return t.d === V && t.m < Engine.dayEnd(V, ex); }).sort((a, b) => b[0] - a[0])[0]; if (!alt) return '';
  const p = alt[4], auf = 100 * (B[0][1] / p - 1), jetzt = 100 * (B.at(-1)[4] / p - 1), nach = 100 * (B.at(-1)[4] / B[0][1] - 1), dir = Math.sign(q.r); if (Math.sign(jetzt) !== dir) return '';
  if (Math.sign(auf) === dir && Math.abs(auf) >= .5 * Math.abs(jetzt)) return `Der größte Teil kam ${dir > 0 ? 'mit einem Sprung' : 'mit einem Abschlag'} zur Eröffnung (${sg(auf)} %), danach ${Math.abs(nach) < Math.max(.4, .12 * Math.abs(jetzt)) ? 'blieb der Kurs etwa auf dieser Höhe' : Math.sign(nach) === dir ? `ging es weiter ${dir > 0 ? 'nach oben' : 'nach unten'} (${sg(nach)} %)` : `gab es eine Gegenbewegung (${sg(nach)} %)`}.`;
  const k = B.map(b => ({ t: b[0], r: 100 * (b[4] / b[1] - 1) })).sort((a, b) => dir * (b.r - a.r))[0]; return Math.abs(k.r) >= .35 * Math.abs(jetzt) ? `Die Bewegung entstand während des Handels, am stärksten ${k.t === B[0][0] ? 'gleich in der ersten Viertelstunde' : `ab ${uhr(k.t)} Uhr`} (${sg(k.r)} % in 15 Minuten).` : `Die Bewegung baute sich nach und nach über den Handelstag auf, ohne einzelnen großen Sprung.`;
}
const tagMeldung = (L, d, ex, dir) => L.filter(n => n && n[5] !== 'Branche' && n[5] !== 'Gesamtmarkt' && n[6] !== -dir && n[0] >= zeitAm(tagVor(d, ex), Engine.dayEnd(tagVor(d, ex), ex) - 45, ex) && n[0] <= zeitAm(d, Engine.dayEnd(d, ex) || 960, ex)).sort((a, b) => b[7] - a[7])[0]; // Meldung, die zu einem Handelstag passt
function rueckblick(s, q, M, oben) { // die letzten Wochen aus den Tageskursen: Verlauf und stärkster Tag, möglichst mit Meldung dazu
  const ex = q.ex || exOf(s), D = calc(s)?.daily?.filter(b => b[b.length - 1] > 0), n = D?.length, px = pxOf(s) || q.px; if (!(n > 21) || !px) return []; const c = i => D[i][D[i].length - 1], A = [], ik = ex === 'DE' ? idxOf(s) : 'QQQ', I = idxDays(ik), G = t => 100 * (px / c(n - 1 - t) - 1), ig = t => { const i = I?.findIndex(b => b[0] === D[n - 1 - t][0]); return i >= 0 && I.at(-1)[0] >= D[n - 1][0] ? 100 * (I.at(-1).at(-1) / I[i].at(-1) - 1) : null; }, a = ig(5), b = ig(20);
  A.push(['Letzte Wochen', `In 5 Handelstagen ${sg(G(5))} %, in 20 Handelstagen ${sg(G(20))} %.${a != null && b != null ? ` Der ${IXN[ik]} kam auf ${sg(a)} % und ${sg(b)} %.` : ''}`]);
  const T = []; for (let i = n - 20; i < n; i++) T.push({ d: D[i][0], r: 100 * (c(i) / c(i - 1) - 1) }); const o = [...T].sort((x, y) => Math.abs(y.r) - Math.abs(x.r)), x = o[0], mitte = Math.abs(o[10].r); if (Math.abs(x.r) >= 2 && Math.abs(x.r) >= 2 * mitte) { const m = x.d !== q.d && tagMeldung(M, x.d, ex, Math.sign(x.r)); A.push(['Stärkster Tag', x.d === q.d ? 'Das ist die stärkste Tagesbewegung der letzten 20 Handelstage.' : `${dt(x.d)} mit ${sg(x.r)} %.${!m ? '' : m === oben ? ` Dazu passt die Meldung oben${m[5] ? `: ${m[5]}` : ''}.` : ` Dazu passt eine Meldung von damals: „${deTitel(m) || m[1]}“`}`]); } return A;
}
function einordnung(s, q, L, ruhig) { // Punkte zur Bewegung, alles aus Kursen gerechnet
  const ex = q.ex || exOf(s), D = grTag({ ...q, ex }), A = [], B = grBranche(s, { ...q, ex }, D), eigen = q.r - (q.ri || 0), gleich = Math.sign(q.ri) === Math.sign(q.r);
  if (ruhig) A.push(['Markt', `Der ${q.ix} liegt bei ${sg(q.ri || 0)} %, die Aktie bei ${sg(q.r)} %. ${Math.abs(eigen) < .4 ? 'Sie läuft also fast wie der Markt.' : `Sie läuft damit etwas ${eigen > 0 ? 'besser' : 'schlechter'} als der Markt, aber im üblichen Rahmen.`}`]); else
  A.push(['Markt', Math.abs(q.ri || 0) < .15 ? `Der ${q.ix} bewegt sich kaum (${sg(q.ri || 0)} %). Er erklärt die Bewegung nicht.` : gleich ? `Der ${q.ix} liegt bei ${sg(q.ri)} %. ${Math.abs(q.ri) >= .4 * Math.abs(q.r) ? 'Ein großer Teil der Bewegung kommt also vom Markt' : 'Das erklärt nur einen kleinen Teil'}, ohne ihn bleiben rund ${sg(eigen)} %.` : `Der ${q.ix} läuft mit ${sg(q.ri)} % in die andere Richtung. Gegen den Markt sind es sogar ${sg(eigen)} %.`]);
  if (B && B.P.length > 1) { const mit = B.M.length >= .7 * B.P.length && B.M.length > 1; A.push(['Branche', `${B.name}: ${B.P.length} andere Aktien liegen im Schnitt bei ${sg(B.schnitt)} %. ${mit ? `Die Branche läuft also mit${Math.abs(q.r) > 1.8 * Math.abs(B.schnitt) ? ', diese Aktie aber deutlich stärker' : ''}.` : ruhig ? '' : Math.sign(B.schnitt) === Math.sign(q.r) && Math.abs(B.schnitt) >= .4 * Math.abs(q.r) ? 'Die Branche bewegt sich ähnlich.' : 'Die Bewegung betrifft vor allem diese Aktie.'}`.trim()]); }
  const w = ruhig ? '' : verlauf(s, q, D, ex); if (w) A.push(['Verlauf', w]);
  const n = L.find(x => x.n && x.a === 'meldung'); if (n && !q.vor) { const t = Math.min(...[n.n[0], ...(n.ki ? n.ki[5].map(x => x[0]) : [])]), auf = zeitAm(D, Engine.EX[ex].open, ex), zu = zeitAm(D, Engine.dayEnd(D, ex) || 960, ex); A.push(['Zeitpunkt', t < auf ? `Die erste Meldung kam vor Handelsbeginn (${new Date(t * 1e3).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}, ${uhr(t)} Uhr), der Kurs konnte also gleich zur Eröffnung reagieren.` : t < zu ? `Die erste Meldung kam während des Handels um ${uhr(t)} Uhr. Was der Kurs davor gemacht hat, erklärt sie nicht.` : `Die Meldung kam erst nach Handelsschluss um ${uhr(t)} Uhr. Sie erklärt die Bewegung höchstens im Rückblick.`]); }
  if (q.v != null) A.push(['Umsatz', q.v >= 2 ? `${mal(q.v)} üblich. Viele Anleger handeln mit, das spricht für einen echten Auslöser.` : q.v < .8 && ruhig ? `Nur ${mal(q.v)} üblich, also ein ruhiger Tag.` : q.v < .8 ? `Nur ${mal(q.v)} üblich. Wenige Anleger handeln mit, die Bewegung kann sich leichter wieder umkehren.` : `${mal(q.v)} üblich, also nicht auffällig hoch.`]); return A;
}
const grQuelle = n => { const h = new Date(n[0] * 1e3); return `${n[2]}, ${h.toDateString() === new Date().toDateString() ? '' : h.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ', '}${uhr(n[0])} Uhr`; }, grWort = x => x.sicher ? 'Grund laut Meldung' : x.a === 'branche' || x.a === 'markt' ? 'Umfeld' : 'Möglicher Grund';
const ersteSaetze = (t, n) => { let a = ''; for (const x of t.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„])/)) { if (a && (a + ' ' + x).length > n) break; a = a ? a + ' ' + x : x; } return a; };
const origLink = x => { // eigener Link zur wichtigsten Meldung eines Grunds, ohne Meldung kein Link
  const n = x.n || x.ki?.[5][0]; if (!n || !/^https:\/\//.test(n[3])) return ''; let h = ''; try { h = new URL(n[3]).hostname; } catch { return ''; } const t = `Original bei ${/(^|\.)yahoo\.com$/.test(h) ? 'Yahoo Finance' : n[2] || h.replace(/^www\./, '')} öffnen${n[4] ? '' : ' (Englisch)'}`;
  return `<a class="ol" href="${esc(n[3])}" target="_blank" rel="noopener noreferrer"${n[4] ? '' : ' hreflang="en"'} aria-label="${esc(`${t}: ${deTitel(n) || n[1]}`)}">${esc(t)}</a>`; };
function grundZeile(s, q) { // kurze Fassung in den Anomalien
  if (!GR) return ''; const L = gruendeFuer(s, q); if (!L.length) { const ex = q.ex || exOf(s), w = grKey(s) ? verlauf(s, q, grTag({ ...q, ex }), ex) : ''; return `<p class="gr mut">${grKey(s) ? `Grund: keine passende Meldung gefunden, auch Markt und Branche erklären die Bewegung nicht.${w ? ' ' + w : ''}` : 'Grund: noch nicht geprüft.'}</p>`; }
  return L.slice(0, L[0].a === 'meldung' && L[1]?.a === 'branche' ? 2 : 1).map(x => { const ki = x.ki && `${x.ki[3]} ${ersteSaetze(x.ki[4], 230)}`, de = x.n && deTitel(x.n); return `<p class="gr"><b>${grWort(x)}: ${esc(x.t)}${/[.!?]$/.test(x.t) ? '' : '.'}</b>${ki ? ` ${esc(ki)} <span class="mut">(${esc([...new Set(x.ki[5].map(n => n[2]))].slice(0, 3).join(', '))})</span>` : x.n ? ` <span class="mut">„${esc(de || x.n[1])}“ (${esc(x.n[2])}${de ? ', übersetzt' : ''})</span>` : ''}</p>${origLink(x)}`; }).join('');
}
const grundKurz = (s, q) => { const x = GR && q ? gruendeFuer(s, q).find(x => x.kurz) : null; return x ? x.kurz : ''; };
const grundText = (s, q) => { const g = grundKurz(s, { ex: exOf(s), ix: ixName(s), ...q, d: q.art ? undefined : q.d }); return g ? ` Möglicher Grund: ${g}.` : ''; };
const zeitKurz = t => { const h = new Date(t * 1e3); return `${h.toDateString() === new Date().toDateString() ? '' : h.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ', '}${uhr(t)} Uhr`; };
function grundUi() { // Detailansicht: kurze Zeile oben, alle Gründe unter der Bewegung
  const s = S.sel, k = grKey(s), T = HLI[s] ? null : tagJetzt(s) || (k && MA?.s[k] ? { ...ausMarkt(k), s } : null), el = $('wa'), oben = $('dg'); el.hidden = !GR || !!HLI[s]; if (el.hidden) { oben.hidden = true; return; } const L = T ? gruendeFuer(s, T) : [], alle = k ? GR.s[k][3] : [], lz = k && Array.isArray(GR.s[k][7]) && /^https:/.test(GR.s[k][7][3]) ? GR.s[k][7] : null, da = new Set(L.map(x => x.n?.[3])), ruhig = !T || T.n < .55;
  const link = n => { const de = deTitel(n); return `<a href="${esc(n[3])}" target="_blank" rel="noopener noreferrer"${n[4] || de ? '' : ' lang="en"'}${n[4] ? '' : ' hreflang="en"'}>${esc(de || n[1])}</a><br><span class="mut">${esc(grQuelle(n))}${n[4] ? '' : de ? ', aus dem Englischen übersetzt' : ', auf Englisch'}</span>`; }, P = t => t.replace(/ %/g, '\u00a0%');
  const block = (x, i) => { const w = i === 0 || x.a === 'zahlen' ? wirk(x.t) : ''; if (x.ki) for (const n of x.ki[5]) da.add(n[3]); return `<li><b>${grWort(x)}: ${esc(x.t)}</b>${x.ki ? `<p class="wk">${esc(x.ki[3])} ${esc(x.ki[4])}</p><p class="mut">Von einer KI aus ${x.ki[5].length === 1 ? 'dieser Meldung' : `diesen ${x.ki[5].length} Meldungen`} zusammengefasst, Stand ${zeitKurz(x.ki[1])}. Fehler sind möglich.</p>` : x.n ? `<div class="wq">${link(x.n)}</div>` : ''}${origLink(x)}${w ? `<p class="wk"><b>So wirkt das meist:</b> ${esc(w)}</p>` : ''}${x.ki ? `<ul class="wq">${x.ki[5].map(n => `<li>${link(n)}</li>`).join('')}</ul>` : ''}</li>`; };
  const alt = lz && !L.some(x => x.a === 'meldung') && !alle.some(n => n[3] === lz[3]) ? lz : null, altTag = alt && new Date(alt[0] * 1e3).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  setze('wal', P((L.length ? L.map(block).join('') : `<li>${!k ? 'Für diese Aktie werden noch keine Meldungen geprüft.' : !T ? 'Gerade fehlen Vergleichskurse, deshalb lässt sich die Bewegung nicht einordnen.' : ruhig ? `Die Bewegung ist üblich (${sg(T.r)} %), dafür braucht es keinen besonderen Grund.${alle.length ? '' : ' Eine wichtige neue Meldung gibt es gerade nicht.'}` : 'Kein Grund gefunden. Es gibt keine passende Meldung, und auch Branche und Gesamtmarkt erklären die Bewegung nicht. Dahinter stecken dann oft große Aufträge einzelner Anleger, Umschichtungen von Fonds oder wichtige Kursmarken. Das lässt sich hier nicht prüfen.'}</li>`) + (alt ? `<li><b>Letzte wichtige Meldung vom ${altTag}${alt[5] ? `: ${esc(alt[5])}` : ''}</b><div class="wq">${link(alt)}</div>${origLink({ n: alt })}</li>` : '')));
  const O = T && k ? [...einordnung(s, T, L, ruhig && !L.length), ...rueckblick(s, T, [...alle, lz], alt)] : []; $('wae').hidden = !O.length; setze('waz', P(O.map(([a, t]) => `<div><dt>${a}</dt><dd>${esc(t)}</dd></div>`).join('')));
  const war = new Set(L.flatMap(x => x.ki ? x.ki[5] : x.n ? [x.n] : []).flatMap(n => [n[1], deTitel(n)])), rest = alle.filter(n => !da.has(n[3]) && !war.has(n[1]) && !(deTitel(n) && war.has(deTitel(n)))).sort((a, b) => b[0] - a[0]).slice(0, 4);
  $('waw').hidden = !rest.length; setze('war', rest.map(n => `<li>${link(n)}</li>`).join('')); const x = L[0], t = ruhig ? (alt ? `Letzte wichtige Meldung vom ${altTag}${alt[5] ? `: ${alt[5]}` : ''}` : '') : x ? `${grWort(x)}: ${x.a === 'branche' ? `Die ${x.kurz} ${T.r > 0 ? 'steigt' : 'fällt'} mit` : x.t}` : T?.n >= 1 && k ? 'Grund: keine passende Meldung gefunden' : ''; oben.hidden = !t; if (oben.textContent !== t) oben.textContent = t;
}
$('dg').addEventListener('click', () => $('wa').scrollIntoView({ block: 'start' }));
let pulsMehr = false;
function pulsListe() {
  const markt = S.preis !== 'm', L = pulsAlle(markt), heute = L.filter(e => new Date(e.t * 1e3).toDateString() === new Date().toDateString()).length, ab = L.length ? L[L.length - 1].t : 0;
  $('ph').textContent = !L.length ? 'Plötzliche Bewegungen' : heute ? `Plötzliche Bewegungen: heute ${heute}` : 'Plötzliche Bewegungen: heute noch keine';
  const Q = k => { const a = L.filter(e => typeof e[k] === 'number' && e[k] !== 0), n = a.length, w = a.filter(e => Math.sign(e[k]) === Math.sign(e.z)).length; return { n, w, p: n ? w / n : null }; }, A = Q('h1'), B = Q('h3'), pz = q => q.n ? nf(100 * q.p, 0) + ' %' : '–', zu = q => q.n ? `lief weiter, ${q.w} von ${q.n}` : 'noch nichts auszuwerten';
  setze('pk', [['Hinweise', L.length, ab ? 'seit ' + new Date(ab * 1e3).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : markt ? 'im ganzen Markt' : 'für deine Liste'], ['Umsatz bestätigt', L.filter(e => e.v >= PL.v).length, `mindestens ${PL.v}-fach üblich`], ['Nach 1 Stunde', pz(A), zu(A)], ['Nach 3 Stunden', pz(B), zu(B)]].map(a => `<div><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join(''));
  const G = B.n >= A.n ? B : A, weit = G.n >= 30 && Math.abs(G.p - .5) > Math.sqrt(1 / G.n);
  $('pv').textContent = !G.n ? 'Sobald Hinweise eine und drei Stunden alt sind, steht hier, wie oft der Kurs in dieselbe Richtung weiterlief. 50 % wären Zufall.' : G.n < 30 ? '50 % wären Zufall. Für ein Urteil sind es noch zu wenige Hinweise.' : weit ? `50 % wären Zufall. Der Kurs lief hier auffallend ${G.p > .5 ? 'oft' : 'selten'} weiter. Ein Beweis ist das bei ${G.n} Fällen noch nicht.` : `50 % wären Zufall, und so ähnlich sieht es hier aus: Die Richtung lässt sich daraus nicht vorhersagen.`;
  const D = x => x === undefined ? 'läuft noch' : x === null ? 'ohne Wertung' : sg(x) + ' %', Z = e => { const d = new Date(e.t * 1e3).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' }); return e.a === 'k' ? `${d}, ${uhr(e.t)} bis ${uhr(e.t + 900)} Uhr` : `${d}, ${uhr(e.t)} Uhr${e.a === 'v' ? ', außerbörslich' : ''}`; };
  const warum = e => { if (!GR || Date.now() / 1e3 - e.t > 5 * 86400 || HLI[e.s]) return ''; const x = gruendeFuer(e.s, { r: e.r, ex: exOf(e.s), d: Engine.ny(e.t, exOf(e.s)).d }, true).find(x => x.sicher || x.a === 'zahlen'); return x ? `<p class="gr"><b>${grWort(x)}:</b> ${esc(x.t)}.${x.n ? ` <span class="mut">„${esc(deTitel(x.n) || x.n[1])}“ (${esc(x.n[2])}${deTitel(x.n) ? ', übersetzt' : ''})</span>` : ''}</p>${origLink(x)}` : ''; };
  const art = e => `<article><div><button type="button" data-s="${esc(e.s)}"><b>${esc(e.s)}</b> <span class="mut">${esc(nm(e.s) || '')}</span></button></div><div class="ur"><b class="${e.z > 0 ? 'g' : 'r'}">${pfeil(e.z)} ${sg(e.r)} %</b></div><p>${Z(e)}. Gegen ${esc(e.ix || 'Index')} ${sg(e.rel)} %. ${e.a === 'v' ? 'Gemessen seit dem letzten Schluss.' : e.v == null ? 'Umsatz noch nicht bekannt.' : `Umsatz ${mal(e.v)} üblich${e.v < PL.v ? ', nicht bestätigt' : ''}.`}</p>${warum(e)}<p class="mut">${e.h1 === null && e.h3 === null ? 'Zu spät am Tag für eine Auswertung.' : `Danach${e.a === 'v' ? ' ab Eröffnung' : ''}: 1 Std. ${D(e.h1)}, 3 Std. ${D(e.h3)}`}</p></article>`;
  setze('pl', L.length ? L.slice(0, pulsMehr ? 60 : 6).map(art).join('').replace(/ %/g, '\u00a0%') : '<p class="mut">Hier erscheinen plötzliche Bewegungen innerhalb einer Viertelstunde.</p>'); $('px').hidden = L.length <= 6; $('px').textContent = pulsMehr ? 'Weniger zeigen' : `Alle ${Math.min(60, L.length)} zeigen`;
}
async function pulsEigen() { // Werte ohne Zahlen aus dem Kursabruf: Vergleichswerte einmalig aus Hyperliquid-Kerzen, dann ohne Umsatz
  if (eigenLauf || nachLauf || !avail || booting || filling || (WEB && !PU && Date.now() - T0 < 90000)) return; const s = S.watch.find(s => avail.has(cn(s)) && !HLI[s] && !pprof(s) && st[s]?.src === 'live' && !st[s].ppv); if (!s) return; eigenLauf = true; st[s].ppv = 1;
  try { const ab = Date.now() - 33 * DAY; QB ??= await candles('QQQ', '15m', ab); const p = Puls.profil(await candles(s, '15m', ab), QB, 'US', letzterTag('US').naechster); if (p) st[s].pp = { ...p, ix: 'QQQ', x: 'US', q: [], qd: null, l: null, e: [] }; } catch { st[s].ppv = 0; } await sleep(6000); eigenLauf = false;
}
for (const i of ['pl', 'ml', 'mdl']) $(i).addEventListener('click', async e => { if (e.target.closest('a')) return; const b = e.target.closest('[data-s]'); if (!b) return; if (!S.watch.includes(b.dataset.s) || i !== 'pl') return zeigAktie(b.dataset.s); vonIx = ''; S.sel = b.dataset.s; save(); rows(); head(); $('cu').textContent = cur(S.sel); detail(true); $('det').scrollIntoView(); });
$('px').addEventListener('click', () => { pulsMehr = !pulsMehr; pulsListe(); }); $('md').addEventListener('toggle', () => marktUi()); $('zur').addEventListener('click', () => vonIx ? ixZurueck() : $('puls').scrollIntoView()); $('mx').addEventListener('click', () => { marktMehr = !marktMehr; marktUi(); }); $('mj').addEventListener('click', () => $('puls').scrollIntoView());
seg('pa', () => S.pa === 'm' ? 'm' : 'a', v => { S.pa = v; save(); marktUi(); pulsListe(); }); const mmUi = () => { const an = S.mm !== false; $('mm').setAttribute('aria-pressed', an); $('mm').textContent = an ? 'Markt-Hinweise an' : 'Markt-Hinweise aus'; }; $('mm').addEventListener('click', () => { S.mm = S.mm === false; save(); mmUi(); toast(S.mm === false ? 'Hinweise kommen nur noch zu deinen Aktien.' : 'Hinweise kommen auch zu Aktien außerhalb deiner Liste, höchstens alle fünf Minuten.'); }); mmUi();
setInterval(() => { if (!document.hidden || S.alarm) pulsLauf(); }, 10000); setInterval(pulsEigen, 5000);

// ---------- Live-Kurse für US-Aktien ohne Hyperliquid: Finnhub, eigener Schlüssel ----------
let fw = null, fwN = 0, fwAn = new Set(); const fhWer = () => S.watch.filter(s => exOf(s) === 'US' && avail && !avail.has(cn(s))).slice(0, 50), fhSag = t => { $('fs').textContent = t; };
function fhSub() { if (fw?.readyState !== 1) return; const w = new Set(fhWer()); for (const s of fwAn) if (!w.has(s)) { fw.send(JSON.stringify({ type: 'unsubscribe', symbol: s })); fwAn.delete(s); } for (const s of w) if (!fwAn.has(s)) { fw.send(JSON.stringify({ type: 'subscribe', symbol: s })); fwAn.add(s); } }
function fhZu() { if (fw) { fw.onclose = null; try { fw.close(); } catch {} } fw = null; fwAn = new Set(); }
function fhAuf() {
  fhZu(); if (!S.fkey) return; if (!avail) return void setTimeout(() => { if (!fw) fhAuf(); }, 3000); if (!fhWer().length) return; let w; try { w = fw = new WebSocket('wss://ws.finnhub.io?token=' + encodeURIComponent(S.fkey)); } catch { return; }
  w.onopen = () => { fwN = 0; fhSub(); fhSag(`Verbunden für ${fhWer().join(', ')}. Kurse erscheinen, sobald gehandelt wird.`); };
  w.onmessage = e => { let j; try { j = JSON.parse(e.data); } catch { return; } if (j.type === 'error') return fhSag('Finnhub meldet: ' + String(j.msg || 'Fehler').slice(0, 120)); if (j.type !== 'trade') return; const da = new Set;
    for (const t of j.data || []) { const x = st[t.s]; if (!x || !(t.p > 0) || x.src === 'live') continue; const h = x.fl ??= []; h.push(t.p); if (h.length > 5) h.shift(); da.add(t.s); }
    for (const s of da) { const x = st[s]; x.fh = { p: Puls.med(x.fl), t: Date.now() }; x.px = x.fh.p; dirty = true; } }; // Mittelwert der letzten fünf Abschlüsse, damit ein einzelner Ausreißer nichts auslöst
  w.onclose = () => { if (fw !== w) return; fw = null; fwAn = new Set(); setTimeout(() => { if (!fw && S.fkey) fhAuf(); }, Math.min(60000, 3000 * 2 ** fwN++)); };
}
$('fkey').value = S.fkey || ''; act('fkey', 'ffb', async () => {
  const k = $('fkey').value.trim(); if (!k) { S.fkey = ''; save(); fhZu(); return fhSag('Schlüssel gelöscht.'); } fhSag('Prüfe den Schlüssel …');
  try { const r = await fetch('https://finnhub.io/api/v1/quote?symbol=IONQ&token=' + encodeURIComponent(k)); if (r.status === 401 || r.status === 403) return fhSag('Dieser Schlüssel ist ungültig. Kopiere ihn noch einmal aus deinem Finnhub-Konto.'); if (!r.ok) throw 0; } catch { return fhSag('Finnhub ist gerade nicht erreichbar. Versuche es später noch einmal.'); }
  S.fkey = k; save(); fhSag(fhWer().length ? 'Schlüssel gespeichert, verbinde …' : 'Schlüssel gespeichert. Zurzeit steht keine Aktie in deiner Liste, die ihn braucht.'); fwN = 0; fhAuf();
});
if (S.fkey) { fhSag('Schlüssel gespeichert.'); fhAuf(); } setInterval(() => { if (S.fkey && !fw && avail && fhWer().length && !document.hidden && fwN === 0) fhAuf(); fhSub(); }, 15000);

// ---------- Quartalszahlen: termine.json, einmal am Tag vom Server erneuert. [Datum, bestätigt, v = vor Handelsbeginn / n = nach Handelsschluss, letzter Termin] ----------
let QT = null; const tagL = d => new Date(d + 'T12:00Z').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
async function getTermine() { try { const r = await fetch((WEB ? '' : 'https://yarayan.github.io/Borsen-Scanner/') + 'termine.json', { cache: 'no-cache' }); if (!r.ok) return; const j = await r.json(); if (j?.v === 1 && j.s) { QT = j; dirty = true; } } catch {} }
setInterval(() => { if (!document.hidden) getTermine(); }, 6 * 36e5); if (!WEB) { getGruende().then(getErkl); setInterval(() => { if (!document.hidden) getGruende(); }, 9e5); } setInterval(() => { if (!document.hidden && GR) getErkl(); }, 18e4);
function zahlen(s) {
  if (!QT || HLI[s]) return null; const G = AK[s]?.z, q = QT.s[s] ?? G, heute = Engine.ny(Date.now() / 1e3, exOf(s)).d, tage = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY), vor = q?.[3] ? tage(q[3], heute) : null, war = vor != null && vor >= 0 && vor <= 7 ? ` Die letzten Zahlen kamen am ${tagL(q[3])}, der Kurs kann noch darauf reagieren.` : '';
  if (!q?.[0]) return { warn: false, war, text: (q === G && G ? 'Quartalszahlen: in den nächsten zehn Tagen kein Termin bekannt.' : 'Quartalszahlen: kein Termin bekannt.') + war };
  const n = tage(heute, q[0]), fest = q[1], wann = q[2] === 'v' ? ' vor Handelsbeginn' : q[2] === 'n' ? ' nach Handelsschluss' : '';
  if (fest && n < 0) return { warn: false, text: `Quartalszahlen: zuletzt am ${tagL(q[0])}` }; const warn = fest ? n <= 7 : n <= 10; // eine Position nach den AY-Regeln läuft bis zu 7 Kalendertage
  return { warn, fest, war, kurz: `Zahlen ${fest ? '' : 'ca. '}${dt(q[0])}`, text: fest ? `Quartalszahlen am ${tagL(q[0])}${wann ? wann + '.' : ''}${war}` : n < 0 ? `Quartalszahlen in diesen Tagen erwartet (Termin nicht bestätigt).${war}` : `Quartalszahlen voraussichtlich um den ${dt(q[0])}${wann} (geschätzt, noch nicht bestätigt).${war}` };
}
const SEITE = WEB ? new URL('./', location.href).href : 'https://yarayan.github.io/Borsen-Scanner/';
function kalUi(s) { // Kalenderdatei t/<Kürzel>.ics vom Server. Das iPhone abonniert sie, dann zieht ein verschobener Termin von selbst nach
  const k = eigKey(s), d = QT?.k && QT.s[k]?.[0], an = !!d && d >= Engine.ny(Date.now() / 1e3, exOf(s)).d, a = $('qk'); $('qkw').hidden = !an; if (!an) return; const u = `${SEITE}t/${k}.ics`, h = IOS ? u.replace(/^https?:/, 'webcal:') : u;
  if (a.getAttribute('href') !== h) { a.setAttribute('href', h); if (IOS) a.removeAttribute('download'); else a.setAttribute('download', `Quartalszahlen-${kz(k)}.ics`); $('qkt').textContent = IOS ? 'Dein iPhone fragt, ob es den Kalender abonnieren soll. Verschiebt sich der Termin, zieht er von selbst nach.' : 'Lädt eine Kalenderdatei zum Öffnen.'; }
}
function zahlenUi(s) { kalUi(s); const z = zahlen(s), e = $('qz'); e.hidden = !z; if (!z) return; const h = z.warn ? `<b>Achtung:</b> ${esc(z.text)} Danach springt der Kurs oft über Nacht. Ein Stop schützt davor kaum, weil er erst zum neuen Kurs ausgeführt wird.` : esc(z.text); if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; e.className = 'qz' + (z.warn ? ' an' : ''); } }

// ---------- Handelstagebuch: echte Käufe und Verkäufe, nur in diesem Browser gespeichert ----------
// Eintrag: s Kürzel, w Währung, d Kaufdatum, n Stück, k Kaufkurs, g Gebühr; nach dem Verkauf vd, vk, vg
const TK = 'ay-tagebuch-1'; let TB; try { TB = JSON.parse(localStorage.getItem(TK)); } catch {} if (!Array.isArray(TB?.t)) TB = { v: 1, t: [], g: 0, w: '' }; TB.t = TB.t.filter(t => typeof t?.s === 'string' && /^\d{4}-\d\d-\d\d$/.test(t.d) && t.n > 0 && t.k > 0); if (TB.h && typeof TB.h !== 'object') delete TB.h;
const tbSave = () => { try { localStorage.setItem(TK, JSON.stringify(TB)); return true; } catch { toast('Speichern nicht möglich: Der Browser lässt keinen Speicher zu.'); return false; } };
const zahl = v => { let t = String(v ?? '').replace(/[\s\u00a0'€$]/g, ''); if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t) || t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return /^-?\d*\.?\d+$|^-?\d+\.$/.test(t) ? +t : NaN; };
const heuteL = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, dl = d => d.split('-').reverse().join('.'), stk = n => (+n).toLocaleString('de-DE', { maximumFractionDigits: 6 }), komma = x => x == null || x === '' ? '' : (+x).toLocaleString('de-DE', { maximumFractionDigits: 6, useGrouping: false });
const eurKurs = () => { const v = +MID['xyz:EUR']; if (v > .5 && v < 2) TB.eur = v; return TB.eur || null; }, um = (x, von, nach) => { if (von === nach) return x; const e = eurKurs(); return !e ? null : von === '$' ? x / e : x * e; };
const tbKz = t => { const s = eigKey(resolve(t)), k = S.watch.includes(s) ? s : S.watch.includes(s + '.DE') ? s + '.DE' : eigKey((!BASE[s] && !FILE?.s[s] && !avail?.has(cn(s)) && deutsche(s, String(t))) || s); return k.slice(0, 12); }; // eigene deutsche Aktie auch ohne .DE erkennen
const tbKurs = t => { const s = tbK(t), p = st[s]?.px ?? (st[s]?.src === 'live' ? calc(s)?.F.at(-1)?.c : null) ?? (HLI[s] ? null : +MID[cn(s)] || null) ?? FILE?.s[s]?.m.at(-1)?.[4] ?? calc(s)?.F.at(-1)?.c ?? null; return p == null ? null : um(p, cur(s), t.w); };
const tbErg = t => t.n * (t.vk - t.k) - t.g - (t.vg || 0), tbEin = t => t.n * t.k + t.g, geld = (x, w, n = 2) => `${sg(x, n)}\u00a0${w}`;
const tbK = t => S.watch.includes(t.s) ? t.s : eigKey(akKey(t.s)), tbOffen = () => [...new Set(TB.t.filter(t => !t.vd && !t.b).map(tbK))]; // unter diesem Kürzel führt die Seite die Aktie; t.b = der Nutzer behält sie
const spaet = s => { const x = st[s]; return x?.src === 'file' && !fhFrisch(x) ? 45 : 15; }; // so viele Minuten vor Schluss zählt „kurz vor Schluss“, bei verzögerten Kursen früher
function tbLage(t) { // was die AY-Regeln zu einem offenen Kauf sagen. art: halten, ziel, stop, schluss (heute zum Schluss), faellig (hätte schon verkauft sein sollen)
  const s = tbK(t), c = st[s] && calc(s), ex = exOf(s), W = x => um(x, cur(s), t.w); if (!c?.F.length || W(1) == null) return null;
  const F = c.F, i = F.findIndex(f => f.d >= t.d), z = sess(Date.now(), ex), P = PROF.ay, a = (i > 0 ? F[i - 1] : F[F.length - 1]).adr / 100, ende = tagNach(t.d, 5, ex), L = { ziel: t.k * (1 + P.ziel * a), stop: t.k * (1 - P.stopAdr * a), s4: W(fJ(s).s4), ende, art: 'halten' };
  const ein = parseInt(String(t.id).slice(0, -4), 36) / 1e3, ab = ein > 1.6e9 && ein < 1e10 && new Date(ein * 1e3 - new Date(ein * 1e3).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) === t.d ? ein : null, treffer = (g, am, heute) => ({ ...L, art: heute ? g : 'faellig', g, am }); // am selben Tag eingetragen: ab dieser Uhrzeit prüfen, sonst ab dem nächsten Tag
  if (i >= 0) for (let j = i; j < F.length; j++) {
    const f = F[j], d = f.d, jetzt = z.open && d === z.d; if (d === t.d && ab == null) continue;
    for (const b of c.days.get(d) || []) { if (d === t.d && b[0] < ab) continue; if (W(b[3]) <= L.stop) return treffer('stop', b[0] + 900, jetzt); if (W(b[2]) >= L.ziel) return treffer('ziel', b[0] + 900, jetzt); }
    if (d === t.d) continue; if (W(f.l) <= L.stop) return treffer('stop', d, jetzt); if (W(f.h) >= L.ziel) return treffer('ziel', d, jetzt);
    if (!jetzt && ((j && f.c > F[j - 1].s4) || d >= ende)) return treffer(j && f.c > F[j - 1].s4 ? 'schnitt' : 'zeit', d);
  }
  const x = st[s], p = tbKurs(t), n = Date.now() / 1e3; if (p == null || !z.open || c.last !== z.d || (x.src === 'file' && !fhFrisch(x) && n - x.at > 3000) || !['live', 'td', 'file'].includes(x.src)) return L; if (t.d === z.d && (ab == null || (x.src === 'file' && !fhFrisch(x) && x.at < ab))) return L; // der Kurs ist älter als der Kauf
  if (p <= L.stop) return treffer('stop', n, true); if (p >= L.ziel) return treffer('ziel', n, true); if (t.d >= z.d) return L;
  if (z.d >= ende) return { ...L, art: 'schluss', g: 'zeit' }; return z.m >= Engine.dayEnd(z.d, ex) - spaet(s) && p > L.s4 ? { ...L, art: 'schluss', g: 'schnitt' } : L;
}
function tbRat(t, L) { // [Kurzfassung, Begründung]
  const w = `\u00a0${t.w}`, wann = typeof L.am === 'number' ? (new Date(L.am * 1e3).toDateString() === new Date().toDateString() ? `um ${uhr(L.am)} Uhr` : `am ${tagL(Engine.ny(L.am - 1, exOf(tbK(t))).d)}`) : L.am ? `am ${tagL(L.am)}` : '';
  if (L.art === 'halten') { const p = tbKurs(t); return ['Halten', `Verkaufen per Limit bei ${nf(L.ziel)}${w}${p ? ` (noch ${sg(100 * (L.ziel / p - 1))}\u00a0%)` : ''}. Sonst beim ersten Tagesschluss über dem 5-Tage-Schnitt, derzeit ${nf(L.s4)}${w}, spätestens am ${tagL(L.ende)} Notfall-Stop ${nf(L.stop)}${w}.`]; }
  if (L.art === 'schluss') return ['Heute zum Schluss verkaufen', L.g === 'zeit' ? 'Heute ist spätestens Schluss: der fünfte Handelstag nach dem Kauf.' : `Kurz vor Schluss steht der Kurs über dem 5-Tage-Schnitt von ${nf(L.s4)}${w}.`];
  const G = { ziel: `Der Verkaufskurs ${nf(L.ziel)}${w} wurde ${wann} erreicht.`, stop: `Der Notfall-Stop ${nf(L.stop)}${w} wurde ${wann} erreicht.`, schnitt: `Die Aktie schloss ${wann} über dem 5-Tage-Schnitt.`, zeit: `Der fünfte Handelstag nach dem Kauf ist vorbei.` }[L.g];
  return L.art === 'faellig' ? ['Verkauf fällig', `${G} Nach den AY-Regeln ist der Verkauf fällig.`] : ['Jetzt verkaufen', G];
}
function tbRegel(t) { if (t.b) return 'Du behältst diese Aktie. Die Seite erinnert dich nicht an den Verkauf.'; const L = tbLage(t); if (!L) return ''; const [a, b] = tbRat(t, L); return L.art === 'halten' ? b : `${a}: ${b}`; }
function tbWach() { // Verkaufshinweise zu echten Käufen, je Anlass einmal
  const H = TB.h ??= {}, T = [], da = new Set(TB.t.filter(t => !t.vd && !t.b).map(t => t.id)); let neu = 0; for (const k in H) if (!da.has(k.split('|')[0])) { delete H[k]; neu = 1; }
  for (const t of TB.t) { if (!da.has(t.id)) continue; const L = tbLage(t); if (!L || L.art === 'halten') continue; const k = `${t.id}|${L.g}${L.art === 'schluss' ? heuteL() : ''}`; if (H[k]) continue; H[k] = 1; neu = 1; T.push([t, ...tbRat(t, L)]); }
  if (neu) try { localStorage.setItem(TK, JSON.stringify(TB)); } catch {} if (!T.length) return; const x = T.length < 3 ? T.map(([t, a, b]) => `Dein Kauf ${kz(t.s)}: ${a}. ${b}`).join(' ') : `${T.length} deiner Käufe sind zum Verkauf fällig: ${T.map(([t]) => kz(t.s)).join(', ')}.`; toast(x); if (S.alarm) { beep(); notify(x); } verkaufUi();
}
let tbM = { art: 'neu' }, tbWeg = null; const G = i => $('g' + i);
function tbForm(m, t = {}) { // art: neu, verkauf, aendern
  tbM = { art: m, id: t.id }; const zu = m === 'verkauf' || (m === 'aendern' && t.vd); $('tagebuch').querySelectorAll('[data-g]').forEach(e => { e.hidden = e.dataset.g === 'v' ? !zu : m === 'verkauf'; }); G('nl').hidden = false;
  G('t').textContent = m === 'neu' ? 'Kauf eintragen' : m === 'verkauf' ? `Verkauf von ${kz(t.s)} eintragen` : `${kz(t.s)} ändern`; G('ok').textContent = m === 'neu' ? 'Kauf eintragen' : m === 'verkauf' ? 'Verkauf eintragen' : 'Änderung speichern'; G('ab').hidden = m === 'neu'; G('m').textContent = '';
  G('s').value = t.s || ''; G('d').value = t.d || heuteL(); G('n').value = komma(t.n); G('k').value = komma(t.k); G('w').value = t.w || TB.w || (t.s ? cur(t.s) : '$'); G('g').value = komma(t.g ?? TB.g); G('vd').value = t.vd || heuteL(); const p = m === 'verkauf' ? tbKurs(t) : null; G('vk').value = m === 'verkauf' ? (p ? komma(Math.round(p * 100) / 100) : '') : komma(t.vk); G('vg').value = komma(t.vg ?? TB.g);
}
function tbOk() {
  const alt = TB.t.find(t => t.id === tbM.id), vk = tbM.art === 'verkauf', mitV = vk || (alt && alt.vd), nein = (i, x) => { G('m').textContent = x; G(i).focus(); return true; }, heute = heuteL();
  const s = vk ? alt.s : tbKz(G('s').value), d = vk ? alt.d : G('d').value, n = zahl(G('n').value), k = vk ? alt.k : zahl(G('k').value), g = vk ? alt.g : G('g').value.trim() ? zahl(G('g').value) : 0, w = vk ? alt.w : G('w').value;
  if (!vk) { if (!s) return nein('s', 'Welche Aktie hast du gekauft?'); if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > heute || d < '1990') return nein('d', 'Das Kaufdatum fehlt oder liegt in der Zukunft.'); }
  if (!(n > 0)) return nein('n', 'Bitte die Stückzahl als Zahl eingeben, zum Beispiel 10 oder 0,5.'); if (vk && n > alt.n * 1.0000001) return nein('n', `Offen sind nur ${stk(alt.n)} Stück.`);
  if (!vk && !(k > 0)) return nein('k', 'Bitte den Kaufkurs je Aktie eingeben.'); if (!(g >= 0)) return nein('g', 'Die Gebühr muss eine Zahl sein, ohne Gebühr 0.');
  let V = {}; if (mitV) { const vd = G('vd').value, p = zahl(G('vk').value), vg = G('vg').value.trim() ? zahl(G('vg').value) : 0; if (!/^\d{4}-\d\d-\d\d$/.test(vd) || vd > heute || vd < d) return nein('vd', 'Das Verkaufsdatum muss zwischen Kaufdatum und heute liegen.'); if (!(p > 0)) return nein('vk', 'Bitte den Verkaufskurs je Aktie eingeben.'); if (!(vg >= 0)) return nein('vg', 'Die Gebühr muss eine Zahl sein, ohne Gebühr 0.'); V = { vd, vk: p, vg }; }
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6); let sagt;
  if (vk) { // Teilverkauf: der verkaufte Teil wird ein eigener Eintrag, die Kaufgebühr teilt sich anteilig auf
    const rest = alt.n - n; let z = alt; if (rest > alt.n * 1e-7) { const gt = alt.g * n / alt.n; TB.t.push(z = { ...alt, id: id(), n, g: gt, ...V }); alt.n = +rest.toFixed(8); alt.g -= gt; } else Object.assign(alt, V); TB.g = V.vg;
    sagt = `Verkauf eingetragen: ${stk(n)} Stück ${kz(s)} zu ${nf(V.vk)} ${w}, Ergebnis ${geld(tbErg(z), w)}.`; }
  else if (alt) { Object.assign(alt, { s, d, n, k, g, w }, V); sagt = `${kz(s)} geändert.`; } else { TB.t.push({ id: id(), s, d, n, k, g, w }); TB.g = g; TB.w = w; sagt = `Kauf eingetragen: ${stk(n)} Stück ${kz(s)} zu ${nf(k)} ${w}.`; }
  if (tbSave()) toast(sagt); tbForm('neu'); tbHolen(); tbUi(); draw();
}
function tbHolen() { for (const s of tbOffen()) if (!st[s] || (!st[s].d.length && !st[s].m.size)) { mk(s); (FILE?.s[s] && !avail?.has(cn(s)) ? Promise.resolve(fromFile(s)) : load(s).then(() => sub(s))).catch(() => {}); } } // Kurse für Verkaufshinweise, auch wenn die Aktie nicht in der Liste steht
function tbUi() {
  const auf = TB.t.filter(t => !t.vd).sort((a, b) => a.d < b.d ? 1 : -1), zu = TB.t.filter(t => t.vd).sort((a, b) => a.vd < b.vd ? 1 : a.vd > b.vd ? -1 : 0), W = [...new Set(TB.t.map(t => t.w))], H = W.length === 1 ? W[0] : '€', C = (x, t) => um(x, t.w, H), summe = (L, f) => L.reduce((a, t) => { const v = f(t); return a == null || v == null ? null : a + v; }, 0);
  const gew = zu.filter(t => tbErg(t) > 0), ver = zu.filter(t => tbErg(t) <= 0), erg = summe(zu, t => C(tbErg(t), t)), geb = summe(zu, t => C(t.g + t.vg, t)), ums = summe(zu, t => C(t.n * (t.k + t.vk), t)), pz = L => L.length ? 100 * L.reduce((a, t) => a + tbErg(t) / tbEin(t), 0) / L.length : null, pg = pz(gew), pv = pz(ver), rate = zu.length ? 100 * gew.length / zu.length : null;
  const mit = zu.filter(t => tbKurs(t) != null), halt = mit.length ? summe(mit, t => C(t.n * (tbKurs(t) - t.k) - t.g, t)) : null, real = summe(mit, t => C(tbErg(t), t)), je = ums ? 100 * geb / ums : 0;
  $('gh').textContent = !TB.t.length ? 'Handelstagebuch: noch kein Eintrag' : !zu.length ? `Handelstagebuch: ${auf.length} offen, noch kein Verkauf` : erg == null ? `Handelstagebuch: ${zu.length} Verkäufe` : `Handelstagebuch: ${geld(erg, H)} nach Gebühren`;
  setze('gkp', [['Trefferquote', rate == null ? '–' : nf(rate, 0) + ' %', zu.length ? `${gew.length} von ${zu.length} mit Gewinn` : 'noch kein Verkauf'], ['Nach Gebühren', !zu.length || erg == null ? '–' : geld(erg, H), !zu.length ? 'Ergebnis der Verkäufe' : geb == null ? 'Eurokurs fehlt noch' : `davon Gebühren ${nf(geb)}\u00a0${H}`], ['Gewinn, Verlust', pg == null && pv == null ? '–' : `${pg == null ? '–' : sg(pg)} / ${pv == null ? '–' : sg(pv)} %`, 'im Schnitt je Verkauf'], ['Einfach gehalten', halt == null ? '–' : geld(halt, H), halt == null ? 'Vergleich ohne Verkauf' : 'hätten dieselben Aktien ohne Verkauf bis heute gebracht']].map(a => `<div><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join(''));
  const noetig = pg != null && pv != null ? 100 * -pv / (pg - pv) : null, T = [];
  if (halt != null && real != null) T.push(Math.abs(halt - real) < .005 ? 'Verkaufen und Halten liegen gleichauf.' : `Deine Verkäufe haben ${geld(Math.abs(real - halt), H).replace('+', '')} ${real > halt ? 'mehr' : 'weniger'} gebracht als einfaches Halten bis heute.${mit.length < zu.length ? ` Verglichen sind ${mit.length} von ${zu.length} Verkäufen, für die anderen fehlt ein Kurs.` : ''}`);
  if (noetig != null) T.push(`Bei deinem Verhältnis von Gewinn zu Verlust brauchst du mehr als ${nf(noetig, 0)} % Treffer, um nichts zu verlieren. Du hast ${nf(rate, 0)} %.`);
  if (zu.length && geb != null) T.push(je >= .2 ? `Deine Gebühren liegen bei ${nf(je, 2)} % je Order. Im Test der AY-Regeln blieb bei deutschen Aktien mit 0,1 % Kosten im Schnitt weniger als 0,1 % Gewinn je Signaltag, ab etwa 0,15 % ein Verlust, in den USA ab etwa 0,3 %.` : `Deine Gebühren liegen bei ${nf(je, 2)} % je Order.`);
  if (zu.length && zu.length < 30) T.push('Aussagekräftig wird die Trefferquote erst ab etwa 30 Verkäufen.'); if (W.length > 1 && TB.eur) T.push(`Beträge in $ sind zum Kurs von ${nf(TB.eur, 3)} $ je € umgerechnet.`);
  $('gtx').textContent = T.join(' '); $('gtx').hidden = !T.length;
  const kn = (a, t, x) => `<button type="button" class="btn" data-a="${a}" data-i="${esc(t.id)}">${x}</button>`, weg = t => kn('weg', t, tbWeg === t.id ? 'Wirklich löschen?' : 'Löschen');
  setze('go', auf.length ? auf.map(t => `<article><div>${akn(t.s)} <span class="mut">${esc(nm(t.s))}</span></div><div class="ur"><b data-e="${esc(t.id)}"></b></div><p>${stk(t.n)} Stück, gekauft am ${dl(t.d)} zu ${nf(t.k)} ${t.w}. <span data-j="${esc(t.id)}"></span></p><div class="gb">${kn('vk', t, 'Verkaufen')}${kn('ed', t, 'Ändern')}${t.b ? kn('er', t, 'Wieder erinnern') : ''}${weg(t)}</div></article>`).join('') : `<p class="mut">${TB.t.length ? 'Zurzeit keine offene Position.' : 'Trage oben deinen ersten Kauf ein. Offene Positionen erscheinen dann hier mit aktuellem Stand.'}</p>`);
  for (const t of auf) { const e = [...$('go').querySelectorAll('[data-e]')].find(x => x.dataset.e === t.id), j = [...$('go').querySelectorAll('[data-j]')].find(x => x.dataset.j === t.id), p = tbKurs(t), z = zahlen(t.s), a = p == null ? 'kein Kurs' : `${geld(t.n * (p - t.k) - t.g, t.w)} (${sg(100 * (p / t.k - 1))} %)`, b = `${p == null ? '' : `Jetzt ${nf(p)} ${t.w}${t.w === cur(t.s) ? '' : ' (umgerechnet)'}. `}${tbRegel(t)}${z?.warn ? ' ' + z.text : ''}`; if (e && e.textContent !== a) e.textContent = a; if (j && j.textContent !== b) j.textContent = b; }
  $('gz').hidden = !zu.length; $('gzs').textContent = `${zu.length} ${zu.length === 1 ? 'abgeschlossener Verkauf' : 'abgeschlossene Verkäufe'}`;
  setze('gzl', zu.map(t => `<article><div>${akn(t.s)} <span class="mut">${dl(t.vd)}</span></div><div class="ur"><b>${geld(tbErg(t), t.w)}</b> <span class="mut">${sg(100 * tbErg(t) / tbEin(t))} %</span></div><p>${stk(t.n)} Stück, Kauf ${dl(t.d)} zu ${nf(t.k)}, Verkauf zu ${nf(t.vk)} ${t.w}, Gebühren ${nf(t.g + t.vg)} ${t.w}.</p><div class="gb">${kn('ed', t, 'Ändern')}${weg(t)}</div></article>`).join('')); $('gsi').disabled = !TB.t.length; verkaufUi();
}
G('ok').addEventListener('click', tbOk); G('ab').addEventListener('click', () => tbForm('neu')); G('f').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); tbOk(); } });
G('s').addEventListener('change', () => { const s = tbKz(G('s').value); if (s) G('s').value = s; if (!TB.w && s) G('w').value = cur(s); });
$('tagebuch').addEventListener('click', e => { const b = e.target.closest('[data-a]'), t = b && TB.t.find(x => x.id === b.dataset.i); if (!t) return;
  if (b.dataset.a === 'weg') { if (tbWeg !== t.id) { tbWeg = t.id; tbUi(); setTimeout(() => { if (tbWeg === t.id) { tbWeg = null; tbUi(); } }, 6000); return; } tbWeg = null; TB.t = TB.t.filter(x => x !== t); if (tbM.id === t.id) tbForm('neu'); tbSave(); tbUi(); draw(); return toast(`Eintrag ${kz(t.s)} gelöscht.`); }
  if (b.dataset.a === 'er') { delete t.b; for (const k in TB.h || {}) if (k.startsWith(t.id + '|')) delete TB.h[k]; tbSave(); tbHolen(); tbUi(); draw(); return toast(`Die Seite erinnert dich wieder an den Verkauf von ${kz(t.s)}.`); }
  tbForm(b.dataset.a === 'vk' ? 'verkauf' : 'aendern', t); G('f').scrollIntoView({ block: 'center' }); });
$('gneu').addEventListener('click', () => { const q = judge(S.sel); kaufEin(S.sel, q?.signal && q.liveNow && q.side > 0 ? q : null); });
// Sichern und Einlesen: eine CSV-Datei, die auch Excel öffnet
const TBK = ['Aktie', 'Kaufdatum', 'Stück', 'Kaufkurs', 'Währung', 'Kaufgebühr', 'Verkaufsdatum', 'Verkaufskurs', 'Verkaufsgebühr'];
$('gsi').addEventListener('click', async () => {
  const c = '\ufeff' + [TBK, ...TB.t.map(t => [t.s, dl(t.d), komma(t.n), komma(t.k), t.w, komma(t.g), t.vd ? dl(t.vd) : '', t.vd ? komma(t.vk) : '', t.vd ? komma(t.vg) : ''])].map(z => z.join(';')).join('\r\n') + '\r\n', f = new File([c], `handelstagebuch-${heuteL()}.csv`, { type: 'text/csv' });
  if (IOS && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
});
$('gle').addEventListener('click', () => $('gfi').click());
$('gfi').addEventListener('change', async () => {
  const f = $('gfi').files[0]; $('gfi').value = ''; if (!f) return; const L = (await f.text()).replace(/^\ufeff/, '').split(/\r?\n/).filter(x => x.trim()), tr = L[0]?.includes(';') ? ';' : L[0]?.includes('\t') ? '\t' : ',', D = x => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(x); return m ? `${m[3]}-${m[2].padStart(2, 0)}-${m[1].padStart(2, 0)}` : /^\d{4}-\d\d-\d\d$/.test(x) ? x : ''; };
  if (!/^Aktie/.test(L[0] || '')) return toast('Diese Datei ist kein gesichertes Handelstagebuch.'); const key = t => [t.s, t.d, t.n, t.k, t.w, t.vd || '', t.vk || ''].join('|'), da = new Set(TB.t.map(key)); let neu = 0, doppelt = 0, falsch = 0;
  for (const z of L.slice(1)) { const [s, d, n, k, w, g, vd, vk, vg] = z.split(tr).map(x => x.trim().replace(/^"|"$/g, '')), t = { s: resolve(s || '').slice(0, 12), d: D(d || ''), n: zahl(n), k: zahl(k), w: w === '€' ? '€' : '$', g: g ? zahl(g) : 0 }; if (vd) Object.assign(t, { vd: D(vd), vk: zahl(vk), vg: vg ? zahl(vg) : 0 });
    if (!t.s || !t.d || !(t.n > 0) || !(t.k > 0) || !(t.g >= 0) || (vd && (!t.vd || t.vd < t.d || !(t.vk > 0) || !(t.vg >= 0)))) { falsch++; continue; } if (da.has(key(t))) { doppelt++; continue; } da.add(key(t)); TB.t.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...t }); neu++; }
  if (neu) { tbSave(); tbHolen(); } tbUi(); draw(); toast(`${neu} ${neu === 1 ? 'Eintrag' : 'Einträge'} eingelesen${doppelt ? `, ${doppelt} schon vorhanden` : ''}${falsch ? `, ${falsch} Zeilen nicht lesbar` : ''}.`);
});
tbForm('neu');

// ---------- Jetzt kaufen, jetzt verkaufen: Kaufsignale aus dem ganzen Markt und die eigenen offenen Käufe ----------
// Aus der Marktübersicht kommen Kurs, Tagesspanne, 5-Tage-Hoch und die Zahl der Tage in Folge mit tieferem Schluss (dn). Nur für Aktien nahe der Kaufmarke werden Kerzen geladen und alle Kriterien geprüft.
const KS = { L: [], V: [], N: [], M: [], R: [], fertig: false }, weit = () => S.prof === 'ay' && S.side > 0;
const qKey = q => q.y && !(S.watch.includes(q.s) && (q.ex === 'DE') === (exOf(q.s) === 'DE')) ? q.y : q.s;
function sigSeit(s, bis) { // erste Viertelstunde heute, an deren Ende alle AY-Kriterien erfüllt waren
  const c = calc(s), g = ixGang(idxOf(s)), P = params(); if (!c?.today.length) return null;
  for (let k = 1; k < c.today.length; k++) { const e = Math.min(c.today[k][0] + 900, bis), q = Engine.check(c.f, c.today.slice(0, k + 1), null, S.side, P, undefined, null, g(c.last, e), g(c.last, e, 5)); if (q.signal) return { t: e, p: q.price }; } return null;
}
// Rücksetzer des Tages: alle Regeln erfüllt außer „Markt gibt nach“. Kein Kaufsignal, kein Alarm, nur zur eigenen Auswahl
const ohneMarkt = q => q.im != null && q.i5 != null && q.c.index === false && Object.keys(q.c).every(k => k === 'index' || q.c[k]);
function kaufSuche() {
  if (S.prof === 'ay' && !KS.fertig && booting && !MA) return; const nah = new Map(), n = Date.now() / 1e3, A = PROF.ay, L = [], V = [], N = [], M = [], R = [];
  if (weit()) { const D = []; for (const neu of [true, false]) for (const q of neu ? ML.neu : ML.alt) { // ML.alt: Diese Börse öffnet erst noch, dann zählt der letzte Tag schon mit
     if (!(q.adr >= A.minAdr - .005) || !(q.h5 > 0) || !(q.px > 0)) continue; const k = qKey(q); if (S.watch.includes(k)) continue;
    const c = q.px / (1 + (q.r || 0) / 100), dn = q.dn ?? A.reihe - 1, v = Engine.marke({ hi5: q.h5, c: neu ? c : q.px, dn: neu ? dn : q.r < 0 ? dn + 1 : 0 }, A); D.push([k, (q.px / v - 1) * 100 / q.adr, q.ex === 'DE', neu]); }
    D.sort((a, b) => a[1] - b[1]); const X = [true, false].flatMap(de => D.filter(x => x[2] === de).filter((x, i) => i < 10 || (x[3] && x[1] <= .1)).slice(0, 200)).map(x => x[0]); aktienHolen(X); X.forEach(k => nah.set(k, 1)); KS.da = !!MA && X.every(k => AK[k]?.t > 0 && !AK[k].lauf); }
  for (const s of new Set([...S.watch, ...nah.keys()])) {
    if (HLI[s] || !(st[s]?.d.length || st[s]?.m.size)) continue; const q = judge(s); if (!q) continue; const x = { s, q, adr: q.f.adr };
    if (q.signal && q.liveNow) { x.seit = S.prof === 'ay' ? sigSeit(s, n) : null; L.push(x); continue; } if (S.prof !== 'ay') continue;
    if (vorwarnung(q)) { V.push(x); continue; } if (!q.c.spanne) continue; if (q.liveNow && (x.war = sigSeit(s, n))) M.push(x); else if (weit() && q.liveNow && ohneMarkt(q)) { R.push(x); continue; } x.m = marke(s); if (x.m?.weg != null) N.push(x); }
  const de = x => exOf(x.s) === 'DE'; for (const l of [L, V, M]) l.sort((a, b) => de(b) - de(a) || b.adr - a.adr); N.sort((a, b) => de(b) - de(a) || (a.m.da ? 0 : Math.abs(a.m.weg) / a.adr) - (b.m.da ? 0 : Math.abs(b.m.weg) / b.adr) || b.adr - a.adr);
  R.sort((a, b) => de(b) - de(a) || b.q.sturz - a.q.sturz);
  Object.assign(KS, { L, V, N, M, R, fertig: KS.fertig || S.prof !== 'ay' || !!MA || !booting }); kaufDepot(); kaufAlarm(); kaufUi();
}
function kaufDepot() { // das Übungsdepot kauft Signale außerhalb der Liste mit: höchstens drei je Börse und Tag, die mit der größten Tagesspanne zuerst
  if (!weit() || !armed || nachLauf || filling) return; let neu = 0;
  for (const { s, q } of KS.L) { const k = 'ay|' + s, ex = exOf(s); if (S.watch.includes(s) || DP.z[k] || !(ex === 'DE' ? heim[kz(s)] : hlOk(s)) || Object.keys(DP.z).filter(k => DP.z[k].markt === q.day && exOf(k.split('|')[1]) === ex).length >= 3) continue;
    DP.z[k] = { last: Math.floor((st[s].src === 'file' ? st[s].at : jetzt()) / 900) * 900 - 901, markt: q.day }; /* ab der letzten abgeschlossenen Viertelstunde */ neu = 1; if (ex !== 'DE' && st[s].src !== 'live') load(s).then(() => sub(s)).catch(() => {}); }
  if (neu) depotSave();
}
let kaufErst = true; function kaufAlarm() { // eigene Aktien meldet alarm(), hier die übrigen. Was beim Öffnen schon steht, zeigt der Kasten
  const T = []; for (const { s, q } of KS.L) { if (S.watch.includes(s)) continue; const k = s + q.day + S.side + S.prof; if (fired.has(k)) continue; fired.add(k); if (armed && !kaufErst) T.push([s, `${zk(s)}${nm(s) ? ` (${nm(s)})` : ''}: ${kaufText(s, q)}${zahlen(s)?.warn ? `. Achtung: ${zahlen(s).text}` : ''}${meldKurz(s)}`]); }
  if (armed && KS.da) kaufErst = false; if (!T.length) return; const t = T.length < 3 ? T.map(x => x[1] + '.').join(' ').replace(/\.\./g, '.') : `${T.length} neue Kaufsignale: ${T.map(x => zk(x[0])).join(', ')}. Mehrere Käufe am selben Tag sind fast eine einzige Wette.`; toast(t); if (S.alarm) { beep(); notify(t); }
}
function ixLage(k) { // gibt dieser Index genug nach? Während der Sitzung jetzt, sonst zum letzten Schluss
  const z = sess(Date.now(), ixEx(k)), d = z.open ? z.d : idxDays(k)?.at(-1)?.[0]; if (!d) return null; const a = ixStand(k, d, z.open), b = ixStand(k, d, z.open, 5), r = x => Math.round(x * 100);
  return { k, offen: z.open, d, a, b, ok: a != null && b != null && S.side * r(a) <= -r(PROF.ay.ixab) && S.side * r(b) <= -r(PROF.ay.ix5) };
}
// Neueste Meldung zu einem Kaufsignal: fällt die Aktie nur mit dem Markt, oder steckt eine Nachricht dahinter?
const meldFuer = s => Engine.meldung(GR?.s[grKey(s)], Date.now() / 1e3), meldKurz = s => { const m = S.side > 0 ? meldFuer(s) : null; return m?.art === 'schlecht' ? `. Achtung, womöglich schlechte Nachricht: ${m.n[5]}` : ''; };
function meldUi(s, q) {
  if (!GR || q.side < 0) return ''; const m = meldFuer(s), n = m.n, i = q.im == null ? '' : ` Der Markt fällt ${Math.round(q.im * 100) <= -100 * PROF.ay.ixab ? 'mit' : 'nicht mit'}: ${IXN[idxOf(s)]} ${sg(q.im, 1)}\u00a0% am Tag.`; if (m.art === 'offen') return '<p class="mel">Meldungen zu dieser Aktie sind noch nicht geprüft.</p>';
  if (!n) return `<p class="mel"><b>Keine neue Meldung zum Unternehmen gefunden.</b>${i}</p>`; const de = deTitel(n), t = `${n[5] ? esc(n[5]) + ': ' : ''}„${esc(de || n[1])}“ (${esc(n[2])}${de ? ', übersetzt' : ''}, ${tagL(Engine.ny(n[0], 'DE').d)}, ${uhr(n[0])} Uhr)`;
  return `<p class="mel${m.art === 'schlecht' ? ' an' : ''}"><b>${m.art === 'schlecht' ? 'Achtung, womöglich schlechte Nachricht:' : 'Neueste Meldung:'}</b> ${t}.${m.art === 'schlecht' ? ' Nach schlechten Nachrichten fallen Kurse oft weiter.' : ''} <a href="${esc(n[3])}" target="_blank" rel="noopener noreferrer">Meldung öffnen</a></p>`;
}
const kursStand = L => { const t = Math.min(...L.filter(asof).map(s => st[s].at || Infinity)); if (!isFinite(t)) return ''; const d = Engine.ny(t, 'DE').d; return `<p class="mut">${d === Engine.ny(Date.now() / 1e3, 'DE').d ? `Kurse von ${uhr(t)} Uhr, verzögert.` : `Kurse vom ${tagL(d)}`}</p>`; }; // Stand der ältesten verzögerten Kurse einer Liste, bei Livekursen leer
function kaufUi() {
  const L = KS.L, lang = S.side > 0, ay = S.prof === 'ay', ver = s => st[s].src === 'file' && !fhFrisch(st[s]) && !(hlOk(s) && st[s].px), feld = (a, b, c = '') => `<div><dt>${a}</dt><dd><b>${b}</b>${c ? ` <span>${c}</span>` : ''}</dd></div>`, kopf = L.length ? (lang ? 'Jetzt kaufen' : 'Jetzt leerverkaufen') : lang ? 'Zurzeit nichts zu kaufen' : 'Zurzeit kein Leerverkauf';
  if ($('hkh').textContent !== kopf) $('hkh').textContent = kopf; $('hk').parentNode.classList.toggle('an', !!L.length); let h = '';
  for (const { s, q, seit } of L.slice(0, 6)) { const ex = exOf(s), z = zahlen(s), p = 100 * (q.target / q.price - 1), V = lang ? 'Verkaufen' : 'Zurückkaufen';
    h += `<article><header>${akn(s)}<span>${esc(nm(s))}</span>${seit ? `<em>seit ${uhr(seit.t)} Uhr</em>` : ''}</header><dl class="num">${feld('Kurs jetzt', usd(pxOf(s, q), s), chg(s) == null ? '' : `${sg(chg(s))}\u00a0% heute`)}${feld(lang ? 'Kaufen um' : 'Leerverkaufen um', usd(q.price, s), ay ? `gilt bis ${usd(q.gilt, s)}` : '')}${ay ? feld(V + ' bei', usd(q.target, s), `per Limit, ${sg(p)}\u00a0%`) : feld('15\u00a0% ' + V.toLowerCase(), usd(q.target, s))}${feld(ay ? 'Notfall-Stop' : 'Stop', usd(q.stop, s), `${sg(100 * (q.stop / q.price - 1))}\u00a0%`)}</dl><p>${ay ? `Limit nicht erreicht: ${V.toLowerCase()} beim ersten Tagesschluss ${lang ? 'über' : 'unter'} dem 5-Tage-Schnitt, spätestens am ${tagL(tagNach(q.day, 5, ex))}` : `Rest beim ersten Tagesschluss ${lang ? 'unter' : 'über'} der EMA 9 ${V.toLowerCase()}.`}${ver(s) ? ` Kurs von ${asof(s)} Uhr, verzögert: Prüfe ihn vor dem Kauf bei deinem Broker.` : ''}${z?.warn ? ` <b>Achtung:</b> ${esc(z.text)}` : ''}</p>${meldUi(s, q)}${lang ? `<button type="button" class="btn" data-hk="${esc(s)}">Kauf eintragen</button>` : ''}</article>`; }
  if (L.length > 6) h += `<p>Dazu ${L.length - 6} weitere: ${L.slice(6).map(x => `${akn(x.s)} ${usd(pxOf(x.s, x.q), x.s)}`).join(', ')}</p>`;
  if (L.length > 1 && ay) h += '<p class="hw">Deutsche Aktien stehen zuerst, je Land die mit der größten Tagesspanne: Solche liefen im Test besser. Mehrere Käufe am selben Tag sind fast eine einzige Wette auf den Markt: Teile dein Geld auf und kaufe nicht alles.</p>';
  if (KS.V.length) h += `<p><b>Gleich so weit:</b> ${KS.V.slice(0, 4).map(({ s, q }) => `${akn(s)} ${lang ? 'kaufen ab' : 'leerverkaufen unter'} ${usd(q.turn, s)}, Kurs ${usd(q.price, s)}`).join('. ')}.</p>`;
  if (!ay || !lang) { if (!L.length && !KS.V.length) h += `<p>${KS.fertig ? `Keine Aktie deiner Liste erfüllt gerade alle Kriterien (${PN[S.prof]}).` : 'Die Kurse laden noch.'} Im ganzen Markt sucht die Seite nur mit den AY-Regeln in Richtung Kaufen.</p>`; hjSetze('hk', h); return; }
  const I = [...new Set([...(MA?.ix?.DE ? ['DAX', 'MDAX', 'SDAX'] : []), 'QQQ', 'SPY', ...S.watch.filter(s => !HLI[s]).map(idxOf)])].filter(k => k !== 'HSI').sort((a, b) => (ixEx(b) === 'DE') - (ixEx(a) === 'DE')).map(ixLage).filter(x => x && x.a != null && x.b != null), nm2 = x => IXN[x.k], P = PROF.ay;
  const satz = A => A.length < 2 ? A[0] : `${A.slice(0, -1).join(', ')} und ${A.at(-1)}`; // je Markt ohne Signal: woran es liegt und welche Aktien am nächsten dran sind, Deutschland zuerst
  for (const [ex, land, wieViel] of [['DE', 'Deutschland', 3], ['US', 'USA', 2]]) { if (L.some(x => exOf(x.s) === ex)) continue; const z = sess(Date.now(), ex), E = I.filter(x => ixEx(x.k) === ex), gut = E.filter(x => x.ok), A = (gut.length ? gut : E).map(nm2), N = KS.N.filter(x => exOf(x.s) === ex).slice(0, wieViel), V = KS.V.some(x => exOf(x.s) === ex);
    h += `<h3>${land}</h3><p>${!KS.fertig ? 'Die Kurse laden noch.' : !z.open ? z.txt + '.' : !E.length ? 'Die Indexkurse von heute fehlen noch.' : gut.length ? `${satz(A)} ${A.length < 2 ? 'gibt' : 'geben'} genug nach. ${V ? 'Es fehlt nur noch die Gegenbewegung.' : 'Es fehlt noch eine Aktie, die heftig gefallen ist und sich wieder erholt.'}` : `${satz(A)} ${A.length < 2 ? 'gibt' : 'geben'} nicht genug nach. Deshalb gibt es kein Kaufsignal.`}</p>${N.length ? `<ul class="num"><li class="lk"><span>Am nächsten dran</span><span>Kurs</span></li>${N.map(({ s, m }) => `<li><span>${akn(s)} ${esc(nm(s))}</span><span class="ab"><b>${usd(pxOf(s), s)}</b> <small>Kaufmarke ${usd(m.v, s)}</small> <small>${fehlt(m)}</small></span></li>`).join('')}</ul>${kursStand(N.map(x => x.s))}` : ''}`; }
  { const RX = ['DE', 'US'].some(ex => sess(Date.now(), ex).open), R = KS.R.slice(0, 5); h += `<h3>Rücksetzer des Tages</h3><p>${R.length ? 'Kein Kaufsignal: Diese Aktien erfüllen alle Regeln außer „Markt gibt nach“. Im Test endeten solche Käufe im Schnitt mit einem kleinen Verlust.' : RX ? (KS.fertig ? 'Zurzeit erfüllt keine Aktie alle Regeln außer „Markt gibt nach“.' : 'Die Kurse laden noch.') : 'Hier stehen während der Handelszeiten bis zu fünf Aktien, die alle Regeln außer „Markt gibt nach“ erfüllen.'}</p>`;
    if (R.length) h += `<ul class="num rt">${R.map(({ s, q }) => { const m = meldFuer(s), z = zahlen(s); return `<li><div><span>${akn(s)} ${esc(nm(s))}</span><b><small>Kurs</small> ${usd(pxOf(s, q), s)}</b></div><p>${nf(q.sturz, 1)}\u00a0% unter dem 5-Tage-Hoch${q.reihe >= PROF.ay.reihe ? `, ${q.reihe} Tage in Folge gefallen` : ''}. ${IXN[idxOf(s)]} ${sg(q.im, 1)}\u00a0% am Tag, ${sg(q.i5, 1)}\u00a0% in 5 Tagen. Verkauf nach den Regeln bei ${usd(q.target, s)}, Notfall-Stop ${usd(q.stop, s)}.${m.art === 'schlecht' ? ` <b>Achtung, womöglich schlechte Nachricht:</b> ${esc(m.n[5])}.` : ''}${z?.warn ? ` <b>Achtung:</b> ${esc(z.text)}` : ''}</p></li>`; }).join('')}</ul>${KS.R.length > 5 ? `<p class="mut">Gezeigt werden die fünf mit dem stärksten Rückgang, deutsche zuerst. ${KS.R.length === 6 ? 'Eine weitere erfüllt' : KS.R.length - 5 + ' weitere erfüllen'} dieselben Regeln.</p>` : ''}`; }
  const W = KS.M.slice(0, 3); if (W.length) h += `<p><b>Heute schon vorbei:</b> ${W.map(({ s, war, q }) => `${akn(s)} Signal um ${uhr(war.t)} Uhr bei ${usd(war.p, s)}, jetzt ${usd(q.price, s)}`).join('. ')}. Nicht hinterherkaufen.</p>`;
  if (I.length) h += `<details${kaufOffen ? ' open' : ''}><summary>So steht der Markt</summary><table class="num"><thead><tr><th>Index</th><th>Tag</th><th>5 Tage</th><th></th></tr></thead><tbody>${I.map(x => `<tr><td>${nm2(x)}${x.offen ? '' : ` <small>${dt(x.d)}</small>`}</td><td>${sg(x.a)}\u00a0%</td><td>${sg(x.b)}\u00a0%</td><td>${x.ok ? 'reicht' : 'reicht nicht'}</td></tr>`).join('')}</tbody></table><p class="mut">Nötig sind −${nf(P.ixab, 1)}\u00a0% am Tag und −${nf(P.ix5, 0)}\u00a0% in 5 Handelstagen. Geprüft werden deine Liste, ${MA?.n?.DE || ''} deutsche Aktien aus DAX, MDAX, SDAX und TecDAX, gut 80 US-Aktien und die stärksten US-Verlierer des Tages. Auch der Server prüft diese Aktien etwa alle 15 Minuten. Er schickt Kaufsignale über die App ntfy aufs Handy, wenn du sie eingerichtet hast: deutsche alle, aus den USA höchstens fünf Aktien am Tag, die am stärksten gefallenen zuerst und nur ab 10 % unter dem 5-Tage-Hoch. Kaufsignale gibt es nur für Aktien, die mindestens ${nf(P.minAdr, 0)}\u00a0% am Tag schwanken und heftig gefallen sind: mindestens ${P.sturz}\u00a0% unter ihr 5-Tage-Hoch oder ${P.reihe} Tage in Folge.</p></details>`;
  hjSetze('hk', h);
}
// Der Bereich steht ganz oben: Wird er höher oder niedriger, während weiter unten gelesen wird, darf der Text dort nicht springen (Safari gleicht das nicht selbst aus)
const ANKER = window.CSS?.supports?.('overflow-anchor', 'auto'); function hjSetze(id, h) { const b = $('hj').getBoundingClientRect(); setze(id, h); if (!ANKER && b.bottom < 0) { const d = $('hj').getBoundingClientRect().height - b.height; if (d) scrollBy({ top: d, behavior: 'instant' }); } }
let kaufOffen = false; $('hk').addEventListener('toggle', e => { if (e.target.tagName === 'DETAILS') kaufOffen = e.target.open; }, true);
function verkaufUi() {
  const A = TB.t.filter(t => !t.vd && !t.b).map(t => { const L = tbLage(t); return { t, L, los: !!L && L.art !== 'halten' }; }).sort((a, b) => b.los - a.los || (a.t.d < b.t.d ? 1 : -1)), los = A.filter(x => x.los), kopf = los.length ? 'Jetzt verkaufen' : A.length ? 'Zurzeit nichts zu verkaufen' : 'Verkaufen';
  if ($('hvh').textContent !== kopf) $('hvh').textContent = kopf; $('hv').parentNode.classList.toggle('an', !!los.length); const zeigen = Math.max(4, los.length);
  hjSetze('hv', A.slice(0, zeigen).map(({ t, L, los }) => { const [a, b] = L ? tbRat(t, L) : ['', 'Für diese Aktie fehlen laufende Kurse, deshalb kann die Seite keinen Verkaufskurs nennen.'], p = tbKurs(t); return `<article><header>${akn(tbK(t))}<span>${p ? `${nf(p)}\u00a0${t.w}, ${sg(100 * (p / t.k - 1))}\u00a0%` : esc(nm(t.s))}</span>${a ? `<em${los ? ' class="los"' : ''}>${a}</em>` : ''}</header><p>${b}</p>${los ? `<div class="gb"><button type="button" class="btn" data-hv="${esc(t.id)}">Verkauf eintragen</button><button type="button" class="btn" data-hb="${esc(t.id)}">Behalten</button></div>` : ''}</article>`; }).join('') + (A.length > zeigen ? `<p>${A.length - zeigen} weitere stehen unten im Handelstagebuch.</p>` : '') || `<p>${TB.t.some(t => !t.vd) ? 'Deine offenen Käufe behältst du. Hier steht deshalb kein Verkaufshinweis.' : 'Trage deine echten Käufe ins Handelstagebuch ein. Dann steht hier zu jedem der Verkaufskurs, und die Seite meldet sich, wenn der Verkauf fällig ist.'}</p><button type="button" class="btn" data-hn="1">Kauf eintragen</button>`);
}
function kaufEin(s, q) { const w = TB.w || cur(s), p = q ? um(q.price, cur(s), w) : tbKurs({ s, w }); tbForm('neu', { s, w, k: p ? Math.round(p * 100) / 100 : null }); G('f').scrollIntoView({ block: 'center' }); } // die Stückzahl bleibt leer: Ins Tagebuch gehört nur, was wirklich gekauft wurde
$('hj').addEventListener('click', e => { const b = e.target.closest('button'), D = b?.dataset; if (!D) return;
  if (D.hk) return kaufEin(D.hk, KS.L.find(x => x.s === D.hk)?.q); if (D.hn) { tbForm('neu'); return G('f').scrollIntoView({ block: 'center' }); }
  const t = TB.t.find(t => t.id === (D.hv || D.hb)); if (!t) return; if (D.hv) { tbForm('verkauf', t); return G('f').scrollIntoView({ block: 'center' }); }
  t.b = 1; tbSave(); tbUi(); draw(); toast(`Du behältst ${kz(t.s)}. Im Handelstagebuch kannst du die Erinnerung wieder einschalten.`); });
setInterval(() => { if (!document.hidden || armed) kaufSuche(); }, 5000);

// ---------- Signal-Bilanz: bilanz.json schreibt der Server nach jedem Abruf fort, siehe bilanz.mjs ----------
let BI = null, SB = '', bil = null; const KOST = .2, WARUM = { ziel: 'Verkaufskurs', stop: 'Notfall-Stop', schnitt: 'über 5-Tage-Schnitt', zeit: 'fünfter Tag' }; // KOST = Kauf und Verkauf zusammen in %
async function getBilanz() { if (!FILE) return; try { const r = await fetch('bilanz.json?' + FILE.t, { cache: 'no-store' }), j = r.ok ? await r.json() : null; if (j?.v === 1 && Array.isArray(j.S)) { BI = j; for (const x of j.S) if (x.n && x.n !== kz(x.s)) NAMES[x.s] ??= x.n; } } catch {} bilanzUi(); }
const bilErg = x => 100 * (x.a / x.e - 1) - KOST, bilIx = x => x.ie > 0 && x.ia > 0 ? 100 * (x.ia / x.ie - 1) : null, mittel = L => L.length ? L.reduce((a, v) => a + v, 0) / L.length : null, bilEx = s => s.endsWith('.DE') ? 'DE' : 'US';
function bilanzUi() {
  if (!BI) { setze('st', WEB ? (FILE ? 'Die Bilanz ist gerade nicht erreichbar. Die Seite versucht es beim nächsten Abruf wieder.' : 'Die Bilanz lädt …') : 'Die Signal-Bilanz gibt es nur auf der Webseite, weil dort der Server mitrechnet.'); return; }
  const A = BI.S.filter(x => !SB || bilEx(x.s) === SB), K = A.filter(x => x.e > 0 && x.a > 0), auf = A.filter(x => !x.w), zu = K.filter(x => x.w), raus = A.filter(x => x.w && !(x.e > 0)), E = K.map(bilErg), plus = E.filter(v => v > 0).length, m = mittel(E), I = mittel(K.map(bilIx).filter(v => v != null)), T = [...new Set(K.map(x => x.d))].sort(), ab = A[0]?.d, wer = { '': '', DE: 'deutsche Aktien', US: 'US-Aktien' }[SB], p2 = v => `${sg(v, 2)}\u00a0%`;
  const S0 = [...K].sort((a, b) => bilErg(b) - bilErg(a)), gut = S0[0], mies = S0.at(-1), offenK = K.length - zu.length; $('sh').textContent = m == null ? 'Signal-Bilanz: noch kein Kauf' : `Signal-Bilanz: ${sg(m, 2)} % je Signal nach Kosten`;
  setze('sk', [['Trefferquote', K.length ? nf(100 * plus / K.length, 0) + ' %' : '–', K.length ? `${plus} von ${K.length} im Plus` : 'noch kein Kauf'], ['Je Signal', m == null ? '–' : sg(m, 2) + ' %', 'im Schnitt nach Kosten'], ['Index', I == null ? '–' : sg(I, 2) + ' %', 'im Schnitt in derselben Zeit'], ['Bestes Signal', gut ? sg(bilErg(gut)) + ' %' : '–', gut ? `${esc(kz(gut.s))}, schlechtestes ${esc(kz(mies.s))} ${sg(bilErg(mies))} %` : 'noch kein Kauf']].map(a => `<div><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join(''));
  const txt = []; if (!K.length) txt.push(A.length ? `${A.length === 1 ? 'Ein Signal wartet' : `${A.length} Signale warten`} auf den ersten Kurs danach.` : `Seit ${tagL(BI.ab)} gab es noch kein Kaufsignal${wer ? ` für ${wer}` : ''}.`);
  else { const diff = I == null ? null : m - I; if (diff != null) txt.push(Math.abs(diff) < .005 ? 'Signale und Index liegen gleichauf.' : `Die Signale liefen im Schnitt ${nf(Math.abs(diff), 2)} Prozentpunkte ${diff > 0 ? 'besser' : 'schlechter'} als ihr Index.`);
    txt.push(`Gezählt sind ${K.length === 1 ? 'ein Signal' : `${K.length} Signale`} an ${T.length === 1 ? 'einem Handelstag' : `${T.length} Handelstagen`} seit ${tagL(ab)}${offenK ? `, ${offenK === K.length ? (offenK === 1 ? 'noch' : 'alle noch') : `davon ${offenK} noch`} offen und zum letzten Kurs bewertet` : ''}.`);
    const H = K.filter(x => x.h); if (H.length && H.length < K.length) txt.push(`Aufs Handy kamen ${H.length} davon, im Schnitt ${p2(mittel(H.map(bilErg)))}.`); if (raus.length) txt.push(`${raus.length === 1 ? 'Ein weiteres Signal zählt' : `${raus.length} weitere Signale zählen`} nicht mit, weil ein Kauf nicht mehr möglich war.`);
    if (T.length < 30) txt.push('Aussagekräftig wird das Ergebnis erst nach etwa 30 Handelstagen mit Signalen.'); } setze('st', txt.join(' '));
  $('so').hidden = !auf.length; if (auf.length) { $('sos').textContent = `${auf.length} ${auf.length === 1 ? 'offenes Signal' : 'offene Signale'}`; const heute = { DE: Engine.ny(Date.now() / 1e3, 'DE').d, US: Engine.ny(Date.now() / 1e3).d };
    setze('sol', [...auf].sort((a, b) => (b.f === heute[bilEx(b.s)]) - (a.f === heute[bilEx(a.s)]) || (b.a ? bilErg(b) : 0) - (a.a ? bilErg(a) : 0)).map(x => { const s = eigKey(x.s), ex = bilEx(x.s), los = x.f === heute[ex], da = x.e > 0 && x.a > 0; return `<article><div>${akn(s)} <span class="mut">${esc(nm(s) || (x.n === kz(x.s) ? '' : x.n))}</span></div><div class="ur"><b>${da ? sg(bilErg(x)) + ' %' : ''}</b></div><p>${da ? `Signal vom ${tagL(x.d)}, Einstieg ${usd(x.e, s)}, zuletzt ${usd(x.a, s)}.` : `Signal vom ${tagL(x.d)} bei ${usd(x.p, s)}, Einstieg folgt mit dem nächsten Kurs.`} Verkauf per Limit bei ${usd(x.z, s)}, Notfall-Stop ${usd(x.o, s)}, spätestens am ${tagL(tagNach(x.d, 5, ex))}</p><span class="us${los ? ' los' : ''}">${los ? 'Heute zum Schluss verkaufen' : 'Halten'}</span></article>`; }).join('')); }
  $('sz').hidden = !zu.length; if (zu.length) { $('szs').textContent = `${zu.length} ${zu.length === 1 ? 'abgeschlossenes Signal' : 'abgeschlossene Signale'}`; setze('szb', [...zu].sort((a, b) => b.ta - a.ta).slice(0, 300).map(x => { const s = eigKey(x.s), i = bilIx(x), ex = bilEx(x.s); return `<tr><td>${dt(x.d)}</td><td>${akn(s)}</td><td>${nf(x.e)}</td><td>${nf(x.a)}</td><td><b>${sg(bilErg(x))} %</b></td><td>${i == null ? '–' : sg(i) + ' %'}</td><td>${dt(Engine.ny(x.ta - 1, ex).d)}, ${WARUM[x.w] || ''}</td></tr>`; }).join('')); }
  let a = 0, b = 0; bil = T.map(d => { const L = K.filter(x => x.d === d), i = mittel(L.map(bilIx).filter(v => v != null)), e = mittel(L.map(bilErg)); return { d, n: L.length, e, i, a: a += e, b: b += i ?? 0 }; }); $('sg').hidden = bil.length < 2; drawBil();
}
let bilS = null; function drawBil() {
  const svg = $('sc'), W = svg.clientWidth, H = 240; bilS = null; if (!W || !bil || bil.length < 2) return; const P = [{ a: 0, b: 0 }, ...bil], all = P.flatMap(p => [p.a, p.b]), lo = Math.min(...all), hi = Math.max(...all, lo + .5), L = 50, R = 74, x = i => L + i * (W - L - R) / (P.length - 1), y = v => 12 + (hi - v) / (hi - lo) * (H - 46), st = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100].find(k => (hi - lo) / k <= 5) || 200; let g = '';
  for (let k = Math.ceil(lo / st - 1e-9); k * st <= hi + 1e-9; k++) g += `<line x1="${L}" x2="${W - R}" y1="${y(k * st)}" y2="${y(k * st)}" stroke="${k ? 'var(--line)' : 'var(--mut)'}"/><text x="${L - 8}" y="${y(k * st) + 4}" text-anchor="end" fill="var(--mut)">${sg(k * st, st < 1 ? 1 : 0)} %</text>`;
  const linie = (k, c) => `<path d="M${P.map((p, i) => x(i).toFixed(1) + ' ' + y(p[k]).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(P.length - 1)}" cy="${y(P.at(-1)[k])}" r="4.5" fill="${c}" stroke="var(--panel)" stroke-width="2"/>`; let ya = y(P.at(-1).a), yb = y(P.at(-1).b); if (Math.abs(ya - yb) < 18) { const m = Math.min(H - 42, Math.max(21, (ya + yb) / 2)), o = ya <= yb ? 9 : -9; ya = m - o; yb = m + o; }
  let ax = '', lx = -99; P.forEach((p, i) => { if (p.d && x(i) - lx > 66 && (i === P.length - 1 || x(P.length - 1) - x(i) > 60)) { ax += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" fill="var(--mut)">${dt(p.d)}</text>`; lx = x(i); } });
  svg.innerHTML = g + linie('b', 'var(--ix)') + linie('a', 'var(--win)') + `<text x="${W - R + 11}" y="${ya + 5}" fill="var(--ink)" font-weight="700">${sg(P.at(-1).a)} %</text><text x="${W - R + 11}" y="${yb + 5}" fill="var(--mut)">${sg(P.at(-1).b)} %</text><line id="xh" y1="8" y2="${H - 30}" stroke="var(--mut)" stroke-dasharray="3 3" visibility="hidden"/>` + ax; bilS = { P, x, W, L, R };
}
hover($('sc'), $('sct'), mx => { const s = bilS; if (!s || mx < s.L - 10 || mx > s.W - s.R + 20) return; const i = Math.min(s.P.length - 1, Math.max(1, Math.round((mx - s.L) / (s.W - s.L - s.R) * (s.P.length - 1)))), X = s.x(i); return { item: s.P[i], x: X, on() { const h = $('sc').querySelector('#xh'); h.setAttribute('x1', X); h.setAttribute('x2', X); h.setAttribute('visibility', 'visible'); } }; }, p => `<b>${tagL(p.d)}</b><br>${p.n} ${p.n === 1 ? 'Signal' : 'Signale'}, im Schnitt ${sg(p.e, 2)} %${p.i == null ? '' : `<br>Index ${sg(p.i, 2)} %`}<br>Summe ${sg(p.a, 2)} %, Index ${sg(p.b, 2)} %`);
seg('sb', () => SB, v => { SB = v; bilanzUi(); }); bilanzUi();

// ---------- Rücktest ----------
const SELL = { std: { part: 15, partR: 3 }, h1: { part: 50, partR: 1 }, r1: { part: 100, partR: 1 }, r2: { part: 100, partR: 2 }, d3: { part: 0, days: 3 }, t3: { part: 100, partR: 2, days: 3, trail: 0 }, ema: { part: 0 }, ay: {}, s5: { part: 0 }, p1: { part: 100, pct: 1 }, p3: { part: 100, pct: 3 }, d1: { part: 0, days: 1 } };
const VK = { ay: [['ay', 'Nach den AY-Regeln'], ['s5', 'Ohne Limit, nur 5-Tage-Schnitt'], ['p1', 'Alles bei +1 %'], ['p3', 'Alles bei +3 %'], ['d1', 'Am selben Tag']], luk: [['std', '15 % bei 3 R, Rest nach EMA'], ['h1', 'Hälfte bei 1 R, Rest nach EMA'], ['r1', 'Alles bei 1 R'], ['r2', 'Alles bei 2 R'], ['p3', 'Alles bei +3 %'], ['d3', 'Spätestens nach 3 Tagen'], ['d1', 'Am selben Tag'], ['t3', '2 R, spätestens 3. Tag'], ['ema', 'Kein festes Ziel']] };
const PRE = ay => ay ? { sell: 'ay', w: 3 } : { sell: 'std', trail: 9, w: .5 }; // Vorgaben beim Wechsel des Regelwerks
const BT = { side: 1, prof: 'ay', stop: 'lod', risk: .3, t: 'q', n: 20, trail: 9, ...PRE(true) }, BD = Object.fromEntries(BTS.map(s => [s, { d: Engine.mergeDaily(BASE[s].d, BASE[s].m), m: BASE[s].m, ix: IXS[idxOf(s)] || BASE[idxOf(s)].d }])), BQ = Engine.mergeDaily(BASE.QQQ.d, BASE.QQQ.m), GQ = {}, GL = {}; let bt = [], bs, LX, LXp;
async function auspacken(b) {
  const u = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), hl = new DataView(u.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + hl))); let p = 4 + hl;
  const v = () => { let n = 0, k = 1, c; do { c = u[p++]; n += (c & 127) * k; k *= 128; } while (c > 127); return n % 2 ? -(n + 1) / 2 : n / 2; };
  const ser = (t, unit, f, key) => { const n = v(), T = []; for (let i = 0; i < n; i++) T.push(key(t += v() * unit)); const C = [0, 1, 2, 3].map(() => Array.from({ length: n }, v)); let q = 0; return T.map((k, i) => { const o = q + C[0][i], c = o + C[3][i]; q = c; return [k, o / f, (Math.max(o, c) + C[1][i]) / f, (Math.min(o, c) - C[2][i]) / f, c / f]; }); };
  const L = { from: H.from, l: {}, q: {}, ix: {}, im: {}, los: H.los }, iso = n => new Date(n * 864e5).toISOString().slice(0, 10), t = x => x;
  for (const [s, f, x] of H.s) { const d = ser(Date.parse(H.d0 + 'T00:00Z') / 864e5, 1, f, iso); if (IXN[s]) { L.ix[s] = d; continue; } L.l[s] = { d, m: ser(H.h0, 1800, f, t) }; if (x) L.q[s] = { d, m: ser(H.q0, 900, f, t) }; }
  if (H.im) for (const [s, f] of H.s) if (IXN[s]) L.im[s] = ser(H.h0, 1800, f, t); // Indexkurse je Stunde
  L.Q = L.ix.QQQ; return L;
}
const holen = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.arrayBuffer(); };
let LZ, LZp; const lang = () => LXp ??= (async () => LX = await auspacken(WEB ? await holen('lang.bin?v=2') : Uint8Array.from(atob($('lang').textContent.trim()), c => c.charCodeAt(0))))().catch(e => { LXp = null; throw e; }); // langer Zeitraum und 14 Zusatzaktien: erst auspacken, wenn sie gebraucht werden
const zufall = () => LZp ??= (async () => LZ = await auspacken(await holen((WEB ? '' : 'https://yarayan.github.io/Borsen-Scanner/') + 'zufall.bin?v=2')))().catch(e => { LZp = null; throw e; }); // 100 ausgeloste Aktien
const held = (d, from) => { const i = d.findIndex(x => x[0] >= from); return i > 0 ? 100 * (d[d.length - 1][4] / d[i - 1][4] - 1) : null; };
// Index im Tagesverlauf für den Rücktest: seit Oktober in Viertelstunden, im langen Zeitraum in Stunden
const btGang = (k, X) => X ? (GL[X.los ? 'z' + k : k] ??= X.im[k] ? Engine.gang(X.im[k].map(b => [b[0] + 3600, b[4]]), X.ix[k]) : () => null)
  : (GQ[k] ??= (() => { const w = SNAP.im[k]; if (!w) return Engine.gang(BASE.QQQ.m.map(b => [b[0] + 900, b[4]]), BQ); let p = 0; return Engine.gang(w.split(',').map((v, i) => [times[i] + 900, (p += +v) / 100]), k === 'SPY' ? SNAP.im.d.split(' ').map(x => { const [d, c] = x.split(':'); return [d, +c / 100]; }) : IXS[k]); })());
function runBt() {
  const long = BT.t === 'l', los = BT.n === 100, big = long || BT.n !== 20, X = los ? LZ : LX;
  if (big && !X) { $('bh').textContent = los ? 'Lade die 100 ausgelosten Aktien …' : 'Lade die zusätzlichen Kurse …'; (los ? zufall : lang)().then(runBt, () => { BT.t = 'q'; BT.n = 20; btUps.forEach(f => f()); runBt(); toast(los || (WEB && !navigator.onLine) ? 'Die zusätzlichen Kurse brauchen beim ersten Mal eine Verbindung.' : 'Die zusätzlichen Kurse ließen sich nicht laden. Dafür braucht es einen aktuellen Browser, am iPhone ab iOS 16.4.'); }); return; }
  const from = long ? X.from : '2026-10-01', D = los ? (long ? LZ.l : LZ.q) : long ? (BT.n === 34 ? LX.l : Object.fromEntries(BTS.map(s => [s, LX.l[s]]))) : BT.n === 34 ? { ...BD, ...LX.q } : BD, Q = long ? X.Q : BQ, orT = long ? 'Tief der 1. Stunde' : '15-Min-Tief';
  for (const s in D) D[s].im = btGang(idxOf(s), long ? X : null);
  bt = Engine.backtest(D, Q, from, BT.side ? [BT.side] : [1, -1], { ...Engine.DEF, ...PROF[BT.prof], partR: 3, pct: 0, ...(BT.prof === 'ay' ? {} : { days: 0, trail: BT.trail }), ...SELL[BT.sell], stopMode: BT.stop, stopAdr: BT.w, stopMax: 10 * BT.w });
  bs = Engine.stats(bt); const mx = PROF[BT.prof].maxPos || Engine.DEF.maxPos, K = Engine.account(bt, D, Q.map(x => x[0]).filter(d => d >= from), BT.risk, mx); $('bst').querySelector('[data-v=or]').textContent = orT; $('btr').querySelectorAll('button').forEach(b => b.disabled = BT.sell === 't3' || BT.sell === 'd1');
  $('bwv').textContent = nf(BT.w, 1) + '-fach'; $('bwl').textContent = BT.prof === 'ay' ? 'Notfall-Stop bei' : 'Stop höchstens'; for (const i of ['bst', 'btr']) $(i).parentNode.hidden = BT.prof === 'ay'; $('brv').textContent = nf(BT.risk, 1) + ' %';
  const z = bs.total, pl = n => n === 1 ? 'Signal' : 'Signale', hs = Object.values(D).map(x => held(x.d, from)).filter(x => x != null), DT = d => long ? dt(d) + d.slice(2, 4) : dt(d);
  $('bh').textContent = !bs.n ? 'Nachgerechnet: kein einziges Signal' : `Nachgerechnet: ${nf(bs.n, 0)} ${pl(bs.n)}, ${nf(bs.loss, 0)} Verluste, ${z >= 0 ? 'plus' : 'minus'} ${nf(Math.abs(z), 1)} R`;
  $('bk').innerHTML = [['Verlustquote', bs.n ? nf(100 - bs.rate, 0) + ' %' : '–', 'Beitrag: 70 %'], ['Gewinner im Schnitt', bs.win ? sg(bs.avgW) + ' R' : '–', 'nötig für null: ' + (bs.win ? nf(-bs.avgL * bs.loss / bs.win, 1) + ' R' : '–')], ['Wirkung aufs Konto', bs.n ? sg(K.ret) + ' %' : '–', bs.n ? `größter Rückgang ${sg(K.dd)} %` : '–'], ['Längste Verlustserie', bs.streak, 'Trades hintereinander']].map(a => `<div><span>${a[0]}</span><b>${a[1]}</b><span>${a[2]}</span></div>`).join('');
  const tab = () => { $('bb').innerHTML = bt.map(t => `<tr><td>${DT(t.d)}</td><td>${t.sym}${BT.side ? '' : t.side > 0 ? ' Long' : ' Short'}</td><td>${nf(t.entry)}</td><td>${nf(t.stop)}</td><td>${nf(t.width, 1)} %</td><td><b>${sg(t.r, 2)} R</b></td><td>${t.why}</td></tr>`).join(''); }; $('btd').ontoggle = () => { if ($('btd').open) tab(); }; if ($('btd').open || !big) tab();
  $('bn').textContent = `${BT.side > 0 ? 'Kaufsignale' : BT.side < 0 ? 'Leerverkaufssignale' : 'Kauf- und Leerverkaufssignale'} vom ${long ? '1. Mai 2024' : '1. Oktober'} bis ${asofDE}, offene Positionen zum letzten Schluss bewertet. ${bs.n ? `Aus ${nf(S.acct, 0)}\u00a0$ wären rechnerisch ${nf(S.acct * (1 + K.ret / 100), 0)}\u00a0$ geworden, bei ${nf(BT.risk, 1)} % Risiko pro Trade, höchstens ${mx} % je Aktie und ohne Kredit. ` : ''}${bs.best ? `Bester Trade: ${bs.best.sym} mit ${sg(bs.best.r)} R. ` : ''}${bs.n ? `Im Schnitt ${sg(bt.reduce((x, q) => x + q.r * q.width, 0) / bs.n, 2)} % je Trade, ohne Ordergebühren gerechnet. ` : ''}${long ? 'Für diesen Zeitraum gibt es nur Stundenkurse. Statt der ersten 15 Minuten zählt die erste Stunde. ' : ''}${K.taken < bs.n ? `Für ${nf(bs.n - K.taken, 0)} Signale wäre kein Geld mehr frei gewesen, sie fehlen in der Kontowirkung. ` : ''}Zum Vergleich: Dieselben Aktien einfach gehalten brachten im Schnitt ${sg(hs.reduce((x, y) => x + y, 0) / hs.length, 0)} %${hs.length < Object.keys(D).length ? ` (${hs.length} der ${Object.keys(D).length} Aktien gab es schon zu Beginn)` : ''}, der Nasdaq-Fonds QQQ ${sg(held(Q, from), 0)} %. ${los ? 'Die 100 Aktien sind ausgelost, unter allen US-Aktien mit mindestens 20 Mio. $ Tagesumsatz im April 2024. ' + (BT.prof === 'ay' ? '' : 'Sie wurden nicht benutzt, um die Regeln zu finden. ') + 'Seither verschwundene Firmen fehlen. ' : 'Die Aktien sind aus heutiger Sicht gewählt, das schönt das Ergebnis. Ohne diesen Vorteil rechnet der Knopf „Zufall“. '}${BT.prof === 'ay' ? 'Die Schwellen der AY-Regeln stammen aus einem Test mit rund 4.700 Aktien aus 16 Ländern, darunter auch diese hier. Im Rückblick sieht so eine Auswahl immer besser aus als danach. Dort blieben bei 0,1 % Kosten je Order im Schnitt knapp 0,1 % je Signaltag in Deutschland und 0,4 % in den USA, bei 0,3 % Kosten jeweils 0,4 Punkte weniger. ' : ''}Wer so lange an den Reglern dreht, bis die Kurve steigt, passt die Regel nur an die Vergangenheit an.`; drawBt(true);
}
let bts;
function drawBt(anim) {
  const svg = $('bc'), W = svg.clientWidth, H = 340; if (!W || !bs) return; if (!bt.length) { svg.innerHTML = `<text x="0" y="40" fill="var(--mut)" font-size="16">Mit diesen Einstellungen entsteht kein Trade.</text>`; bts = null; return; }
  let e = 0; const p = bt.map(t => ({ t, a: e, b: e += t.r })), lo = Math.min(0, ...p.map(q => q.b)), hi = Math.max(1, ...p.map(q => q.b)), R = 64, x = i => 40 + (i + .5) * (W - R - 40) / p.length, y = v => 14 + (hi - v) / (hi - lo) * (H - 50); const st = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(k => (hi - lo) / k <= 6) || 1000; let g = '';
  for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) g += `<line x1="40" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? 'var(--line)' : 'var(--mut)'}"/><text x="32" y="${y(v) + 4}" text-anchor="end" fill="var(--mut)">${nf(v, 0)}</text>`;
  g += `<text x="${W - R + 8}" y="${y(0) + 4}" fill="var(--mut)">null</text>`; const cw = Math.max(3, Math.min(24, (W - R - 40) / p.length - 2)), many = p.length > (W - R - 40) / 5, ad = d => BT.t === 'l' ? d.slice(5, 7) + '/' + d.slice(2, 4) : dt(d);
  const b = many ? `<path d="M${x(0).toFixed(1)} ${y(0).toFixed(1)}L${p.map((q, i) => x(i).toFixed(1) + ' ' + y(q.b).toFixed(1)).join('L')}" fill="none" stroke="var(--${p[p.length - 1].b >= 0 ? 'win' : 'loss'})" stroke-width="2" stroke-linejoin="round"/>` : p.map((q, i) => { const up = q.t.r > 0, a = y(Math.max(q.a, q.b)), h = Math.max(2, Math.abs(y(q.a) - y(q.b))); return `<rect x="${x(i) - cw / 2}" y="${a}" width="${cw}" height="${h}" rx="${Math.min(4, h / 2)}" fill="var(--${up ? 'win' : 'loss'})"${anim && !calm ? ` style="transform-box:fill-box;transform-origin:center;animation:cs .4s ${i * Math.min(60, 900 / p.length)}ms both"` : ''}/>`; }).join('');
  const l = p[p.length - 1]; let ax = '', lx = -99; p.forEach((q, i) => { if (x(i) - lx > 74 && x(i) < W - R - 18) { ax += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" fill="var(--mut)">${ad(q.t.d)}</text>`; lx = x(i); } });
  svg.innerHTML = g + b + ax + `<text x="${x(p.length - 1) + cw / 2 + 7}" y="${y(l.b) + 5}" fill="var(--ink)" font-weight="700">${sg(l.b)} R</text>`; bts = { p, x, W, R };
}
hover($('bc'), $('bt'), mx => { if (!bts || mx < 40 || mx > bts.W - bts.R) return; const i = Math.min(bts.p.length - 1, Math.floor((mx - 40) / (bts.W - bts.R - 40) * bts.p.length)); return { item: bts.p[i], x: bts.x(i) }; }, q => `<b>${q.t.sym}, ${dt(q.t.d)}${BT.t === 'l' ? q.t.d.slice(0, 4) : ''}</b><br>${sg(q.t.r, 2)} R, ${q.t.why}<br>Summe danach ${sg(q.b)} R`);
const reBt = k => v => { BT[k] = v; runBt(); };
const btUps = [seg('bt1', () => BT.t, reBt('t')), seg('bt2', () => BT.n, v => reBt('n')(+v))];
seg('bs', () => BT.side, v => reBt('side')(+v)); seg('bp', () => BT.prof, v => { if ((v === 'ay') !== (BT.prof === 'ay')) { Object.assign(BT, PRE(v === 'ay')); BT.prof = v; btWahl(); trUp(); } reBt('prof')(v); }); function btWahl() { const ay = BT.prof === 'ay', w = $('bw'); $('bv').innerHTML = VK[ay ? 'ay' : 'luk'].map(x => `<option value="${x[0]}">${x[1]}</option>`).join(''); $('bv').value = BT.sell; w.min = ay ? 1 : .3; w.max = ay ? 4 : 1.5; w.step = ay ? .5 : .1; w.value = BT.w; } btWahl(); $('bv').addEventListener('change', e => reBt('sell')(e.target.value)); seg('bst', () => BT.stop, reBt('stop')); const trUp = seg('btr', () => BT.trail, v => reBt('trail')(+v)); $('bw').addEventListener('input', e => reBt('w')(+e.target.value)); $('br').addEventListener('input', e => reBt('risk')(+e.target.value));

// ---------- Simulation ----------
const MP = { post: [30, 2.3, .3], luk: [25, 5, .5], git: [29, 4.9, .5] }; let M = { w: 30, r: 2.3, k: .3 }, mp = 'post', seed = 7, sim;
function runMc() {
  let a = seed * 2654435761 >>> 0; const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const N = 200, runs = []; for (let i = 0; i < 400; i++) { let e = 1, s = 0, mx = 0, pk = 1, dd = 0; const p = [1]; for (let j = 0; j < N; j++) { const win = rnd() < M.w / 100, r = win ? .3 + (M.r - .3) * -Math.log(1 - rnd()) : -1; s = win ? 0 : s + 1; mx = Math.max(mx, s); e *= 1 + r * M.k / 100; pk = Math.max(pk, e); dd = Math.max(dd, 1 - e / pk); p.push(e); } runs.push({ p, e, mx, dd }); }
  const md = f => { const v = runs.map(f).sort((x, y) => x - y); return q => v[Math.floor(q * (v.length - 1))]; }, E = md(r => r.e), X = md(r => r.mx), D = md(r => r.dd);
  sim = { runs, med: Array.from({ length: N + 1 }, (_, j) => runs.map(r => r.p[j]).sort((x, y) => x - y)[200]) }; const be = (100 - M.w) / M.w, ev = M.w / 100 * M.r - (1 - M.w / 100);
  $('mwv').textContent = M.w + ' %'; $('mrv').textContent = nf(M.r, 1) + ' R'; $('mkv').textContent = nf(M.k, 1) + ' %'; $('mw').value = M.w; $('mr').value = M.r; $('mk').value = M.k;
  $('mlead').textContent = `Bei ${M.w} % Treffern muss ein Gewinner im Schnitt ${nf(be, 1)} R bringen, damit unter dem Strich null steht. Eingestellt sind ${nf(M.r, 1)} R, das ergibt ${sg(ev, 2)} R pro Trade. Luks eigene Zahlen für 2024: 104 Gewinner, 319 Verlierer, im Schnitt +15 % gegen −3 %.`;
  $('mkp').innerHTML = [['Mittlerer Verlauf', sg(100 * (E(.5) - 1)) + ' %', 'nach 200 Trades'], ['Verläufe im Minus', nf(100 * runs.filter(r => r.e < 1).length / 400, 0) + ' %', 'von 400 Simulationen'], ['Übliche Verlustserie', X(.5), 'jede zehnte: ' + X(.9) + ' oder mehr'], ['Üblicher Rückgang', '−' + nf(100 * D(.5), 1) + ' %', 'vom Höchststand']].map(b => `<div><span>${b[0]}</span><b>${b[1]}</b><span>${b[2]}</span></div>`).join(''); drawMc(true);
}
function drawMc(anim) {
  const svg = $('mc'), W = svg.clientWidth, H = 340; if (!W || !sim) return; const R = 96, L = 54, sh = sim.runs.slice(0, 60), all = sh.flatMap(r => [Math.min(...r.p), Math.max(...r.p)]), lo = Math.min(...all), hi = Math.max(...all), x = j => L + j * (W - R - L) / 200, y = v => 10 + (hi - v) / (hi - lo) * (H - 44);
  const s = [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100].find(k => (hi - lo) / k <= 6) || 500; let g = ''; for (let k = Math.ceil((lo - 1) / s - 1e-9); 1 + k * s <= hi; k++) g += `<line x1="${L}" x2="${W - R}" y1="${y(1 + k * s)}" y2="${y(1 + k * s)}" stroke="${k ? 'var(--line)' : 'var(--mut)'}"/><text x="${L - 8}" y="${y(1 + k * s) + 4}" text-anchor="end" fill="var(--mut)">${sg(100 * k * s, 0)} %</text>`;
  const path = p => 'M' + p.filter((_, j) => j % 2 === 0).map((v, j) => x(j * 2).toFixed(1) + ' ' + y(v).toFixed(1)).join('L'), da = (d, ms) => anim && !calm ? ` pathLength="1" stroke-dasharray="1" style="animation:dr ${ms}ms ${d}ms both ease-out"` : '';
  svg.innerHTML = `<style>@keyframes dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}</style>` + g + sh.map((r, i) => `<path d="${path(r.p)}" fill="none" stroke="var(--${r.e < 1 ? 'loss' : 'win'})" stroke-opacity=".28" stroke-width="1.2"${da(i * 8, 1100)}/>`).join('') + `<path d="${path(sim.med)}" fill="none" stroke="var(--ink)" stroke-width="3"${da(200, 1300)}/><text x="${W - R + 8}" y="${y(sim.med[200]) + 5}" fill="var(--ink)" font-weight="700">Mitte ${sg(100 * (sim.med[200] - 1), 0)} %</text>` + [0, 50, 100, 150, 200].map(j => `<text x="${x(j)}" y="${H - 6}" text-anchor="middle" fill="var(--mut)">${j ? j : 'Start'}</text>`).join('');
}
const mpUp = seg('mp', () => mp, v => { mp = v; const [w, r, k] = MP[v]; M = { w, r, k }; runMc(); }); for (const [i, k] of [['mw', 'w'], ['mr', 'r'], ['mk', 'k']]) $(i).addEventListener('input', e => { M[k] = +e.target.value; mp = ''; mpUp(); runMc(); }); $('mgo').addEventListener('click', () => { seed++; runMc(); });

// ---------- Fakten, Regeln, Quellen ----------
const YT = t => 'https://www.youtube.com/watch?v=-XRflzsd2H0' + (t ? '&t=' + t + 's' : ''), a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const LB = [['Aug. 2025', 260.3], ['Sept. 2025', 581], ['Okt. 2025', 841.5], ['Nov. 2025', 1358.2], ['Dez. 2025', 969.8], ['Juli 2026', 868.6], ['Aug. 2026', 844.5], ['Sept. 2026', 785.8], ['Okt. 2026', 2115.4]];
$('sl2').textContent = `Dieselbe Regel gespiegelt auf Leerverkäufe kommt in meinem Rücktest auf ${sg(SNAP.v.s.total)} R bei ${SNAP.v.s.n} Signalen, davon ${SNAP.v.s.loss} Verluste. Ohne die drei besten Trades sind es ${sg(SNAP.v.s.ex3)} R. Wenige große Treffer entscheiden also alles.`;
$('lb').innerHTML = LB.map(([n, v]) => `<div class="${n === 'Okt. 2026' ? 'hot' : ''}"><span>${n}</span><i style="--w:${v / 2115.4}">${sg(v)} %</i></div>`).join('');
new IntersectionObserver((e, o) => e.forEach(z => { if (z.isIntersecting) { z.target.classList.remove('pre'); o.disconnect(); } }), { threshold: .2 }).observe($('lb'));
const I = { ja: '<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" fill="var(--win)"/><path d="M6 11.5l3.4 3.4L16 8" fill="none" stroke="#fff" stroke-width="2.4"/></svg>', halb: '<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="9.8" fill="none" stroke="var(--ink)" stroke-width="2.2"/><path d="M11 1.2a9.8 9.8 0 010 19.6z" fill="var(--ink)"/></svg>', nein: '<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="11" fill="var(--loss)"/><path d="M7 7l8 8M15 7l-8 8" stroke="#fff" stroke-width="2.4"/></svg>' };
const CTE = 'https://completetradersedge.com/martin-luk-us-investing-championship/', FC = 'https://financial-competitions.com/', GH = 'https://github.com/rootchunhe/martin-luk-backtesting', ST = 'https://strateji-testleri.github.io/', TP = 'https://www.tradepiko.com/blog/martin-luk-trading-strategy';
$('fc').innerHTML = [
  ['ja', 'Stimmt', 'US-Investmentmeisterschaft 2025 mit +969,8 % gewonnen', `Sieg und Rekord in der Aktiendivision ab 20.000 $. Ende November stand er noch bei +1.358,2 %. Allein der Dezember kostete rund 26 % des Kontos. ${a(CTE, 'Profil mit allen Monatsständen')}`],
  ['ja', 'Stimmt, vorläufig', 'Ende Oktober 2026 über 2.000 %', `+2.115,4 % zum 31. Oktober, Platz 1 der Aktiendivision, 712 Teilnehmer insgesamt. Das Endergebnis steht noch aus. ${a(FC, 'Rangliste des Veranstalters')}`],
  ['ja', 'Stimmt', 'Neues Interview mit 3 Stunden 40 Minuten', `TraderLion, 20. Dezember 2026, Länge 3:40:36. ${a(YT(), 'Zum Video')}`],
  ['ja', 'Stimmt', 'Die meisten Trades enden am Stop', `2024: 104 Gewinner und 319 Verlierer. 2025: 209 und 731. Das sind 25 und 22 % Treffer, nach seinen eigenen Angaben. ${a(GH, 'Zusammengestellt bei GitHub')}`],
  ['ja', 'Passt', 'Heute ein Signal bei SpaceX', `Mein Nachbau meldet SPCX am 23. Dezember ab 14:30 Uhr New Yorker Zeit: Einstieg um 155,80 $, Stop 152,02 $. Ob der Beitrag dasselbe Signal meint, lässt sich ohne das Bild nicht sagen.`],
  ['halb', 'Nicht belegt', '116 Sendungen, über 200 Stunden', `Plausibel: Mitschnitte seiner Streams tragen Nummern wie EP113 (2. November) und EP115 (4. November). Die Gesamtdauer konnte ich nicht prüfen.`],
  ['halb', 'Verkürzt', 'Seine Regel: Rücksetzer, 15-Minuten-Hoch, enger Stop', `Den Rücksetzer an EMA 9 oder 21 beschreibt er so. Den Einstieg über das 15-Minuten-Hoch nennt er bei Dell selbst „ein bisschen zu spät“. Lieber kauft er näher am Tief. ${a(YT(3030), 'Stelle im Interview')}`],
  ['nein', 'Nicht bestätigt', '20 Signale, 14 Verluste, insgesamt etwa null', `Mein Nachbau verliert im selben Zeitraum, und zwar in ${SNAP.v.neg} von ${SNAP.v.all} geprüften Kauf-Varianten. Die Stichprobe ist sehr klein. Über die lange Zeit seit Mai 2024 lag dieselbe Regel dagegen im Plus, das zeigt der Rücktest oben.`]
].map(([k, v, c, t]) => `<article><div class="tag">${I[k]}<span>${v}</span></div><h3>${c}</h3><p>${t}</p></article>`).join('');
$('rl').innerHTML = [
  ['Risiko weiter gesenkt', 'Von 0,5 % pro Trade 2025 auf 0,3 % in 2026. Bei den Gold- und Silber-Shorts im Januar riskierte er je 1 %.', 'Jetzt nehme ich im Allgemeinen 0,3 % pro Trade.', 1315],
  ['Rücksetzer statt Ausbruch', 'Über 80 % seiner Trades 2026. Der Einstieg erlaubt den engsten Stop und wird seltener ausgeschüttelt.', 'Rücksetzer sind zuletzt verlässlicher.', 8780],
  ['Der ideale Einstieg', 'Ein kräftiger Abverkauf am Morgen unter die EMA 9, dann die Rückeroberung. Verpasst er sie, nimmt er den 15-Minuten-Ausbruch mit Stop am Tief dieser Kerze.', 'Ich bin für meinen Geschmack etwas zu spät eingestiegen.', 3035],
  ['Durchschnitte liegen eng beieinander', 'Am liebsten kauft er, wenn EMA 9, 21 und 50 gebündelt sind und gerade nach oben drehen, dazu eine lange Basis.', 'Das ist der ideale Punkt.', 3670],
  ['Leerverkauf ist die andere Hälfte', 'Nach einem Extremlauf verkauft er den gescheiterten zweiten Anlauf leer. So stieg er am 5. Oktober bei SanDisk ein, nach einem Anstieg von über 8.000 %.', 'Wahrscheinlich einer der besten Trades, die ich dieses Jahr gemacht habe.', 7250],
  ['Ausgestoppt? Nochmal versuchen', 'Solange die Struktur hält, versucht er denselben Trade erneut. Der Silber-Short im Januar klappte erst beim dritten Anlauf.', 'Ich versuche es einfach weiter.', 5590],
  ['Gewinne früh sichern', 'Er verkauft oft 15 % in die Stärke, spät im Trend mehr. Am Anfang eines Trends hält er länger.', 'Spät in der Rally bin ich vorsichtiger.', 4440],
  ['Langsamer wachsen als das Konto', 'Nach guten Phasen macht er mehr Fehler. Deshalb erhöht er die Positionen langsamer als das Konto und hebt Gewinne ab.', 'Vergrößere dich langsamer als dein Konto.', 10440],
  ['Nicht blind kopieren', 'Sein größter Rückgang 2026 lag bei etwa 25 bis 27 %. Er hält teils über 250 % des Kontos in Aktien und rät anderen davon ab, das nachzumachen.', 'Kopiert nicht blind, was andere Trader tun.', 12130]
].map(([h, p, q, t]) => `<article><h3>${h}</h3><p>${p}</p><q>${q}</q>${a(YT(t), `Ab ${Math.floor(t / 3600)}:${String(Math.floor(t % 3600 / 60)).padStart(2, 0)}:${String(t % 60).padStart(2, 0)} ansehen`)}</article>`).join('');
$('sl').innerHTML = [
  a(YT(), 'TraderLion, 20.12.2026: +2115 % Return In 1 Year') + '. Transkript vollständig gelesen.',
  a('https://www.youtube.com/watch?v=VKNEJA5r8zw', 'TraderLion, 31.01.2026: +969 % Return in 1 Year') + '. Nicht selbst gelesen, nur über die Zusammenfassungen unten.',
  'Seine rund 116 Streams habe ich nicht ausgewertet.',
  a(FC, 'Veranstalter: Stand nach zehn Monaten 2026'), a(CTE, 'Complete Trader’s Edge: Monatsstände 2025 und 2026'), a(TP, 'TradePiko: Regeln und Werdegang'),
  a(GH, 'Unabhängiger Rücktest 2016 bis August 2026') + ': 12,1 % im Jahr gegen 19,9 % beim Nasdaq-Fonds QQQ, gleiche Rendite je Schwankung. Der Einstieg am Vormittag verlor nach Kosten Geld. Angaben des Autors, nicht nachgerechnet.',
  a(ST, 'Türkischer Strategietest, Dezember 2026') + ': +0,07 R pro Trade in den USA. Ohne die fünf besten Trades im Minus. Angaben des Autors.',
  'Kurse für Rücktest und Startansicht: Yahoo Finance, Stand ' + asofDE + '. Livekurse: ' + a('https://hyperliquid.xyz', 'Hyperliquid') + ', auf Wunsch Twelve Data und Finnhub. Vergleichswerte für Auffälligkeiten: Yahoo Finance. Live-Chart deutscher Aktien: ' + a('https://de.tradingview.com/', 'TradingView') + ' mit Kursen von gettex.'
].map(x => `<li>${x}</li>`).join('');
head(); runBt(); runMc(); start();
}
