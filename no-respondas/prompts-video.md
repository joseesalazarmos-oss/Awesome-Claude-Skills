# NO RESPONDAS · Prompts plano por plano (estilo 3D animado tipo largometraje)

Flujo recomendado para cada plano:
1. **Imagen.** Genera el fotograma inicial con el *prompt de imagen*. Usa Midjourney, Flux, GPT Image o Imagen y adjunta siempre las **imágenes de referencia** de los personajes que salen.
2. **Video.** Anima ese fotograma con el *prompt de movimiento* en Kling, Veo, Runway, Hailuo o Sora (image-to-video).
3. **Edición.** Los textos en pantalla, como la nota de la nevera, el reloj y los títulos, se añaden al editar. Las IA de video escriben mal el texto.

Los prompts van en **inglés** porque así responden mejor casi todas las herramientas. Las notas están en español.

---

## 0. Bloques fijos (copiar y pegar)

### STYLE: añádelo al final de **todos** los prompts de imagen
```
3D animated feature film style, stylized cartoon characters with big expressive eyes and soft rounded shapes, subsurface skin shading, detailed hand-crafted textures, cinematic lighting, shallow depth of field, volumetric atmosphere, rich color grading, warm amber practical lights against cool blue moonlight, suspenseful family-friendly horror mood, vertical 9:16 composition, high detail, 4k render
```

### NEGATIVE: para las herramientas que lo admitan
```
photorealistic, live action, anime, 2D flat, gore, blood, text, letters, watermark, logo, extra fingers, deformed hands, distorted face, low quality, blurry
```

### Duración
La mayoría de las herramientas generan clips de **5 o 10 s**. Las duraciones de cada plano ya están ajustadas a las narraciones (ep1 52 s, ep2 49 s, ep3 48 s, ep4 55 s, ep5 59 s).

---

## 1. Hojas de personaje (genéralas primero y úsalas de referencia)

### MATEO, protagonista
```
Character turnaround sheet, front view, three-quarter view, side view and back view on a neutral light-gray background: Mateo, a 19-year-old Latin American young man, slim build, warm brown skin, messy wavy black hair, thick expressive eyebrows, big dark brown eyes, slight stubble, oversized faded mustard-yellow hoodie, dark blue jeans, worn white sneakers, small silver cross necklace, curious but nervous expression, plus a row of facial expressions: smirk, fear, crying, holding breath. [STYLE]
```

### ABUELA CHELA, solo en foto, recuerdo y cuaderno
```
Character sheet on neutral background: Abuela Chela, a small round elderly Latin American grandmother, kind wrinkled face, silver hair in a low bun, round gold-rimmed glasses, flowered cotton dress, knitted beige shawl, warm gentle smile, holding a small worn notebook. [STYLE]
```

### DOÑA ROSA, vecina
```
Character sheet on neutral background: Doña Rosa, a tall thin elderly Afro-Latina woman in her seventies, deep brown skin, white headscarf, long black dress, wooden rosary wrapped around her hand, serious knowing eyes, slightly hunched posture. [STYLE]
```

### EL SILBADOR, nunca se ve entero ni iluminado de frente
```
Creature concept sheet on dark background: El Silbador, an extremely tall thin humanoid silhouette about three meters tall, wide-brimmed worn straw sombrero, long dark ragged poncho, impossibly long thin arms and fingers, no visible face, only deep shadow under the hat brim, rim-lit by cold moonlight, eerie but not gory. [STYLE]
```

### LA CASA, escenario
```
Environment concept art: a small rural house in the Latin American plains (llanos), whitewashed adobe walls with peeling paint, rusty corrugated tin roof, faded blue wooden door, front porch with a hammock, dirt patio with a large mango tree, wooden fence, wild grass fields stretching to dark distant hills, shown in daytime and at night under a full moon. [STYLE]
```

---

## EPISODIO 1: "3:12" (≈52 s)

| # | Dur. | Narración que cubre |
|---|---|---|
| 1.1 | 4 s | "Si de noche oyes un silbido… no respondas." |
| 1.2 | 8 s | "Así decía la nota… hasta que la vendieran." |
| 1.3 | 6 s | "Abajo había otra línea… está cerca." |
| 1.4 | 8 s | "Me dio risa… tres y doce." |
| 1.5 | 8 s | "Y entonces lo oí… allá en el monte." |
| 1.6 | 6 s | "Y yo, como un idiota… le silbé de vuelta." |
| 1.7 | 7 s | "Se calló todo… más cerca todavía." |
| 1.8 | 5 s | "El último… ¿Tú le habrías respondido?" |

**1.1**
- Imagen: `Extreme close-up of a smartphone screen glowing in total darkness on a wooden nightstand, the light faintly illuminating a sleeping young man's face in the background, dust particles in the air. [STYLE]`
- Movimiento: `Slow push-in toward the phone screen, the light flickers slightly, dust drifts, the young man stays still.`
- Edición: en la pantalla del celular, **3:12**. Texto: *"Si oyes esto de noche… no respondas."*

**1.2**
- Imagen: `Daytime wide shot, Mateo [ref] walking up a dirt path toward the small rural house [ref] with a backpack over one shoulder, mango tree swaying, golden afternoon light, long shadows, slightly melancholic mood. [STYLE]`
- Movimiento: `Handheld-style tracking shot following Mateo from behind as he approaches the blue door and pushes it open; leaves move in the breeze.`

**1.3**
- Imagen: `Close-up of an old cream-colored refrigerator door covered in colorful fruit magnets and faded family photos, a handwritten note on yellowed paper held by a magnet in the center, a framed photo of a smiling grandmother [ref Abuela Chela] taped beside it, warm kitchen light. [STYLE]`
- Movimiento: `Slow dolly-in to the paper note, a tiny breeze lifts the corner of the paper.`
- Edición: superpón la nota con letra temblorosa: *"Si de noche oyes un silbido, no respondas. Si suena lejos, está cerca."*

**1.4**
- Imagen: `Night, Mateo [ref] lying in a small bed under a thin blanket, smirking with amusement while looking at his phone, its light on his face, a mosquito net, moonlight through a thin curtain, cool blue shadows. [STYLE]`
- Movimiento: `Mateo chuckles, rolls his eyes and puts the phone on his chest; he closes his eyes, then opens them suddenly as if he heard something.`

**1.5**
- Imagen: `Exterior night wide shot of the vast dark plains under a full moon, the tiny house lit by one window in the lower part of frame, far away at the tree line a barely visible tall thin silhouette with a sombrero [ref El Silbador], low fog. [STYLE]`
- Movimiento: `Very slow push-in toward the distant tree line, fog drifts, grass waves, the silhouette does not move.`
- Sonido: silbido lejano de 7 notas.

**1.6**
- Imagen: `Medium close-up of Mateo [ref] sitting up in bed, cocky half-smile, lips pursed to whistle, moonlit room. [STYLE]`
- Movimiento: `Mateo whistles playfully toward the window, then stops and smiles to himself.`

**1.7**
- Imagen: `Interior shot of a bedroom window with a thin white curtain glowing in moonlight, crickets on the windowsill, Mateo's silhouette blurred in the foreground. [STYLE]`
- Movimiento: `Static camera; the crickets suddenly stop and hop away; the curtain moves slightly as if wind came closer; Mateo's blurred figure stiffens.`

**1.8**
- Imagen: `Close-up of the thin curtain backlit by moonlight, the shadow of a very tall figure wearing a wide-brimmed sombrero projected on the fabric, filling the frame. [STYLE]`
- Movimiento: `The shadow slowly tilts its head; slight camera shake; quick fade to black.`
- Edición: *"¿Tú le habrías respondido?"* · Continuará.

---

## EPISODIO 2: "Pasos en el techo" (≈49 s)

| # | Dur. | Narración que cubre |
|---|---|---|
| 2.1 | 5 s | "Tres noches seguidas… tres y doce." |
| 2.2 | 9 s | "Pasos en el techo… para que no lo oyeran." |
| 2.3 | 6 s | "Daban la vuelta a la casa… por dónde entrar." |
| 2.4 | 8 s | "Al otro día le conté a doña Rosa… una cosa:" |
| 2.5 | 4 s | "¿Le respondiste?" |
| 2.6 | 9 s | "Esa noche alguien se limpió los pies… Yo no abrí." |
| 2.7 | 8 s | "Pero en la mañana… Apuntando hacia mí." |

**2.1**
- Imagen: `Low-angle interior view of a rusty corrugated tin roof from inside the dark bedroom, thin beams of moonlight through nail holes, Mateo [ref] in bed in the lower corner staring up, wide eyes. [STYLE]`
- Movimiento: `The tin roof dents downward subtly in sequence as if heavy footsteps walk across it; dust falls with each step.`

**2.2**
- Imagen: `Close-up of Mateo's [ref] face lit only by a flashlight he holds pointed upward, sweat on his forehead, eyes following something on the ceiling. [STYLE]`
- Movimiento: `Mateo slowly moves the flashlight across the ceiling following invisible footsteps; dust falls into the beam.`

**2.3**
- Imagen: `Top-down aerial night shot of the small house with its tin roof under moonlight, the mango tree beside it, nothing visible on the roof but faint footprint dents in the dew. [STYLE]`
- Movimiento: `Slow overhead rotation as dew footprints appear one by one, circling the roof room by room.`

**2.4**
- Imagen: `Daytime, a wooden fence between two patios, Mateo [ref] tired with dark circles talking, Doña Rosa [ref] on the other side holding her rosary, chickens around, harsh midday sun. [STYLE]`
- Movimiento: `Mateo gestures nervously; Doña Rosa's smile fades; she grips her rosary tighter.`

**2.5**
- Imagen: `Close-up of Doña Rosa [ref], serious piercing eyes looking directly at camera, rosary pressed against her chest, shadow of the mango tree across her face. [STYLE]`
- Movimiento: `Slow push-in to her eyes as she asks a quiet question; leaves rustle; no smile.`

**2.6**
- Imagen: `Night, interior view of the faded blue front door from inside, a thin line of moonlight under it, a woven doormat visible through the gap, Mateo [ref] frozen in the foreground with his back to camera. [STYLE]`
- Movimiento: `Under the door, shadows of feet slowly move back and forth as if wiping on the doormat; Mateo steps backward silently.`

**2.7**
- Imagen: `Morning light, close-up of a wooden bedroom floor beside a bed, one bare muddy footprint, unnaturally long and narrow, pointing toward the bed, Mateo's sneakers next to it for scale. [STYLE]`
- Movimiento: `Slow tilt up from the footprint to Mateo's [ref] horrified face sitting on the bed.`
- Edición: Continuará: *Ábreme, mijo*.

---

## EPISODIO 3: "Ábreme, mijo" (≈48 s)

| # | Dur. | Narración que cubre |
|---|---|---|
| 3.1 | 5 s | "Mateo… ábreme, mijo." |
| 3.2 | 7 s | "Era la voz de mi abuela… tres de la mañana." |
| 3.3 | 6 s | "Afuera cantaban pájaros…" |
| 3.4 | 9 s | "Saqué el celular… solo se oían grillos." |
| 3.5 | 9 s | "Entonces me dijo… ya no tengas miedo." |
| 3.6 | 6 s | "Me puse a llorar…" |
| 3.7 | 6 s | "Por la ranura… Ábreme." |

**3.1**
- Imagen: `Night, interior wide shot of the back door to the patio, old wooden door with a metal latch, a warm lamp glowing inside, cold moonlight leaking through the cracks. [STYLE]`
- Movimiento: `Very slow push-in to the latch; the door creaks faintly as if someone leaned on it from outside.`

**3.2**
- Imagen: `Medium shot of Mateo [ref] pressed against the inside of the door, ear against the wood, eyes wide and teary, a framed photo of Abuela Chela [ref] on the wall behind him. [STYLE]`
- Movimiento: `Mateo holds his breath; his eyes move to the grandmother's photo; slight focus pull to the photo.`

**3.3**
- Imagen: `Exterior night shot of the mango tree in the patio, small dark birds perched in odd stiff positions on the branches, full moon behind, fog on the ground. [STYLE]`
- Movimiento: `Birds tilt their heads in unison toward the house; branches sway; camera slowly drifts.`

**3.4**
- Imagen: `Over-the-shoulder shot of Mateo [ref] holding a smartphone recording the closed door, the phone screen showing a camera view of the door with an audio waveform that is flat. [STYLE]`
- Movimiento: `Mateo's hand trembles; he turns the phone to check the screen; the waveform stays flat.`

**3.5**
- Imagen: `Close-up of Mateo [ref] sliding down to sit against the door, tears in his eyes, a warm faint glow seeping through the crack beside his face like a memory, soft flashback tint. [STYLE]`
- Movimiento: `Brief soft dissolve of Abuela Chela [ref] smiling and stroking a child's hair, then back to Mateo crying silently.`

**3.6**
- Imagen: `Extreme close-up of Mateo's [ref] hand covering his own mouth, tears rolling down, his eyes looking down toward the floor. [STYLE]`
- Movimiento: `His shoulders shake; his eyes slowly widen as he notices something at the bottom of the door.`

**3.7**
- Imagen: `Floor-level shot of the gap under the wooden door, moonlight outside, the shadows of two extremely long thin feet standing right outside. [STYLE]`
- Movimiento: `The shadows of the feet shift closer; long finger shadows slide under the door gap; cut to black.`
- Edición: Continuará: *La séptima noche*.

---

## EPISODIO 4: "La séptima noche" (≈55 s)

| # | Dur. | Narración que cubre |
|---|---|---|
| 4.1 | 5 s | "No me podía mover." |
| 4.2 | 10 s | "Tenía los ojos abiertos… me estaba mirando." |
| 4.3 | 7 s | "Luego sentí que la sábana… de los pies." |
| 4.4 | 4 s | "Cuando por fin pude gritar…" |
| 4.5 | 9 s | "En la mañana revolví los cajones… rayitas." |
| 4.6 | 10 s | "Le respondió Julián… la séptima noche." |
| 4.7 | 10 s | "En la última página… Hoy es la sexta." |

**4.1**
- Imagen: `Top-down overhead shot of Mateo [ref] lying rigid in bed, eyes wide open staring up, arms stiff at his sides, blue moonlight, deep shadows. [STYLE]`
- Movimiento: `Static overhead camera; only his eyes move frantically; his fingers twitch; slow subtle zoom out.`

**4.2**
- Imagen: `Point-of-view from the bed looking toward the bedroom doorway, a very tall silhouette with a wide sombrero [ref El Silbador] standing in the doorframe, head bending under the frame, face in total darkness, cold backlight from the hallway. [STYLE]`
- Movimiento: `The image breathes with a slight vignette pulse; the silhouette tilts its head very slowly; no other movement.`

**4.3**
- Imagen: `Close-up at the foot of the bed, the blanket over Mateo's feet, long thin shadowy fingers gripping the edge of the blanket. [STYLE]`
- Movimiento: `The blanket slides slowly down off the bed, pulled by the fingers; Mateo's foot jerks.`

**4.4**
- Imagen: `Medium shot of Mateo [ref] bolting upright in bed screaming, the doorway behind him now empty, lamp switched on, warm light flooding the room. [STYLE]`
- Movimiento: `Sudden jolt upward, he gasps, looks around the empty room, breathing hard.`

**4.5**
- Imagen: `Daytime, Mateo [ref] kneeling by an old wooden dresser with open drawers full of knitted cloth, crochet, rosaries and photos, pulling out a small worn leather notebook, dusty sunbeams through the window. [STYLE]`
- Movimiento: `He blows dust off the notebook and slowly opens it.`

**4.6**
- Imagen: `Close-up of old notebook pages filled with handwritten dates, names and groups of tally marks, small sketches of a sombrero in the margins, yellowed paper. [STYLE]`
- Movimiento: `Pages turn slowly by themselves in a breeze, revealing more tally marks.`
- Edición: superpón *"Le respondió Julián. Entró la séptima noche."* y *"Le respondió la hija de los Pérez…"*.

**4.7**
- Imagen: `Extreme close-up of the last notebook page with fresh ink still glossy, six tally marks, Mateo's trembling finger touching them. [STYLE]`
- Movimiento: `His finger counts the marks one by one; the light dims; slow push-in to the sixth mark.`
- Edición: *"Hoy es la sexta."* · Final: *No respondas*.

---

## EPISODIO 5: "No respondas" (≈59 s)

| # | Dur. | Narración que cubre |
|---|---|---|
| 5.1 | 6 s | "Séptima noche." |
| 5.2 | 8 s | "Hice todo lo que decía el cuaderno… Pase lo que pase." |
| 5.3 | 5 s | "Me senté en la cama…" |
| 5.4 | 7 s | "Tres y doce… lo que eso significaba." |
| 5.5 | 6 s | "Luego sonó dentro de la casa… del clóset." |
| 5.6 | 9 s | "Y lo peor no fue el silbido… Respóndeme." |
| 5.7 | 8 s | "No sé cuántas horas aguanté… gallos de verdad." |
| 5.8 | 10 s | "En la nevera había una nota nueva… No respondas." |

**5.1**
- Imagen: `Night, close-up of a doorway threshold with a thick line of white salt poured across it, warm interior light, darkness outside. [STYLE]`
- Movimiento: `Slow lateral dolly along the salt line; a few grains tremble.`

**5.2**
- Imagen: `Wide shot of the small bedroom with every lamp and candle lit, a crucifix and the grandmother's photo [ref Abuela Chela] on the wall, the open notebook on the bed, Mateo [ref] lighting the last candle. [STYLE]`
- Movimiento: `Mateo lights the candle, looks around, sits down on the bed; candle flames flicker.`

**5.3**
- Imagen: `Medium close-up of Mateo [ref] sitting on the bed hugging his knees, one hand pressed firmly over his mouth, eyes darting. [STYLE]`
- Movimiento: `He rocks slightly; candles flicker; the camera slowly circles him.`

**5.4**
- Imagen: `Close-up of a smartphone on the bed beside Mateo's knee, its screen glowing, candle bokeh in the background. [STYLE]`
- Movimiento: `The screen lights up; all the candle flames bend toward the window at once.`
- Edición: en la pantalla, **3:12**.

**5.5**
- Imagen: `Shot of a wooden closet door slightly ajar in the corner of the bedroom, pitch-black gap inside, candle light not reaching it. [STYLE]`
- Movimiento: `Very slow push-in toward the dark gap; the closet door creaks open one more centimeter by itself.`

**5.6**
- Imagen: `Close-up of the dark closet gap with a faint pair of eyes reflecting the candle light, at Mateo's eye level, a silhouette shaped exactly like Mateo [ref] in the darkness. [STYLE]`
- Movimiento: `The shadowy figure in the closet mimics Mateo's posture with its hand over its mouth, then slowly lowers the hand.`
- Sonido: el silbido y *"Respóndeme"* con la voz de Mateo (puedes usar la narración en pitch normal).

**5.7**
- Imagen: `Dawn, golden sunlight streaming through the bedroom window, melted candles, Mateo [ref] still sitting with his hand over his mouth, exhausted, the closet now open and empty. [STYLE]`
- Movimiento: `Sunlight slowly sweeps across the room; Mateo lowers his hand and breathes out; a rooster silhouette outside the window.`

**5.8**
- Imagen: `Morning kitchen, the old refrigerator [same as shot 1.3] with a new fresh handwritten note beside the old one, Mateo [ref] standing in front of it holding a coffee cup, stunned, soft warm light. [STYLE]`
- Movimiento: `Slow push-in over Mateo's shoulder to the new note; then Mateo slowly turns his head and looks directly at the camera.`
- Edición: nota *"Bien hecho, mijo. Ahora te toca contarlo."* · cierre *"Si esta noche oyes un silbido… ya sabes."*

---

## Consejos para que se vea consistente

- **Semilla y referencias:** usa siempre las mismas hojas de personaje. En Midjourney son `--cref` (personaje) y `--sref` (estilo). En Kling, "Elements" o "Character reference". En Runway, "References".
- **Una sola paleta:** noche en azul frío con luces ámbar, día en dorado cálido. Si un plano sale distinto, corrígelo al hacer el color en la edición.
- **El Silbador** nunca va iluminado de frente ni se le ve la cara. Las IA tienden a "inventarle" una, así que añade al prompt `face completely hidden in darkness`.
- **Manos:** planos con manos cerca de cámara (3.6, 4.3, 4.7) pueden salir deformes. Genera 2 o 3 variaciones y quédate con la mejor.
- **Montaje:** pásame los clips nombrados `1.1.mp4`, `1.2.mp4`… y los monto con la narración, los subtítulos, los textos en pantalla y los efectos de sonido.
