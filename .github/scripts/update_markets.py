#!/usr/bin/env python3
"""Writes markets.json: gold, silver, bitcoin, XRP and HBAR, from free public feeds (no keys).
Run:  python3 update_markets.py [path/to/markets.json]
If a feed fails, that item keeps its last good price and its own timestamp, so the page can say how old it is.
Uses curl (Python's own TLS has no certificates on some machines)."""
import json, subprocess, sys, time
from datetime import datetime, timezone
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).with_name("markets.json"))
ITEMS = [  # id, label, unit, decimals, source key
    ("gold", "Gold", "per oz", 2, ("yahoo", "GC=F")),
    ("silver", "Silver", "per oz", 2, ("yahoo", "SI=F")),
    ("btc", "Bitcoin", "BTC", 0, ("cg", "bitcoin")),
    ("xrp", "XRP", "XRP", 4, ("cg", "ripple")),
    ("hbar", "HBAR", "HBAR", 4, ("cg", "hedera-hashgraph")),
]

def get(url):
    r = subprocess.run(["curl", "-sS", "--max-time", "20", "-A", "Mozilla/5.0", url], capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr.strip())
    return json.loads(r.stdout)

def now(): return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

old = {}
if OUT.exists():
    try: old = {i["id"]: i for i in json.loads(OUT.read_text())["items"]}
    except Exception: pass

cg = {}
try:
    cg = get("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ripple,hedera-hashgraph&vs_currencies=usd&include_24hr_change=true")
except Exception as e: print("coingecko failed:", e, file=sys.stderr)

items = []
for id_, label, unit, dp, (src, key) in ITEMS:
    row = {"id": id_, "label": label, "unit": unit, "dp": dp}
    try:
        if src == "yahoo":
            m = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{key}?range=1d&interval=1d")["chart"]["result"][0]["meta"]
            p, prev = float(m["regularMarketPrice"]), float(m["chartPreviousClose"])
            row.update(price=p, change=(p - prev) / prev * 100, at=datetime.fromtimestamp(m["regularMarketTime"], timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        else:
            d = cg[key]; row.update(price=float(d["usd"]), change=float(d["usd_24h_change"]), at=now())
    except Exception as e:
        print(f"{id_} failed:", e, file=sys.stderr)
        if id_ in old: row.update({k: old[id_][k] for k in ("price", "change", "at") if k in old[id_]})
        else: continue
    items.append(row)

if not items: sys.exit("no prices at all, file left as it was")
OUT.write_text(json.dumps({"updated": now(), "items": items,
    "sources": "Gold and silver: futures from Yahoo Finance, showing the last trade while markets are closed. Crypto: CoinGecko. Change is since the previous close (futures) or over 24 hours (crypto)."}, indent=1) + "\n")
print("wrote", OUT, [(i["id"], round(i["price"], 4)) for i in items])
