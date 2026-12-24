import json,urllib.request,sys,time
from concurrent.futures import ThreadPoolExecutor
S="SPCX SNDK MU NVDA DELL MRVL ARM GLW IONQ NBIS CRWV WDC STX AAOI LITE RKLB PLTR TSLA HOOD AMD APP COIN AVGO INTC SMCI ORCL META GOOGL AMZN MSFT AAPL NFLX COHR CRDO QQQ IWM SOXX GLD SLV GDX TUI1 ANT SPY IWB MDAXI".split()
L="SPCX SNDK MU NVDA DELL MRVL ARM GLW NBIS CRWV WDC STX AAOI LITE RKLB PLTR TSLA HOOD AMD AVGO IONQ APP COIN INTC SMCI ORCL META GOOGL AMZN MSFT AAPL NFLX COHR CRDO QQQ SPY IWB".split()  # langer Rücktest
def g(a):
    s,iv,r=a; name='5y' if r=='5y' else iv
    u=f"https://query1.finance.yahoo.com/v8/finance/chart/{dict(TUI1="TUI1.DE",MDAXI="%5EMDAXI").get(s,s)}?range={r}&interval={iv}"
    for k in range(3):
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=25))['chart']['result'][0]
            q=d['indicators']['quote'][0]
            b=[[t]+[round(q[k][i],4) for k in('open','high','low','close')]+[q['volume'][i] or 0] for i,t in enumerate(d.get('timestamp',[])) if q['close'][i] is not None and q['open'][i] is not None]
            json.dump(b,open(f'data/{s}_{name}.json','w')); return f"{s} {iv} {len(b)}"
        except Exception as e: err=str(e); time.sleep(1)
    return f"{s} {iv} ERR {err}"
jobs=[(s,'15m','60d') for s in S]+[(s,'1d','2y') for s in S]+[(s,'1h','2y' if s=='NBIS' else '730d') for s in L]+[(s,'1d','5y') for s in L]
with ThreadPoolExecutor(6) as ex: print(' | '.join(ex.map(g,jobs)))
