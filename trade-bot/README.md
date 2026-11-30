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

Avisa si el bot deja de actualizar, si está en pausa, si hay una venta pendiente o si se ha detenido. Por defecto solo muestra datos; con `--control` añade botones (ver abajo). Por defecto solo es accesible desde tu equipo (`127.0.0.1`). Con `--host 0.0.0.0` se ve desde la red local, pero **no tiene contraseña**.

## Conectar con Binance

Documentación oficial en la que se basa el bot:
- [portal para desarrolladores](https://developers.binance.com/en/docs/introduction)
- [catálogo de endpoints](https://developers.binance.com/en/docs/catalog)
- [API Spot en GitHub](https://github.com/binance/binance-spot-api-docs)

El bot usa [ccxt](https://github.com/ccxt/ccxt), que llama a esa misma API REST, y solo opera en **Spot** con órdenes a mercado.

**1. Crea la clave de API.** Binance recomienda Ed25519; las claves HMAC están en desuso.

```bash
openssl genpkey -algorithm ed25519 -out ~/binance_ed25519.pem && chmod 600 ~/binance_ed25519.pem
openssl pkey -in ~/binance_ed25519.pem -pubout          # copia esta clave PÚBLICA
```

En Binance → *API Management* → crear API, elige la opción de clave autogenerada (Ed25519) y pega la clave pública. La privada nunca sale de tu ordenador. Permisos:

| Permiso | Valor |
|---|---|
| Enable Reading | ✅ |
| Enable Spot & Margin Trading | ✅ |
| Enable Withdrawals | ❌ **nunca**: el bot se niega a operar si está activado |
| Restrict access to trusted IPs only | ✅ recomendado (la IP de tu ordenador o servidor) |
| Futuros, margen, opciones, transferencias | ❌ (el bot avisa si están activados) |

**2. Configura las credenciales** (solo variables de entorno; nunca en archivos del repositorio):

```bash
export TRADEBOT_API_KEY="la API Key que muestra Binance"
export TRADEBOT_API_PRIVATE_KEY_FILE=~/binance_ed25519.pem
# con una clave HMAC antigua, en su lugar: export TRADEBOT_API_SECRET=...
```

**3. Comprueba la conexión sin operar:**

```bash
python bot.py --config config.recommended.json live --check --capital 500            # cuenta real
python bot.py --config config.recommended.json live --check --sandbox                 # testnet
```

La comprobación revisa:
- la conexión y la diferencia de reloj;
- el saldo disponible;
- los permisos de la clave (`GET /sapi/v1/account/apiRestrictions`);
- una **orden de prueba** por cada moneda con `POST /api/v3/order/test`: Binance la valida (firma, permisos y filtros) pero **no la ejecuta**.

Estas mismas comprobaciones se repiten automáticamente cada vez que arranca el modo `live`.

**Cómo se ajusta el bot a la documentación oficial:**

- **Datos de mercado:** salen de `data-api.binance.vision`, el dominio público que no requiere clave.
- **Órdenes con id propio:** cada orden lleva un `newClientOrderId` (`tb-…`). Si Binance no responde a tiempo (error `-1007`, "estado desconocido") o se corta la red, el bot **consulta la orden por ese id** antes de reintentar, como pide la documentación, y nunca la duplica.
- **Límites de peticiones:** ante un `429` o `418` espera lo que indique `Retry-After`. Insistir puede acabar en un bloqueo de la IP de 2 minutos a 3 días. El bot usa muy poco peso: unas 40 de 6000 unidades por minuto.
- **Reloj:** se compensa la diferencia horaria y se usa `recvWindow=5000`, así que no debería aparecer el error `-1021`.
- **Reglas de cada mercado:** respeta el tamaño mínimo y el paso de cantidad (`LOT_SIZE`) y el importe mínimo (`NOTIONAL`).
- **Errores en español:** los códigos de Binance (`-2015`, `-1022`, `-2010`, `-1013`…) se traducen a una explicación clara, que también llega por Telegram.
- **Solo Spot:** no consulta margen ni futuros, así que la clave no necesita esos permisos.

**Testnet:** se activa con `--sandbox` (`testnet.binance.vision`). Tiene sus propias claves, que se crean en la web de la testnet, y saldo ficticio. Sus velas no se parecen al mercado real, así que las señales se calculan con los datos públicos de Binance.

**Binance.US:** es otra plataforma, con su propia cuenta, claves y [documentación](https://support.binance.us/en/articles/9843443-binance-us-launches-new-api-documentation-portal-for-traders-and-developers). Usa `--exchange binanceus`. Las señales se siguen calculando con los datos de Binance global, que pueden diferir algo de sus precios. Si Binance responde *"restricted location"*, es que no da servicio desde tu país.

## Control desde el móvil

Hay tres vías, y todas usan el mismo buzón de órdenes del bot. **Solo existen cuatro órdenes, y ninguna puede comprar, retirar fondos ni cambiar la configuración:**

| Orden | Qué hace |
|---|---|
| pausar | no abre posiciones nuevas; los stops y las ventas siguen funcionando |
| reanudar | vuelve a operar con las señales |
| cerrar BTC | vende ya esa moneda a USDT |
| cerrar_todo | vende todas las monedas a USDT y pausa el bot |

El bot ejecuta las órdenes en unos 3 segundos. La pausa se mantiene aunque reinicies el bot.

### 1. Telegram (recomendado: avisos y control desde cualquier sitio, sin abrir puertos)

**Configuración (una vez, ~2 minutos):**

1. En Telegram, busca **@BotFather**, envíale `/newbot` y elige nombre y usuario. Te dará un token.
2. Ejecuta el asistente:
   ```bash
   python bot.py telegram-setup
   ```
   El asistente:
   - te pide el token (no se muestra al escribirlo) y lo valida;
   - te pide abrir tu bot y pulsar **Iniciar**, y así detecta tu chat;
   - guarda las credenciales en `.telegram.env` (solo legible por tu usuario y excluido de git);
   - te envía un mensaje de prueba con ejemplos de cada aviso.
3. Arranca el bot con `--telegram`:
   ```bash
   python bot.py --config config.recommended.json paper --telegram
   python bot.py --config config.recommended.json live --capital 500 --i-understand-the-risk --telegram
   python bot.py vigilante --state estado_bot.json     # opcional, en otra terminal: avisa si el bot se cae
   ```

**Avisos** (sección `"notificaciones"` de la configuración):

| Aviso | Por defecto | Ejemplo |
|---|---|---|
| Compras y ventas, con importe, stop y resultado | sí | 🔴 Venta ETH · stop-loss · ❌ Resultado −12,40 USDT (−3,1 %) en 2 días |
| Alertas de caída desde el máximo | 10 % y 20 % | 📉 Caída del 10,4 % desde el máximo… el freno vende todo al 30 % |
| Resumen diario | 21:00 | 📊 Capital, variación del día y desde el inicio, posiciones, operaciones |
| Errores del bot (sin repetir el mismo en 30 min) | sí | ⚠️ BTCUSDT: 5 consultas seguidas sin datos de mercado… |
| Moneda a 1 voto de la señal de compra | no | 👀 SOL está a 1 voto de la señal de compra (2/4) |
| Frenos, ventas fallidas, arranque, parada y caídas del bot | siempre | 🚨 FRENO DE CARTERA… · 💥 El bot se ha caído… |
| Vigilante (proceso aparte) | al usarlo | ⏰ El bot no da señales desde hace 15 min… |

`"zona_horaria"` acepta, por ejemplo, `"America/Mexico_City"` o `"Europe/Madrid"`. Si la dejas en `null`, usa la hora del ordenador.

**En el chat** aparece un teclado con:
- 📊 Estado y 🪙 Monedas
- ⏸ Pausar y ▶️ Reanudar
- 🔕 Silenciar 2 h (los avisos urgentes siguen llegando) y 🔔 Avisos
- 🛑 Vender todo

También se puede escribir `/cerrar BTC` o `/silenciar 8`.

**Seguridad:**
- Solo obedece a tu chat.
- Vender pide confirmación con un botón que caduca a los 60 s.
- El token nunca aparece en los registros ni en los mensajes de error.

### 2. Panel web con botones (misma wifi, o desde cualquier sitio con Tailscale)

```bash
export TRADEBOT_PANEL_PASSWORD="una-contraseña-larga"
python bot.py dashboard --control --host 0.0.0.0 --state estado_live.json
# muestra la dirección para el móvil, p. ej. http://192.168.1.20:8050
```

El panel añade un botón para pausar o reanudar, otro de "Vender todo" y un "Vender" en cada moneda con posición. Todo pide confirmación, y la contraseña se pide una vez por sesión. Desde el navegador del móvil, "Añadir a pantalla de inicio" lo deja como una app.

Seguridad:
- Bloquea durante 10 minutos tras 5 contraseñas incorrectas.
- Rechaza peticiones de otras webs (CSRF).
- La conexión es HTTP sin cifrar: úsalo en la wifi de casa o con [Tailscale](https://tailscale.com) (VPN gratuita) para verlo fuera. **Nunca abras el puerto en el router.**

### 3. Terminal (por SSH, por ejemplo con Termius)

```bash
python bot.py orden pausar --state estado_live.json
python bot.py orden cerrar BTC --state estado_live.json
python bot.py status --state estado_live.json
```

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
bot.py                  CLI: backtest / paper / status / live (cartera) / dashboard / orden / telegram-setup / vigilante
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
tradebot/dashboard.py   panel web (servidor + dashboard.html), con controles opcionales
tradebot/control.py     buzón de órdenes manuales (pausar / reanudar / vender)
tradebot/telegram.py    control por Telegram, asistente de configuración y vigilante
tradebot/notify.py      notificaciones (operaciones, caídas, resumen diario, errores)
tradebot/stats.py       deflated Sharpe, PSR, bootstrap
tradebot/data.py        datos de Binance (con caché), CSV o sintéticos
tests/                  59 pruebas (pytest): ausencia de sesgo de futuro, paridad vivo/backtest/paper y fallos de red
```
