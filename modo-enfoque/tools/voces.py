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
    # ---- cortos de 30 s (historias cotidianas de Nico) ----
    'c01': [
        ('l01', 'Un plato sucio. «Lo lavo después».', 0.35, '-4%', '-5Hz'),
        ('l02', 'Tres días después... es una montaña.', 0.45, '-6%', '-6Hz'),
        ('l03', 'Y ahora te da tanta flojera, que ni la miras.', 0.6, '-4%', '-5Hz'),
        ('l04', 'Escucha esto.', 0.6, '-12%', '-7Hz'),
        ('l05', 'Lo que tardaba dos minutos, si lo dejas, se convierte en una montaña.', 0.45, '-4%', '-5Hz'),
        ('l06', 'Si toma menos de dos minutos... hazlo ahora.', 0.5, '-6%', '-5Hz'),
        ('l07', 'No esperes la montaña. Lava el plato.', 0.5, '-8%', '-6Hz'),
        ('l08', '¿Qué tienes pendiente hace días? Comenta.', 1.6, '-2%', '-4Hz'),
    ],
    'c02': [
        ('l01', 'Le escribiste... y te dejó en visto.', 0.4, '-4%', '-5Hz'),
        ('l02', 'Y tu cabeza empieza: ¿está enojado? ¿Dije algo malo?', 0.4, '-2%', '-5Hz'),
        ('l03', 'Dos horas después, ya armaste una película entera.', 0.6, '-4%', '-5Hz'),
        ('l04', 'Escucha esto.', 0.6, '-12%', '-7Hz'),
        ('l05', 'Sufres más por lo que imaginas... que por lo que pasa.', 0.45, '-6%', '-6Hz'),
        ('l06', 'Si te importa, pregunta. Si no, suelta el celular.', 0.5, '-4%', '-5Hz'),
        ('l07', 'Spoiler: estaba manejando.', 0.5, '-4%', '-4Hz'),
        ('l08', '¿Cuántas películas te has armado? Comenta.', 1.6, '-2%', '-4Hz'),
    ],
    'c03': [
        ('l01', 'Te piden un favor. Y dices que sí... otra vez.', 0.4, '-4%', '-5Hz'),
        ('l02', 'Sí al jefe. Sí al amigo. Sí al grupo.', 0.4, '-2%', '-5Hz'),
        ('l03', 'Y el tiempo para ti... desaparece.', 0.6, '-6%', '-6Hz'),
        ('l04', 'Escucha esto.', 0.6, '-12%', '-7Hz'),
        ('l05', 'Cada vez que le dices sí a todo, te dices que no a ti.', 0.45, '-6%', '-6Hz'),
        ('l06', 'Antes de responder, di: déjame ver y te aviso.', 0.5, '-4%', '-5Hz'),
        ('l07', 'Un no a tiempo es un sí para ti.', 0.5, '-8%', '-6Hz'),
        ('l08', '¿A qué deberías decirle que no? Comenta.', 1.6, '-2%', '-4Hz'),
    ],
    # ---- Colo-Colo: historias del Cacique (voz chilena) ----
    'cc01': [
        ('l01', 'Estaban en quiebra... y salieron campeones.', 0.45, '+4%', '-3Hz'),
        ('l02', 'Enero del dos mil dos. Colo-Colo, el club más popular de Chile, es declarado en quiebra.', 0.35, '+7%', '-3Hz'),
        ('l03', 'Una deuda de más de treinta millones de dólares. Venden la sede. Muchas figuras se van.', 0.35, '+7%', '-3Hz'),
        ('l04', 'Sueldos atrasados. Viajes en bus, de punta a punta del país.', 0.4, '+7%', '-3Hz'),
        ('l05', 'En la banca, Jaime Pizarro, campeón de América del noventa y uno, apuesta por los cabros de la casa.', 0.35, '+7%', '-3Hz'),
        ('l06', 'Nadie daba ni un peso por ellos.', 0.5, '+0%', '-4Hz'),
        ('l07', 'Pero partido a partido... llegaron a la final.', 0.4, '+4%', '-3Hz'),
        ('l08', 'Veintidós de diciembre. Contra la Católica.', 0.45, '+2%', '-4Hz'),
        ('l09', 'Y Colo-Colo... ¡campeón en la quiebra!', 0.7, '+8%', '-1Hz'),
        ('l10', '¿Qué otra hazaña del Cacique quieres ver? Comenta.', 1.6, '+7%', '-3Hz'),
    ],
    # ---- Historias de Chile ----
    'hc01': [
        ('l01', 'Le cortaron las dos manos para dar un escarmiento.', 0.4, '+0%', '-5Hz'),
        ('l02', 'Pero cometieron un error: lo dejaron vivo.', 0.7, '-4%', '-6Hz'),
        ('l03', 'Noviembre de mil quinientos cincuenta y siete. Guerra de Arauco.', 0.35, '+4%', '-4Hz'),
        ('l04', 'Tras la batalla de Lagunillas, el gobernador García Hurtado de Mendoza captura al guerrero mapuche Galvarino.', 0.35, '+6%', '-4Hz'),
        ('l05', 'Para sembrar el terror, ordena cortarle las dos manos sobre un tronco... y lo devuelve a su pueblo como advertencia.', 0.6, '+5%', '-4Hz'),
        ('l06', 'Pero Galvarino no huyó.', 0.5, '-4%', '-6Hz'),
        ('l07', 'Se presentó ante el consejo de guerra mapuche, levantó sus brazos mutilados... y encendió la rebelión.', 0.5, '+5%', '-4Hz'),
        ('l08', 'Días después, en la batalla de Millarapue, los españoles vieron algo que les heló la sangre.', 0.35, '+5%', '-4Hz'),
        ('l09', 'Galvarino volvía a la primera línea, con dos cuchillas amarradas a sus antebrazos.', 0.4, '+3%', '-5Hz'),
        ('l10', 'Y peleó con una fiereza que nadie olvidó.', 0.7, '+0%', '-5Hz'),
        ('l11', 'Fue capturado otra vez y ejecutado.', 0.6, '-2%', '-6Hz'),
        ('l12', 'Pero el poeta Alonso de Ercilla lo inmortalizó en La Araucana.', 0.35, '+4%', '-4Hz'),
        ('l13', 'Y hasta hoy, Galvarino es símbolo de la resistencia del pueblo mapuche.', 0.7, '+0%', '-5Hz'),
        ('l14', '¿Qué otra historia de Chile quieres ver? Comenta.', 1.6, '+4%', '-3Hz'),
    ],
    'hc02': [
        ('l01', 'En mil novecientos sesenta y tres, Chile fusiló a un hombre...', 0.3, '-2%', '-6Hz'),
        ('l02', 'que recién en la cárcel había aprendido a leer y a escribir.', 0.7, '+0%', '-6Hz'),
        ('l03', 'Agosto de mil novecientos sesenta. Nahueltoro, cerca de San Carlos.', 0.4, '+2%', '-5Hz'),
        ('l04', 'Jorge del Carmen Valenzuela, un campesino analfabeto, hundido en la miseria y el alcohol...', 0.3, '+2%', '-5Hz'),
        ('l05', 'asesinó a Rosa Rivas y a sus cinco hijos.', 0.8, '-4%', '-6Hz'),
        ('l06', 'La prensa lo llamó: el Chacal de Nahueltoro. Y el país exigió la pena máxima.', 0.6, '+2%', '-5Hz'),
        ('l07', 'Pero en la cárcel de Chillán, ocurrió algo inesperado.', 0.5, '+0%', '-5Hz'),
        ('l08', 'Un sacerdote le enseñó a leer y a escribir. Aprendió a fabricar guitarras.', 0.4, '+2%', '-5Hz'),
        ('l09', 'Y por primera vez... comprendió lo que había hecho.', 0.8, '-4%', '-6Hz'),
        ('l10', 'Intelectuales y ciudadanos pidieron el indulto.', 0.35, '+2%', '-5Hz'),
        ('l11', 'Pero el presidente Jorge Alessandri lo rechazó.', 0.6, '+0%', '-5Hz'),
        ('l12', 'El treinta de abril de mil novecientos sesenta y tres, fue fusilado en Chillán.', 0.9, '-2%', '-6Hz'),
        ('l13', '¿A quién fusilaron: al hombre que cometió el crimen... o al hombre en que se había convertido?', 0.7, '-2%', '-5Hz'),
        ('l14', 'Tú, ¿qué piensas? Comenta.', 1.6, '+0%', '-4Hz'),
    ],
    'hc03': [
        ('l01', 'En mil novecientos sesenta, Chile sufrió el terremoto más poderoso jamás registrado.', 0.51, '+0%', '-5Hz'),
        ('l02', 'Pero la verdadera bomba de tiempo... comenzó después.', 0.86, '-3%', '-6Hz'),
        ('l03', 'Veintidós de mayo. Un sismo de magnitud nueve coma cinco sacude Valdivia durante minutos interminables.', 0.51, '+3%', '-5Hz'),
        ('l04', 'La tierra se hunde, los ríos cambian de curso, y un tsunami cruza el Pacífico hasta Hawái y Japón.', 0.66, '+3%', '-5Hz'),
        ('l05', 'Pero en la cordillera, tres enormes derrumbes taparon el río San Pedro, el único desagüe del lago Riñihue.', 0.51, '+3%', '-5Hz'),
        ('l06', 'Se formó un dique de tierra y barro de unos veinticuatro metros de alto.', 0.56, '+2%', '-5Hz'),
        ('l07', 'Y el lago empezó a subir... día tras día.', 0.76, '-2%', '-6Hz'),
        ('l08', 'Si el tapón cedía de golpe, millones de metros cúbicos de agua borrarían del mapa a Valdivia y a los pueblos del valle.', 0.56, '+3%', '-5Hz'),
        ('l09', 'El ingeniero Raúl Sáez tomó el mando.', 0.51, '+2%', '-5Hz'),
        ('l10', 'Cientos de trabajadores, soldados y operadores de maquinaria trabajaron día y noche, bajo lluvia torrencial y réplicas constantes.', 0.51, '+3%', '-5Hz'),
        ('l11', 'Cavaron canales de alivio a pala y con tractores, para rebajar el tapón metro a metro.', 0.51, '+3%', '-5Hz'),
        ('l12', 'Y cerraron los desagües de otros lagos, como Panguipulli y Calafquén, para ganar tiempo.', 0.66, '+3%', '-5Hz'),
        ('l13', 'Fueron dos meses contra el reloj.', 0.76, '+0%', '-5Hz'),
        ('l14', 'El veinticuatro de julio, el agua por fin rompió por los canales... de forma controlada.', 0.66, '+0%', '-5Hz'),
        ('l15', 'El lago bajó, y Valdivia se salvó.', 0.76, '-2%', '-4Hz'),
        ('l16', 'Hoy, el Riñihuazo es recordado como una de las mayores hazañas de la ingeniería chilena.', 0.76, '+0%', '-4Hz'),
        ('l17', '¿Conocías esta historia? Comenta.', 1.6, '+0%', '-4Hz'),
    ],
    'hc04': [
        ('l01', 'Salieron a marchar por la cordillera con ropa ligera y sin equipo de montaña.', 0.4, '+0%', '-5Hz'),
        ('l02', 'En pocas horas, el clima desató una de las peores tragedias militares de Chile en tiempos de paz.', 0.8, '-2%', '-6Hz'),
        ('l03', 'Dieciocho de mayo de dos mil cinco. Volcán Antuco, Región del Biobío.', 0.5, '+0%', '-5Hz'),
        ('l04', 'Cerca de quinientos conscriptos, la mayoría de apenas dieciocho años...', 0.3, '+0%', '-5Hz'),
        ('l05', 'recibieron la orden de marchar unos veintiocho kilómetros por los faldeos del volcán, pese al pronóstico de mal tiempo.', 0.7, '+2%', '-5Hz'),
        ('l06', 'A mitad de camino... cayó de golpe el viento blanco.', 0.6, '-2%', '-6Hz'),
        ('l07', 'Ráfagas de más de cien kilómetros por hora. Temperaturas bajo cero. Visibilidad... casi nula.', 0.6, '+0%', '-5Hz'),
        ('l08', 'Desorientados y sin ropa térmica, los jóvenes quedaron atrapados en la nieve.', 0.5, '+0%', '-5Hz'),
        ('l09', 'Muchos murieron de hipotermia... tratando de proteger a sus compañeros más débiles.', 0.9, '-4%', '-6Hz'),
        ('l10', 'Cuarenta y cuatro conscriptos y un sargento perdieron la vida.', 0.8, '-4%', '-6Hz'),
        ('l11', 'Chile entero quedó de luto.', 0.6, '-2%', '-5Hz'),
        ('l12', 'La tragedia cambió para siempre los protocolos del servicio militar y la seguridad en la alta montaña.', 0.6, '+0%', '-5Hz'),
        ('l13', 'Hoy, cada dieciocho de mayo, el Día del Soldado Conscripto los recuerda.', 0.7, '-2%', '-4Hz'),
        ('l14', '¿Crees que se pudo evitar? Comenta.', 1.6, '+0%', '-4Hz'),
    ],
    'hc05': [
        ('l01', 'Una roca de setecientas mil toneladas selló la salida de una mina en el desierto de Atacama.', 0.4, '+0%', '-5Hz'),
        ('l02', 'Durante diecisiete días, el mundo entero los dio por muertos.', 0.8, '-3%', '-6Hz'),
        ('l03', 'Cinco de agosto de dos mil diez. Mina San José, cerca de Copiapó.', 0.4, '+0%', '-5Hz'),
        ('l04', 'Un derrumbe masivo dejó atrapados a treinta y tres mineros, a unos setecientos metros bajo tierra.', 0.5, '+2%', '-5Hz'),
        ('l05', 'En el refugio quedaban raciones de atún, leche y agua... para un par de días.', 0.6, '+0%', '-5Hz'),
        ('l06', 'Arriba, las máquinas perforaban a ciegas, buscando un espacio del tamaño de una habitación.', 0.4, '+2%', '-5Hz'),
        ('l07', 'Abajo, los mineros racionaron la comida: un par de cucharadas de atún... cada cuarenta y ocho horas.', 0.7, '+0%', '-5Hz'),
        ('l08', 'Hasta que el veintidós de agosto, una sonda volvió a la superficie con un papel amarrado.', 0.4, '+0%', '-5Hz'),
        ('l09', 'Escrito con plumón rojo, decía: Estamos bien en el refugio los treinta y tres.', 0.7, '-2%', '-4Hz'),
        ('l10', 'Chile entero estalló de alegría.', 0.4, '+2%', '-3Hz'),
        ('l11', 'Pero aún había que sacarlos.', 0.4, '+0%', '-5Hz'),
        ('l12', 'Se perforó un ducto de rescate, y bajó la cápsula Fénix dos.', 0.5, '+0%', '-5Hz'),
        ('l13', 'El trece de octubre, después de sesenta y nueve días, los treinta y tres salieron con vida.', 0.6, '-2%', '-4Hz'),
        ('l14', 'Millones de personas lo vieron en vivo, en todo el mundo.', 0.4, '+0%', '-4Hz'),
        ('l15', 'Fue uno de los rescates mineros más impresionantes de la historia.', 0.6, '+0%', '-4Hz'),
        ('l16', '¿Dónde estabas tú ese día? Comenta.', 1.6, '+0%', '-4Hz'),
    ],
    'hc06': [
        ('l01', 'Marzo de dos mil seis. Un perro deambula por un sitio eriazo de Puente Alto... con algo que nadie esperaba.', 0.5, '-4%', '-6Hz'),
        ('l02', 'Era un pie humano. Y era solo el comienzo de uno de los casos más estremecedores de la historia policial chilena.', 0.8, '-4%', '-7Hz'),
        ('l03', 'Esto es Chile Contado. Hoy: el caso Hans Pozo. Primera parte.', 0.7, '+0%', '-5Hz'),
        ('l04', 'Veintisiete de marzo de dos mil seis. Cerca de la población Marta Brunet, en Puente Alto, al sur de Santiago.', 0.4, '+0%', '-5Hz'),
        ('l05', 'Un vecino ve al perro con algo extraño entre los dientes. Se acerca... y llama de inmediato a la policía.', 0.5, '+0%', '-5Hz'),
        ('l06', 'Al día siguiente, la Policía de Investigaciones encuentra más restos en el mismo sector.', 0.4, '+0%', '-5Hz'),
        ('l07', 'Y durante una semana, los hallazgos se repiten: en distintos puntos de Puente Alto... y luego en San Bernardo.', 0.5, '+0%', '-5Hz'),
        ('l08', 'Los exámenes de ADN confirman lo peor: todos los restos pertenecen a una sola persona.', 0.5, '-2%', '-6Hz'),
        ('l09', 'La prensa lo bautiza con un nombre que Chile no olvidaría: «El descuartizado de Puente Alto».', 0.8, '-3%', '-6Hz'),
        ('l10', 'Pero había un problema enorme. Nadie sabía quién era la víctima.', 0.6, '-3%', '-6Hz'),
        ('l11', 'El asesino había intentado borrar su identidad: le quitó las huellas de los dedos... y los tatuajes de los brazos.', 0.4, '-2%', '-6Hz'),
        ('l12', 'Y nadie había denunciado su desaparición.', 0.7, '-4%', '-7Hz'),
        ('l13', 'El treinta de marzo, la Fiscalía publica un retrato hablado, elaborado por el Servicio Médico Legal.', 0.4, '+0%', '-5Hz'),
        ('l14', 'Se toman muestras de ADN a trece posibles familiares. Todas... negativas.', 0.6, '+0%', '-5Hz'),
        ('l15', 'Pero los peritos no se rinden. Con pequeños restos de piel, reconstruyen las diez huellas dactilares, una por una.', 0.5, '+0%', '-5Hz'),
        ('l16', 'Y aparece un detalle que el asesino pasó por alto: un tatuaje de Cupido, en una pierna.', 0.4, '-2%', '-5Hz'),
        ('l17', 'Era un tatuaje hecho a mano, del tipo que se hace en la cárcel.', 0.5, '+0%', '-5Hz'),
        ('l18', 'Los detectives muestran la foto en los recintos penales... hasta que un interno lo reconoce: era de un excompañero de celda.', 0.4, '+0%', '-5Hz'),
        ('l19', 'Con esa pista, las huellas se cruzan con los registros de Gendarmería. Y hay coincidencia.', 0.6, '+0%', '-5Hz'),
        ('l20', 'Seis de abril de dos mil seis. La Policía de Investigaciones confirma su nombre: Hans Hernán Pozo Vergara. Veinte años.', 0.9, '-3%', '-6Hz'),
        ('l21', 'Su historia era tan dura como su final.', 0.6, '-4%', '-7Hz'),
        ('l22', 'Su madre lo abandonó cuando tenía cuatro años. Creció entre hogares de acogida y la casa de un tío.', 0.4, '-2%', '-6Hz'),
        ('l23', 'A los dieciséis, cayó en la pasta base. Vinieron la calle, los robos, la cárcel... y la ruptura con su familia.', 0.4, '-2%', '-6Hz'),
        ('l24', 'Tenía una hija pequeña. Y en sus últimos meses, vivía en situación de calle.', 0.5, '-3%', '-6Hz'),
        ('l25', 'Por eso nadie lo buscó.', 0.9, '-6%', '-8Hz'),
        ('l26', 'Ahora la pregunta era otra: ¿quién lo hizo? ¿Y por qué?', 0.6, '-2%', '-5Hz'),
        ('l27', 'Días antes del crimen, Hans pasaba las noches en una garita del paradero treinta de avenida Santa Rosa.', 0.4, '+0%', '-5Hz'),
        ('l28', 'Los detectives ubican a cuatro hombres que estuvieron con él. Los interrogan por separado...', 0.5, '+0%', '-5Hz'),
        ('l29', 'Y los cuatro repiten el mismo apellido: Martínez.', 0.9, '-4%', '-7Hz'),
        ('l30', '¿Quién era Martínez? Lo sabrás en la segunda parte. Síguenos para no perdértela... y cuéntanos: ¿recordabas este caso?', 0.6, '+0%', '-5Hz'),
    ],
    'hc07': [
        ('l01', 'Cuatro testigos. Un mismo apellido. Y una pista que terminaría... en una heladería del sur de Santiago.', 0.6, '-3%', '-6Hz'),
        ('l02', 'Esto es Chile Contado. Caso Hans Pozo, segunda parte.', 0.7, '+0%', '-5Hz'),
        ('l03', 'Recapitulemos. Marzo de dos mil seis: aparecen restos humanos en Puente Alto y San Bernardo.', 0.4, '+0%', '-5Hz'),
        ('l04', 'La víctima es Hans Pozo, un joven de veinte años en situación de calle, identificado por un tatuaje y sus huellas.', 0.4, '+0%', '-5Hz'),
        ('l05', 'Y cuatro hombres que lo conocían apuntan a alguien llamado Martínez.', 0.6, '+0%', '-5Hz'),
        ('l06', 'Mientras tanto, los peritos notan algo extraño: el cuerpo había estado refrigerado... posiblemente, en un congelador industrial.', 0.5, '-2%', '-6Hz'),
        ('l07', 'Las bolsas de basura también llamaban la atención: tenían doble costura. No eran bolsas comunes de una casa.', 0.4, '+0%', '-5Hz'),
        ('l08', 'Carabineros, que investigaba en paralelo, ubica al vendedor de esas bolsas.', 0.4, '+0%', '-5Hz'),
        ('l09', 'Y el vendedor recuerda a uno de sus clientes: un fabricante de helados.', 0.7, '-3%', '-6Hz'),
        ('l10', 'Las pistas convergen en un nombre: Jorge Martínez Arévalo.', 0.6, '-3%', '-6Hz'),
        ('l11', 'Cuarenta y un años. Funcionario de la Municipalidad de La Pintana... y dueño de una heladería, junto a su casa, en el paradero treinta.', 0.4, '+0%', '-5Hz'),
        ('l12', 'Casado y con una hija. Para sus vecinos, un hombre común y trabajador.', 0.5, '+0%', '-5Hz'),
        ('l13', 'Pero, según la investigación, mantenía una relación reservada con Hans Pozo.', 0.7, '-3%', '-6Hz'),
        ('l14', 'Ocho de abril. Dos días después de la identificación, Carabineros llega a la heladería para entrevistarlo.', 0.4, '+0%', '-5Hz'),
        ('l15', 'Según la versión policial, Martínez se encierra... y se quita la vida.', 0.8, '-5%', '-7Hz'),
        ('l16', 'Su familia acusó a los uniformados de haberle disparado. Pero la justicia militar concluyó que fue un suicidio.', 0.5, '+0%', '-5Hz'),
        ('l17', 'Con su muerte, el principal sospechoso se llevó muchas respuestas.', 0.6, '-3%', '-6Hz'),
        ('l18', 'Pero su viuda encontró una carta de veinte páginas.', 0.5, '-2%', '-6Hz'),
        ('l19', 'En ella, Martínez aseguraba que Hans lo extorsionaba: le exigía dinero... amenazando con decir que era su hijo biológico.', 0.4, '+0%', '-5Hz'),
        ('l20', 'Martínez decía haberle creído, por una relación breve que tuvo en mil novecientos ochenta y cuatro.', 0.4, '+0%', '-5Hz'),
        ('l21', 'Pero un examen de ADN, hecho después, descartó la paternidad. Hans no era su hijo.', 0.7, '-3%', '-6Hz'),
        ('l22', 'En dos mil siete, la Fiscalía concluyó que Martínez era el autor del crimen.', 0.4, '+0%', '-5Hz'),
        ('l23', 'Aun así, quedó una duda: ¿actuó solo? Nunca se probó la participación de otras personas.', 0.5, '-2%', '-6Hz'),
        ('l24', 'En abril de dos mil trece, siete años después, la justicia cerró definitivamente el caso.', 0.4, '+0%', '-5Hz'),
        ('l25', 'No hubo juicio. El único sospechoso estaba muerto.', 0.8, '-4%', '-7Hz'),
        ('l26', 'El caso dejó una lección dura: un joven pudo desaparecer sin que nadie lo buscara.', 0.5, '-3%', '-6Hz'),
        ('l27', 'Y obligó a la policía a identificar a una víctima sin nombre, sin denuncia y sin familia que preguntara por él.', 0.5, '-2%', '-6Hz'),
        ('l28', 'En dos mil veintidós, una placa en el Memorial por la Diversidad del Cementerio General recordó a Hans Pozo.', 0.5, '-3%', '-6Hz'),
        ('l29', 'Tenía veinte años. Y su nombre merece ser recordado como algo más que un titular.', 0.9, '-5%', '-7Hz'),
        ('l30', 'Y tú, ¿crees que actuó solo? Te leo en los comentarios. Síguenos para más historias de Chile Contado.', 0.6, '+0%', '-5Hz'),
    ],
    'hc08': [
        ('l01', 'Un peñón de casi ciento cuarenta metros, cortado a pique sobre el océano Pacífico.', 0.4, '-5%', '-6Hz'),
        ('l02', 'Minas, cañones, y cerca de dos mil defensores dispuestos a morir. Parecía imposible de tomar.', 0.8, '-6%', '-6Hz'),
        ('l03', 'Esto es Chile Contado. Hoy: el asalto y toma del Morro de Arica. Primera parte.', 0.7, '-3%', '-5Hz'),
        ('l04', 'Mil ochocientos ochenta. Chile está en guerra con el Perú y Bolivia: la Guerra del Pacífico.', 0.4, '-3%', '-5Hz'),
        ('l05', 'El veintiséis de mayo, el ejército chileno derrota a los aliados cerca de Tacna, en la batalla del Alto de la Alianza.', 0.4, '-3%', '-5Hz'),
        ('l06', 'Pero para seguir avanzando, necesitaba un puerto. Y el más cercano era Arica.', 0.4, '-3%', '-5Hz'),
        ('l07', 'Un puerto profundo, conectado por tren con Tacna... y protegido por un gigante de roca: el Morro.', 0.5, '-3%', '-5Hz'),
        ('l08', 'Por el oeste, el Morro cae vertical al mar. Por el este y el norte, lo rodeaban fuertes, trincheras y baterías de cañones.', 0.4, '-3%', '-5Hz'),
        ('l09', 'En la cima mandaba el coronel peruano Francisco Bolognesi, un veterano de sesenta y tres años.', 0.4, '-3%', '-5Hz'),
        ('l10', 'Un militar de larga trayectoria, respetado por sus hombres.', 0.4, '-3%', '-5Hz'),
        ('l11', 'Junto a él, cerca de dos mil hombres... y un arma oculta.', 0.6, '-6%', '-6Hz'),
        ('l12', 'El ingeniero Teodoro Elmore había sembrado los accesos con minas, conectadas a cables eléctricos para detonarlas a distancia.', 0.4, '-3%', '-5Hz'),
        ('l13', 'Cualquier ataque de frente podía terminar volando por los aires.', 0.6, '-5%', '-6Hz'),
        ('l14', 'Pero a comienzos de junio, una patrulla chilena captura a Elmore. Y con él, información clave sobre las minas.', 0.5, '-3%', '-5Hz'),
        ('l15', 'El cinco de junio, el general Manuel Baquedano envía un parlamentario: el mayor Juan de la Cruz Salvo.', 0.4, '-3%', '-5Hz'),
        ('l16', 'Su mensaje era claro: rendir la plaza y evitar un derramamiento de sangre inútil.', 0.4, '-3%', '-5Hz'),
        ('l17', 'Bolognesi reunió a sus oficiales. Todos estuvieron de acuerdo.', 0.4, '-3%', '-5Hz'),
        ('l18', 'Y entonces respondió con una frase que hoy es leyenda en el Perú:', 0.5, '-5%', '-6Hz'),
        ('l19', '«Tengo deberes sagrados que cumplir... y los cumpliré hasta quemar el último cartucho».', 0.9, '-9%', '-8Hz'),
        ('l20', 'Al día siguiente, los chilenos lo intentan otra vez, enviando al propio Elmore con un nuevo pedido de rendición.', 0.4, '-3%', '-5Hz'),
        ('l21', 'La respuesta fue la misma: resistirían hasta el final.', 0.6, '-5%', '-6Hz'),
        ('l22', 'Baquedano encarga el asalto al coronel Pedro Lagos, un jefe experimentado y decidido.', 0.4, '-3%', '-5Hz'),
        ('l23', 'El plan era atacar al amanecer, y por sorpresa.', 0.4, '-3%', '-5Hz'),
        ('l24', 'El Cuarto de Línea iría contra el fuerte Este. El Tercero, contra el fuerte Ciudadela. Y el Buin subiría después al Morro.', 0.4, '-3%', '-5Hz'),
        ('l25', 'Mientras tanto, el regimiento Lautaro atacaría los fuertes del norte, junto al mar.', 0.4, '-3%', '-5Hz'),
        ('l26', 'Y para engañar al enemigo, los chilenos dejaron encendidas las fogatas de su campamento.', 0.5, '-3%', '-5Hz'),
        ('l27', 'Desde lejos, el campamento parecía dormir.', 0.5, '-6%', '-6Hz'),
        ('l28', 'La noche del seis de junio, unos cuatro mil soldados chilenos comenzaron a avanzar en silencio por la oscuridad.', 0.5, '-5%', '-6Hz'),
        ('l29', 'Sabían que bajo la arena podía haber minas.', 0.3, '-6%', '-6Hz'),
        ('l30', 'Sabían que, arriba, los esperaban cañones y fusiles.', 0.3, '-6%', '-6Hz'),
        ('l31', 'Y sabían que, al amanecer, ya no habría vuelta atrás.', 0.9, '-8%', '-7Hz'),
        ('l32', '¿Cómo se tomó la fortaleza en solo cincuenta y cinco minutos? Te lo cuento en la segunda parte. Síguenos... y comenta: ¿conocías esta historia?', 0.6, '-3%', '-5Hz'),
    ],
    'hc09': [
        ('l01', 'Cinco y media de la mañana. Siete de junio de mil ochocientos ochenta. Todavía está oscuro.', 0.4, '-6%', '-6Hz'),
        ('l02', 'Y en el desierto, frente al Morro de Arica, miles de soldados esperan la señal.', 0.7, '-6%', '-6Hz'),
        ('l03', 'Esto es Chile Contado. El asalto al Morro de Arica, segunda parte.', 0.7, '-3%', '-5Hz'),
        ('l04', 'Recapitulemos: Bolognesi se negó a rendirse. Y el coronel Pedro Lagos preparó un asalto por sorpresa.', 0.4, '-3%', '-5Hz'),
        ('l05', 'El Cuarto de Línea avanza hacia el fuerte Este. El Tercero, hacia el fuerte Ciudadela.', 0.4, '-3%', '-5Hz'),
        ('l06', 'Los defensores los descubren. Comienzan los disparos... y estallan dos minas.', 0.4, '-1%', '-5Hz'),
        ('l07', 'Pero las explosiones causan pocos daños. Y los chilenos no se detienen.', 0.4, '-1%', '-5Hz'),
        ('l08', 'Sin detenerse a responder el fuego, cargan a la bayoneta.', 0.3, '+0%', '-5Hz'),
        ('l09', 'Saltan las trincheras, entran a los fuertes... y la lucha se vuelve cuerpo a cuerpo.', 0.4, '-1%', '-5Hz'),
        ('l10', 'Uno a uno, los fuertes exteriores caen en manos chilenas.', 0.4, '-3%', '-5Hz'),
        ('l11', 'Al norte, junto al mar, el Lautaro avanza sobre los fuertes San José, Santa Rosa y Dos de Mayo.', 0.4, '-3%', '-5Hz'),
        ('l12', 'El plan de Lagos era esperar al Buin antes de subir al Morro.', 0.3, '-3%', '-5Hz'),
        ('l13', 'Pero los soldados, en plena carrera, no quisieron detenerse.', 0.4, '-1%', '-5Hz'),
        ('l14', 'Y según la tradición, alguien gritó una frase que se volvió leyenda: «¡Al Morro, muchachos!».', 0.5, '-1%', '-4Hz'),
        ('l15', 'Cientos de hombres comenzaron a trepar la ladera, bajo el fuego de cañones y fusiles.', 0.4, '-1%', '-5Hz'),
        ('l16', 'Venían de marchar toda la noche. Subían agotados, con la bayoneta calada.', 0.4, '-1%', '-5Hz'),
        ('l17', 'En la cima, Bolognesi intentó hacer estallar las últimas minas... pero no funcionaron.', 0.5, '-3%', '-5Hz'),
        ('l18', 'Sobre la meseta del Morro se libró el combate final, alrededor de los cañones.', 0.4, '-3%', '-5Hz'),
        ('l19', 'Francisco Bolognesi murió combatiendo, junto a varios de sus oficiales, entre ellos el comandante Juan Guillermo Moore.', 0.6, '-6%', '-6Hz'),
        ('l20', 'Una leyenda peruana cuenta que el coronel Alfonso Ugarte se lanzó a caballo desde el Morro, para que la bandera no cayera en manos enemigas.', 0.4, '-5%', '-6Hz'),
        ('l21', 'Los historiadores aún discuten si eso ocurrió realmente.', 0.6, '-3%', '-5Hz'),
        ('l22', 'Pero se convirtió en uno de los grandes símbolos del heroísmo peruano.', 0.5, '-3%', '-5Hz'),
        ('l23', 'Finalmente, la bandera chilena flameó en lo alto del Morro, frente al mar.', 0.5, '-5%', '-5Hz'),
        ('l24', 'En la bahía, la tripulación del monitor peruano Manco Cápac hundió su propio buque, para que no cayera en manos chilenas.', 0.5, '-3%', '-5Hz'),
        ('l25', 'La fase final del asalto había durado apenas cincuenta y cinco minutos.', 0.8, '-6%', '-6Hz'),
        ('l26', 'Pero el precio fue enorme.', 0.5, '-7%', '-7Hz'),
        ('l27', 'Chile tuvo unos ciento veinte muertos y más de trescientos heridos.', 0.4, '-5%', '-6Hz'),
        ('l28', 'Del lado peruano, las cifras varían: se habla de entre setecientos y mil muertos, y más de mil prisioneros.', 0.6, '-5%', '-6Hz'),
        ('l29', 'Con Arica en su poder, Chile aseguró un puerto clave en el norte... y la guerra cambió de rumbo.', 0.5, '-3%', '-5Hz'),
        ('l30', 'Para los aliados, fue un golpe durísimo.', 0.6, '-5%', '-6Hz'),
        ('l31', 'Hoy, cada siete de junio, dos países recuerdan esta batalla.', 0.4, '-3%', '-5Hz'),
        ('l32', 'En Chile, es el Día de la Infantería. En el Perú, el Día de la Bandera, en honor a Bolognesi y sus hombres.', 0.6, '-3%', '-5Hz'),
        ('l33', 'Una misma roca... dos memorias. Y miles de soldados que no volvieron a casa.', 0.9, '-8%', '-7Hz'),
        ('l34', '¿Qué otra batalla de la Guerra del Pacífico quieres que contemos? Déjalo en los comentarios y síguenos en Chile Contado.', 0.6, '-3%', '-5Hz'),
    ],
}
VOCES = {'cc01': 'es-CL-LorenzoNeural', 'hc01': 'es-CL-LorenzoNeural', 'hc02': 'es-CL-LorenzoNeural', 'hc03': 'es-CL-LorenzoNeural', 'hc04': 'es-CL-LorenzoNeural', 'hc05': 'es-CL-LorenzoNeural', 'hc06': 'es-CL-LorenzoNeural', 'hc07': 'es-CL-LorenzoNeural', 'hc08': 'es-CL-LorenzoNeural', 'hc09': 'es-CL-LorenzoNeural'}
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
    global VOZ
    VOZ = VOCES.get(ep, VOZ)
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
