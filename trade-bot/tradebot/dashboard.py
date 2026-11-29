"""Panel web para ver y CONTROLAR el bot (pensado también para el móvil).

Lee el archivo de estado que escribe el bot (paper, ensayo, testnet o real) y lo
sirve en http://127.0.0.1:8050. La página se actualiza sola cada pocos segundos.

Por defecto solo MUESTRA. Con `--control` añade botones (pausar, reanudar, vender
una moneda, vender todo), protegidos con contraseña. Ninguno puede comprar.

    python bot.py dashboard --state estado_bot.json
    python bot.py dashboard --control --host 0.0.0.0     # desde el móvil (misma wifi o Tailscale)
    python bot.py dashboard --demo                       # datos de ejemplo
"""
from __future__ import annotations

import hmac
import json
import logging
import secrets
import threading
import time
import webbrowser
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from .control import ACTIONS, Inbox, inbox_path

log = logging.getLogger(__name__)
HTML = Path(__file__).with_name("dashboard.html")
SESSION_HOURS = 12
MAX_FAILS, BLOCK_SECONDS = 5, 600

ICON_SVG = (b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" '
            b'fill="#257de0"/><path d="M12 44l12-12 9 8 19-20" stroke="#fff" stroke-width="6" fill="none" '
            b'stroke-linecap="round" stroke-linejoin="round"/></svg>')
MANIFEST = json.dumps({
    "name": "Trade bot", "short_name": "Trade bot", "start_url": "/", "display": "standalone",
    "background_color": "#f9f9f9", "theme_color": "#257de0",
    "icons": [{"src": "/icon.svg", "sizes": "any", "type": "image/svg+xml"}],
}).encode()


class Auth:
    """Contraseña → sesiones temporales; bloqueo por IP tras varios fallos."""

    def __init__(self, password: str | None):
        self.password = password
        self.sessions: dict[str, float] = {}
        self.fails: dict[str, list] = {}
        self.lock = threading.Lock()

    @property
    def enabled(self) -> bool:
        return bool(self.password)

    def blocked(self, ip: str) -> int:
        with self.lock:
            n, until = self.fails.get(ip, [0, 0.0])
            return int(until - time.time()) if until > time.time() else 0

    def login(self, ip: str, password: str) -> str | None:
        if not self.enabled or self.blocked(ip):
            return None
        ok = hmac.compare_digest(password.encode(), self.password.encode())
        with self.lock:
            if not ok:
                n, _ = self.fails.get(ip, [0, 0.0])
                n += 1
                self.fails[ip] = [0, time.time() + BLOCK_SECONDS] if n >= MAX_FAILS else [n, 0.0]
                log.warning("Panel: contraseña incorrecta desde %s (%d/%d)", ip, n, MAX_FAILS)
                return None
            self.fails.pop(ip, None)
            token = secrets.token_urlsafe(24)
            self.sessions[token] = time.time() + SESSION_HOURS * 3600
            return token

    def check(self, token: str | None) -> bool:
        if not self.enabled or not token:
            return False
        with self.lock:
            exp = self.sessions.get(token)
            if exp and exp > time.time():
                return True
            self.sessions.pop(token, None)
            return False


def make_handler(state_path: str, auth: Auth | None = None):
    auth = auth or Auth(None)
    inbox = Inbox(inbox_path(state_path))

    class Handler(BaseHTTPRequestHandler):
        server_version = "tradebot"
        sys_version = ""

        def log_message(self, fmt, *args):      # silencioso
            pass

        def _send(self, code: int, body: bytes, ctype: str):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _json(self, code: int, obj: dict):
            self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json")

        def do_GET(self):
            path = self.path.split("?")[0]
            if path in ("/", "/index.html"):
                self._send(200, HTML.read_bytes(), "text/html; charset=utf-8")
            elif path == "/manifest.webmanifest":
                self._send(200, MANIFEST, "application/manifest+json")
            elif path == "/icon.svg":
                self._send(200, ICON_SVG, "image/svg+xml")
            elif path == "/api/state":
                p = Path(state_path)
                if not p.exists():
                    self._json(404, {"error": f"No existe {p.name}. ¿Está el bot en marcha?",
                                     "archivo": str(p), "control": auth.enabled})
                    return
                try:
                    data = json.loads(p.read_text(encoding="utf-8"))
                except json.JSONDecodeError:
                    self._json(503, {"error": "archivo en escritura, reintentando"})
                    return
                data["archivo"] = p.name
                data["control"] = auth.enabled
                q = Path(inbox_path(state_path))
                data["ordenes_en_cola"] = (sum(1 for _ in q.open(encoding="utf-8")) if q.exists() else 0)
                self._json(200, data)
            else:
                self._send(404, b"no encontrado", "text/plain")

        def _body(self) -> dict | None:
            if "application/json" not in (self.headers.get("Content-Type") or ""):
                return None                     # bloquea formularios de otras webs (CSRF)
            n = min(int(self.headers.get("Content-Length") or 0), 4096)
            try:
                return json.loads(self.rfile.read(n) or b"{}")
            except json.JSONDecodeError:
                return None

        def do_POST(self):
            path = self.path.split("?")[0]
            ip = self.client_address[0]
            if not auth.enabled:
                self._json(403, {"error": "El panel está en modo solo lectura (arráncalo con --control)"})
                return
            body = self._body()
            if body is None:
                self._json(400, {"error": "petición no válida"})
                return
            if path == "/api/login":
                wait = auth.blocked(ip)
                if wait:
                    self._json(429, {"error": f"Demasiados intentos. Espera {wait // 60 + 1} min."})
                    return
                token = auth.login(ip, str(body.get("password", "")))
                if not token:
                    self._json(401, {"error": "Contraseña incorrecta"})
                    return
                self._json(200, {"token": token, "horas": SESSION_HOURS})
            elif path == "/api/command":
                token = (self.headers.get("Authorization") or "").removeprefix("Bearer ").strip()
                if not auth.check(token):
                    self._json(401, {"error": "Sesión caducada: vuelve a introducir la contraseña"})
                    return
                if body.get("accion") not in ACTIONS:
                    self._json(400, {"error": "orden no válida"})
                    return
                try:
                    cmd = inbox.put(body["accion"], body.get("simbolo"), origin=f"panel {ip}")
                except ValueError as ex:
                    self._json(400, {"error": str(ex)})
                    return
                self._json(200, {"ok": True, "orden": cmd})
            else:
                self._json(404, {"error": "no encontrado"})

    return Handler


def serve(state_path: str, host: str = "127.0.0.1", port: int = 8050, open_browser: bool = True,
          control_password: str | None = None) -> None:
    auth = Auth(control_password)
    srv = ThreadingHTTPServer((host, port), make_handler(state_path, auth))
    url = f"http://{'127.0.0.1' if host in ('0.0.0.0', '') else host}:{port}"
    print(f"Panel en {url}  (leyendo {state_path}; Ctrl+C para cerrar)")
    if host in ("0.0.0.0", ""):
        import socket
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("10.255.255.255", 1))
            print(f"Desde el móvil (misma wifi o Tailscale): http://{s.getsockname()[0]}:{port}")
            s.close()
        except OSError:
            pass
    if auth.enabled:
        print("Controles ACTIVADOS (pausar / reanudar / vender). Protegidos con contraseña.")
        if host not in ("127.0.0.1", "localhost"):
            print("Recuerda: la conexión es HTTP sin cifrar. Úsalo en tu wifi de casa o con Tailscale, "
                  "nunca abriendo el puerto en el router.")
    elif host not in ("127.0.0.1", "localhost"):
        print("AVISO: el panel es visible desde otros equipos de la red (solo lectura).")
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
