#!/usr/bin/env python3
"""Voces del narrador (acento mexicano, Microsoft neural vía edge-tts) con tiempos palabra a palabra.

Uso (desde modo-enfoque/):  python3 tools/voces.py ep1
Salida:
  voces/<ep>_lNN.mp3                 cada frase
  build/<ep>_voz.wav                 narración completa colocada en su tiempo
  remotion/src/<ep>_timeline.json    frases y palabras con tiempos (para escenas y subtítulos)
"""
import asyncio, json, os, subprocess, sys
import certifi
# En la nube el tráfico pasa por un proxy con su propia CA
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    certifi.where = lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
import numpy as np

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SR = 44100
VOZ = 'es-MX-JorgeNeural'

EPISODIOS = {
    # (id, texto, pausa_despues_s, rate, pitch)
    'ep1': [
        ('l01', 'Mañana empiezo.', 0.9, '-12%', '-6Hz'),
        ('l02', 'Lo dijiste el lunes.', 0.35, '-6%', '-5Hz'),
        ('l03', 'Lo dijiste el martes.', 0.35, '-6%', '-5Hz'),
        ('l04', 'Y lo dijiste... hace un año.', 0.9, '-10%', '-6Hz'),
        ('l05', 'Porque hoy siempre hay algo más fácil.', 0.45, '-6%', '-5Hz'),
        ('l06', 'Un video más. Una partida más. Cinco minutitos más.', 0.9, '-4%', '-5Hz'),
        ('l06b', 'Y cada noche, antes de dormir, te prometes lo mismo... y te sientes un poquito peor.', 0.9, '-10%', '-7Hz'),
        ('l06c', 'No es que seas flojo. Tu cerebro simplemente elige lo que da placer ahora... aunque te cobre después.', 0.9, '-6%', '-5Hz'),
        ('l07', 'Y mientras tanto, la persona que querías ser... te espera.', 0.6, '-10%', '-6Hz'),
        ('l08', 'Cada vez que dices mañana, se aleja un poquito.', 1.3, '-10%', '-7Hz'),
        ('l09', 'Pero escucha esto.', 0.8, '-8%', '-6Hz'),
        ('l10', 'No necesitas motivación. Necesitas empezar ridículamente pequeño.', 0.6, '-6%', '-5Hz'),
        ('l11', 'Una página. Una flexión. Un minuto.', 0.6, '-8%', '-5Hz'),
        ('l12', 'Porque el que empieza pequeño... ya no está en cero.', 0.8, '-8%', '-5Hz'),
        ('l12b', 'Al día siguiente, cuesta un poquito menos. Y al otro... un poquito menos.', 0.7, '-6%', '-5Hz'),
        ('l13', 'Día uno. Día siete. Día treinta.', 0.8, '-8%', '-5Hz'),
        ('l13b', 'No cambiaste de un día para otro. Cambiaste un día a la vez.', 0.8, '-8%', '-5Hz'),
        ('l13c', 'Así que deja de esperar al lunes. Deja de esperar el momento perfecto.', 0.8, '-6%', '-5Hz'),
        ('l14', 'El mañana perfecto no existe. Solo existe hoy.', 0.9, '-10%', '-6Hz'),
        ('l15', '¿Qué vas a empezar hoy? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep2': [
        ('l01', 'Lo desbloqueas sin pensar.', 0.7, '-10%', '-6Hz'),
        ('l02', 'Una notificación. Un like. Un video de quince segundos.', 0.6, '-4%', '-5Hz'),
        ('l03', 'Cada uno te da un chispazo de placer: dopamina.', 0.7, '-6%', '-5Hz'),
        ('l04', 'Y tu cerebro aprende: ¿para qué esforzarte, si el placer está a un dedo?', 0.7, '-6%', '-5Hz'),
        ('l05', 'Por eso leer te aburre. Entrenar te pesa. Estudiar te cansa.', 0.7, '-6%', '-5Hz'),
        ('l06', 'No es que seas débil. Tu cerebro está sobreestimulado.', 1.1, '-8%', '-6Hz'),
        ('l07', 'Pero el cerebro también puede reiniciarse.', 0.7, '-8%', '-6Hz'),
        ('l08', 'Deja el celular en otra habitación. Aunque sea una hora.', 0.6, '-6%', '-5Hz'),
        ('l09', 'Al principio vas a sentir ansiedad. Es normal.', 0.7, '-6%', '-5Hz'),
        ('l10', 'Pero después... lo simple vuelve a sentirse bien.', 0.8, '-10%', '-6Hz'),
        ('l11', 'Tú no eres esclavo del celular. Tú decides cuándo lo usas.', 0.8, '-6%', '-5Hz'),
        ('l12', 'Si hoy aguantas una hora sin él, escribe en los comentarios: yo puedo.', 1.6, '-4%', '-4Hz'),
    ],
    'ep3': [
        ('l01', 'La motivación no dura.', 0.8, '-10%', '-6Hz'),
        ('l02', 'El lunes estás a tope. El miércoles... ya no tanto. Y el viernes, ni te acuerdas.', 0.7, '-6%', '-5Hz'),
        ('l03', 'Y entonces piensas que el problema eres tú.', 0.6, '-8%', '-6Hz'),
        ('l04', 'Que a los demás les sale fácil. Que tú no naciste disciplinado.', 0.8, '-8%', '-6Hz'),
        ('l05', 'Pero nadie nace disciplinado.', 0.8, '-8%', '-5Hz'),
        ('l06', 'La motivación es como una chispa: enciende rápido... pero se apaga rápido.', 0.6, '-8%', '-5Hz'),
        ('l07', 'La disciplina es como una brasa: pequeña, pero no se apaga.', 1.0, '-8%', '-6Hz'),
        ('l08', 'Y aquí está lo que casi nadie te cuenta.', 0.8, '-10%', '-7Hz'),
        ('l09', 'Mejorar un uno por ciento al día no se nota.', 0.5, '-6%', '-5Hz'),
        ('l10', 'Ni en una semana. Ni en un mes.', 0.6, '-8%', '-5Hz'),
        ('l11', 'Por eso la mayoría se rinde justo antes de que empiece a funcionar.', 0.8, '-6%', '-5Hz'),
        ('l12', 'Pero en un año, ese uno por ciento te hace treinta y siete veces mejor.', 0.9, '-6%', '-5Hz'),
        ('l13', 'Habrá días en los que no tengas ganas. Hazlo igual, aunque sea la versión más pequeña.', 0.7, '-6%', '-5Hz'),
        ('l14', 'Y si un día fallas, no pasa nada. Solo no falles dos días seguidos.', 0.8, '-6%', '-5Hz'),
        ('l15', 'No tienes que ser perfecto. Tienes que ser constante.', 0.9, '-8%', '-6Hz'),
        ('l16', 'La chispa te hace empezar. La brasa te hace llegar.', 0.9, '-10%', '-6Hz'),
        ('l17', '¿Cuántos días seguidos llevas? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep4': [
        ('l01', 'Abres el celular... y todos van mejor que tú.', 0.8, '-8%', '-6Hz'),
        ('l02', 'Uno tiene el cuerpo que quieres. Otro, el negocio. Otra, la vida perfecta.', 0.6, '-6%', '-5Hz'),
        ('l03', 'Y tú te sientes atrasado.', 0.9, '-10%', '-7Hz'),
        ('l04', 'Pero lo que ves es su mejor momento... no su proceso.', 0.6, '-8%', '-6Hz'),
        ('l05', 'No ves las mañanas sin ganas. Los intentos fallidos. Los años que nadie aplaudió.', 0.7, '-6%', '-5Hz'),
        ('l05b', 'Detrás de cada foto bonita, hay cien días que nadie grabó.', 0.8, '-8%', '-6Hz'),
        ('l06', 'Estás comparando tu capítulo uno... con su capítulo veinte.', 0.6, '-8%', '-6Hz'),
        ('l07', 'Y eso no es justo para ti.', 0.7, '-10%', '-7Hz'),
        ('l07b', 'Porque cada vez que te comparas, te quitas un poquito las ganas de seguir.', 1.0, '-8%', '-6Hz'),
        ('l08', 'Escucha esto.', 0.8, '-8%', '-6Hz'),
        ('l09', 'Solo hay una persona con la que vale la pena competir.', 0.5, '-6%', '-5Hz'),
        ('l10', 'Tu yo de ayer.', 1.0, '-12%', '-6Hz'),
        ('l11', 'Si hoy leíste una página más que ayer, ganaste.', 0.5, '-6%', '-5Hz'),
        ('l12', 'Si hoy te levantaste cinco minutos antes, ganaste.', 0.8, '-6%', '-5Hz'),
        ('l12b', 'Son victorias pequeñas. Pero son tuyas. Y se acumulan.', 0.8, '-8%', '-5Hz'),
        ('l13', 'Nadie más tiene tu punto de partida. Nadie más corre tu carrera.', 0.7, '-6%', '-5Hz'),
        ('l13b', 'Algunos empezaron antes. Otros, con más ayuda. Eso no te hace menos.', 0.8, '-6%', '-5Hz'),
        ('l14', 'Así que deja de mirar el carril de al lado.', 0.6, '-8%', '-5Hz'),
        ('l15', 'Mira hacia adelante... y da tu siguiente paso.', 0.9, '-10%', '-6Hz'),
        ('l16', '¿En qué le ganaste hoy a tu yo de ayer? Cuéntamelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep5': [
        ('l01', 'Crees que te falta fuerza de voluntad.', 0.7, '-8%', '-6Hz'),
        ('l02', 'Pero mira dónde vives.', 0.7, '-10%', '-6Hz'),
        ('l03', 'El celular, junto a la cama. Las galletas, a la vista. Las zapatillas, perdidas debajo de la cama.', 0.6, '-6%', '-5Hz'),
        ('l04', 'Tu cuarto está diseñado para que fracases.', 0.8, '-8%', '-6Hz'),
        ('l05', 'Cada objeto a tu alrededor es una invitación.', 0.6, '-6%', '-5Hz'),
        ('l06', 'Y la fuerza de voluntad es como una batería: en la noche, ya no queda nada.', 0.7, '-6%', '-5Hz'),
        ('l07', 'Por eso pierdes. No porque seas débil... sino porque peleas en desventaja.', 1.0, '-8%', '-6Hz'),
        ('l08', 'Pero hay un truco.', 0.8, '-10%', '-7Hz'),
        ('l09', 'No luches contra las tentaciones. Escóndelas.', 0.6, '-6%', '-5Hz'),
        ('l10', 'Y lo que quieres hacer... ponlo en tu camino.', 0.7, '-8%', '-5Hz'),
        ('l11', 'El libro, sobre la almohada. La ropa de entrenar, lista junto a la puerta. La fruta, a la vista.', 0.6, '-6%', '-5Hz'),
        ('l12', 'Y el celular, cargando en otra habitación.', 0.8, '-8%', '-5Hz'),
        ('l13', 'Haz que lo bueno sea fácil... y lo malo, difícil.', 0.7, '-8%', '-6Hz'),
        ('l14', 'Cada paso extra es una barrera. Y cada barrera, una decisión que ya no tienes que tomar.', 0.8, '-6%', '-5Hz'),
        ('l15', 'No necesitas más fuerza de voluntad. Necesitas un mejor diseño.', 0.9, '-8%', '-6Hz'),
        ('l16', 'Tu entorno decide por ti. Así que decide tú cómo es tu entorno.', 0.9, '-10%', '-6Hz'),
        ('l17', '¿Qué vas a cambiar hoy en tu cuarto? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep6': [
        ('l01', 'Todos vamos a sufrir. Eso no lo puedes evitar.', 0.7, '-8%', '-6Hz'),
        ('l02', 'Pero sí puedes elegir cuál dolor.', 0.8, '-10%', '-6Hz'),
        ('l03', 'El primero es el dolor de la disciplina.', 0.6, '-6%', '-5Hz'),
        ('l04', 'Levantarte temprano. Entrenar cansado. Decir que no cuando todos dicen que sí.', 0.6, '-6%', '-5Hz'),
        ('l05', 'Duele. Pero es un dolor pequeño. Pesa gramos.', 0.6, '-8%', '-5Hz'),
        ('l06', 'Y se paga hoy. Un poquito cada día.', 0.9, '-8%', '-5Hz'),
        ('l07', 'El segundo es el dolor del arrepentimiento.', 0.6, '-10%', '-7Hz'),
        ('l08', 'El cuerpo que no cuidaste. El sueño que dejaste para mañana. La oportunidad que dejaste pasar.', 0.7, '-8%', '-6Hz'),
        ('l09', 'Ese dolor llega tarde... y pesa toneladas.', 0.7, '-10%', '-7Hz'),
        ('l10', 'Y lo peor es que no tiene vuelta atrás.', 1.0, '-10%', '-7Hz'),
        ('l11', 'Escucha esto.', 0.8, '-12%', '-7Hz'),
        ('l12', 'La disciplina duele hoy. El arrepentimiento duele para siempre.', 0.8, '-8%', '-6Hz'),
        ('l13', 'Cada vez que eliges lo fácil, no te ahorras el dolor... solo lo dejas para después. Con intereses.', 0.8, '-6%', '-5Hz'),
        ('l14', 'Así que elige el dolor pequeño.', 0.6, '-8%', '-5Hz'),
        ('l15', 'Una alarma. Una repetición más. Una página más.', 0.6, '-6%', '-4Hz'),
        ('l16', 'Tu yo del futuro te lo va a agradecer.', 0.9, '-8%', '-5Hz'),
        ('l17', '¿Qué dolor eliges hoy? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep7': [
        ('l01', 'Suena la alarma. Y antes de abrir bien los ojos... ya tienes el celular en la mano.', 0.7, '-6%', '-5Hz'),
        ('l02', 'Mensajes. Noticias. Videos. Problemas de otros.', 0.6, '-4%', '-5Hz'),
        ('l03', 'Y en cinco minutos, tu mente ya no es tuya.', 0.7, '-8%', '-6Hz'),
        ('l04', 'Le regalaste tu mañana a gente que ni siquiera conoces.', 0.8, '-8%', '-6Hz'),
        ('l05', 'Y así empieza tu día: reaccionando. Apagando incendios.', 0.5, '-6%', '-5Hz'),
        ('l06', 'Corriendo detrás del reloj.', 1.0, '-8%', '-6Hz'),
        ('l07', 'Escucha esto.', 0.8, '-12%', '-7Hz'),
        ('l08', 'La primera hora del día marca el ritmo de todas las demás.', 0.6, '-8%', '-6Hz'),
        ('l09', 'Si la ganas... ganas el día.', 0.8, '-10%', '-6Hz'),
        ('l09b', 'No necesitas despertarte a las cinco. Solo necesitas que tu primera hora sea tuya.', 0.8, '-8%', '-5Hz'),
        ('l10', 'Prueba esto: la primera hora, sin celular.', 0.7, '-6%', '-5Hz'),
        ('l11', 'Tiende la cama. Toma un vaso de agua. Muévete diez minutos.', 0.6, '-6%', '-4Hz'),
        ('l12', 'Escribe las tres cosas más importantes de hoy.', 0.6, '-6%', '-4Hz'),
        ('l13', 'Y haz la primera... antes de que el mundo despierte.', 0.8, '-8%', '-5Hz'),
        ('l14', 'No es magia. Es dirección.', 0.7, '-10%', '-6Hz'),
        ('l15', 'Tú decides hacia dónde va tu día... antes de que el día decida por ti.', 0.8, '-8%', '-5Hz'),
        ('l16', 'Mañana, gana tu primera hora.', 0.9, '-10%', '-6Hz'),
        ('l17', '¿Qué vas a hacer en tu primera hora? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep8': [
        ('l01', 'Quieres subir tu primer video. Lo grabas... y lo borras.', 0.7, '-6%', '-5Hz'),
        ('l02', 'Quieres hablar en la reunión. Tienes la idea... y te la callas.', 0.7, '-6%', '-5Hz'),
        ('l03', '¿Por qué? Por miedo a lo que van a decir.', 0.8, '-8%', '-6Hz'),
        ('l04', 'Te imaginas a todos mirándote. Juzgándote. Riéndose de ti.', 0.7, '-6%', '-5Hz'),
        ('l05', 'Pero aquí va la verdad incómoda:', 0.5, '-8%', '-6Hz'),
        ('l06', 'Nadie está pensando en ti tanto como crees.', 0.8, '-10%', '-6Hz'),
        ('l07', 'Cada persona está ocupada en sí misma. En sus problemas. En su propio miedo al qué dirán.', 0.9, '-6%', '-5Hz'),
        ('l08', 'Escucha esto.', 0.8, '-12%', '-7Hz'),
        ('l09', 'El miedo a fallar en público te frena mucho más que fallar.', 0.7, '-8%', '-6Hz'),
        ('l10', 'Si fallas, aprendes algo. Si no lo intentas, no aprendes nada.', 0.8, '-6%', '-5Hz'),
        ('l11', 'Y la gente que se ríe de ti... casi nunca está intentando nada.', 0.8, '-8%', '-5Hz'),
        ('l12', 'Piensa en alguien que admiras. Su primer intento también fue malo.', 0.6, '-6%', '-5Hz'),
        ('l13', 'La diferencia es que lo hizo igual.', 0.8, '-8%', '-6Hz'),
        ('l14', 'Así que haz esto: elige una cosa que no haces por miedo al qué dirán.', 0.6, '-6%', '-4Hz'),
        ('l15', 'Y hazla esta semana. Mal, pero hazla.', 0.8, '-8%', '-5Hz'),
        ('l16', 'En un año, nadie recordará tu error. Pero tú sí recordarás que te atreviste.', 0.8, '-8%', '-5Hz'),
        ('l17', 'Su opinión no paga tus cuentas... ni cumple tus sueños.', 0.8, '-8%', '-5Hz'),
        ('l18', 'Atrévete. Que te vean intentarlo.', 0.9, '-10%', '-6Hz'),
        ('l19', '¿Qué harías si no te importara el qué dirán? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep9': [
        ('l01', 'Son las dos de la mañana. Y sigues trabajando.', 0.7, '-8%', '-6Hz'),
        ('l02', 'Café. Pantalla. Otro pendiente. Dormir es para débiles, te dices.', 0.7, '-6%', '-5Hz'),
        ('l03', 'Y al día siguiente... no rindes nada.', 0.8, '-8%', '-6Hz'),
        ('l04', 'Lees la misma página tres veces. Olvidas lo importante. Te enojas por todo.', 0.7, '-6%', '-5Hz'),
        ('l05', 'Y aun así, sientes culpa de parar.', 0.7, '-8%', '-6Hz'),
        ('l06', 'Como si descansar fuera rendirse.', 0.9, '-10%', '-6Hz'),
        ('l07', 'Escucha esto.', 0.8, '-12%', '-7Hz'),
        ('l08', 'El agotamiento no es una medalla. Es una alarma.', 0.8, '-8%', '-6Hz'),
        ('l09', 'Tu cuerpo no es una máquina. Es una batería. Y nadie llega lejos en rojo.', 0.8, '-8%', '-5Hz'),
        ('l10', 'Los mejores atletas no entrenan todo el día. Entrenan... y luego recuperan.', 0.7, '-6%', '-5Hz'),
        ('l11', 'Porque el músculo no crece en el gimnasio. Crece mientras descansas.', 0.7, '-8%', '-5Hz'),
        ('l12', 'Con tu mente pasa exactamente lo mismo.', 0.8, '-8%', '-6Hz'),
        ('l13', 'Así que haz esto: pon una hora para apagar la pantalla.', 0.6, '-6%', '-4Hz'),
        ('l14', 'Duerme siete u ocho horas. Sin negociar.', 0.7, '-8%', '-5Hz'),
        ('l15', 'Y cuando sientas que no puedes más, toma una pausa corta. Respira. Camina.', 0.8, '-6%', '-5Hz'),
        ('l16', 'Parar a tiempo también es disciplina.', 0.8, '-10%', '-6Hz'),
        ('l17', 'Descansa para volver más fuerte. No para rendirte.', 0.9, '-10%', '-6Hz'),
        ('l18', '¿A qué hora vas a apagar la pantalla hoy? Escríbelo en los comentarios.', 1.6, '-4%', '-4Hz'),
    ],
    'ep10': [
        ('l01', 'Te pones una meta: correr un maratón. Compras las zapatillas.', 0.6, '-6%', '-5Hz'),
        ('l02', 'Y a las dos semanas... ya no sales a correr.', 0.8, '-8%', '-6Hz'),
        ('l03', 'Con el libro pasa igual. Con el gimnasio. Con el ahorro.', 0.6, '-6%', '-5Hz'),
        ('l04', 'Y piensas: me falta fuerza de voluntad.', 0.7, '-8%', '-6Hz'),
        ('l05', 'Pero el problema no es tu fuerza de voluntad.', 0.5, '-6%', '-5Hz'),
        ('l06', 'Es que persigues una meta... sin cambiar quién eres.', 0.9, '-8%', '-6Hz'),
        ('l07', 'Escucha esto.', 0.8, '-12%', '-7Hz'),
        ('l08', 'La meta dice: quiero correr un maratón. La identidad dice: soy corredor.', 0.6, '-6%', '-5Hz'),
        ('l09', 'Y un corredor no se pregunta si tiene ganas. Simplemente sale a correr.', 0.7, '-6%', '-5Hz'),
        ('l10', 'Porque cada cosa que haces es un voto por la persona que quieres ser.', 0.7, '-8%', '-6Hz'),
        ('l11', 'Lees una página: un voto por un lector. Sales a caminar: un voto por alguien sano.', 0.6, '-6%', '-5Hz'),
        ('l12', 'No necesitas ganar todos los votos. Solo la mayoría.', 0.8, '-6%', '-5Hz'),
        ('l13', 'Así que haz esto: termina esta frase. Soy una persona que...', 0.6, '-6%', '-5Hz'),
        ('l14', 'Y luego pregúntate: ¿qué haría esa persona hoy?', 0.6, '-6%', '-5Hz'),
        ('l15', 'No el próximo mes. Hoy. Aunque sean cinco minutos.', 0.7, '-6%', '-5Hz'),
        ('l16', 'Haz eso. Y mañana, vuelve a votar.', 0.8, '-8%', '-6Hz'),
        ('l17', 'No persigas a esa persona. Conviértete en ella.', 0.9, '-10%', '-6Hz'),
        ('l18', 'Termina la frase en los comentarios: soy una persona que...', 0.3, '-6%', '-5Hz'),
    ],
}
INICIO = 0.5  # segundos de aire antes de la primera frase


async def tts(texto, rate, pitch, dst):
    c = edge_tts.Communicate(texto, VOZ, rate=rate, pitch=pitch, boundary='WordBoundary')
    audio, palabras = bytearray(), []
    async for ch in c.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            palabras.append({'w': ch['text'], 't': ch['offset'] / 1e7, 'e': (ch['offset'] + ch['duration']) / 1e7})
    open(dst, 'wb').write(audio)
    return palabras


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def main(ep):
    lineas = EPISODIOS[ep]
    os.makedirs(os.path.join(BASE, 'voces'), exist_ok=True)
    os.makedirs(os.path.join(BASE, 'build'), exist_ok=True)
    t, pistas, timeline = INICIO, [], []
    for lid, texto, pausa, rate, pitch in lineas:
        mp3 = os.path.join(BASE, 'voces', f'{ep}_{lid}.mp3')
        palabras = asyncio.run(tts(texto, rate, pitch, mp3))
        a = decode(mp3)
        # recorta silencio inicial/final del TTS para que las pausas sean las del guion
        nz = np.where(np.abs(a) > 0.01)[0]
        s0, s1 = max(0, nz[0] - int(.03 * SR)), min(len(a), nz[-1] + int(.12 * SR))
        a = a[s0:s1]
        off = s0 / SR
        dur = len(a) / SR
        # la puntuación pegada a la palabra para el subtítulo
        toks = texto.replace('...', '…').split()
        ws = []
        for i, p in enumerate(palabras):
            w = toks[i] if i < len(toks) else p['w']
            ws.append({'w': w, 't': round(t + p['t'] - off, 3), 'e': round(t + p['e'] - off, 3)})
        if len(palabras) != len(toks):
            print(f'  aviso {lid}: {len(palabras)} límites vs {len(toks)} palabras', file=sys.stderr)
        timeline.append({'id': lid, 'text': texto, 'start': round(t, 3), 'end': round(t + dur, 3), 'words': ws})
        pistas.append((t, a))
        print(f'{lid} {t:6.2f}-{t + dur:6.2f}  {texto}')
        t += dur + pausa
    total = t
    mix = np.zeros(int((total + 0.5) * SR), np.float32)
    for st, a in pistas:
        i = int(st * SR); mix[i:i + len(a)] += a
    mix = mix / max(1e-6, np.abs(mix).max()) * 0.89
    wav = os.path.join(BASE, 'build', f'{ep}_voz.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', wav],
                   input=mix.tobytes(), check=True)
    json.dump({'duration': round(total, 3), 'lines': timeline},
              open(os.path.join(BASE, 'remotion', 'src', f'{ep}_timeline.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'total {total:.2f}s')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ep1')
