const fs=require('fs'),E=require('./engine.js'),dir=process.argv[2];
const L=(s,iv)=>JSON.parse(fs.readFileSync(`${dir}/${s}_${iv}.json`));
const W='SPCX SNDK MU WDC STX DELL MRVL ARM GLW NBIS CRWV NVDA AMD AVGO AAOI LITE RKLB PLTR TSLA HOOD QQQ'.split(' ');
const c=x=>Math.round(x*100),CUT=process.argv[3]?Date.parse(process.argv[3])/1e3:1e12;
const T=L('QQQ','15m').filter(b=>{const t=E.ny(b[0]);return t.m>=570&&t.m<E.dayEnd(t.d)&&b[0]%900===0&&b[0]+900<=Math.min(CUT,fs.statSync(`${dir}/QQQ_15m.json`).mtimeMs/1e3)}).map(b=>b[0]);
const enc=(rows)=>{let p=0;const o=[];for(const r of rows){const[a,h,l,k]=r.map(c);o.push(a-p,h-Math.max(a,k),Math.min(a,k)-l,k-a);p=k}return o.join()};
const out={t0:T[0],t:T.map((x,i)=>i?(x-T[i-1])/900:0).join(),s:{},asof:null};let miss=0;const raw={};
for(const s of W){const m=new Map(L(s,'15m').map(b=>[b[0],b.slice(1,5)]));let p;const rows=T.map(t=>{let r=m.get(t);if(!r){miss++;r=[p,p,p,p]}p=r[3];return r});
 const daily=E.mergeDaily(L(s,'1d').map(b=>[E.ny(b[0]).d,b[1],b[2],b[3],b[4]]),T.map((t,i)=>[t,...rows[i]]));const lt=E.ny(T.at(-1)),full=lt.m>=E.dayEnd(lt.d)-15;daily.splice(0,Math.max(0,daily.length-170));while(daily.at(-1)[0]>lt.d||(!full&&daily.at(-1)[0]===lt.d))daily.pop();raw[s]={d:E.mergeDaily(daily,T.map((t,i)=>[t,...rows[i]])),m:T.map((t,i)=>[t,...rows[i]])};
 out.s[s]={dd:daily.map(x=>x[0].slice(2).replace(/-/g,'')).join(' '),d:enc(daily.map(x=>x.slice(1))),m:enc(rows)};out.asof=daily.at(-1)[0]}
// Zusatzaktien ohne Rücktest: Tageskerzen und die letzten 6 Sitzungen, in Zehntelcent
const m1=x=>Math.round(x*1000),enc1=rows=>{let p=0;const o=[];for(const r of rows){const[a,h,l,k]=r.map(m1);o.push(a-p,h-Math.max(a,k),Math.min(a,k)-l,k-a);p=k}return o.join()};out.e={};out.x={TUI1:'DE'};
for(const s of['IONQ','TUI1','ANT','SPY']){const ex=out.x[s]||'US',o=E.EX[ex].open,b15=L(s,'15m').filter(b=>{const t=E.ny(b[0],ex);return b[0]%900===0&&t.m>=o&&t.m<E.dayEnd(t.d,ex)&&b[0]+900<=Math.min(CUT,fs.statSync(`${dir}/${s}_15m.json`).mtimeMs/1e3)}).map(b=>b.slice(0,5)),n=E.ny(b15.at(-1)[0],ex),full=n.m>=E.dayEnd(n.d,ex)-15;
 let d=E.mergeDaily(L(s,'1d').map(b=>[E.ny(b[0],ex).d,b[1],b[2],b[3],b[4]]),b15,ex).filter(x=>x[0]<n.d||(full&&x[0]===n.d)).slice(-170);const ds=[...new Set(b15.map(b=>E.ny(b[0],ex).d))].slice(-6),mm=b15.filter(b=>ds.includes(E.ny(b[0],ex).d));
 out.e[s]={dd:d.map(x=>x[0].slice(2).replace(/-/g,'')).join(' '),d:enc1(d.map(x=>x.slice(1))),t0:mm[0][0],t:mm.map((x,i)=>i?(x[0]-mm[i-1][0])/900:0).join(),m:enc1(mm.map(x=>x.slice(1)))};console.log(s,ex,'Tage',d.length,'bis',d.at(-1)[0],'Kerzen',mm.length,'letzte',new Date(mm.at(-1)[0]*1e3).toISOString(),mm.at(-1)[4])}
const {QQQ,...stk}=raw,B={minAdr:0,market:false,loose:true};let neg=0,all=0;for(const pr of[B,{}])for(const stopMode of['lod','or'])for(const trail of[9,21])for(const w of[.5,1]){all++;if(E.stats(E.backtest(stk,QQQ.d,'2026-10-01',[1],{...E.DEF,...pr,stopMode,trail,stopAdr:w,stopMax:10*w})).total<0)neg++}
const z=E.stats(E.backtest(stk,QQQ.d,'2026-10-01',[-1],{...E.DEF,...B}));out.v={neg,all,s:{n:z.n,loss:z.loss,total:z.total,ex3:z.ex3}};console.log(JSON.stringify(out.v));
out.ix={};for(const[k,s,ex]of[['IWB','IWB','US'],['MDAX','MDAXI','DE']]){const lim=E.ny(T.at(-1),ex).d,r=L(s,'1d').map(b=>[E.ny(b[0],ex).d,Math.round(b[4]*100)]).filter(x=>x[0]<=lim).slice(-170);let p=0;out.ix[k]={dd:r.map(x=>x[0].slice(2).replace(/-/g,'')).join(' '),c:r.map(x=>{const v=x[1]-p;p=x[1];return v}).join()}}
const q=JSON.stringify(out);let h=fs.readFileSync('template.html','utf8');
const f64=n=>fs.readFileSync(`fonts/${n}.woff2`).toString('base64'),face=(n,f,w)=>`@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${f64(f)}) format("woff2")}`;
for(const[k,v]of[['/*FONTS*/',face('Red Hat Display','display','300 900')+'\n'+face('Red Hat Text','text','300 700')],['/*ENGINE*/',fs.readFileSync('engine.js','utf8')+'\n'+fs.readFileSync('puls.js','utf8')],['/*DATA*/',q],['/*APP*/',fs.readFileSync('app.js','utf8')]])h=h.replace(k,()=>v);
// Zustand ohne Skripte einbacken: Seite einmal ohne Netz rendern und die Texte als Startinhalt einsetzen
(async()=>{const {chromium}=require('playwright'),br=await chromium.launch(),c=await br.newContext({viewport:{width:1360,height:900},locale:'de-DE',timezoneId:'Europe/Berlin'}),p=await c.newPage(),tmp=require('os').tmpdir()+'/luk-'+process.pid+'.html';
fs.writeFileSync(tmp,h);await c.route(/^https?:/,r=>r.abort());await p.clock.setFixedTime(new Date(T.at(-1)*1e3+36e5*24*30));await p.goto('file://'+tmp);await p.waitForSelector('.row');
const ids='list ln dn dp dc cq vt vs ck plan bh bk bn bb mlead mkp sl2 lb fc rl sl'.split(' ');
const got=await p.evaluate(ids=>{document.querySelectorAll('.pre').forEach(e=>e.classList.remove('pre'));return Object.fromEntries(ids.map(i=>[i,document.getElementById(i).innerHTML]))},ids);got.feed=await p.evaluate(()=>'');
await br.close();fs.unlinkSync(tmp);const lt=E.ny(T.at(-1)+900);got.feed='Gespeicherter Stand '+lt.d.split('-').reverse().join('.')+(lt.m<960?', '+(lt.m/60|0)+':'+String(lt.m%60).padStart(2,0)+' Uhr New York':'');
for(const[i,v]of Object.entries(got)){const re=new RegExp('(<[a-z0-9]+[^>]*\\bid="'+i+'"[^>]*>)([^<]*)');if(!v||!re.test(h.slice(0,h.indexOf('<script>',h.indexOf('<body')))))throw Error('Platz fehlt: '+i);h=h.replace(re,(_,t)=>t+v)}
const LB=require('./lang.js')(E,dir,W.filter(s=>s!=='QQQ'),T[0],T.at(-1)+900),hf=h.replace('<!--LANG-->',()=>`<script type="application/octet-stream" id="lang">${LB.toString('base64')}</script>`);
fs.writeFileSync(process.argv[4]||'../ay-boersenbarometer.html',hf);
if(!process.argv[4]){const o='../site';fs.mkdirSync(o,{recursive:true});for(const f of fs.readdirSync('web'))fs.copyFileSync('web/'+f,o+'/'+f);
const head='<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0b1f4b"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="AY-Börsenbarometer"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">';
fs.writeFileSync(o+'/lang.bin',LB);if(fs.existsSync('zufall.json')){const Z=require('./lang.js')(E,dir,[],T[0],T.at(-1)+900,JSON.parse(fs.readFileSync('zufall.json')));fs.writeFileSync(o+'/zufall.bin',Z);console.log('zufall.bin',(Z.length/1024|0)+' KB')}const w=h.replace('<!--LANG-->','').replace('<!--WEB-->',head).replace(/Diese Vorschau führt keine Skripte aus\./,'In diesem Browser ist JavaScript ausgeschaltet.').replace(/Livekurse, Hinzufügen und Alarm laufen erst im Browser:[^<]*/,'Schalte es in den Einstellungen ein und lade die Seite neu.');fs.writeFileSync(o+'/index.html',w)}console.log('gebaut',(hf.length/1024|0)+' KB, Web',(h.length/1024|0)+' KB + lang.bin',(LB.length/1024|0)+' KB','Stand',out.asof,'Kerzen',T.length,'aufgefüllt',miss,'letzte',new Date(T.at(-1)*1e3).toISOString());

})();
