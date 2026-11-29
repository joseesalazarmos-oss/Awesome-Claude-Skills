"""Panel web local para ver el estado del bot.

Lee el archivo de estado que escribe el bot (paper, ensayo, testnet o real) y lo
sirve en http://127.0.0.1:8050. La página se actualiza sola cada pocos segundos.
No tiene botones de operar: solo muestra. Por defecto solo escucha en tu equipo.

    python bot.py dashboard --state estado_bot.json
    python bot.py dashboard --demo          # datos de ejemplo (repetición histórica)
"""
from __future__ import annotations

import json
import logging
import webbrowser
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

log = logging.getLogger(__name__)
HTML = Path(__file__).with_name("dashboard.html")


def make_handler(state_path: str):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):      # silencioso
            pass

        def _send(self, code: int, body: bytes, ctype: str):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            path = self.path.split("?")[0]
            if path in ("/", "/index.html"):
                self._send(200, HTML.read_bytes(), "text/html; charset=utf-8")
            elif path == "/api/state":
                p = Path(state_path)
                if not p.exists():
                    body = json.dumps({"error": f"No existe {p.name}. ¿Está el bot en marcha?",
                                       "archivo": str(p)}).encode()
                    self._send(404, body, "application/json")
                    return
                try:
                    data = json.loads(p.read_text(encoding="utf-8"))
                except json.JSONDecodeError:
                    self._send(503, b'{"error": "archivo en escritura, reintentando"}', "application/json")
                    return
                data["archivo"] = p.name
                self._send(200, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json")
            else:
                self._send(404, b"no encontrado", "text/plain")

    return Handler


def serve(state_path: str, host: str = "127.0.0.1", port: int = 8050, open_browser: bool = True) -> None:
    srv = ThreadingHTTPServer((host, port), make_handler(state_path))
    url = f"http://{'127.0.0.1' if host in ('0.0.0.0', '') else host}:{port}"
    print(f"Panel en {url}  (leyendo {state_path}; Ctrl+C para cerrar)")
    if host not in ("127.0.0.1", "localhost"):
        print("AVISO: el panel es visible desde otros equipos de la red. No tiene contraseña.")
    if open_browser:
        try:
            webbrowser.open(url)
        except Exception:
            pass
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


# ---------------------------------------------------------------------------
def demo_state(cfg: dict, start: str, end: str | None, out_path: str, cash: float = 10_000) -> str:
    """Genera un archivo de estado de EJEMPLO repitiendo la estrategia sobre datos históricos."""
    import pandas as pd

    from .broker import PaperBroker
    from .data import fetch_history
    from .engine import Engine
    from .live import _save_state
    from .risk import RiskConfig, RiskManager
    from .strategy import make_strategy

    logging.getLogger("tradebot.engine").setLevel(logging.WARNING)   # sin una línea por operación
    sp = dict(cfg["strategy"])
    name = sp.pop("name", "ema_cross")
    symbols = cfg["symbols"]
    interval = cfg.get("interval", "4h")
    engines, prices, curves = {}, {}, {}
    for sym in symbols:
        strat = make_strategy(name, **sp)
        df = fetch_history(sym, interval)
        prep = strat.prepare(df).loc[start:end]
        e = Engine(strat, RiskManager(RiskConfig(**cfg.get("risk", {}))),
                   PaperBroker(cash=cash / len(symbols), **cfg.get("broker", {})))
        rows, times = prep.to_dict("records"), [str(t) for t in prep.index]
        eq, prev = [], None
        for t, bar in zip(times, rows):
            e.on_bar(bar, prev, t)
            eq.append(e.broker.equity(bar["close"]))
            prev = bar
        last = prep.iloc[-1]
        e.last_info = {"vela": times[-1], "cierre": float(last["close"]), "senal": int(last["signal"]),
                       "puntuacion": float(last["score"]) if "score" in prep.columns else None}
        engines[sym], prices[sym] = e, float(last["close"])
        curves[sym] = pd.Series(eq, index=prep.index)
    total = pd.DataFrame(curves).ffill().fillna(cash / len(symbols)).sum(axis=1)
    hist = [[t.isoformat(), round(float(v), 2)] for t, v in total.items()]
    kill = cfg.get("risk", {}).get("portfolio_max_drawdown", 1.0)
    session = {
        "meta": {"modo": "DEMO", "estrategia": repr(next(iter(engines.values())).strategy),
                 "exchange": None, "intervalo": interval, "consulta_segundos": 60,
                 "freno_cartera": kill, "simbolos": symbols, "inicio": hist[0][0],
                 "demo_periodo": f"{hist[0][0][:10]} → {hist[-1][0][:10]}"},
        "historial": hist, "pico_capital": float(total.max()), "capital_inicial": float(total.iloc[0]),
    }
    _save_state(out_path, engines, prices, session)
    # la "última actualización" de la demo es ahora, para que el panel no la marque como parada
    data = json.loads(Path(out_path).read_text())
    data["actualizado"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    Path(out_path).write_text(json.dumps(data, indent=2, ensure_ascii=False))
    return out_path
