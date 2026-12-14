"""Independent re-implementation of the TradeWise backtest fill rules and stats.
Replays scenarios written by gen.js and compares every trade and the stats.
Formulation differs from engine.js: each bar is a parametric path s in [0,3]; every pending event gets the
path parameter where it triggers, and the earliest event is processed until none remain."""
import json, math, sys

def vpu(cfg, price):
    return cfg['mult'] * (1/price if cfg['conv'] == 'inv' else 1)

def comm(cfg, price, qty):
    if cfg['commType'] == 'perUnit': return cfg['comm'] * qty
    if cfg['commType'] == 'pct': return cfg['comm']/100 * price * qty * vpu(cfg, price)
    return 0.0

def floor_qty(q, step): return round(math.floor(q/step + 1e-9) * step, 8)

class Sim:
    def __init__(s, cfg):
        s.cfg = cfg; s.bal = cfg['balance']; s.pos = []; s.orders = []; s.trades = []; s.seq = 1; s.last = None; s.n = 0
    def open(s, side, qty, px, sl, tp, t):
        p = dict(id=s.seq, side=side, qty=qty, entry=round(px, 8), sl=sl, tp=tp, sl0=sl, tIn=t, bIn=s.n, cin=comm(s.cfg, px, qty),
                 risk=abs(px-sl)*qty*vpu(s.cfg, px) if sl is not None else 0.0, mae=0.0, mfe=0.0)
        s.seq += 1; s.pos.append(p); return p
    def close(s, p, px, t, why, qty=None):
        qty = p['qty'] if qty is None or qty >= p['qty'] - 1e-12 else floor_qty(qty, s.cfg['lotStep'])
        part = qty / p['qty']; d = 1 if p['side'] == 'long' else -1
        gross = (px - p['entry']) * d * qty * vpu(s.cfg, px); ci = p['cin']*part; co = comm(s.cfg, px, qty)
        pnl = gross - ci - co; risk = p['risk']*part
        s.trades.append(dict(id=p['id'], side=p['side'], qty=qty, entry=p['entry'], exit=px, tIn=p['tIn'], tOut=t, reason=why,
                             pnl=round(pnl, 8), R=(pnl/risk if risk > 0 else None), mae=p['mae'], mfe=p['mfe'], bars=s.n - p['bIn']))
        s.bal += pnl
        if qty == p['qty']: s.pos.remove(p)
        else: p['qty'] = round(p['qty']-qty, 8); p['cin'] -= ci; p['risk'] -= risk
    def place(s, a):
        c = s.last['c']; side = a['side']; qty = floor_qty(a['qty'], s.cfg['lotStep']); slip = s.cfg['slip']
        def bad(ref):
            sl, tp = a['sl'], a['tp']
            if side == 'long': return (sl is not None and sl >= ref) or (tp is not None and tp <= ref)
            return (sl is not None and sl <= ref) or (tp is not None and tp >= ref)
        if a['type'] == 'market':
            px = c + slip if side == 'long' else c - slip
            if bad(px): return False
            s.open(side, qty, px, a['sl'], a['tp'], s.last['t']); return True
        pr = a['price']
        if a['type'] == 'limit' and (pr >= c if side == 'long' else pr <= c): return False
        if a['type'] == 'stop' and (pr <= c if side == 'long' else pr >= c): return False
        if bad(pr): return False
        s.orders.append(dict(id=s.seq, side=side, type=a['type'], qty=qty, price=pr, sl=a['sl'], tp=a['tp'])); s.seq += 1; return True
    def track(s, price):
        for p in s.pos:
            d = (price - p['entry']) * (1 if p['side'] == 'long' else -1)
            p['mfe'] = max(p['mfe'], d); p['mae'] = max(p['mae'], -d)
    def bar(s, b):
        if s.last is None: s.last = b; return
        s.n += 1; slip = s.cfg['slip']; cons = s.cfg['sameBar'] == 'conservative'
        P = [b['o'], b['l'], b['h'], b['c']] if b['c'] >= b['o'] else [b['o'], b['h'], b['l'], b['c']]
        def price_at(x):
            k = min(int(x), 2); f = x - k; return P[k] + (P[k+1]-P[k]) * f
        def rng_from(x):
            pts = [price_at(x)] + [P[j] for j in range(int(x)+1, 4) if j > x]
            return min(pts), max(pts)
        reach = {}
        for p in s.pos: reach[p['id']] = (b['l'], b['h'])
        o = b['o']
        for od in list(s.orders):
            L = od['price']; lg = od['side'] == 'long'
            hit = (od['type'] == 'limit' and (o <= L if lg else o >= L)) or (od['type'] == 'stop' and (o >= L if lg else o <= L))
            if hit:
                px = o if od['type'] == 'limit' else (o + slip if lg else o - slip)
                s.orders.remove(od); p = s.open(od['side'], od['qty'], px, od['sl'], od['tp'], b['t']); reach[p['id']] = rng_from(0)
        for p in list(s.pos):
            lg = p['side'] == 'long'
            if p['sl'] is not None and (o <= p['sl'] if lg else o >= p['sl']): s.close(p, o - slip if lg else o + slip, b['t'], 'sl')
            elif p['tp'] is not None and (o >= p['tp'] if lg else o <= p['tp']): s.close(p, o, b['t'], 'tp')
        s.track(o)
        x0 = 0.0
        def trigger_s(level, direction, x0):
            # first parameter >= x0 where the path, moving in `direction` (+1 up / -1 down), reaches level
            for k in range(3):
                a, z = P[k], P[k+1]
                if z == a or (1 if z > a else -1) != direction: continue
                lo_s = max(k, x0)
                if lo_s > k + 1: continue
                start = price_at(lo_s) if lo_s > k else a
                if direction > 0 and start <= level <= z: return k + (level - a)/(z - a)
                if direction < 0 and z <= level <= start: return k + (level - a)/(z - a)
            return None
        while True:
            cand = []
            for i, od in enumerate(s.orders):
                lg = od['side'] == 'long'
                dirn = (-1 if lg else 1) if od['type'] == 'limit' else (1 if lg else -1)
                x = trigger_s(od['price'], dirn, x0)
                if x is not None: cand.append((x, 0, i, 'fill', od))
            for i, p in enumerate(s.pos):
                lg = p['side'] == 'long'
                if p['sl'] is not None:
                    x = trigger_s(p['sl'], -1 if lg else 1, x0)
                    if x is not None: cand.append((x, 1, i, 'sl', p))
                if p['tp'] is not None:
                    x = trigger_s(p['tp'], 1 if lg else -1, x0)
                    if x is not None: cand.append((x, 1, i, 'tp', p))
            if not cand: break
            # order: segment first, then distance within it, then orders before positions, then list order
            cand.sort(key=lambda c: (min(int(c[0]), 2) if c[0] < 3 else 2, c[0], c[1], c[2]))
            x, _, _, kind, ref = cand[0]
            # points passed between x0 and x update MAE/MFE
            for j in range(1, 4):
                if x0 < j <= x: s.track(P[j])
            lvl = ref['price'] if kind == 'fill' else ref[kind]
            s.track(lvl); x0 = x
            if kind == 'fill':
                lg = ref['side'] == 'long'
                px = lvl if ref['type'] == 'limit' else (lvl + slip if lg else lvl - slip)
                s.orders.remove(ref); p = s.open(ref['side'], ref['qty'], px, ref['sl'], ref['tp'], b['t']); reach[p['id']] = rng_from(x)
            elif kind == 'sl':
                s.close(ref, lvl - slip if ref['side'] == 'long' else lvl + slip, b['t'], 'sl')
            else:
                lo, hi = reach.get(ref['id'], (b['l'], b['h'])); lg = ref['side'] == 'long'
                if cons and ref['sl'] is not None and (lo <= ref['sl'] if lg else hi >= ref['sl']):
                    s.close(ref, ref['sl'] - slip if lg else ref['sl'] + slip, b['t'], 'sl')
                else: s.close(ref, lvl, b['t'], 'tp')
        for j in range(1, 4):
            if x0 < j: s.track(P[j])
        s.last = b
    def close_pos(s, pid, qty, why='manual'):
        p = next((p for p in s.pos if p['id'] == pid), None)
        if not p: return
        px = s.last['c'] - s.cfg['slip'] if p['side'] == 'long' else s.last['c'] + s.cfg['slip']
        s.close(p, px, s.last['t'], why, qty)

def stats(trades, start):
    tr = sorted(trades, key=lambda t: (t['tOut'], t['id']))
    w = [t['pnl'] for t in tr if t['pnl'] > 0]; l = [t['pnl'] for t in tr if t['pnl'] < 0]
    gp, gl = sum(w), -sum(l)
    eq = peak = start; mdd = 0; cl = mcl = 0
    for t in tr:
        eq += t['pnl']; peak = max(peak, eq); mdd = max(mdd, peak - eq)
        cl = cl + 1 if t['pnl'] < 0 else 0; mcl = max(mcl, cl)
    Rs = [t['R'] for t in tr if t['R'] is not None]
    sqn = None
    if len(Rs) >= 2:
        m = sum(Rs)/len(Rs); sdv = math.sqrt(sum((r-m)**2 for r in Rs)/(len(Rs)-1))
        sqn = math.sqrt(len(Rs))*m/sdv if sdv > 0 else None
    pf = gp/gl if gl > 0 else ('inf' if gp > 0 else None)
    return dict(n=len(tr), wins=len(w), net=gp-gl, pf=pf, mdd=mdd, mcl=mcl, sqn=sqn, avgR=(sum(Rs)/len(Rs) if Rs else 0))

def close(a, b, tol=1e-6):
    if a is None or b is None or isinstance(a, str) or isinstance(b, str): return a == b
    return abs(a - b) <= tol * max(1, abs(a), abs(b))

data = json.load(open(sys.argv[1])); bad = 0; nt = 0
for si, sc in enumerate(data):
    s = Sim(sc['cfg']); acts = sc['acts']; ai = 0
    for i, b in enumerate(sc['bars']):
        s.bar(b)
        while ai < len(acts) and acts[ai]['i'] == i + 1:
            a = acts[ai]; ai += 1
            if a['k'] == 'place':
                ok = s.place(a)
                if ok != a['ok']: bad += 1; print('place mismatch', si, a)
            elif a['k'] == 'close': s.close_pos(a['id'], a['qty'])
            else: s.orders = [o for o in s.orders if o['id'] != a['id']]
    for p in list(s.pos): s.close_pos(p['id'], None, 'end')
    js = sc['trades']; nt += len(js)
    if len(js) != len(s.trades):
        bad += 1; print('count mismatch', si, len(js), len(s.trades)); continue
    for t1, t2 in zip(js, s.trades):
        for k in ('id', 'side', 'reason', 'bars'):
            if t1[k] != t2[k]: bad += 1; print('diff', si, k, t1, t2); break
        else:
            for k in ('qty', 'entry', 'exit', 'pnl', 'R', 'mae', 'mfe'):
                if not close(t1[k], t2[k]): bad += 1; print('diff', si, k, t1[k], t2[k]); break
    if not close(sc['balance'], s.bal): bad += 1; print('balance', si)
    st = stats(s.trades, sc['cfg']['balance'])
    for k, v in sc['stats'].items():
        if not close(v, st[k]): bad += 1; print('stat', si, k, v, st[k])
print(f'{len(data)} scenarios, {nt} trades compared, {bad} mismatches')
sys.exit(1 if bad else 0)
