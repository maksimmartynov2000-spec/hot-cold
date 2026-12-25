WORLDS = ['Nueva Zelanda', 'Amazonia', 'Escuela de magia', 'Ciudad de superhéroes', 'Trono del tiempo']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '«⚡ +1 jugada»'
LAVA = 'tu próxima jugada se hace sola, con un tiro loco'

# 46 · Новая Зеландия
r('Kiwi Ovillo', 'Pico sensible', 'Cuando estás en «Muy caliente» o más cerca, olfatea el suelo con la punta del pico y te dice en qué mitad está el número. Una vez por ronda.',
  '¡Tengo la nariz en la punta del pico! 🥝', 'Snif, snif… ¡Pista: {k}!', '¡Huelo el número bajo las hojas!', '¡Has encontrado mi sendero!', '¡Kiwictoria!', 'Me vuelvo al bosque de noche…')
r('Kea Gamberro', 'Gamberrada', f'En su segunda jugada te birla tu {K} y se la queda.',
  '¡Ji, ji! ¡Soy el loro más pillo del monte! 🦜', '¡Zas! ¡Me quedo con tu «⚡»!', '¡De gamberradas junto al número!', '¡¿Me has pillado?!', '¡Victoria gamberra!', 'Me vuelvo a la montaña…')
r('Kakapo Achuchón', 'Achuchón', 'Si estás en «Muy frío», te da un achuchón: una «⚡ +1 jugada» para ti y otra para él. Una vez por ronda.',
  'No vuelo, ¡pero doy unos abrazos…! 🤗', '¡Achuchón! ¡Una «⚡ +1 jugada» para cada uno!', '¡Pasito a pasito, voy llegando!', '¡Me estás alcanzando!', '¡Victoria achuchable!', 'Me voy a abrazar un árbol…')
r('Pukeko Charco', 'A escondidas', 'Cuando te acercas, espía y averigua si el número es par o impar. A ti no te lo dirá. Una vez por ronda.',
  '¡Mis plumas son azules como el mar! 🐦', 'He espiado un poquito… Ya sé algo más.', '¡De mata en mata, ya llego!', '¡¿Tú también espías?!', '¡Victoria pasada por agua!', 'Me escondo entre los juncos…')
r('Weta Grandullona', 'Bajo el tronco', 'Cuando ella está en «Frío» o más lejos, se esconde bajo un tronco y pierde su turno. Una vez por ronda.',
  '¡Soy grandota, pero muy buena! 🦗', 'Bajo el tronco… Pierdo el turno.', '¡Voy reptando hacia el número!', '¡¿Ni un gritito al verme?!', '¡Victoria a lo grande!', 'Me vuelvo bajo mi tronco…')
r('Takahe Añil', 'Hierba fresca', 'Tras tu tercera jugada picotea hierba fresca y gana una «⚡ +1 jugada».',
  '¡Me daban por extinguido, y aquí estoy! 🌾', '¡Ñam, ñam! ¡Una «⚡ +1 jugada» para mí!', '¡Entre la hierba, ya llego!', '¡Has encontrado mi prado!', '¡Victoria azul añil!', 'Me voy a picotear hierba…')
r('Tui Copión', 'Canción copiona', 'Tras tu segunda jugada la repite cantando y te dice si el número secreto es mayor o menor que el tuyo.',
  '¡Canto con dos voces a la vez! 🎶', 'La, la, la… ¡El número es {k}!', '¡Cada vez afino más!', '¡¿Me estás copiando?!', '¡Victoria a dos voces!', 'Me ha salido un gallo…')
r('Lobo marino Playero', 'Baño de sol', 'Al empezar la ronda toma el sol en una roca y pierde su primer turno.',
  'Sol, rocas y mar: ¿qué más quieres? 🏖️', 'Tomando el sol… Pierdo el turno.', '¡Nado hacia el número!', '¡¿Tomas el sol a mi lado?!', '¡Victoria playera!', 'Me voy a dar un baño…')
r('Ave abanico Frufrú', 'Frufrú', 'Tras tu tercera jugada alza el vuelo y te tapa esa jugada: no la ves.',
  '¡Frufrú! ¡Mi cola es un abanico! 🍃', '¡Frufrú! ¡Tu jugada no se ve!', '¡Revoloteo junto al número!', '¡A mí no me alcanzas!', '¡Victoria en un aleteo!', 'Me voy volando…')
b('Gran Tuátara', 'Tercer ojo', 'Ya al empezar la ronda ve con su tercer ojo si el número es par o impar. A ti no te lo dirá.',
  'Consejo ancestral', 'Cuando él está en «Frío» o más lejos, te da un consejo: si el número secreto es mayor o menor que el suyo. Una vez por ronda.',
  '¡Mi familia conoció a los dinosaurios! 👑', 'Mi tercer ojo lo ve… Ya sé algo más.', 'Consejo ancestral: ¡el número es {k}!',
  '¡El tiempo me lleva al número!', '¡Cuánta sabiduría tienes!', '¡Victoria ancestral! 👑', 'Te cedo mis islas…')

# 47 · Амазония
r('Anguila Calambre', 'Calambrazo', 'Si estás en «Muy frío», te da un calambrazo: tu «⚡ +1 jugada» se quema y te quedas sin ella. Una vez por ronda.',
  '¡Bzzz! ¡Soy una pila viviente! 🔌', '¡Bzzz! ¡He quemado tu «⚡»!', '¡Chisporroteo de alegría!', '¡¿No te da miedo la corriente?!', '¡Victoria electrizante!', 'Me he quedado sin pilas…')
r('Delfín Rosado', 'Eco del río', 'Cuando él está en «Ardiendo», escucha el eco del río y averigua en qué mitad está el número. A ti no te lo dirá. Una vez por ronda.',
  '¡Soy un delfín de río… y rosa! 🐬', 'El eco responde… Ya sé algo más.', '¡Nado directo al número!', '¡Nadas como un delfín!', '¡Victoria de color de rosa!', 'Me voy río abajo…')
r('Piraña Ñac', 'Ñac', 'Cuando ella se aleja, da una dentellada: te quedas sin tu «⚡ +1 jugada». Una vez por ronda.',
  '¡Soy una piraña muy risueña, palabra! 🐟', '¡Ñac! ¡Adiós a tu «⚡»!', '¡Vamos en pandilla hacia el número!', '¡¿No te doy miedo?!', '¡Ñac! ¡Victoria de un bocado!', 'Me escondo en el fango…')
r('Hoacín Punki', 'Peste de la selva', 'Cuando él está en «Muy caliente» o más cerca, huele tan fuerte que te mareas: hasta el final de la ronda solo ves las dos últimas jugadas. Una vez por ronda.',
  '¡Soy el ave más rara del Amazonas! 😵', '¡Puaj! ¡Solo recuerdas dos jugadas!', '¡Me tiembla la cresta: está cerca!', '¡¿Te tapas la nariz?!', '¡Victoria punki!', 'Me he despeinado…')
r('Rana dardo Turquesa', 'Color deslumbrante', 'En su segunda jugada te deslumbra con sus colores: no ves tus propias jugadas hasta el final de la ronda.',
  '¡Soy pequeñita, pero muy brillante! 🐸', '¡Destello! ¡No ves tus jugadas!', '¡Voy a saltos hacia el número!', '¡¿No te he deslumbrado?!', '¡Brillante victoria!', 'Me escondo bajo una hoja…')
r('Arpía Ojo Avizor', 'Mirada de arpía', 'Cuando ella está en «Muy frío», te clava la mirada: te quedas de piedra y pierdes el turno. Una vez por ronda.',
  '¡Mis ojos lo ven todo en la selva! 🦅', '¡No te muevas! ¡Pierdes el turno!', '¡Veo el número desde la copa!', '¡¿Me aguantas la mirada?!', '¡Victoria a vista de pájaro!', 'Me vuelvo a mi ceiba…')
r('Tamarino Mostacho', 'Trueque', 'Tras tu segunda jugada intercambia contigo las «⚡ +1 jugada»: las tuyas para él, las suyas para ti.',
  '¿Ves mi mostacho? ¡Es de emperador! 🔀', '¡Ji, ji! ¡Cambiamos los «⚡»!', '¡Mi mostacho huele el número!', '¡¿Tienes más picardía que yo?!', '¡Victoria de bigotes!', 'Me voy de rama en rama…')
r('Agutí Nuez', 'Nuez de reserva', 'Tras tu cuarta jugada desentierra una nuez escondida y gana una «⚡ +1 jugada».',
  '¡Entierro nueces… y nacen árboles! 🌰', '¡Una nuez… y una «⚡ +1 jugada» para mí!', '¡Corro hacia el número!', '¡¿Has encontrado mi escondite?!', '¡Poco ruido y muchas nueces!', 'Mucho ruido y pocas nueces…')
r('Morfo Celeste', 'Brillo azul', 'Cuando ella se acerca, le brillan las alas: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Mis alas brillan como el cielo! 🦋', '¡Brillo! ¡Mis jugadas no se ven!', '¡Revoloteo hacia el número!', '¡¿Ves a través del brillo?!', '¡Victoria azul cielo!', 'Me marcho con la brisa…')
b('Reina Anaconda', 'Anillos', 'Tras tu tercera jugada te rodea con sus anillos: no puedes moverte y pierdes el turno.',
  'Tributo de la selva', f'Al empezar la ronda te quita tu {K} y se la queda.',
  '¡Soy la reina del gran río! 👑', '¡Te tengo! ¡Pierdes el turno!', '¡Tributo! ¡Me quedo con tu «⚡»!',
  '¡Tengo el número rodeado!', '¡Qué bien te has escurrido!', '¡Gana la reina! 👑', 'Me sumerjo en lo más hondo…')

# 48 · Школа магии
r('Buhito Sello', 'Carta', 'Tras tu cuarta jugada te trae una carta que dice en qué mitad está el número.',
  '¡Uh, uh! ¡Correo para la escuela! ✉️', 'La carta dice: ¡{k}!', '¡La carta vuela hacia el número!', '¡¿Has leído mi carta?!', '¡Victoria certificada!', 'Se ha perdido la carta…')
r('Sapito Burbuja', 'Poción', 'Tras tu cuarta jugada la poción salpica y tu próxima jugada se hace sola: un tiro loco.',
  '¡Croac! ¡Preparo pociones! 🧪', '¡Chof! ¡Tu jugada sale volando!', '¡La poción está casi lista!', '¡¿Tú también haces pociones?!', '¡Victoria mágica!', 'Se me ha pegado la poción…')
r('Aprendiza Runa', 'Hechizo', 'Tras tu tercera jugada lanza un hechizo y averigua en qué mitad está el número. A ti no te lo dirá.',
  '¡Soy la mejor alumna de la escuela! 🪄', '¡Hechizo logrado! Ya sé algo más…', '¡La magia me guía!', '¡¿Tú también haces magia?!', '¡Sobresaliente en victorias!', 'No me ha salido el hechizo…')
r('Aprendiz Pergamino', 'Pergamino', 'En su cuarta jugada lee un pergamino en voz alta y te dice si el número es par o impar.',
  '¡He leído todos los pergaminos! 📜', 'Aquí lo pone: ¡el número es {k}!', '¡Voy bien, lo dice el pergamino!', '¡¿Estás leyendo mi pergamino?!', '¡Victoria de sabio!', 'Se me ha enrollado el pergamino…')
r('Gato Miaurlín', 'Sombras', 'Cuando él está en «Frío» o más lejos, esconde su jugada entre las sombras: no la ves. Una vez por ronda.',
  'Miau… Soy el gato de un mago 🐈', '¡Miau! ¡Esta jugada no se ve!', '¡Ronroneo junto al número!', '¡¿Ves entre las sombras?!', '¡Victoria miáugica!', 'Me esfumo entre las sombras…')
r('Hipogrifo Huracán', 'Aletazo', 'En su tercera jugada bate las alas: en su próximo turno hace dos jugadas seguidas.',
  '¡Mitad águila, mitad caballo! 🌪️', '¡Aletazo! ¡Dos jugadas seguidas!', '¡Vuelo hacia el número!', '¡¿Vuelas conmigo?!', '¡Victoria huracanada!', 'Pliego las alas…')
r('Pixie Traviesa', 'Travesura', 'En la tercera jugada de la ronda hace una travesura e intercambia contigo las «⚡ +1 jugada»: las tuyas para ella, las suyas para ti.',
  '¡Ji, ji! ¡Me encantan las travesuras! 🔀', '¡Travesura! ¡Cambiamos los «⚡»!', '¡Diabluras junto al número!', '¡Ay! ¡¿Me has pillado?!', '¡Victoria traviesa!', '¡Fiu! Me esfumo…')
r('Conejo Abracadabra', 'Abracadabra', 'En la segunda jugada de la ronda, ¡abracadabra!: quien la hace vuelve a jugar.',
  '¡Abracadabra! ¡Aquí estoy! 🎩', '¡Abracadabra! ¡Otra jugada!', '¡El truco casi sale!', '¡¿Has descubierto el truco?!', 'Nada por aquí… ¡y victoria por allá!', '¡Puf! Desaparezco…')
r('Erizo Salvia', 'Infusión de hierbas', 'Cada dos jugadas tuyas se toma una infusión y gana una «⚡ +1 jugada».',
  '¡Recojo hierbas mágicas! 🍵', '¡Infusión lista! ¡Una «⚡ +1 jugada» para mí!', '¡Las hierbas me guían!', '¡¿Entiendes de hierbas?!', '¡Mano de santo! ¡Victoria!', 'Se me ha enfriado la infusión…')
b('Archimago Barbablanca', 'Encantamiento', 'Si estás en «Frío» o más lejos, te lanza un encantamiento: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  'Lo dicen las estrellas', 'En su primera jugada lee las estrellas y averigua si el número es divisible entre 3. A ti no te lo dirá.',
  '¡Te doy la bienvenida a la Escuela de magia! 👑', '¡Encantamiento! ¡No ves tus jugadas!', 'Las estrellas hablan… Ya sé algo más.',
  '¡La magia me lleva al número!', '¡Qué magia tan poderosa tienes!', '¡Gana el archimago! 👑', 'Me quito el sombrero: has ganado…')

# 49 · Город супергероев
r('Halcón Bólido', 'En picado', 'Cada cuatro jugadas suyas se lanza en picado: en su próximo turno hace dos jugadas seguidas.',
  '¡Soy el ave más rápida del planeta! 💨', '¡En picado! ¡Dos jugadas seguidas!', '¡Caigo en picado sobre el número!', '¡¿Me ganas en velocidad?!', '¡Victoria supersónica!', 'He tenido que frenar…')
r('Escarabajo Titán', 'Pedrusco', 'En su segunda jugada levanta un pedrusco: te quedas de piedra y pierdes el turno.',
  '¡Levanto cien veces mi peso! 🪨', '¡Pedrusco! ¡No te muevas: pierdes el turno!', '¡Voy con todas mis fuerzas!', '¡Caramba, qué músculos!', '¡Victoria titánica!', 'El pedrusco pesaba más que yo…')
r('Rana Invisible', 'Invisibilidad', 'Tras tu tercera jugada se vuelve invisible: no ves sus jugadas hasta el final de la ronda.',
  '¡Soy de cristal: se ve a través de mí! 👻', '¡Invisible! ¡Mis jugadas no se ven!', '¡Salto al número sin que me vean!', '¡¿Me estás viendo?!', '¡Visto y no visto! ¡Victoria!', 'Me han visto…')
r('Gamba mantis Zasca', 'Superpuñetazo', 'En su cuarta jugada suelta un superpuñetazo: pierdes el turno.',
  '¡Mi puñetazo acelera como una bala! 🥊', '¡Zasca! ¡Pierdes el turno!', '¡Directa al blanco!', '¡¿Has esquivado mi golpe?!', '¡Victoria aplastante!', 'Me he cansado de pelear…')
r('Ratel Sin Miedo', 'Sin miedo', f'Cuando él está en «Muy frío», te quita sin miedo tu {K} y se la queda. Una vez por ronda. Tus bonus «Congelación» y «Tiro loco» no le hacen efecto.',
  '¡Yo no le temo a nada! 🦡', '¡Sin miedo! ¡Me quedo con tu «⚡»!', '¡Voy de frente a por el número!', '¡¿Tú tampoco tienes miedo?!', '¡Victoria sin pestañear!', 'Vale… Esta vez ganas tú.')
r('Pez arquero Diana', 'Chorro certero', f'En la cuarta jugada de la ronda lanza un chorro de agua: te quedas sin tu {K}.',
  '¡Donde pongo el ojo, pongo el chorro! 🎯', '¡Pssss! ¡Adiós a tu «⚡»!', '¡Apunto al número!', '¡¿Has esquivado el chorro?!', '¡Justo en la diana!', 'He fallado el tiro…')
r('Ornitorrinco Sensor', 'Inmersión', 'Cuando él está en «Frío» o más lejos, se sumerge y busca con su pico sensor: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Mi pico detecta la electricidad! 📡', '¡Glub! ¡Mis jugadas no se ven!', '¡El sensor pita: está cerca!', '¡¿Me interfieres el sensor?!', '¡Victoria detectada!', 'Se me ha roto el sensor…')
r('Musaraña Turbo', 'Turbo', 'Cada dos jugadas tuyas mete el turbo: en su próximo turno hace dos jugadas seguidas.',
  '¡Mi corazón late mil veces por minuto! 🏎️', '¡Turbo! ¡Dos jugadas seguidas!', '¡Voy a mil hacia el número!', '¡¿Y yo pensando en las musarañas?!', '¡Victoria a todo gas!', 'Me he quedado sin gasolina…')
r('Ave lira Sirena', 'Sirena', 'Cada tres jugadas suyas imita una sirena y tu próxima jugada se hace sola: un tiro loco.',
  '¡Imito cualquier sonido! 🎙️', '¡Nino, nino! ¡Tu jugada sale disparada!', '¡Suena a que estoy cerca!', '¡¿Me ganas cantando?!', '¡He clavado la victoria!', 'Me he quedado sin voz…')
b('Doctor Caos', 'Rayo del caos', 'Cuando activas tu «⚡ +1 jugada», interviene el Caos y tu próxima jugada se hace sola: un tiro loco. Una vez por ronda.',
  'Deslumbrador', 'En la quinta jugada de la ronda enciende el deslumbrador: no ves tus propias jugadas hasta el final de la ronda.',
  '¡Ja, ja! Soy un villano… ¡pero muy mono! 👑', '¡Rayo del caos! ¡Tu jugada sale disparada!', '¡Deslumbrador! ¡No ves tus jugadas!',
  '¡Mi plan va a funcionar!', '¡¿Me has chafado el plan?!', '¡Gana el caos! 👑', 'Me rindo… Mi plan era malísimo.')

# 50 · Трон Времени
r('Dodo Tropezón', 'Tropezón', 'Tras tu segunda jugada tropieza y choca contigo: pierdes el turno.',
  '¡Soy un dodo, no un dinosaurio! 🦤', '¡Uy! ¡Menudo choque! Pierdes el turno.', '¡Voy pisando fuerte!', '¡¿Me estás alcanzando?!', '¡A tropezones, pero he ganado!', 'He vuelto a tropezar…')
r('Moa Zancos', 'Vista larga', 'En la segunda jugada de la ronda mira por encima de los árboles y averigua la cifra de las decenas. A ti no te la dirá.',
  '¡Soy más alto que una portería de fútbol! 🔭', 'Veo muy lejos… Ya sé algo más.', '¡A zancadas hacia el número!', '¡Apuntas muy alto!', '¡Victoria de altura!', 'Me duelen las patas…')
r('Lobo marsupial Tasman', 'Desaparición', 'Tras tu tercera jugada desaparece y se lleva tus jugadas: no ves tus propias jugadas hasta el final de la ronda.',
  '¡Hace mucho que nadie me ve! 🐺', '¡Desaparezco! ¡No ves tus jugadas!', '¡Me acerco con sigilo al número!', '¡¿Tú me ves?!', '¡Victoria a rayas!', 'Desaparezco otra vez…')
r('Trilobites Cámbrico', 'Fango antiguo', 'En su segunda jugada se entierra en el fango antiguo: no ves sus jugadas hasta el final de la ronda.',
  '¡Tengo quinientos millones de años! 🪲', '¡Me entierro! ¡Mis jugadas no se ven!', 'Llevo siglos andando… ¡y ya llego!', '¡En mis tiempos nadie corría tanto!', '¡Victoria prehistórica!', 'Vuelvo a ser un fósil…')
r('Vaca marina Giganta', 'Bosque de algas', 'En su primera jugada remueve el bosque de algas: hasta el final de la ronda solo ves las dos últimas jugadas.',
  '¡Soy enorme y muy buena! 🐄', '¡Agua turbia! ¡Solo recuerdas dos jugadas!', '¡Nado hacia el número!', '¡Nadas a mi lado!', '¡Muuu! ¡Victoria gigante!', 'Me vuelvo al mar frío…')
r('Alca gigante Frac', 'Reverencia', 'Tras tu segunda jugada hace una educada reverencia y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Llevo frac toda la vida! 🐧', 'Con una reverencia… Ya sé algo más.', '¡Al número se llega con frac!', '¡Qué modales tan finos tienes!', '¡Victoria de etiqueta!', 'Con permiso, me retiro…')
r('Águila Haast Alerón', 'Sombra de alas', 'En su tercera jugada te cubre con la sombra de sus alas: te quedas de piedra y pierdes el turno.',
  '¡Mis alas son más anchas que un coche! 🦅', '¡Sombra! ¡No te muevas: pierdes el turno!', '¡Vuelo hacia el número!', '¡¿No te asusta mi sombra?!', '¡Victoria de altos vuelos!', 'Me vuelvo al pasado…')
r('Cuaga Mediacebra', 'Mareo de rayas', 'Al empezar la ronda te marea con sus rayas: no ves tus propias jugadas hasta el final de la ronda.',
  '¡Soy mitad cebra! 🦓', '¡Rayas! ¡No ves tus jugadas!', '¡Galopo hacia el número!', '¡¿Ves a través de mis rayas?!', '¡Hoy me he pasado de la raya!', 'Galopo hacia el pasado…')
r('Amonites Jurásico', 'Espiral del tiempo', 'Tras tu segunda jugada enrosca el tiempo en una espiral: hasta el final de la ronda solo ves las dos últimas jugadas.',
  '¡Vivo en una concha en espiral! 🐚', '¡Espiral! ¡Solo recuerdas dos jugadas!', '¡La espiral me lleva al número!', '¡¿Has salido de la espiral?!', '¡Victoria en espiral!', 'Me meto en mi concha…')
b('Soberano Cronos', 'Tiempo detenido', 'Al empezar la ronda detiene el tiempo: te quedas de piedra y pierdes el turno.',
  'A través del tiempo', 'Cuando él está en «Muy caliente» o más cerca, mira a través del tiempo y averigua la última cifra del número. A ti no te la dirá. Una vez por ronda.',
  '¡Guardo el tiempo del mundo entero! 👑', '¡Tiempo, detente! ¡Pierdes el turno!', 'Veo el futuro… y ya sé algo más.',
  '¡El tiempo está de mi parte!', '¡Le ganas al mismísimo tiempo!', '¡Gana el tiempo! 👑', 'Ha llegado tu momento: has ganado…')
