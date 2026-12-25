WORLDS = ['Estadio de campeones', 'Barrio de detectives', 'Galápagos', 'Salvaje Oeste', 'País de los yokai',
          'Islas de Indonesia', 'Academia de ciencias', 'Templo perdido', 'Gran estepa', 'Asgard']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '«⚡ +1 jugada»'
LAVA = 'tu próxima jugada se hace sola, con un tiro loco'

# 36 · Стадион чемпионов
r('Galga Zancada', 'Esprint', 'Cuando ella está en «Frío» o más lejos, esprinta: vuelve a jugar enseguida. Una vez por ronda.',
  '¡Preparados, listos… ya! 🏃', '¡Esprint! ¡Juego otra vez!', '¡Recta final!', '¡¿Corres más que yo?!', '¡Primera en la meta!', 'Abandono la carrera…')
r('Canguro Gancho', 'Gancho', 'Tras tu cuarta jugada te lanza un gancho: caes a la lona y pierdes el turno.',
  '¡Aquí se boxea limpio! 🥊', '¡Gancho! ¡A la lona: pierdes el turno!', '¡Estoy en plena forma!', '¡Encajas bien los golpes!', '¡Fuera de combate! ¡Gano yo!', 'Cuelgo los guantes…')
r('Nutria Braza', 'Bocanada de aire', 'En su cuarta jugada sale a respirar y gana una «⚡ +1 jugada».',
  '¡Nadie nada a braza como yo! 🏊', '¡Aire! ¡Una «⚡ +1 jugada» para mí!', '¡Ya veo la pared!', '¡Vamos brazada a brazada!', '¡Oro en la piscina!', 'Glu, glu… He tragado agua…')
r('Elefante marino Pesas', 'Un respiro', 'Cuando él se acerca, levanta la barra y descansa: pierde su turno. Una vez por ronda.',
  '¡Soy el más fuerte de la playa! 🏋️', 'Uf… ¡Levantada! Descanso y pierdo el turno.', '¡Peso récord… y qué cerca estoy!', '¡Tienes más fuerza de la que parece!', '¡Récord del mundo!', 'La barra ha podido conmigo…')
r('Castor Disco', 'Tiro a puerta', f'Cuando él está en «Ardiendo», dispara el disco: te quedas sin tu {K}. Una vez por ronda.',
  '¡Queremos gol! ¡Queremos gol! 🏒', '¡Disparo! ¡Adiós a tu «⚡»!', '¡Solo ante el portero!', '¡Me paras todos los tiros!', '¡Gol! ¡Victoria!', '¡Al palo…!')
r('Cibelina Pirueta', 'Pirueta', 'La sexta jugada de la ronda se esconde en una pirueta: no la ves.',
  '¡Mira cómo giro! ⛸️', '¡Pirueta! ¡Esta jugada no se ve!', '¡Ni un solo fallo!', '¡Patinas tan bien como yo!', '¡La nota más alta!', 'Vaya patinazo…')
r('Chimpancé Anillas', 'Voltereta', 'Cuando estás en «Templado» o más cerca, da una voltereta: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Uh, uh, ah! ¡Mira qué voltereta! 🤸', '¡Voltereta! ¡Dos jugadas seguidas!', '¡Aterrizo justo en el blanco!', '¡¿También haces gimnasia?!', '¡Aterrizaje perfecto!', 'Me he soltado de las anillas…')
r('Impala Maratón', 'Puesto de agua', f'En su tercera jugada te ofrece agua en el puesto: una {K} para ti.',
  '¡Paciencia, que esto es un maratón! 🥤', '¡Agua! ¡Toma una «⚡ +1 jugada»!', '¡Vuelvo a tener fuerzas!', '¡Me estás alcanzando!', '¡Maratón completado!', 'Me he parado en el kilómetro 30…')
r('Okapi Mate', 'Pase', f'Cuando él está en «Templado» o más cerca, te da un pase: una {K} para ti. Una vez por ronda.',
  '¡Mitad jirafa, mitad cebra y todo baloncesto! 🏀', '¡Pase! ¡Toma una «⚡ +1 jugada»!', '¡Voy a por el mate!', '¡Qué buena defensa!', '¡Mate! ¡Victoria!', 'El balón no ha querido entrar…')
b('Grizzly Campeón', 'Rugido de campeón', 'En su cuarta jugada ruge tan fuerte que te quedas de piedra y pierdes el turno.',
  'Medalla de oro', f'En la quinta jugada de la ronda te quita tu {K} y se la queda.',
  '¡Soy el campeón de todos los estadios! 👑', '¡GROAR! ¡No te muevas: pierdes el turno!', '¡La medalla es mía… y tu «⚡», también!',
  '¡Ya huelo el récord!', '¡Contigo sí que hay que sudar!', '¡El campeón gana otra vez! 👑', 'Toma la copa: te la mereces…')

# 37 · Детективный квартал
r('Basset Olfato', 'Tras el rastro', 'Si estás en «Muy frío», sigue el rastro y te dice en qué mitad está el número. Una vez por ronda.',
  '¡Mi olfato nunca falla! 🔎', 'Snif, snif… ¡Pista: {k}!', '¡El rastro lleva al número!', '¡Vas tras mi rastro!', '¡Caso resuelto!', 'Se ha enfriado el rastro…')
r('Bulldog Inspector', 'Informe', 'En su cuarta jugada te informa de si el número secreto es mayor o menor que el suyo.',
  '¡Inspector de servicio! 📋', 'Informe: ¡el número es {k}!', '¡El sospechoso está al caer!', '¡¿Investigas por tu cuenta?!', '¡Caso cerrado!', 'Me han faltado pruebas…')
r('Urraca Pista', 'Pista brillante', 'En la sexta jugada de la ronda te trae una pista: la última cifra del número.',
  'Todo lo que reluce… ¡es una pista! 🔑', '¡Pista encontrada! La {k}.', '¡Las pistas me llevan al número!', '¡¿También coleccionas pistas?!', '¡La pista era buena!', 'Le he perdido la pista…')
r('Siamesa Enigma', 'Mensaje cifrado', 'Tras tu segunda jugada descifra si el número es divisible entre 3. A ti no te lo dirá.',
  'Miau. Agente en línea 🕶️', 'Descifrado. Y a ti, ni miau.', '¡Objetivo a la vista!', '¡¿Has descifrado mi clave?!', '¡Misión cumplida!', 'Me han descubierto…')
r('Paloma Mensajera', 'Mensaje urgente', 'Tras tu tercera jugada te trae un mensaje que dice si el número es par o impar.',
  '¡Currucucú! ¡Correo para detectives! ✉️', 'Mensaje: ¡el número es {k}!', '¡Vuelo directa al número!', '¡¿Has interceptado mi carta?!', '¡Carta entregada: victoria!', 'El viento se ha llevado mi carta…')
r('Cobaya Archivo', 'Expediente', 'Tras tu cuarta jugada encuentra el expediente y te dice la cifra de las decenas.',
  '¡En mi archivo hay de todo! 🗂️', '¡Expediente encontrado! La {k}.', '¡El caso empieza a cuadrar!', '¡¿Estás hojeando mi archivo?!', '¡Caso archivado: victoria!', 'Se me ha traspapelado…')
r('Koala Huella', 'Huellas dactilares', 'Cuando él está en «Templado» o más cerca, toma las huellas y averigua si el número es par o impar. A ti no te lo dirá. Una vez por ronda.',
  '¡Los koalas tenemos huellas como las tuyas! 🖐️', 'Huellas tomadas… Ya sé algo más.', '¡Las huellas no mienten: está cerca!', '¡¿Has encontrado mis huellas?!', '¡El laboratorio lo confirma: gano yo!', 'Se han borrado las huellas…')
r('Estornino Cotilla', 'Cotilleo', 'En la quinta jugada de la ronda se va de la lengua y te dice en qué mitad está el número.',
  '¿Te cuento un cotilleo? ¡Tengo cien! 🗣️', 'Chsss, que no salga de aquí: ¡{k}!', '¡Dicen que el número está al lado!', '¡¿Estás poniendo la oreja?!', '¡Todo el mundo habla de mi victoria!', 'Me he quedado sin cotilleos…')
r('Mapache Ganzúa', 'Dedos ligeros', f'Tras tu tercera jugada te vacía el bolsillo: te quita tu {K} y se la queda.',
  '¡Yo solo pasaba por aquí! 🔓', '¡Clic! ¡Tu «⚡», a mi bolsillo!', '¡La cerradura ya casi cede!', '¡¿Me has pillado?!', '¡Je, je, qué arte tengo!', 'Con las manos en la masa…')
b('Pantera Fantasma', 'Cortina de humo', 'En la cuarta jugada de la ronda desaparece entre el humo: no ves sus jugadas hasta el final de la ronda.',
  'El robo del siglo', 'Cuando ella se aleja, te quita tu «⚡ +1 jugada» y se la queda. Una vez por ronda.',
  '¡A mí nadie me ha pillado jamás! 👑', '¡Puf! ¡Búscame entre el humo!', '¡El robo del siglo! ¡Me llevo tu «⚡»!',
  '¡Ya casi tengo el número entre las garras!', '¡Me sigues la pista!', '¡Nadie atrapa a la Fantasma! 👑', 'Me has cazado… Nadie investiga como tú.')

# 38 · Галапагосы
r('Iguana Salitre', 'Estornudo salado', 'Cuando ella se aleja, estornuda sal: pierdes el turno. Una vez por ronda.',
  '¡Buceo en el mar para comer algas! 🧂', '¡Achís! ¡Cuánta sal! Pierdes el turno.', '¡Tomo el sol junto al número!', '¡Has buceado más hondo que yo!', '¡Victoria con mucho salero!', 'Me vuelvo a mi roca calentita…')
r('Piquero Tango', 'Baile de patas azules', 'Cuando estás en «Ardiendo», se pone a bailar: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Mira qué patas azules tengo! 🩰', '¡Tango! ¡Dos jugadas seguidas!', '¡Voy bailando hasta el número!', '¡¿Bailas mejor que yo?!', '¡El baile de la victoria!', 'He perdido el paso…')
r('Fragata Globo', 'Globo rojo', 'Cuando estás en «Templado» o más cerca, hincha el globo rojo de su garganta: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¿Ves mi globo rojo? 🔴', '¡Puf! ¡Mis jugadas no se ven!', '¡Planeo sobre el número!', '¡¿Vuelas detrás de mí?!', '¡Victoria por todo lo alto!', 'Se me ha desinflado el globo…')
r('Pinzón Darwin', 'Observación', 'En su tercera jugada comparte contigo una observación: si el número es divisible entre 3.',
  '¡Mi pico ayudó a entender la evolución! 🔬', 'Observación: ¡el número es {k}!', '¡Mi teoría se confirma!', '¡¿También investigas?!', '¡Victoria científica!', 'Tendré que evolucionar…')
r('León marino Siesta', 'Bostezo contagioso', 'En su cuarta jugada bosteza tan a gusto que te entra sueño: pierdes el turno.',
  'Uaaah… ¡Qué bien calienta el sol! 😴', 'Uaaah… ¿Te entra sueño? ¡Pierdes el turno!', '¡Hasta tumbado estoy cerca!', '¡Me has despertado!', '¡He ganado sin levantarme!', 'Sigo con mi siesta…')
r('Pez volador Espuma', 'Entre la espuma', 'La segunda jugada de la ronda se pierde entre la espuma: no la ves.',
  '¡Vuelo por encima de las olas! 🌊', '¡Chof! ¡La espuma tapa esta jugada!', '¡Vuelo directo al número!', '¡¿Tú también sabes volar?!', '¡Victoria voladora!', 'Pues nada… ¡al agua, patos!')
r('Cormorán Alicorto', 'Un pez para ti', f'Cuando él está en «Muy frío», comparte un pez contigo: una {K} para ti. Una vez por ronda.',
  'Volar no sé… ¡pero bucear, sí! 🐟', '¡Toma un pez… y una «⚡ +1 jugada»!', '¡Buceo directo al número!', '¡Buceas mejor que yo!', '¡Victoria sin levantar el vuelo!', 'Se me ha escapado el pez…')
r('Lagartija Flexiones', 'Flexiones', 'En su segunda jugada hace flexiones sobre una piedra y gana una «⚡ +1 jugada».',
  '¡Un, dos, un, dos! ¡Flexiones! 💪', '¡Hechas! ¡Una «⚡ +1 jugada» para mí!', '¡Estoy hecha un toro!', '¡¿Tienes más fuerza que yo?!', '¡Victoria a pulso!', 'No puedo ni una más…')
r('Gavilán Cactus', 'Vista desde el cactus', 'Tras tu cuarta jugada mira desde su cactus y te dice si el número secreto es mayor o menor que el tuyo.',
  '¡Desde un cactus se ve todo! 🦅', 'Desde aquí lo veo: ¡el número es {k}!', '¡Doy vueltas sobre el número!', '¡Tienes vista de gavilán!', '¡Victoria desde las alturas!', 'Esta vez he pinchado…')
b('Patriarca Jorge', 'Sabiduría de siglos', 'Ya al empezar la ronda sabe en qué mitad está el número. A ti no te lo dirá.',
  'Acelerón de tortuga', 'Si estás en «Frío» o más lejos, acelera de repente: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Tengo doscientos años: lo he visto todo! 👑', 'Sabiduría de siglos: ya sé dónde buscar.', '¡Acelerón de tortuga! ¡Dos jugadas seguidas!',
  'Despacito y buena letra… ¡ya llego!', '¡Cuánto sabes para tu edad!', '¡Gana la sabiduría! 👑', 'Te cedo esta isla…')

# 39 · Дикий Запад
r('Perrito de pradera Guau', 'Voz de alarma', 'Cuando estás en «Ardiendo», te ladra una pista: si el número es par o impar. Una vez por ronda.',
  '¡Guau! ¡Estoy de guardia! 🐕', '¡Guau, guau! ¡El número es {k}!', '¡Veo el número desde mi montículo!', '¡¿Qué haces junto a mi madriguera?!', '¡Guau! ¡Victoria!', 'Me escondo en mi madriguera…')
r('Coyote Vagabundo', 'Aullido a la luna', 'En la tercera jugada de la ronda aúlla a la luna: hasta el final de la ronda solo ves las dos últimas jugadas.',
  '¡Recorro la pradera sin rumbo! 🐺', '¡Auuuu! ¡Solo recuerdas dos jugadas!', '¡Huelo el número!', '¡¿Tú también vagas por aquí?!', '¡Aullido de victoria!', 'Me pierdo en la puesta de sol…')
r('Serpiente Maracas', 'Cascabel', 'Si estás en «Muy frío», agita el cascabel: te quedas de piedra y pierdes el turno. Una vez por ronda.',
  '¡Chaca, chaca! Es mi forma de saludar 🐍', '¡Chaca, chaca! ¡Quieto todo el mundo! Pierdes el turno.', '¡Me deslizo hacia el número!', '¡¿No te asusta mi cascabel?!', '¡Chaca, chaca! ¡Victoria con ritmo!', 'Me escondo bajo una piedra…')
r('Mustang Viento', 'Galope', 'En su segunda jugada sale al galope: vuelve a jugar enseguida.',
  '¡A mí no hay quien me dome! 🐎', '¡Al galope! ¡Juego otra vez!', '¡Galopo directo al número!', '¡¿Cabalgas detrás de mí?!', '¡Victoria a rienda suelta!', 'Me vuelvo a la pradera…')
r('Puercoespín Chincheta', 'Púas', 'Cuando él está en «Frío» o más lejos, eriza las púas: te pinchas y pierdes el turno. Una vez por ronda.',
  '¡No te aconsejo abrazarme! 📌', '¡Ay! ¡Pinchazo! Pierdes el turno.', '¡Voy a clavarla en el blanco!', '¡¿No te doy miedo?!', '¡Victoria punzante!', 'Me hago una bola…')
r('Correcaminos Polvareda', 'A toda mecha', 'Cuando él está en «Muy frío», sale disparado: vuelve a jugar enseguida. Una vez por ronda.',
  '¡Mic, mic! ¡A que no me pillas! 💨', '¡Mic, mic! ¡Juego otra vez!', '¡Corro directo al número!', '¡¿Cómo corres tanto?!', '¡Mic, mic! ¡Victoria!', 'Solo queda la polvareda…')
r('Mochuelo Madriguera', 'Un vistazo', 'Tras tu segunda jugada saca la cabeza de la madriguera y averigua si el número secreto es mayor o menor que el tuyo. A ti no te lo dirá.',
  '¡Vivo bajo tierra, como un topo! 🦉', 'Me asomo… y ya sé algo más.', '¡Veo el número desde aquí abajo!', '¡¿Has mirado en mi madriguera?!', '¡Victoria subterránea!', 'Cada mochuelo a su olivo…')
r('Lagarto Abalorio', 'Mordisco', f'En su cuarta jugada le da un mordisco a tu {K}: te quedas sin ella.',
  '¡Mi piel parece hecha de abalorios! 🦎', '¡Ñam! ¡Adiós a tu «⚡»!', '¡Repto hacia el número!', '¡¿Lo has esquivado?!', '¡Otra victoria para mi collar!', 'Me voy a la sombra…')
r('Berrendo Horquilla', 'Carrerilla', 'Cada tres jugadas tuyas coge carrerilla: en su próximo turno hace dos jugadas seguidas.',
  '¡Soy el más rápido de la pradera! 🦌', '¡Carrerilla! ¡Dos jugadas seguidas!', '¡Voy lanzado hacia el número!', '¡¿Me estás alcanzando?!', '¡Victoria a toda pastilla!', 'Me he quedado sin aliento…')
b('Sheriff Bisonte', '¡Manos arriba!', 'Cuando activas tu «⚡ +1 jugada», el sheriff grita «¡Manos arriba!»: pierdes la próxima jugada. Una vez por ronda.',
  'Confiscación', f'En la sexta jugada de la ronda confisca tu {K} y se la queda.',
  '¡En este pueblo la ley soy yo! 👑', '¡Manos arriba! ¡Pierdes el turno!', '¡Confisco tu «⚡»!',
  '¡El número ya está casi arrestado!', '¡Juegas limpio, así me gusta!', '¡Gana la ley! 👑', 'Te entrego mi placa: has ganado…')

# 40 · Страна ёкаев
r('Kappa Pepinillo', 'Pepinillo', 'Cuando él está en «Muy frío», se zampa un pepinillo y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡No derrames el agua de mi cabeza! 🥒', '¡Crac, crac! ¡Una «⚡ +1 jugada» para mí!', '¡El pepinillo me guía!', '¡¿Me has hecho una reverencia?!', '¡Victoria crujiente!', 'Bah… ¡Me importa un pepino!')
r('Tengu Abanico', 'Abanico', 'Cada cuatro jugadas suyas agita el abanico y tu próxima jugada se hace sola: un tiro loco.',
  '¡Soy un espíritu con alas de cuervo! 🍃', '¡Fiuuu! ¡Tu jugada sale volando!', '¡El viento me lleva al número!', '¡¿El viento no te tumba?!', '¡Victoria viento en popa!', 'Vuelvo volando a mi montaña…')
r('Nekomata Doscolas', 'Dos colas', 'En su segunda jugada sacude las dos colas: en su próximo turno hace dos jugadas seguidas.',
  '¡Miau! Más valen dos colas que una 🐈', '¡Miau! ¡Dos jugadas seguidas!', '¡Mi farolillo alumbra el número!', '¡¿Ves en la oscuridad?!', '¡Miauravilloso!', 'Se me ha apagado el farolillo…')
r('Kamaitachi Ráfaga', 'Ráfaga de viento', 'Tras tu segunda jugada, una ráfaga se lleva tus jugadas: no ves tus propias jugadas hasta el final de la ronda.',
  '¡Fsss! Soy un viento con uñitas 🌀', '¡Fsss! ¡No ves tus jugadas!', '¡Giro alrededor del número!', '¡¿Has aguantado el vendaval?!', '¡Victoria como un torbellino!', 'Se ha calmado el viento…')
r('Kodama Murmullo', 'Susurro del bosque', 'En la cuarta jugada de la ronda el bosque empieza a susurrar: hasta el final de la ronda solo ves las dos últimas jugadas.',
  'Chsss… Vivo en un árbol muy viejo 🌳', 'Chsss… Solo recuerdas dos jugadas…', 'El bosque susurra: ¡está cerca!', '¿Oyes el bosque?', '¡Victoria del bosque!', 'Me pierdo entre las hojas…')
r('Amabie Resplandor', 'Profecía', 'Al empezar la ronda tiene una visión y averigua si el número es divisible entre 5. A ti no te lo dirá.',
  '¡Traigo buenos presagios! ✨', 'He tenido una visión… Ya sé algo más.', '¡Mis escamas brillan: está cerca!', '¿Crees en las profecías?', '¡Se ha cumplido: victoria!', 'Mi profecía ha fallado…')
r('Yuki-onna Copo', 'Ventisca', 'En la quinta jugada de la ronda levanta una ventisca: no ves sus jugadas hasta el final de la ronda.',
  'Bailo con los copos de nieve ❄️', 'Uuuh… ¡Ventisca! ¡Mis jugadas no se ven!', '¡La ventisca me lleva al número!', '¡¿No tienes frío?!', '¡Victoria blanca como la nieve!', 'Me derrito…')
r('Zashiki-warashi Suerte', 'La suerte se muda', f'En su tercera jugada se va de casa y se lleva la suerte: te quita tu {K} y se la queda.',
  '¡Ji, ji! ¡Donde estoy yo, hay suerte! 🎎', '¡La suerte se viene conmigo… y tu «⚡», también!', '¡La suerte está de mi lado!', '¡Qué suerte tienes!', '¡Ji, ji! ¡Qué suerte la mía!', 'La suerte se ha ido contigo…')
r('Macaco Onsen', 'Vapor del manantial', 'En la segunda jugada de la ronda sube vapor del manantial: hasta el final de la ronda solo ves las dos últimas jugadas.',
  'Aaah, qué gustito de agua caliente… ♨️', '¡Vapor! ¡Solo recuerdas dos jugadas!', '¡Hasta en remojo estoy cerca!', '¡¿Tú también quieres un baño?!', '¡Victoria calentita!', 'Se ha enfriado el agua…')
b('Rey Oni', 'Tambor', 'En su tercera jugada toca el tambor: hasta el final de la ronda solo ves las dos últimas jugadas.',
  'Fuerza de oni', f'Cuando él está en «Frío» o más lejos, te quita tu {K} y se la queda. Una vez por ronda.',
  'No temas: ¡soy un oni bueno! 👑', '¡BUM, BUM! ¡Solo recuerdas dos jugadas!', '¡Fuerza de oni! ¡Me quedo con tu «⚡»!',
  '¡El tambor retumba: está cerca!', '¡Qué valentía la tuya!', '¡Gana el rey de los oni! 👑', 'Has vencido al oni…')

# 41 · Острова Индонезии
r('Orangután Borneo', 'Paraguas de hoja', 'Si estás en «Frío» o más lejos, tapa tu jugada con una hoja: no la ves. Una vez por ronda.',
  '¡Saludos desde la selva de Borneo! 🌿', '¡Bajo la hoja, tu jugada no se ve!', '¡Con estos brazos llego seguro!', '¡¿Sabes trepar a los árboles?!', '¡Victoria en plena selva!', 'Me voy bajo la lluvia…')
r('Estornino Perla', 'Canción con pista', 'En la segunda jugada de la ronda te canta una pista: si el número es par o impar.',
  '¡Solo vivo en Bali! 🐦', 'La, la, la… ¡El número es {k}!', '¡Esto me suena a victoria!', '¡¿Cantas mejor que yo?!', '¡Y ahora canto victoria!', 'Canté victoria antes de tiempo…')
r('Cálao Yelmo', 'Un higo', f'Tras tu cuarta jugada te trae un higo: una {K} para ti.',
  '¿Ves mi yelmo? ¡Es parte del pico! 🍈', '¡Toma un higo… y una «⚡ +1 jugada»!', '¡Vuelo hacia el número!', '¡¿Me has adelantado?!', '¡Victoria con yelmo y todo!', 'Yo solo pierdo de higos a brevas…')
r('Tapir Pijama', 'Sueño en pijama', 'Cada cuarto turno se queda dormido y lo pierde.',
  '¡Yo siempre voy en pijama! 🛌', 'Uaaah… Pierdo el turno.', '¡A tientas voy hacia el número!', '¡Chsss, que me despiertas!', '¡Victoria en pijama!', 'A la cama, que hay que descansar…')
r('Loris Despacito', 'Muy despacito', 'Tras tu tercera jugada se queda pensando muy despacio y pierde su turno.',
  'Hooola… No teeengo priiisa 🦥', 'Peeensando… Pierdo el turno.', 'Leeento… ¡pero llego!', '¡Vas muuuy deprisa!', 'Poquito a poco… ¡victoria!', 'No me ha dado tieeempo…')
r('Násico Narizotas', 'Nariz trompeta', 'Si estás en «Frío» o más lejos, toca la trompeta con la nariz tan fuerte que hasta el final de la ronda solo ves las dos últimas jugadas. Una vez por ronda.',
  '¿Ves mi nariz? ¡La más grande de la selva! 👃', '¡TUUUT! ¡Solo recuerdas dos jugadas!', '¡Mi nariz huele el número!', '¡Qué buen olfato tienes!', '¡Victoria por narices!', 'Me quedo con un palmo de narices…')
r('Pez mandarín Carnaval', 'Carnaval de colores', 'Cuando él se aleja, se enciende de colores: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Soy el pez más colorido del arrecife! 🎨', '¡Destello! ¡Mis jugadas no se ven!', '¡Nado hacia el número!', '¡¿Ves a través de mis colores?!', '¡Victoria a todo color!', 'Me he quedado sin colores…')
r('Binturong Palomitas', 'Convite', f'Tras tu tercera jugada te invita a palomitas: una {K} para ti y otra para él.',
  '¡Huelo a palomitas, de verdad! 🍿', '¡Invito yo! ¡Una «⚡ +1 jugada» para cada uno!', '¡Trepo hacia el número!', '¡Me has encontrado!', '¡Victoria de película!', 'Me voy a echar una cabezadita…')
r('Oso malayo Solete', 'Miel', f'Cuando él está en «Muy caliente» o más cerca, reparte miel de pura alegría: una {K} para ti y otra para él. Una vez por ronda.',
  '¿Ves el sol de mi pecho? ¡Ese soy yo! 🍯', '¡Miel! ¡Una «⚡ +1 jugada» para cada uno!', '¡Huele a miel: está cerca!', '¡¿Has encontrado mi miel?!', '¡Victoria dulce como la miel!', 'Con la miel en los labios…')
b('Rey Komodo', 'Agarrón', 'Tras tu cuarta jugada te agarra: no puedes moverte y pierdes el turno.',
  'Presa', 'En su tercera jugada gana una «⚡ +1 jugada».',
  '¡Soy el lagarto más grande del mundo! 👑', '¡Te tengo! ¡Pierdes el turno!', '¡Buena presa! ¡Una «⚡ +1 jugada» para mí!',
  '¡El número ya está entre mis fauces!', '¡Cuánto valor tienes!', '¡Gana el rey de la isla! 👑', 'Me voy a tumbar al sol…')

# 42 · Академия учёных
r('Murciélago Sonar', 'Ecolocalización', 'Cada dos jugadas suyas escucha el eco y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá.',
  '¡Yo veo con las orejas! 🦇', 'El eco responde… Ya sé algo más.', '¡El eco me lleva al número!', '¡¿Tú también oyes el eco?!', '¡Victoria de oído!', 'Se ha apagado el eco…')
r('Corneja Engranaje', 'Invento', 'Tras tu segunda jugada monta un aparato y te dice la cifra de las decenas.',
  '¡Yo invento de todo! ⚙️', '¡El aparato marca la {k}!', '¡Los cálculos cuadran!', '¡¿También inventas cosas?!', '¡El invento funciona!', 'Se fastidió el invento…')
r('Capuchino Probeta', 'Reacción', 'En la quinta jugada de la ronda la probeta burbujea y tu próxima jugada se hace sola: un tiro loco.',
  '¡La química es divertida! 🧪', '¡Glub, glub! ¡Tu jugada sale disparada!', '¡La reacción va de maravilla!', '¡¿Has mezclado lo mismo que yo?!', '¡El experimento es un éxito!', '¡Bum! Adiós, probeta…')
r('Rata topo Geóloga', 'Excavación', 'Si estás en «Frío» o más lejos, excava y averigua la cifra de las decenas. A ti no te la dirá. Una vez por ronda.',
  '¡Vivo bajo tierra y apenas envejezco! ⛏️', 'He cavado hondo… Ya sé algo más.', '¡Capa a capa, voy llegando!', '¡¿Estás cavando a mi lado?!', '¡Qué gran hallazgo!', 'Se ha hundido el túnel…')
r('Loro Políglota', 'En todos los idiomas', 'En su segunda jugada te anuncia si el número es divisible entre 3.',
  '¡Hablo cien idiomas! 💬', 'Atención: ¡el número es {k}!', '¡Lo tengo en la punta de la lengua!', '¡¿Me entiendes?!', '¡Victoria en cien idiomas!', 'Se me lengua la traba…')
r('Coatí Matraz', 'Análisis', 'Cuando estás en «Templado» o más cerca, hace un análisis y averigua si el número es divisible entre 5. A ti no te lo dirá. Una vez por ronda.',
  '¡Mi cola a rayas parece una regla! ⚗️', 'Análisis listo. Y no te lo digo.', '¡La fórmula cuadra!', '¡¿Revisas mis cálculos?!', '¡Victoria de laboratorio!', 'Se me ha roto el matraz…')
r('Abeja Geómetra', 'Hexágonos', 'Tras tu tercera jugada dibuja un panal y te dice si el número es divisible entre 5.',
  '¡Mis celdas son hexágonos perfectos! 📐', '¡Bzzz! ¡El número es {k}!', '¡Todo encaja!', '¡¿Sabes geometría?!', '¡Victoria por los seis costados!', 'Se me ha roto el compás…')
r('Alpaca Delineante', 'Plano', 'Cuando ella está en «Ardiendo», despliega su plano y te enseña la cifra de las decenas. Una vez por ronda.',
  '¡Dibujo puentes y torres! 📏', '¡Mira el plano! La {k}.', '¡Todo va según el plano!', '¡¿Tú también haces planos?!', '¡Victoria bien construida!', 'Se me ha arrugado el plano…')
r('Jerbillo Ensayo', 'Experimento', 'Cuando él se acerca, hace un experimento y averigua la última cifra. A ti no te la dirá. Una vez por ronda.',
  '¡La experiencia es la madre de la ciencia! 🧫', '¡Ha funcionado! Ya sé algo más…', '¡Mi experimento lo confirma!', '¡¿Repites mi experimento?!', '¡Queda demostrado: gano yo!', 'Ensayo… y error.')
b('Rectora Lechuza', 'Examen', 'Ya al empezar la ronda sabe la última cifra del número. A ti no te la dirá.',
  'Pista de la rectora', 'Tras tu tercera jugada juega limpio y te dice esa misma cifra: la última.',
  '¡Te doy la bienvenida a la Academia! 👑', 'Yo sé la respuesta. A ver si tú también.', '¡Pista de la rectora! La {k}.',
  '¡El examen está casi aprobado!', '¡Vas para matrícula de honor!', '¡Fin del examen: gano yo! 👑', 'Te pongo un sobresaliente…')

# 43 · Затерянный храм
r('Quetzal Esmeralda', 'Pluma sagrada', 'Cuando estás en «Ardiendo», deja caer una pluma sagrada y te dice en qué mitad está el número. Una vez por ronda.',
  '¡Soy el ave sagrada del templo! 🪶', 'La pluma dice: ¡{k}!', '¡La pluma me lleva al número!', '¡¿Has encontrado mi pluma?!', '¡Una victoria de esmeralda!', 'Me vuelvo a la selva…')
r('Aullador Vozarrón', 'Aullido', 'Cuando estás en «Muy caliente» o más cerca, aúlla por toda la selva: hasta el final de la ronda solo ves las dos últimas jugadas. Una vez por ronda.',
  '¡Se me oye a cinco kilómetros! 📣', '¡UUUAAAH! ¡Solo recuerdas dos jugadas!', '¡Aúllo de alegría: está cerca!', '¡¿Todavía me oyes?!', '¡Victoria a grito pelado!', 'Me he quedado afónico…')
r('Pecarí Arqueólogo', 'A escarbar', 'En su cuarta jugada desentierra una pista y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Oinc! ¡Desentierro secretos antiguos! 🐗', '¡Oinc! Algo he desenterrado… y no es un hueso.', '¡Escarbo hacia el número!', '¡¿Estás escarbando aquí al lado?!', '¡Oinc! ¡Victoria!', 'Ni un triste hueso…')
r('Mono araña Cincomanos', 'La quinta mano', f'Tras tu segunda jugada agarra tu {K} con la cola y se la queda.',
  '¡Tengo cinco manos: una es la cola! 🐒', '¡Zas, con la cola! ¡Me quedo con tu «⚡»!', '¡Ya casi lo alcanzo!', '¡Qué agilidad tienes!', '¡Esta victoria traerá cola!', 'Se me ha cansado la cola…')
r('Basilisco Plisplás', 'Carrera sobre el agua', 'Cuando él está en «Frío» o más lejos, corre sobre el agua: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Corro sobre el agua! 💧', '¡Plis, plas! ¡Dos jugadas seguidas!', '¡Corro directo al número!', '¡¿Tú también corres sobre el agua?!', '¡He ganado en un plisplás!', 'Glu, glu… Me hundo…')
r('Kinkajú Noctámbulo', 'Cae la noche', 'En la sexta jugada de la ronda cae la noche: no ves sus jugadas hasta el final de la ronda.',
  '¡Yo salgo a pasear de noche! 🌙', '¡Ya es de noche! ¡Mis jugadas no se ven!', '¡A oscuras veo el número!', '¡¿No te da miedo la oscuridad?!', '¡Victoria nocturna!', 'Amanece… Me voy a dormir.')
r('Ocelote Motitas', 'Emboscada', 'Su cuarta jugada se esconde entre las hojas: no la ves.',
  '¡Mis motitas me esconden entre las hojas! 🐆', '¡Chsss! ¡Esta jugada no se ve!', '¡Me acerco sigiloso al número!', '¡¿Has descubierto mi escondite?!', '¡Un salto… y victoria!', 'Ha fallado la emboscada…')
r('Tamandúa Lametón', 'Lengua larga', f'En su tercera jugada le da un lametón a tu {K}: te quedas sin ella.',
  '¡Mi lengua es más larga que mi cabeza! 👅', '¡Slurp! ¡Adiós a tu «⚡»!', '¡Ya saboreo el número!', '¡¿Has esquivado mi lengua?!', '¡Victoria para chuparse los dedos!', 'Se me ha cansado la lengua…')
r('Guacamayo Antorcha', 'Alas de fuego', 'En su tercera jugada bate sus alas de fuego y tu próxima jugada se hace sola: un tiro loco.',
  '¡Mis plumas arden como una antorcha! 🔥', '¡Flap! ¡Tu jugada sale volando!', '¡Vuelo hacia el número!', '¡¿Brillas más que yo?!', '¡Victoria al rojo vivo!', 'Se me han apagado las plumas…')
b('Jefe Jaguar Balam', 'Mirada del jefe', 'Cuando él se aleja, te mira de tal forma que te quedas de piedra y pierdes el turno. Una vez por ronda.',
  'Intercambio de regalos', 'En su primera jugada intercambia contigo las «⚡ +1 jugada»: las tuyas para él, las suyas para ti.',
  '¡Soy el jefe del Templo perdido! 👑', '¡Mírame a los ojos! ¡Pierdes el turno!', '¡Intercambio de regalos! ¡Cambiamos los «⚡»!',
  '¡El templo me revela el número!', '¡El templo te abre sus puertas!', '¡Gana el jefe! 👑', 'El templo es tuyo…')

# 44 · Великая степь
r('Manul Malas Pulgas', 'Mirada ceñuda', f'Tras tu cuarta jugada frunce tanto el ceño que tu {K} se apaga: te quedas sin ella.',
  'Yo no sonrío. Nunca 😾', '¡Hmf! ¡Adiós a tu «⚡»!', 'De mal humor… ¡pero cerca!', '¡¿Me has hecho reír?!', 'He ganado. Y sigo sin sonreír.', 'Hmf… Vale.')
r('Saiga Napias', 'Tormenta de polvo', 'Cuando él está en «Muy frío», su jugada se pierde entre el polvo: no la ves. Una vez por ronda.',
  '¡Mi nariz filtra el polvo de la estepa! 🏜️', '¡Polvo! ¡Esta jugada no se ve!', '¡Corro hacia el número!', '¡¿Corres a mi lado?!', '¡Victoria en la estepa!', 'Estoy hecho polvo…')
r('Caballo Przewalski Bayo', 'Galope', 'Tras tu segunda jugada sale al galope: en su próximo turno hace dos jugadas seguidas.',
  '¡Soy el último caballo salvaje de la Tierra! 🐴', '¡Al galope! ¡Dos jugadas seguidas!', '¡Al trote, al galope… ya llego!', '¡Galopas tan bien como yo!', '¡Victoria al galope!', 'Me vuelvo a la estepa…')
r('Kulán Centella', 'Carrera', 'Cada cuatro jugadas suyas vuelve a jugar enseguida.',
  '¡Soy más rápido que el viento! 🏇', '¡A la carrera! ¡Juego otra vez!', '¡Ya casi alcanzo el número!', '¡¿Me ganas al galope?!', '¡Victoria relámpago!', 'No puedo dar ni un paso más…')
r('Camello Caravana', 'Caravana', f'En la sexta jugada de la ronda llega la caravana: una {K} para ti y otra para él.',
  '¡Dos jorobas, el doble de provisiones! 🐫', '¡La caravana! ¡Una «⚡ +1 jugada» para cada uno!', '¡La caravana va hacia el número!', '¡Has alcanzado mi caravana!', '¡La caravana llega… y gana!', 'La caravana se aleja…')
r('Suslik Periscopio', 'Arriba el periscopio', 'Cuando él se aleja, se pone de pie, mira a lo lejos y averigua la cifra de las decenas. A ti no te la dirá. Una vez por ronda.',
  '¡Me pongo de pie y miro a lo lejos! 🐿️', '¡Fiii! He visto algo…', '¡Veo el número a lo lejos!', '¡¿Tú también vigilas?!', '¡Fiii! ¡Victoria!', 'Abajo el periscopio…')
r('Avutarda Marquesa', 'Aires de grandeza', 'Tras tu tercera jugada pasa a tu lado con tanta pompa que tienes que esperar: pierdes el turno.',
  '¡Soy el ave voladora más pesada! 🦃', '¡Abre paso! ¡Pierdes el turno!', '¡Me acerco con elegancia!', '¡¿Te das más aires que yo?!', '¡Una victoria de alta cuna!', 'Se me han bajado los humos…')
r('Turón Jaspeado', 'Cola en alto', 'En su segunda jugada levanta la cola: hasta el final de la ronda solo ves las dos últimas jugadas.',
  '¡Tengo más colores que una alfombra! 🦨', '¡Cola en alto! ¡Solo recuerdas dos jugadas!', '¡Ando rondando el número!', '¡¿No te he asustado?!', '¡Victoria de todos los colores!', 'Corro a mi madriguera…')
r('Zorro corsac Ocaso', 'Crepúsculo', 'Cuando él se acerca, anochece en la estepa: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡No hay zorro más astuto en la estepa! 🦊', '¡Anochece! ¡No ves tus jugadas!', '¡La astucia me guía!', '¡¿Tienes más astucia que yo?!', '¡Soy más listo que el hambre!', 'Me has ganado en astucia…')
b('Gran Kan Águila', 'En picado', 'Si estás en «Frío» o más lejos, se lanza en picado sobre ti y tu próxima jugada se hace sola: un tiro loco. Una vez por ronda.',
  'Vista de águila', 'Cuando él está en «Ardiendo», mira desde lo alto y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Soy el kan de esta estepa! 👑', '¡En picado! ¡Tu jugada sale volando!', 'Desde lo alto se ve todo… Ya sé algo más.',
  '¡Tengo el número entre mis garras!', '¡Tienes vista de águila!', '¡Gana el kan! 👑', 'La estepa es tuya…')

# 45 · Асгард
r('Sleipnir Ochopatas', 'Ocho patas', 'Cuando él está en «Muy frío», galopa con las ocho patas: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Tengo ocho patas: a ver si me pillas! 🐎', '¡Ocho patas! ¡Dos jugadas seguidas!', '¡Cruzo los mundos hacia el número!', '¡¿Cabalgas conmigo?!', '¡Victoria a ocho patas!', 'Me he hecho un lío con las patas…')
r('Cuervo Hugin', 'Pensamiento', 'Cuando estás en «Templado» o más cerca, da la vuelta al mundo y averigua si el número secreto es mayor o menor que el tuyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Soy Hugin! Significa «pensamiento» 🪶', '¡Vuelta al mundo! Ya sé algo más…', '¡Voy directo al grano!', '¡Qué deprisa piensas!', '¡Victoria muy bien pensada!', 'Se me ha ido el santo al cielo…')
r('Ardilla Ratatosk', 'Noticias del Fresno', 'En su segunda jugada sube por el Fresno hasta el águila y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Subo y bajo por el Fresno del Mundo! 📯', 'Noticias del Fresno… Ya sé algo más.', '¡Corro hacia el número!', '¡¿Cómo corres tan deprisa?!', '¡Extra, extra! ¡He ganado yo!', 'Me voy por las ramas…')
r('Lobezno Fenrir', 'Dientecitos', f'Tras tu primera jugada roe tu {K}: te quedas sin ella.',
  '¡Grrr! ¡De mayor seré enorme! 🐺', '¡Ñac, ñac! ¡Adiós a tu «⚡»!', '¡Huelo el número!', '¡¿No te asusta mi «grrr»?!', '¡Auuu! ¡Victoria!', 'Me voy con mi mamá…')
r('Cabritillo Tronador', 'Trueno', 'Cada tres jugadas suyas retumba un trueno: pierdes el turno.',
  '¡Beee! ¡Tiro del carro del trueno! 🌩️', '¡CATAPUM! ¡Pierdes el turno!', '¡El trueno me lleva al número!', '¡¿No te asustan los truenos?!', '¡Victoria atronadora!', 'Ya ha pasado la tormenta…')
r('Jotun Carámbano', 'Helada', 'Tras tu segunda jugada sopla un aliento helado: te quedas de hielo y pierdes el turno.',
  '¡Soy un gigante de hielo pequeñito! ❄️', '¡Fuuu! ¡De hielo! Pierdes el turno.', '¡Patino hacia el número!', '¡¿Ni un escalofrío?!', '¡Victoria helada!', 'Gota a gota… me derrito.')
r('Valquiria Sigrun', 'Sobre las nubes', 'En la tercera jugada de la ronda sube por encima de las nubes: no ves sus jugadas hasta el final de la ronda.',
  '¡Yo elijo a los más valientes! ⚔️', '¡Arriba! ¡Mis jugadas no se ven!', '¡Vuelo hacia el número!', '¡Luchas con valor!', '¡Gloria y victoria!', 'Me vuelvo al Valhalla…')
r('Gata Freya', 'Ronroneo', 'Tras tu primera jugada ronronea tan dulce que te entra sueño: hasta el final de la ronda solo ves las dos últimas jugadas.',
  '¡Tiro del carro de la diosa! 🐈', 'Prrr… ¡Solo recuerdas dos jugadas!', '¡Ronroneo junto al número!', '¡¿Me estás acariciando?!', '¡Requetemiau! ¡Victoria!', 'Me voy al bosque…')
r('Osezno Berserker', 'Furia', 'Al empezar la ronda se enfurece y levanta una nube de nieve: no ves sus jugadas hasta el final de la ronda.',
  '¡Grrr! ¡Doy miedo… casi! 🐻', '¡GRRR! ¡Mis jugadas no se ven!', '¡La furia me lleva al número!', '¡¿Ni un poquito de miedo?!', '¡Victoria furiosa!', 'Ya se me ha pasado el enfado…')
b('Serpiente Jormungand', 'Tormenta', 'En su cuarta jugada desata una tormenta y tu próxima jugada se hace sola: un tiro loco.',
  'Niebla marina', 'Si estás en «Muy frío», la niebla cubre el mar: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Rodeo el mundo entero con mi cola! 👑', '¡Tormenta! ¡Tu jugada va a la deriva!', '¡Niebla! ¡Mis jugadas no se ven!',
  '¡El número ya está entre mis anillos!', '¡Has cruzado mi mar!', '¡Gana la Serpiente del Mundo! 👑', 'Suelto mi cola…')
