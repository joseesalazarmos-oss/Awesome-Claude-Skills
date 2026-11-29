# Trade Bot (EMA + RSI + ATR)

Bot de trading en Python para cripto (spot, solo largos), con **backtest**, **paper trading** (dinero simulado) y **modo live** opcional mediante [ccxt](https://github.com/ccxt/ccxt).

> ⚠️ **Aviso:** esto es software educativo. No es asesoría financiera. La estrategia incluida **perdió dinero** en los backtests recientes con BTC y ETH (ver abajo). Pruébala y ajústala en paper antes de arriesgar un solo euro o dólar real.

## Estrategia

| Regla | Detalle |
|---|---|
| Entrada | La EMA 12 cruza por encima de la EMA 26 **y** el RSI(14) < 70 |
| Salida | La EMA 12 cruza por debajo de la EMA 26 |
| Stop-loss | Entrada − 2 × ATR(14) |
| Take-profit | Entrada + 4 × ATR(14) |

Sin mirar al futuro: la señal se calcula al cierre de la vela y se ejecuta en la apertura de la siguiente. Los stops se comprueban dentro de cada vela (primero el stop, por prudencia).

## Gestión de riesgo

- **1 % del capital** arriesgado por operación (el tamaño de la posición se calcula según la distancia al stop).
- Tope del **95 %** del capital en una sola posición.
- **Freno de emergencia:** el bot cierra todo y se detiene si el capital cae un **20 %** desde su máximo.
- **Límite diario:** no abre operaciones nuevas tras perder un **5 %** en el día.
- El backtest incluye **0,1 % de comisión** por lado y **0,05 % de deslizamiento**.

Todo se ajusta en `config.example.json` (cópialo como `config.json`).

## Uso

```bash
pip install -r requirements.txt

# Backtest con datos públicos de Binance (no necesita claves)
python bot.py backtest --symbol BTCUSDT --interval 1h --bars 3000
python bot.py --config config.json backtest --symbol ETHUSDT --interval 4h --trades
python bot.py backtest --csv mis_datos.csv          # columnas: time,open,high,low,close,volume
python bot.py backtest --synthetic                  # sin internet

# Paper trading en vivo (dinero simulado; el estado se guarda en estado_bot.json)
python bot.py paper --symbol BTCUSDT --interval 15m

# Órdenes reales: primero en la testnet del exchange
pip install ccxt
export TRADEBOT_API_KEY=...  TRADEBOT_API_SECRET=...
python bot.py live --exchange binance --symbol BTC/USDT --interval 1h --sandbox
```

Para operar con dinero real hace falta quitar `--sandbox` **y** añadir `--i-understand-the-risk`. Las claves se leen solo de variables de entorno; nunca las guardes en archivos del repositorio. Crea claves **sin permiso de retiro**.

Nota: los datos se descargan de `data-api.binance.vision` (endpoint público de datos de mercado). En el modo live, las órdenes van al exchange que elijas con ccxt.

## Resultados de referencia (29-11-2026)

| Mercado | Periodo | Bot | Comprar y mantener | Máx. drawdown | Operaciones |
|---|---|---|---|---|---|
| BTCUSDT 1h | jul–nov 2026 | **−13,5 %** | −6,7 % | 15,3 % | 55 |
| ETHUSDT 4h | dic 2025–nov 2026 | **−6,3 %** | −44,0 % | 9,7 % | 33 |

En ETH el bot perdió mucho menos que comprar y mantener durante una caída fuerte, pero en ninguno de los dos casos ganó dinero. Ideas para mejorar: filtro de tendencia en un marco temporal mayor (p. ej. EMA 200), menos operaciones en mercados laterales (ADX), y optimizar parámetros validándolos fuera de muestra para no sobreajustarlos.

## Estructura

```
bot.py                 CLI (backtest / paper / live)
tradebot/indicators.py EMA, RSI, ATR
tradebot/strategy.py   señales y niveles de salida
tradebot/risk.py       tamaño de posición y frenos
tradebot/broker.py     PaperBroker y CcxtBroker
tradebot/engine.py     motor común + backtest + métricas
tradebot/live.py       bucle en vivo
tradebot/data.py       datos de Binance, CSV o sintéticos
tests/                 pruebas (pytest)
```

Para cambiar de estrategia, crea una clase con `prepare(df)` (que añada las columnas `signal` y `atr`), `exits(precio, atr)` y `warmup`, y pásala al `Engine`.
