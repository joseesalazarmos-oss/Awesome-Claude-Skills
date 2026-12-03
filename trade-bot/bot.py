#!/usr/bin/env python3
"""CLI del trade bot.

Ejemplos:
  python bot.py backtest --symbol BTCUSDT --interval 1h --bars 3000
  python bot.py backtest --csv datos.csv
  python bot.py backtest --synthetic
  python bot.py paper --symbol ETHUSDT --interval 15m
  python bot.py --config config.recommended.json paper --resume     # cartera recomendada
  python bot.py --config config.recommended.json live --simulate --capital 1000   # ensayo sin claves
  python bot.py dashboard --state estado_bot.json                                 # panel web
  python bot.py dashboard --control --host 0.0.0.0                                # panel con botones (móvil)
  python bot.py --config config.recommended.json paper --telegram                 # control por Telegram
  python bot.py orden pausar                                                      # orden desde la terminal
  python bot.py --config config.recommended.json live --sandbox --capital 1000    # testnet
  python bot.py --config config.recommended.json live --capital 500 --i-understand-the-risk  # REAL
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import sys
from pathlib import Path

from tradebot.broker import PaperBroker
from tradebot.data import fetch_binance, fetch_price, load_csv, synthetic
from tradebot.engine import Engine, backtest
from tradebot.live import restore_state, run_portfolio
from tradebot.risk import RiskConfig, RiskManager
from tradebot.strategy import STRATEGIES, make_strategy


def load_config(path: str | None) -> dict:
    if not path:
        return {}
    with open(path, encoding="utf-8") as f:
        cfg = json.load(f)
    return {k: v for k, v in cfg.items() if not k.startswith("_")}


def build(cfg: dict):
    """Crea la estrategia y el gestor de riesgo. `strategy.name` elige la familia."""
    params = dict(cfg.get("strategy", {}))
    name = params.pop("name", "ema_cross")
    strategy = make_strategy(name, **params)
    risk = RiskManager(RiskConfig(**cfg.get("risk", {})))
    return strategy, risk


def cmd_backtest(args, cfg):
    strategy, risk = build(cfg)
    if args.csv:
        df = load_csv(args.csv)
    elif args.synthetic:
        df = synthetic(args.bars)
    else:
        df = fetch_binance(args.symbol, args.interval, args.bars)
    broker = PaperBroker(cash=args.cash, **cfg.get("broker", {}))
    res = backtest(df, strategy, risk, broker)
    m = res["metrics"]
    print(f"\nPeriodo: {df.index[0]} → {df.index[-1]}  ({len(df)} velas)")
    print("-" * 46)
    for k, v in m.items():
        if k in ("retorno", "comprar_y_mantener", "max_drawdown", "tasa_acierto"):
            v = f"{v:.2%}"
        elif isinstance(v, float):
            v = f"{v:,.2f}"
        print(f"{k:<20} {v}")
    if args.trades:
        print("\nOperaciones:")
        for t in res["trades"]:
            print(f"  {t.time[:16]}  {t.side:<4} {t.qty:>12.6f} @ {t.price:>12.2f}  {t.reason}")
    if args.plot:
        import matplotlib.pyplot as plt
        res["equity"].plot(title="Curva de capital")
        plt.savefig(args.plot, dpi=120, bbox_inches="tight")
        print(f"\nGráfico guardado en {args.plot}")


def make_notifier(args, state: str, cfg: dict | None = None):
    """Arranca Telegram si se pidió con --telegram. Devuelve las notificaciones (o None)."""
    if not getattr(args, "telegram", False):
        return None
    from tradebot.notify import Notifications, NotifyConfig
    from tradebot.telegram import TelegramBot, load_credentials

    token, chat = load_credentials()
    if not token or not chat:
        sys.exit("Telegram no está configurado. Ejecuta una vez:  python bot.py telegram-setup")
    try:
        ncfg = NotifyConfig(**(cfg or {}).get("notificaciones", {}))
    except TypeError as ex:
        sys.exit(f"Sección 'notificaciones' de la configuración no válida: {ex}")
    tg = TelegramBot(token, chat, state)
    notif = Notifications(tg, ncfg)
    tg.notifications = notif
    tg.start()
    return notif


def cmd_paper(args, cfg):
    symbols = args.symbols or cfg.get("symbols") or [args.symbol]
    engines = {}
    for sym in symbols:
        strategy, risk = build(cfg)           # frenos de riesgo independientes por activo
        broker = PaperBroker(cash=args.cash / len(symbols), **cfg.get("broker", {}))
        engines[sym] = Engine(strategy, risk, broker)
    print(f"Paper trading: {', '.join(symbols)}  velas {args.interval}  "
          f"capital {args.cash:,.0f} ({args.cash / len(symbols):,.0f} por activo)  "
          f"estrategia {engines[symbols[0]].strategy!r}")
    if args.resume:
        restore_state(args.state, engines)
    meta = {"modo": "PAPER", "estrategia": repr(engines[symbols[0]].strategy), "exchange": None}
    notifier = make_notifier(args, args.state, cfg)
    run_portfolio(engines, args.interval, args.poll, args.state, meta=meta, resume=args.resume,
                  notifier=notifier)


def cmd_status(args, cfg):
    """Resumen de la sesión de paper trading guardada."""
    st = json.load(open(args.state, encoding="utf-8"))
    print(f"Capital total: {st['capital_total']:,.2f}"
          + ("   ⏸ EN PAUSA (no abre posiciones nuevas)" if (st.get("meta") or {}).get("pausado") else ""))
    n_ops = 0
    for sym, a in st["activos"].items():
        ops = a["operaciones"]
        n_ops += sum(1 for t in ops if t["side"] == "sell")
        stop = f" (stop {a['stop']:.4f})" if a.get("stop") is not None else ""
        pos = f"posición {a['posicion']:.6f} @ {a['precio']:.4f}{stop}" if a["posicion"] > 0 else "en efectivo"
        print(f"  {sym:<10} {a['capital']:>10,.2f}  {pos}{'  DETENIDO: ' + a['detenido'] if a['detenido'] else ''}")
    print(f"Operaciones cerradas: {n_ops}")
    for c in (st.get("comandos") or [])[-5:]:
        print(f"  orden {c['accion']} {c.get('simbolo') or ''} ({c['origen']}, {c.get('ejecutada', '')[:16]}): "
              f"{'OK' if c.get('ok') else 'ERROR'} – {c.get('resultado', '')}")


def cmd_dashboard(args, cfg):
    from tradebot.dashboard import demo_state, serve

    state = args.state
    password = None
    if args.control:
        if args.demo:
            sys.exit("--control no tiene sentido con --demo: no hay ningún bot que ejecute las órdenes.")
        password = os.getenv("TRADEBOT_PANEL_PASSWORD")
        if password and len(password) < 8:
            sys.exit("TRADEBOT_PANEL_PASSWORD debe tener al menos 8 caracteres.")
        if not password:
            import secrets
            password = secrets.token_urlsafe(9)
            print(f"Contraseña del panel para esta sesión: {password}\n"
                  f"(fija una propia con: export TRADEBOT_PANEL_PASSWORD=...)")
    if args.demo:
        if not cfg:
            cfg = load_config("config.recommended.json")
        state = state if state != "estado_bot.json" else "estado_demo.json"
        print(f"Generando datos de ejemplo desde {args.demo_desde}…")
        demo_state(cfg, args.demo_desde, args.demo_hasta, state)
    serve(state, args.host, args.port, open_browser=not args.no_browser, control_password=password)


def cmd_orden(args, cfg):
    """Envía una orden al bot en marcha (por ejemplo, por SSH desde el móvil)."""
    from tradebot.control import Inbox, inbox_path

    if not Path(args.state).exists():
        sys.exit(f"No existe {args.state}: ¿está el bot en marcha con ese archivo de estado?")
    cmd = Inbox(inbox_path(args.state)).put(args.accion, args.simbolo, origin="terminal")
    print(f"Orden enviada ({cmd['accion']} {cmd['simbolo'] or ''}). El bot la ejecuta en unos segundos; "
          f"mira el resultado con: python bot.py status --state {args.state}")


def cmd_telegram_setup(args, cfg):
    """Asistente: token → chat id → guarda credenciales → mensaje de prueba."""
    import getpass

    from tradebot.telegram import (CRED_FILE, EXAMPLES, TelegramBot, TelegramError, discover_chat_id,
                                   load_credentials, save_credentials)

    print("== Configuración de Telegram ==\n"
          "1) En Telegram busca @BotFather, envíale /newbot y sigue los pasos (nombre y usuario del bot).\n"
          "2) BotFather te dará un token parecido a 123456789:AAH...\n")
    token, chat = load_credentials()
    if token:
        print("Usando el token ya configurado.")
    elif sys.stdin.isatty():
        token = getpass.getpass("Pega aquí el token (no se mostrará): ").strip()
    else:
        sys.exit("Define TRADEBOT_TELEGRAM_TOKEN o ejecuta este comando en una terminal interactiva.")
    probe = TelegramBot(token, "0", state_path=os.devnull)
    try:
        me = probe.api("getMe")
    except (TelegramError, ValueError) as ex:
        sys.exit(f"Telegram rechazó el token ({ex}). Cópialo de nuevo desde @BotFather.")
    print(f"Token correcto: tu bot es @{me.get('username')}.")
    if not chat or args.nuevo_chat:
        print(f"3) Abre https://t.me/{me.get('username')} en el móvil y pulsa INICIAR (o envía /start).")
        try:
            chat = discover_chat_id(token, wait_seconds=180)
        except TelegramError as ex:
            sys.exit(f"Error hablando con Telegram ({ex}).")
        if not chat:
            sys.exit("No llegó ningún mensaje en 3 minutos. Vuelve a ejecutar el asistente.")
    save_credentials(token, chat, CRED_FILE)
    gi = Path(".gitignore")
    if not gi.exists() or CRED_FILE not in gi.read_text():
        with gi.open("a", encoding="utf-8") as f:
            f.write(f"\n{CRED_FILE}\n")
    bot = TelegramBot(token, chat, state_path=os.devnull)
    try:
        bot.send("✅ ¡Conectado! Este chat recibirá los avisos del trade bot y podrás controlarlo desde aquí.",
                 keyboard=True)
        bot.send(EXAMPLES)
    except TelegramError as ex:
        sys.exit(f"No se pudo enviar el mensaje de prueba ({ex}).")
    print(f"\nListo. Credenciales guardadas en {CRED_FILE} (solo legible por tu usuario; ya está en .gitignore).\n"
          "Te he enviado un mensaje de prueba. Ahora arranca el bot con --telegram:\n"
          "  python bot.py --config config.recommended.json paper --telegram\n"
          "Y, opcionalmente, en otra terminal el vigilante (avisa si el bot se cae):\n"
          "  python bot.py vigilante --state estado_bot.json")


def cmd_vigilante(args, cfg):
    from tradebot.telegram import TelegramBot, load_credentials, watch_state

    token, chat = load_credentials()
    if not token or not chat:
        sys.exit("Telegram no está configurado. Ejecuta antes:  python bot.py telegram-setup")
    watch_state(TelegramBot(token, chat, state_path=args.state), args.state, args.minutos)


def load_api_keys() -> tuple[str, str]:
    """Clave de API + secreto HMAC o clave privada Ed25519/RSA en formato PEM.

    Binance recomienda Ed25519 (las HMAC están en desuso): guarda la clave privada en un archivo
    y apunta a él con TRADEBOT_API_PRIVATE_KEY_FILE.
    """
    key = os.getenv("TRADEBOT_API_KEY")
    secret = os.getenv("TRADEBOT_API_SECRET")
    key_file = os.getenv("TRADEBOT_API_PRIVATE_KEY_FILE")
    if key_file:
        kp = Path(key_file).expanduser()
        if not kp.exists():
            sys.exit(f"No existe el archivo de clave privada {kp}")
        if os.name == "posix" and kp.stat().st_mode & 0o077:
            print(f"AVISO: {kp} lo pueden leer otros usuarios. Protégelo con: chmod 600 {kp}")
        secret = kp.read_text(encoding="utf-8")
        if "PRIVATE KEY" not in secret:
            sys.exit(f"{kp} no parece una clave privada PEM (debe contener 'BEGIN PRIVATE KEY')")
    if not key or not secret:
        sys.exit("Faltan las credenciales de la API:\n"
                 "  export TRADEBOT_API_KEY=...                          (la API Key que muestra Binance)\n"
                 "  export TRADEBOT_API_PRIVATE_KEY_FILE=~/binance_ed25519.pem   (recomendado: clave Ed25519)\n"
                 "  # o, con una clave HMAC antigua: export TRADEBOT_API_SECRET=...")
    return key, secret


def print_checks(results) -> bool:
    icons = {"ok": "✅", "aviso": "⚠️ ", "error": "❌"}
    for lvl, msg in results:
        print(f"  {icons[lvl]} {msg}")
    return not any(lvl == "error" for lvl, _ in results)


def cmd_live(args, cfg):
    """Cartera real (o testnet, o ensayo simulado) con un saldo compartido repartido por moneda."""
    from tradebot.exchange import ExchangeClient, SleeveBroker, explain_error, preflight, reconcile
    from tradebot.fake_exchange import FakeExchange

    if args.check:
        symbols = [s.replace("/", "") for s in (args.symbols or cfg.get("symbols") or [args.symbol])]
        if args.simulate:
            client = ExchangeClient(FakeExchange(fetch_price, {"USDT": args.capital or 0},
                                                 bases=[s[:-4] for s in symbols]))
        else:
            key, secret = load_api_keys()
            try:
                client = ExchangeClient.from_ccxt(args.exchange, key, secret, sandbox=args.sandbox)
            except Exception as ex:
                sys.exit(f"❌ No se pudo conectar con {args.exchange}: {explain_error(ex)}")
        where = "simulado" if args.simulate else ("testnet" if args.sandbox else "cuenta REAL")
        print(f"Comprobando la conexión con {args.exchange} ({where}). No se ejecuta ninguna orden:")
        ok = print_checks(preflight(client, symbols, args.capital,
                                    real_money=not (args.simulate or args.sandbox)))
        print("\nTodo listo para operar." if ok else "\nHay problemas que corregir antes de operar.")
        sys.exit(0 if ok else 1)

    if not (args.simulate or args.sandbox or args.i_understand_the_risk):
        sys.exit("Dinero real: añade --i-understand-the-risk. Para practicar usa --simulate o --sandbox.")
    if not args.capital or args.capital <= 0:
        sys.exit("Indica cuánto capital (USDT) puede usar el bot: --capital 500")
    mode = "ENSAYO SIMULADO" if args.simulate else ("TESTNET" if args.sandbox else "DINERO REAL")
    state = args.state or ("estado_ensayo.json" if args.simulate else
                           "estado_testnet.json" if args.sandbox else "estado_live.json")
    if Path(state).exists() and not (args.resume or args.fresh):
        sys.exit(f"Ya existe {state} (puede haber posiciones abiertas). Usa --resume para continuar "
                 f"o --fresh para empezar de cero (las monedas compradas antes NO se venderán).")
    if Path(state).exists() and args.fresh:
        import time as _t
        backup = f"{state}.{_t.strftime('%Y%m%d-%H%M%S')}.bak"
        Path(state).rename(backup)
        print(f"Estado anterior guardado como {backup}")
    symbols = [s.replace("/", "") for s in (args.symbols or cfg.get("symbols") or [args.symbol])]
    fee = cfg.get("broker", {}).get("fee_rate", 0.001)

    if args.simulate:
        saved = json.load(open(state)).get("activos", {}) if (args.resume and Path(state).exists()) else {}
        balances = {"USDT": sum(a["efectivo"] for a in saved.values()) if saved else args.capital}
        for sym, a in saved.items():
            balances[sym[:-4]] = a["posicion"]
        ex = FakeExchange(fetch_price, balances, fee_rate=fee,
                          slippage=cfg.get("broker", {}).get("slippage", 0.0005),
                          bases=[s[:-4] for s in symbols])
        client = ExchangeClient(ex)
    else:
        key, secret = load_api_keys()
        try:
            client = ExchangeClient.from_ccxt(args.exchange, key, secret, sandbox=args.sandbox)
        except Exception as ex:
            sys.exit(f"No se pudo conectar con {args.exchange}: {explain_error(ex)}")
        print("Comprobaciones previas (no se ejecuta ninguna orden):")
        if not print_checks(preflight(client, symbols, None if args.resume else args.capital,
                                      real_money=not args.sandbox)):
            sys.exit("Corrige los problemas marcados con ❌ antes de operar (más detalle: live --check).")

    quote = client.market(symbols[0])["quote"]
    free_quote = client.free().get(quote, 0.0)
    if not args.resume and free_quote < args.capital:
        sys.exit(f"La cuenta solo tiene {free_quote:,.2f} {quote} libres y pediste --capital {args.capital:,.2f}")
    each = args.capital / len(symbols)
    min_cost = max(client.min_cost(s) for s in symbols)
    if each * 0.1 < min_cost:
        print(f"AVISO: {each:,.2f} {quote} por moneda es poco; con volatilidad alta las órdenes pueden "
              f"quedar por debajo del mínimo del exchange ({min_cost} {quote}) y no ejecutarse.")
    engines, brokers = {}, {}
    for sym in symbols:
        strategy, risk = build(cfg)
        brokers[sym] = SleeveBroker(client, sym, cash=each, fee_rate=fee)
        engines[sym] = Engine(strategy, risk, brokers[sym])
    if args.resume:
        restore_state(state, engines)
    problems = reconcile(brokers)
    for pr in problems:
        print("CONCILIACIÓN:", pr)
    if any(pr.startswith("Faltan") for pr in problems):
        sys.exit("El saldo de la cuenta no cubre lo que el bot tiene reservado. Revisa la cuenta antes de seguir.")
    print(f"== {mode} == {args.exchange}  {len(symbols)} monedas  velas {args.interval}  "
          f"capital {args.capital:,.2f} {quote} ({each:,.2f} por moneda)  estado en {state}")
    print(f"Estrategia: {engines[symbols[0]].strategy!r}")
    meta = {"modo": mode, "estrategia": repr(engines[symbols[0]].strategy), "exchange": args.exchange,
            "capital_asignado": args.capital}
    notifier = make_notifier(args, state, cfg)
    run_portfolio(engines, args.interval, args.poll, state, meta=meta, resume=args.resume, notifier=notifier)


def main(argv=None):
    p = argparse.ArgumentParser(description="Trade bot EMA + RSI + ATR")
    p.add_argument("--config", help="archivo JSON de configuración (ver config.example.json)")
    p.add_argument("-v", "--verbose", action="store_true", help="registra cada operación")
    sub = p.add_subparsers(dest="cmd", required=True)

    def common(sp, symbol="BTCUSDT"):
        sp.add_argument("--symbol", default=symbol)
        sp.add_argument("--interval", help="1m, 5m, 15m, 1h, 4h, 1d… (por defecto el de la config o 1h)")
        sp.add_argument("--cash", type=float, default=10_000.0)

    b = sub.add_parser("backtest", help="prueba la estrategia con datos históricos")
    common(b)
    b.add_argument("--bars", type=int, default=2000)
    b.add_argument("--csv", help="CSV con columnas time,open,high,low,close,volume")
    b.add_argument("--synthetic", action="store_true", help="datos sintéticos (sin internet)")
    b.add_argument("--trades", action="store_true", help="lista las operaciones")
    b.add_argument("--plot", help="guarda la curva de capital en un PNG (requiere matplotlib)")

    pp = sub.add_parser("paper", help="opera en vivo con dinero simulado")
    common(pp)
    pp.add_argument("--symbols", nargs="+", help="varios símbolos: el capital se reparte a partes iguales")
    pp.add_argument("--poll", type=int, default=60, help="segundos entre consultas")
    pp.add_argument("--state", default="estado_bot.json", help="archivo donde se guarda el estado")
    pp.add_argument("--resume", action="store_true", help="reanuda desde el archivo de estado")
    pp.add_argument("--telegram", action="store_true", help="avisos y control desde Telegram")

    stt = sub.add_parser("status", help="resumen de la sesión de paper trading")
    stt.add_argument("--state", default="estado_bot.json")

    db = sub.add_parser("dashboard", help="panel web con el estado del bot")
    db.add_argument("--state", default="estado_bot.json",
                    help="archivo de estado (paper: estado_bot.json, real: estado_live.json, "
                         "testnet: estado_testnet.json, ensayo: estado_ensayo.json)")
    db.add_argument("--port", type=int, default=8050)
    db.add_argument("--host", default="127.0.0.1", help="0.0.0.0 para verlo desde otros equipos (sin contraseña)")
    db.add_argument("--no-browser", action="store_true", help="no abrir el navegador")
    db.add_argument("--control", action="store_true",
                    help="añade botones para pausar/reanudar/vender (con contraseña)")
    db.add_argument("--demo", action="store_true", help="datos de ejemplo: repite la estrategia sobre el pasado")
    db.add_argument("--demo-desde", default="2024-01-01")
    db.add_argument("--demo-hasta", default="2024-12-31")

    od = sub.add_parser("orden", help="envía una orden al bot en marcha")
    od.add_argument("accion", choices=["pausar", "reanudar", "cerrar", "cerrar_todo"])
    od.add_argument("simbolo", nargs="?", help="para 'cerrar': BTC, ETH…")
    od.add_argument("--state", default="estado_bot.json", help="archivo de estado del bot (p. ej. estado_live.json)")

    ts = sub.add_parser("telegram-setup", help="asistente para conectar Telegram (avisos y control)")
    ts.add_argument("--nuevo-chat", action="store_true", help="vuelve a detectar el chat (otro móvil o grupo)")

    vg = sub.add_parser("vigilante", help="avisa por Telegram si el bot deja de dar señales")
    vg.add_argument("--state", default="estado_bot.json")
    vg.add_argument("--minutos", type=int, default=15, help="minutos sin actualizar antes de avisar")

    lv = sub.add_parser("live", help="opera la cartera con órdenes reales vía ccxt")
    common(lv)
    lv.add_argument("--symbols", nargs="+", help="por defecto, los de la config")
    lv.add_argument("--capital", type=float, help="USDT que puede usar el bot (se reparte entre las monedas)")
    lv.add_argument("--exchange", default="binance")
    lv.add_argument("--simulate", action="store_true", help="ensayo: exchange simulado con precios reales, sin claves")
    lv.add_argument("--sandbox", action="store_true", help="usa la testnet del exchange")
    lv.add_argument("--i-understand-the-risk", action="store_true", help="necesario para dinero real")
    lv.add_argument("--state", help="archivo de estado (por defecto según el modo)")
    lv.add_argument("--resume", action="store_true", help="continúa desde el archivo de estado")
    lv.add_argument("--fresh", action="store_true", help="empieza de cero aunque exista un estado")
    lv.add_argument("--check", action="store_true",
                    help="solo comprueba conexión, clave, permisos y órdenes de prueba; no opera")
    lv.add_argument("--poll", type=int, default=60)
    lv.add_argument("--telegram", action="store_true", help="avisos y control desde Telegram")

    args = p.parse_args(argv)
    level = logging.INFO if (args.verbose or args.cmd != "backtest") else logging.WARNING
    logging.basicConfig(level=level, format="%(asctime)s %(levelname)s %(message)s", datefmt="%H:%M:%S")
    cfg = load_config(args.config)
    if hasattr(args, "interval"):
        args.interval = args.interval or cfg.get("interval", "1h")
    {"backtest": cmd_backtest, "paper": cmd_paper, "live": cmd_live, "status": cmd_status,
     "dashboard": cmd_dashboard, "orden": cmd_orden, "telegram-setup": cmd_telegram_setup,
     "vigilante": cmd_vigilante}[args.cmd](args, cfg)


if __name__ == "__main__":
    main()
