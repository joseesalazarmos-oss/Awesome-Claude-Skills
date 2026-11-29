# Trade Bot

Bot de trading en Python para cripto (spot, solo compras), con **backtest**, **laboratorio de investigación**, **paper trading** de una cartera de varias monedas y **modo live** opcional mediante [ccxt](https://github.com/ccxt/ccxt).

> ⚠️ Software educativo, no asesoría financiera. Lee [`reports/INFORME.md`](reports/INFORME.md) y cumple su lista de control antes de arriesgar dinero real.

## Estrategia recomendada (`config.recommended.json`)

**Ensamble de canales Donchian en velas de 4 h** sobre 10 criptos (BTC, ETH, BNB, XRP, ADA, LINK, LTC, DOGE, SOL, AVAX), con el capital repartido a partes iguales.

- Cada longitud de canal (60, 120, 240 y 480 velas, es decir 10, 20, 40 y 80 días) "vota" comprar cuando el precio rompe su máximo, y deja de votar cuando pierde el mínimo de la mitad de velas.
- Compra cuando al menos 3 de los 4 votos son de compra, y vende cuando baja de ahí.
- El tamaño de cada posición se ajusta a la volatilidad (30 % anual objetivo), con stop a 3 ATR.
- **Freno de cartera:** si el capital total cae un 30 % desde su máximo, cierra todo y se detiene.

| Examen fuera de muestra (2024 → nov 2026) | Bot | Comprar y mantener las 10 | BTC |
|---|---|---|---|
| Retorno | **+35 %** | −18 % | +36 % |
| Caída máxima | **12 %** | 68 % | 53 % |

Se eligió entre 464 combinaciones usando solo datos anteriores a 2024. Después se sometió a pruebas de estrés: comisiones ×3, parámetros vecinos, bootstrap e incluir monedas que se hundieron (LUNA, FTT). Expectativa realista: un **8–11 % anual con caídas del 10–20 % y años planos** (2025: +4,8 %; 2026: −0,8 %). Todos los detalles están en el [informe](reports/INFORME.md).

## Uso

```bash
pip install -r requirements.txt

# 1) Practicar con dinero simulado (déjalo corriendo semanas; el estado se guarda en estado_bot.json)
python bot.py --config config.recommended.json paper
python bot.py --config config.recommended.json paper --resume   # reanudar tras reiniciar
python bot.py status                                            # cómo va la sesión

# 2) Investigar y validar
python research.py                                   # compara 464 combinaciones de 4 familias
python validate.py --config config.recommended.json  # pruebas de estrés de una configuración

# 3) Backtest rápido de un símbolo
python bot.py --config config.recommended.json backtest --symbol ETHUSDT --interval 4h --bars 5000 --trades

# 4) Modo live de la cartera de 10 monedas, en tres escalones
python bot.py --config config.recommended.json live --simulate --capital 1000   # ensayo: exchange simulado, precios reales, sin claves
pip install ccxt
export TRADEBOT_API_KEY=...  TRADEBOT_API_SECRET=...
python bot.py --config config.recommended.json live --sandbox --capital 1000    # testnet de Binance
python bot.py --config config.recommended.json live --capital 500 --i-understand-the-risk   # DINERO REAL
python bot.py --config config.recommended.json live --capital 500 --i-understand-the-risk --resume   # tras reiniciar
python bot.py status --state estado_live.json
```

### Cómo funciona el modo live

- **Una cuenta, diez subcuentas.** `--capital` es el máximo de USDT que puede usar el bot, y se reparte a partes iguales entre las monedas. Cada subcuenta lleva su propio libro (USDT y monedas compradas por el bot). **Nunca vende monedas que ya tuvieras** en la cuenta.
- **Reglas del exchange:** redondea las cantidades al paso de cada mercado, omite órdenes por debajo del mínimo (unos 5 USDT en Binance) y nunca gasta más USDT de los libres.
- **Comisiones reales:** anota la comisión en la moneda en que se cobra (BTC al comprar, USDT al vender, o BNB si lo tienes activado).
- **Fallos de red:** nunca reintenta una orden a ciegas. Si falla, comprueba el saldo para saber si se ejecutó y concilia el libro. Si falla una venta, la reintenta en cada consulta hasta completarla.
- **Estado y reanudación:** todo se guarda en `estado_live.json` (o `estado_testnet.json` / `estado_ensayo.json`). Si existe un estado, se niega a arrancar sin `--resume` o `--fresh`. Al reanudar, comprueba que el saldo cubre los libros.
- **Freno de cartera:** si el capital total del bot cae un 30 %, cierra todo y se detiene.
- **Datos de mercado:** las señales salen de los datos públicos de Binance (mainnet), también en la testnet, cuyas velas no son representativas.
- **Seguridad:** usa claves **sin permiso de retiro** y limitadas a tu IP. Para dinero real hace falta `--i-understand-the-risk`.
- **Capital mínimo razonable:** unos 500 USDT (50 por moneda). Con menos, muchas órdenes quedarían por debajo del mínimo del exchange.

## Panel de control

![Panel del bot](reports/panel.png)

```bash
python bot.py dashboard                              # paper (estado_bot.json) → http://127.0.0.1:8050
python bot.py dashboard --state estado_live.json     # dinero real (testnet: estado_testnet.json, ensayo: estado_ensayo.json)
python bot.py dashboard --demo                       # datos de ejemplo: la estrategia repetida sobre 2024
```

Ábrelo en otra terminal mientras el bot corre. Se actualiza cada 10 s y muestra:

- capital total y variación desde el inicio
- caída desde el máximo frente al freno de cartera
- cuánto está invertido y el resultado de las posiciones abiertas
- curva de capital
- cada moneda con su estado, stop y lo cerca que está de la señal de compra (votos del ensamble)
- últimas operaciones con su resultado

Avisa si el bot deja de actualizar, si hay una venta pendiente o si se ha detenido. Solo muestra datos: no puede enviar órdenes. Por defecto solo es accesible desde tu equipo (`127.0.0.1`). Con `--host 0.0.0.0` se ve desde la red local, pero **no tiene contraseña**.

## Estrategias disponibles

| `strategy.name` | Idea |
|---|---|
| `donchian_ens` | Ensamble de canales Donchian (la recomendada) |
| `donchian` | Ruptura del canal Donchian estilo "Turtle", con stop móvil opcional |
| `tsmom` | Momentum de serie temporal |
| `ema_cross` | Cruce de EMAs + RSI (la original; la que peor aguantó fuera de muestra) |

Todas admiten `stop_atr`, `take_profit_atr`, `trail_atr` y `trend_period`. El riesgo se configura con `sizing` (`risk` o `vol`), `target_vol`, `risk_per_trade`, `max_position_pct`, `max_drawdown` (por activo), `portfolio_max_drawdown` y `daily_loss_limit`.

## Estructura

```
bot.py                  CLI: backtest / paper / status / live (cartera) / dashboard
research.py             búsqueda de parámetros + walk-forward + deflated Sharpe
validate.py             pruebas de estrés de una configuración, como la ejecuta el bot
config.recommended.json configuración elegida
reports/                INFORME.md y resultados (CSV/JSON)
tradebot/indicators.py  EMA, RSI, ATR, ADX, Donchian, volatilidad
tradebot/strategy.py    estrategias
tradebot/risk.py        tamaño de posición y frenos
tradebot/broker.py      PaperBroker
tradebot/exchange.py    SleeveBroker: subcuentas en un exchange real vía ccxt
tradebot/fake_exchange.py exchange simulado con reglas de Binance (ensayo y pruebas)
tradebot/engine.py      motor común (backtest y vivo) + métricas
tradebot/live.py        bucle en vivo para varios símbolos, con guardado y reanudación del estado
tradebot/dashboard.py   panel web local (servidor + dashboard.html)
tradebot/stats.py       deflated Sharpe, PSR, bootstrap
tradebot/data.py        datos de Binance (con caché), CSV o sintéticos
tests/                  26 pruebas (pytest): ausencia de sesgo de futuro, paridad vivo/backtest/paper y fallos de red
```
