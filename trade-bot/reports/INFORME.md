# Informe de investigación de la estrategia (29-11-2026)

## Resumen

| | Bot (config recomendada) | Comprar y mantener las 10 criptos | Comprar y mantener BTC |
|---|---|---|---|
| **Examen fuera de muestra** (ene 2024 → nov 2026) | **+35,1 %** | −18,1 % | +35,8 % |
| Caída máxima en ese periodo | **12,1 %** | 67,7 % | 53,0 % |
| Sharpe | **0,88** | 0,19 | 0,46 |

- **Estrategia:** ensamble de canales Donchian en velas de 4 h sobre 10 criptos, con capital repartido a partes iguales. Tamaño de cada posición según su volatilidad (30 % anual objetivo) y stop a 3 ATR.
- **Lo bueno:** en un periodo que nunca se usó para elegirla, ganó lo mismo que BTC, con menos de una cuarta parte de su caída máxima. Mientras tanto, la cartera de altcoins perdió un 18 %.
- **Lo malo:** casi toda la ganancia llegó en 2024 (+29,9 %). En 2025 ganó un 4,8 % y en 2026 va en −0,8 %. Las estrategias de tendencia pasan largas rachas planas y ganan en las tendencias grandes.
- **Expectativa realista:** un 8–11 % anual, con caídas del 10–20 % y años planos. No es una máquina de hacer dinero. Es una forma de estar en cripto con mucho menos riesgo que comprar y mantener.

## Qué se investigó

Busqué evidencia publicada y la apliqué:

- Zarattini, Pagani y Barbon (2025), *Catching Crypto Trends*. Los ensambles de canales Donchian con varias longitudes y el tamaño de posición por volatilidad superan a comprar y mantener en cripto. Advierte de que los costes de ejecución pesan mucho. ([SSRN/RePEc](https://ideas.repec.org/p/chf/rpseri/rp2580.html))
- Rozario et al. (2020), *A Decade of Evidence of Trend Following Investing in Cryptocurrencies*. Los parámetros "óptimos" son inestables de un año a otro: no hay que fiarse del mejor resultado de un mapa de calor. ([arXiv](https://arxiv.org/abs/2009.12155v1))
- Un estudio de 2026 con cruces de EMAs intradía en BTC y walk-forward: gana en entrenamiento, pero en prueba queda igual que comprar y mantener, aunque con menos caída. ([arXiv](https://arxiv.org/abs/2602.10785v1)) Coincide con lo que le pasó a la estrategia original del bot (velas de 1 h, −13,5 %).
- Bailey y López de Prado, *Deflated Sharpe Ratio*: el mejor Sharpe de muchas pruebas está inflado por la suerte, y hay que descontarlo. ([explicación](https://dev.to/rulyfi/we-ran-100-million-bitcoin-backtests-only-3130-beat-the-luck-bar-3ma2))
- Un protocolo de 2026 recomienda walk-forward, estabilidad de parámetros y simulación realista de la ejecución, no "el mejor backtest". ([arXiv](https://arxiv.org/pdf/2603.09219))

Conclusión práctica: velas diarias o de 4 h (no de 1 h), seguir tendencias, cartera diversificada, tamaño por volatilidad, comisiones incluidas y validación fuera de muestra.

## Protocolo de pruebas (`research.py`, `validate.py`)

1. **Datos:** Binance spot, 2017 → nov 2026, velas diarias y de 4 h, 12 criptos. Incluí **LUNA y FTT**, que se hundieron y dejaron de cotizar, para no probar solo con supervivientes. Sus series se cortan en el colapso.
2. **464 combinaciones** de 4 familias: cruce de EMAs (la original), Donchian, ensamble Donchian y momentum de serie temporal.
3. Cada combinación se evaluó **como cartera** de las 12 criptos. Unos parámetros que solo funcionan en BTC no valen.
4. **Selección solo con datos anteriores a 2024.** De 2024 en adelante es el examen final, que no se tocó para elegir.
5. **Walk-forward:** cada año se reoptimiza con los 3 anteriores y se opera el siguiente.
6. **Pruebas de estrés:** comisiones ×2 y ×3, parámetros vecinos, otro marco temporal y bootstrap.
7. Simulación realista: comisión del 0,1 % por lado y deslizamiento del 0,05 %. Las señales se ejecutan en la vela siguiente y los stops dentro de la vela; si el precio abre por debajo del stop, se vende a ese precio de apertura.

### Resultado por familia (mejor combinación elegida con datos < 2024, velas de 4 h)

| Familia | Sharpe in-sample | Sharpe examen | % de combinaciones positivas en el examen |
|---|---|---|---|
| Cruce de EMAs (original) | 1,51 | 0,18 | 62 % |
| Donchian | 1,82 | 0,54 | 100 % |
| **Ensamble Donchian** | 1,56 | **0,73** | **100 %** |
| Momentum (TSMOM) | 1,76 | 0,50 | 89 % |

Todas las familias pierden más de la mitad de su Sharpe al pasar al examen: es el sobreajuste que hay que esperar siempre. El ensamble Donchian fue el que mejor aguantó, y **todas** sus variantes siguieron siendo positivas.

## Pruebas de estrés de la configuración recomendada

| Prueba | Sharpe examen | Retorno examen | Caída máx. |
|---|---|---|---|
| **Base** | **0,88** | **+35 %** | **12 %** |
| Comisiones ×2 | 0,81 | +32 % | 13 % |
| Comisiones ×3 | 0,75 | +29 % | 14 % |
| Volatilidad objetivo 50 % (más riesgo) | 0,80 | +46 % | 18 % |
| Canales ×0,75 | 0,37 | +12 % | 18 % |
| Canales ×1,5 | 0,42 | +14 % | 21 % |
| Umbral 0,5 en vez de 0,75 | 0,42 | +19 % | 19 % |
| Velas diarias | 0,67 | +33 % | 20 % |
| Solo BTC y ETH | 0,71 | +39 % | 24 % |

**Lectura honesta:** aguanta bien unas comisiones más altas, y todas las variantes ganan dinero. Pero los parámetros exactos tuvieron algo de suerte en el examen: sus vecinos rinden más o menos la mitad. Cuenta con un **Sharpe de 0,4 a 0,9**, no con el 0,88.

### Estadística

- **Deflated Sharpe in-sample: 0,71** (lo convencional es ≥ 0,95). Teniendo en cuenta las 464 pruebas, la evidencia **no es concluyente** en sentido estricto.
- **Probabilistic Sharpe en el examen: 0,94**, es decir, un 94 % de probabilidad de que el Sharpe real sea mayor que 0.
- **Operaciones** (historia completa): 418 en total, con un 33 % de aciertos. La ganancia media es de 472 $ y la pérdida media de 80 $ (profit factor 2,9). Pierde a menudo y poco, y gana pocas veces pero mucho: esto es lo normal en seguimiento de tendencia.
- **Bootstrap de 1 año** con los retornos del examen:

| Mediana | 5 % peor | 5 % mejor | Probabilidad de perder en un año | Caída máxima mediana | Caída máxima en el 5 % peor |
|---|---|---|---|---|---|
| +8,7 % | −11,5 % | +49 % | 29 % | 9 % | 17 % |

### Historia completa (2017–2026; optimista, porque incluye el periodo de selección)

| 2017* | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|---|
| +6,9 % | −0,8 % | +8,7 % | +23,3 % | +102 % | −5,7 % | +47,6 % | +34,6 % | −2,4 % | −0,5 % |

\* desde agosto. En 2018 y 2022, años en que el mercado cayó un 65–85 %, el bot perdió menos de un 6 %.

## Error encontrado y corregido durante la validación

El freno de emergencia original (drawdown ≥ X %) se aplicaba **a cada moneda por separado**. Cada cripto por separado cae más del 35 % tarde o temprano, así que en la historia completa los 10 frenos se dispararon y el bot habría quedado **parado para siempre**. Ahora hay un **freno de cartera** (`portfolio_max_drawdown`, 30 %) que mira el capital total. Nunca se habría disparado en 9 años: es una alarma de "la estrategia se ha roto", no un estorbo diario.

## Lista de control antes de usar dinero real

1. **Paper trading entre 8 y 12 semanas:**
   ```bash
   python bot.py --config config.recommended.json paper           # dejarlo corriendo (servidor, Raspberry, VPS)
   python bot.py --config config.recommended.json paper --resume  # tras un reinicio
   python bot.py status                                           # ver cómo va
   ```
   Ojo: ahora mismo (29-11-2026) **ninguna de las 10 monedas está en tendencia alcista**, así que el bot está en efectivo y puede pasar semanas sin operar. Eso es lo correcto. Las semanas de paper comprueban que la mecánica funciona, no que sea rentable.
2. **Comprobar la paridad:** las operaciones en paper deben coincidir con las del backtest del mismo periodo. Hay una prueba automática que lo verifica con datos sintéticos.
3. **Ensayo y testnet:** primero `bot.py live --simulate --capital 1000` (mismo código que en real, con un exchange simulado). Después `bot.py live --sandbox` con claves de la testnet de Binance, durante 2 semanas. Sirve para comprobar órdenes reales, tamaños mínimos (unos 5 USDT por orden) y precisión decimal.
4. **Dinero real, poco:** solo una cantidad que puedas perder por completo. Usa claves de API **sin permiso de retiro** y limitadas a tu IP.
5. **Reglas para parar:**
   - Automático: el freno de cartera al 30 %.
   - Manual: revisar si la caída supera el 20 % (peor que el 5 % peor del bootstrap) o si pasan 12 meses sin nuevo máximo de capital.
   - No reoptimizar los parámetros por haber tenido una mala racha: eso es sobreajuste en vivo.

**Modo live de cartera:** `bot.py live` opera las 10 monedas con un saldo USDT compartido, repartido en subcuentas (ver el README). Se ha verificado con un exchange simulado con las reglas de Binance y con el analizador de órdenes de ccxt sobre respuestas con el formato real de la API. **No se ha probado contra la testnet ni contra Binance real**, porque el entorno de desarrollo no tiene acceso. Ese es precisamente el paso 3.

## Cómo reproducirlo

```bash
python research.py                                  # 464 combinaciones (≈2 min con 4 núcleos)
python validate.py --config config.recommended.json # estrés de la candidata (≈1 min)
```

Resultados completos: `research_summary.json`, `todas_las_combinaciones.csv`, `mejores_por_familia.csv`, `validacion.json` y `equity_recomendada.csv`.

> Esto no es asesoría financiera. Que una estrategia haya ido bien en el pasado no garantiza nada en el futuro. Los datos son de un solo exchange, y el universo se eligió con las monedas que hoy son grandes (sesgo de supervivencia, mitigado solo en parte con LUNA y FTT). Consulta la fiscalidad de tu país antes de operar.
