WORLDS = ['Pantano', 'Reino muy lejano', 'Altas cumbres', 'Fábrica de robots', 'Mundo de los mitos',
          'Bosque de otoño', 'Valle de las pirámides', 'Atlántida', 'País de los sueños', 'Forja de los enanos']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '«⚡ +1 jugada»'
LAVA = 'tu próxima jugada se hace sola: un tiro loco'

# 26 · Pantano
r('Almizclera Junco', 'Susurro de los juncos', 'Tras tu primera jugada, los juncos te susurran en qué mitad está el número.',
  '¡Vivo entre los juncos! 🌾', 'Chsss… Los juncos dicen: {k}.', 'Crujen los juncos: ¡estoy cerca!', '¡Uy, casi lo encuentras!', '¡La victoria estaba entre los juncos!', 'Me escondo entre los juncos…')
r('Avetoro Bocina', 'Bocina del pantano', 'En la sexta jugada de la ronda brama por todo el pantano: del susto, pierdes el turno.',
  '¡Mi «buuum» se oye en todo el pantano! 📯', '¡BUUUUM! ¡Pierdes el turno!', 'Buuum… ¡estoy cerca!', '¡¿No te has asustado?!', '¡Victoria a bombo y platillo!', 'Me he quedado sin voz…')
r('Visón Mañas', 'Visto y no visto', 'Si estás en «Frío» o más lejos, te quita con mucha maña tu «⚡ +1 jugada» y se la queda. Una vez por ronda.',
  '¡Ji, ji! ¡En el pantano nadie es más ágil! 🦦', '¡Visto y no visto! ¡Tu «⚡» es mío!', '¡Ji, ji, casi lo pillo!', '¡Que me alcanzas!', '¡Con maña se gana!', 'Se me ha escurrido entre las patas…')
r('Renacuajo Zigzag', 'Regalo en zigzag', f'Cuando te acercas, llega nadando en zigzag y te regala una {K}. Una vez por ronda.',
  '¡Pronto seré una rana! 🐸', '¡Zigzag! ¡Toma una «⚡ +1 jugada»!', '¡Nado hacia la meta!', '¡Nadas más rápido que yo!', '¡Zig, zag y victoria!', 'Me voy coleando…')
r('Zapatero Patines', 'Ondas en el agua', 'Cuando te acercas, se desliza por el agua y las ondas te dicen si el número secreto es mayor o menor que el tuyo. Una vez por ronda.',
  '¡Yo ando sobre el agua! 🦟', 'Mira las ondas: ¡el número es {k}!', '¡Me deslizo hacia la meta!', '¡Uy, ya estás al lado!', '¡Victoria sin mojarme los pies!', '¡Menudo patinazo!')
r('Coipú Chapuzón', '¡Al agua!', f'En su tercera jugada se tira al agua en plancha: las salpicaduras apagan tu {K}.',
  '¡Me encanta bucear! 🦫', '¡Chof! ¡Tu «⚡» se ha apagado!', '¡Remo directo a la meta!', '¡Nadas tan bien como yo!', '¡Como pez en el agua!', 'Voy a secarme…')
r('Duendecilla Ciénaga', 'Hechizo del pantano', f'Cuando estás en «Templado» o más cerca, te enreda la cabeza y {LAVA}. Una vez por ronda.',
  '¡Soy una duendecilla buena! 🍃', '¡Hechizo! ¡Tiro loco!', 'El fango me susurra: ¡cerca!', '¡A ti no hay quien te enrede!', '¡Victoria pantanosa!', 'Me vuelvo al fango…')
r('Castor Tablón', 'La presa', 'En la tercera jugada de la ronda termina su presa y regala una «⚡ +1 jugada» para ti y otra para él.',
  '¡Hago las mejores presas del pantano! 🦫', 'Presa lista: ¡una «⚡ +1 jugada» para cada uno!', '¡Construyo mi camino a la respuesta!', '¡Has cruzado mi presa!', '¡Una victoria muy sólida!', 'Se ha roto la presa…')
r('Desmán Trompita', 'Olfato fino', 'Cuando él se acerca, olfatea con su trompita y te dice si el número es par o impar. Una vez por ronda.',
  '¡Mi nariz lo huele todo! 👃', '¡Snif, snif! ¡El número es {k}!', '¡Huelo el número!', '¡Tienes tan buen olfato como yo!', '¡Mi olfato nunca falla!', 'Tengo la nariz tapada…')
b('Rey del Pantano', 'Lodazal', 'Cuando te alejas, el lodo te atrapa: no te puedes mover y pierdes el turno. Una vez por ronda.',
  'Nenúfar', f'Tras tu primera jugada arranca un nenúfar y gana una {K}.',
  '¡Soy el rey de todo el pantano! 👑', '¡Glu, glu! ¡Quédate ahí!', 'Un nenúfar… ¡y un «⚡» para mí!', 'El pantano me lo dice: ¡cerca!', '¡Uy, has llegado a mi palacio!', '¡En este charco mando yo!', 'Me vuelvo al fondo…')

# 27 · Reino muy lejano
r('Sirin Cantarina', 'Canción profética', 'Cuando te alejas, canta una canción profética y te dice si el número es par o impar. Una vez por ronda.',
  'Escucha mi canción, caminante 🎶', 'Canto y cuento: ¡el número es {k}!', '¡Mi canción me lleva a la respuesta!', '¿Oyes mi canción?', '¡La canción de la victoria!', 'Se acabó la canción…')
r('Caballito Jorobado', 'Consejo al oído', 'Cuando él se acerca, te susurra un consejo al oído: en qué mitad está el número. Una vez por ronda.',
  '¡No estés triste, que yo te ayudo! 🐴', 'Mi consejo: {k}.', '¡Galopo directo a la respuesta!', '¡Me estás alcanzando!', '¡Hiii! ¡Victoria!', 'Hiii… ¡has ganado!')
r('Leshi Musgoso', 'Tesoro del bosque', 'Cuando él está en «Templado» o más cerca, encuentra un tesoro en el bosque y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Yujuuu! ¡No te pierdas en mi bosque! 🌲', 'Un tesoro: ¡una «⚡ +1 jugada» para mí!', 'El bosque murmura: ¡muy caliente!', '¡Has encontrado mi sendero!', '¡Yujuuu! ¡Gana el bosque!', 'Me he perdido en mi propio bosque…')
r('Dragón Gorínich', 'Tres cabezas', 'Cuando él está en «Ardiendo», sus tres cabezas se atropellan con las prisas: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Hola! ¡Hola! ¡Hola! Aquí estamos los tres 🐉', 'Tres cabezas con prisa: ¡dos jugadas seguidas!', '¡Tres cabezas huelen la respuesta!', 'Mis cabezas discuten: ¡estás cerca!', '¡Victoria triple!', 'Tres cabezas, tres pucheros…')
r('Duende Risrás', 'Detrás de la estufa', 'Cada segunda jugada suya la hace escondido detrás de la estufa: no la ves.',
  'Ris, ras… estoy aquí, detrás de la estufa 🏠', 'Ris, ras… ¡esta jugada, tras la estufa!', 'Ris, ras, ¡estoy al lado!', '¡¿Has mirado detrás de la estufa?!', '¡Ris, ras, victoria!', 'Ris… me escondo más lejos.')
r('Pájaro de Fuego', 'Pluma de fuego', 'Cuando estás en «Muy caliente» o más cerca, deja caer una pluma brillante: una «⚡ +1 jugada» para ti. Una vez por ronda.',
  '¡Mi pluma brilla más que el sol! 🔥', 'Atrapa la pluma: ¡una «⚡ +1 jugada»!', '¡Brillo junto a la respuesta!', '¡Casi atrapas al Pájaro de Fuego!', '¡Victoria al rojo vivo!', 'Me voy volando a otro reino lejano…')
r('Halcón Finist', 'Vista de halcón', 'En su tercera jugada mira desde lo alto y te dice si el número secreto es mayor o menor que el suyo.',
  '¡Lo veo todo desde lo alto! 🦅', 'Desde lo alto se ve: ¡el número es {k}!', '¡Buen ojo, buen camino!', '¡Tienes mejor vista que yo!', '¡Victoria de altos vuelos!', 'Me voy volando… has ganado.')
r('Baba Yaga', 'El mortero', 'Cuando activas tu «⚡ +1 jugada», Yaga se sube a su mortero: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Pasa, pasa! No temas, hoy soy buena 🧹', '¡Vuela, mortero! ¡Dos jugadas seguidas!', 'Mmm… ¡aquí huele a respuesta!', '¡Ay, qué visita tan espabilada!', '¡Je, je! ¡Gana la abuelita!', 'Vaya, vaya… ¡me has ganado!')
r('Princesa Ranita', 'Encantamiento', 'Tras tu primera jugada lanza un hechizo y averigua si el número secreto es mayor o menor que el tuyo. A ti no te lo dirá.',
  '¡Croac! Princesa encantada… ¡de conocerte! 🐸', '¡Croac! ¡Mi hechizo me ha contado el secreto!', '¡Croac! ¡El hechizo funciona!', '¡¿Has descubierto mi secreto?!', '¡Croac! ¡Victoria de princesa!', 'Croac… se ha roto el hechizo.')
b('Koschéi el Inmortal', 'Mirada helada', 'En la quinta jugada de la ronda te lanza una mirada helada: te congelas y pierdes el turno.',
  'Prisa inmortal', 'Cuando te acercas, se da prisa: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  'Soy Koschéi el Inmortal: ¡nadie puede conmigo! 👑', '¡Congélate! ¡Pierdes el turno!', '¡Ja! ¡Dos jugadas seguidas!',
  '¡Mi aguja está bien escondida!', '¡¿Has encontrado mi aguja?!', '¡Victoria inmortal! 👑', 'Has encontrado mi aguja… tú ganas.')

# 28 · Altas cumbres (números negativos en todo el mundo)
r('Yak Greñas', 'Lana calentita', 'Tras tu primera jugada te da calor con su lana y pierde su turno.',
  '¡Con mi abrigo no hay frío ni en la cumbre! 🐂', '¡Caliéntate! Yo paso turno.', '¡Voy trotando a la meta!', '¡Trepas más rápido que yo!', '¡He ganado por los pelos!', 'Me voy a pastar un rato…')
r('Marmota Barriguita', 'Hibernación', 'Cuando ella está en «Muy caliente» o más cerca, se duerme y pierde su turno. Una vez por ronda.',
  '¡Duermo como lo que soy: una marmota! 😴', 'Zzz… paso turno…', 'Eh, que no duermo: ¡está cerca!', '¡No me dejas dormir!', '¡Qué bien despertarse ganando!', 'Buenas noches otra vez…')
r('Carnero Rizos', 'Topetazo', 'En la segunda jugada de la ronda da un topetazo: te quedas de piedra y pierdes el turno.',
  '¡Mira qué cuernos tengo! 🐏', '¡Topetazo! ¡De piedra te quedas!', '¡Salto de roca en roca a la meta!', '¡Tienes la cabeza tan dura como yo!', '¡Victoria de cabeza!', 'Me he dado contra una roca…')
r('Pica Pajar', 'Silbido de montaña', 'En la cuarta jugada de la ronda silba una pista: en qué mitad está el número.',
  '¡Fiu, fiu! Seco heno para el invierno 🌾', '¡Fiu, fiu! Pista: {k}.', '¡Fiu! ¡Muy caliente!', '¡Estás junto a mi pajar!', '¡Fiu, fiu, victoria!', 'Fiu… has ganado.')
r('San Bernardo Barrilito', 'Al rescate', f'En la cuarta jugada de la ronda corre a ayudarte y te regala una {K}.',
  '¡Rescato a quien se pierde! 🛟', '¡Guau! ¡Toma una «⚡ +1 jugada»!', 'Olfateo… ¡el número está cerca!', '¡Has encontrado el camino sin mí!', '¡Misión de rescate cumplida!', 'Me voy a rescatar a otros…')
r('Chinchilla Borlita', 'Cola esponjosa', f'Cuando ella está en «Templado» o más cerca, sacude su cola esponjosa y apaga tu {K}. Una vez por ronda.',
  '¡A suave no me gana nadie! 🐭', '¡Fuuu! ¡Tu «⚡» se ha apagado!', 'Me tiembla la cola: ¡está cerca!', '¡Uy, te falta un pelito!', '¡Una victoria mullidita!', 'Me voy a rebozar en el polvo…')
r('Chova Azabache', '¡Cómo brilla!', f'En su primera jugada te quita tu brillante {K} y se la queda.',
  '¡Me chifla todo lo que brilla! 💍', '¡Cómo brilla! ¡El «⚡» es mío!', '¡Veo brillar el número!', '¡Uy, qué buena vista tienes!', '¡Una victoria brillante!', 'No es oro todo lo que reluce…')
r('Íbice Peñasco', 'Lluvia de piedras', 'Cuando él está en «Muy caliente» o más cerca, hace caer unas piedras y tu próxima jugada se hace sola: un tiro loco. Una vez por ronda.',
  '¡Beee! ¡Salto por los riscos más altos! 🐐', '¡Beee! ¡Piedras! ¡Tu jugada sale volando!', '¡Beee! ¡Casi en la cima!', '¡¿Trepas hasta mi peña?!', '¡Beee! ¡La cima es mía!', 'He resbalado… beee.')
r('Quebrantahuesos Cumbre', 'Desde la cima', 'Cuando él está en «Muy caliente» o más cerca, mira desde la cima y te dice si el número es par o impar. Una vez por ronda.',
  '¡Desde aquí se ve todo clarísimo! 🦅', 'Desde la cima se ve: ¡el número es {k}!', '¡Vuelo en círculos sobre la respuesta!', '¡Qué alto has subido!', '¡Victoria a vista de pájaro!', 'Me voy más allá de las nubes…')
b('Rey de las Nieves', 'Ventisca', 'Cuando te acercas, levanta una ventisca: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  'Vista de leopardo', 'Cuando él está en «Templado» o más cerca, mira desde la cumbre y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Las montañas son mi reino! 👑', '¡Ventisca! ¡No se ve nada!', '¡Desde la cumbre lo veo todo!', '¡El número ya es mi presa!', '¡Tienes la agilidad de un leopardo!', '¡Un salto digno de un rey!', 'Me vuelvo a las montañas…')

# 29 · Fábrica de robots
r('Robocán Tornillo', 'Sensor de olfato', 'En la segunda jugada de la ronda enciende su sensor y averigua si el número secreto es mayor o menor que el de esa jugada. A ti no te lo dirá.',
  '¡Guau-bip! ¡Soy un perro robot! 🐕', '¡Bip, bip! ¡Mi sensor lo ha captado!', '¡La señal aumenta!', '¡Error! ¡Estás demasiado cerca!', '¡Victoria descargada!', 'Me quedo sin batería…')
r('Robogato Tuerca', 'Cortocircuito', 'En la segunda jugada de la ronda suelta chispas: tu «⚡ +1 jugada» se quema.',
  '¡Miau-bip! ¡Soy un gato último modelo! 🤖', '¡Bip-bzz! ¡Tu «⚡» se ha quemado!', '¡Miau-bip! ¡Objetivo cerca!', '¡Bip! ¡Demasiado cerca!', '¡Miau-bip! ¡Victoria!', 'Bip… me he recalentado.')
r('Dron Zumbido', 'Sobrevuelo', 'En la cuarta jugada de la ronda sobrevuela el campo y te dice si el número secreto es mayor o menor que el de esa jugada.',
  '¡Lo veo todo desde arriba! 🚁', '¡Bzzz! ¡El número es {k}!', '¡Preparo el aterrizaje!', '¡Vuelas tan bien como yo!', '¡Aterrizaje perfecto!', 'Tengo la hélice cansada…')
r('Urraca robot Imán', 'La urraca ladrona', 'Tras tu primera jugada te quita tu «⚡ +1 jugada» y se la queda: ¡es que brilla tanto!',
  '¡Chac, chac! ¡Todo lo que brilla es mío! ✨', '¡Chac! ¡Tu «⚡», a mi nido!', '¡Chac! ¡La respuesta brilla!', '¡No toques mi nido!', '¡Chac, chac! ¡Cómo brilla la victoria!', 'Chac… has ganado.')
r('Androide Voltio', 'Carga completa', 'Al empezar la ronda se carga y gana una «⚡ +1 jugada».',
  'Carga al 100 %. Empieza la partida 🔋', 'Carga al 100 %: ¡una «⚡ +1 jugada» para mí!', '¡Cálculo correcto!', 'Error: ¡rival demasiado cerca!', '¡Tarea completada!', 'Batería agotada…')
r('Robocangrejo Pinza', '¡Te pillé!', 'Tras tu segunda jugada te agarra con la pinza: no te puedes mover y pierdes el turno.',
  '¡Clic, clac! ¡Mis pinzas son de acero! 🦀', '¡Clac! ¡Te tengo: pierdes el turno!', '¡Clac! ¡Objetivo atrapado!', '¡Te me escurres!', '¡Clic, clac! ¡Victoria!', 'Se me abren las pinzas…')
r('Roboabeja Lupa', 'Escáner', 'En su tercera jugada escanea el campo y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Bzzz-bip! ¡Escaneando! 🐝', '¡Bip! ¡Escaneo completo!', '¡Bzz-bip! ¡Lo tengo en la lupa!', '¡Interferencias! ¡Estás al lado!', '¡Bzzz! ¡Victoria!', 'Se me ha roto el escáner…')
r('Latita Clonc', '¡Clonc, cambio!', 'Cuando ella se acerca, ¡clonc!, intercambia contigo las «⚡ +1 jugada»: las tuyas para ella, las suyas para ti. Una vez por ronda.',
  '¡Clonc, clonc! ¡Soy un robot de lata! 🥫', '¡Clonc! ¡Cambiamos los «⚡»!', '¡Voy traqueteando a la meta!', '¡Haces más ruido que yo!', '¡He ganado dando la lata!', 'Me he abollado…')
r('Monociclo Derrape', '¡A todo gas!', 'En la tercera jugada de la ronda acelera sobre su rueda: en su próximo turno hace dos jugadas seguidas.',
  '¡Una sola rueda y no me caigo! 🛞', '¡Brum! ¡Dos jugadas seguidas!', '¡Ruedo hacia la meta!', '¡Cuidado, no me tires!', 'Todo sobre ruedas… ¡bueno, sobre rueda!', 'Al final me he caído…')
b('Rey Megabot', 'Interferencias', 'En su segunda jugada activa las interferencias: no ves sus jugadas hasta el final de la ronda.',
  'Recarga', f'Cuando él se acerca, se recarga y gana una {K}. Una vez por ronda.',
  '¡En esta fábrica mando yo! 👑', '¡Chsss! ¡Interferencias!', 'Recarga: ¡un «⚡» para mí!', '¡Cálculo casi listo!', '¡Error! ¡Demasiada inteligencia!', '¡Victoria programada!', 'Reiniciando…')

# 30 · Mundo de los mitos
r('Centauro Trotón', 'Flecha certera', 'En su primera jugada dispara una flecha y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá.',
  '¡Soy mitad caballo! 🏹', '¡Fiuuu! ¡Mi flecha lo ha averiguado!', 'Apunto… ¡qué cerca!', '¡Tienes mejor puntería que yo!', '¡Diana!', 'Uy… tiro fallido.')
r('Cerbero Trillizos', 'Tres opiniones', 'Cada tres jugadas suyas, sus tres cabezas discuten y vuelve a jugar enseguida.',
  '¡Guau! ¡Guau! ¡Guau! ¡Somos tres! 🐶', '¡Tres cabezas: otra jugada!', '¡Mis tres narices huelen el número!', '¡Piensas más que tres cabezas juntas!', '¡Victoria al cubo!', 'Mis tres cabezas están cansadas…')
r('Cíclope Pestaña', 'Un solo ojo', 'Cuando te acercas, mira con su gran ojo y ve en qué mitad está el número. A ti no te lo dirá. Una vez por ronda.',
  'Tengo un solo ojo, ¡pero menudo ojo! 👁️', '¡Lo veo! ¡Ya sé en qué mitad está!', '¡Mi ojo ya ve el número!', '¡Qué buen ojo tienes!', '¡He ganado a ojo!', 'Justo he parpadeado…')
r('Sirenita Marea', 'Gran ola', 'Si estás en «Frío» o más lejos, levanta una ola: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¿Nadamos un rato? 🧜', '¡Plas! ¡La ola lo ha tapado todo!', '¡Las olas me llevan a la meta!', '¡Nadas como un pez!', '¡He ganado! ¡Estoy la mar de contenta!', 'Me voy a lo más hondo…')
r('Fauno Flautín', 'Flauta mágica', 'Tras tu segunda jugada toca la flauta: te quedas escuchando y pierdes el turno.',
  '¡Escucha mi flauta! 🐐', '¡Tururú! ¡Pierdes el turno!', '¡La melodía me lleva a la meta!', '¡No te has parado a escuchar!', '¡Y sonó la flauta!', 'La flauta se ha callado…')
r('Genio Prodigio', 'Un deseo', f'Cuando activas tu {K}, el genio cumple su propio deseo: tu «⚡» pasa a ser suyo y tú no haces dos jugadas seguidas. Una vez por ronda.',
  '¡Frota la lámpara y pide un deseo! 🧞', 'Deseo cumplido: ¡el «⚡» es mío!', '¡El milagro está cerca!', '¡Eso sí que es magia!', '¡Una victoria genial!', 'Vuelvo a mi lámpara…')
r('Carnero Vellocino', 'Vellocino de oro', f'En la quinta jugada de la ronda su vellocino resplandece y gana una {K}.',
  '¡Mi lana es de oro puro! 🐑', '¡Destello! ¡Un «⚡» para mí!', 'Mi vellocino brilla: ¡está cerca!', '¡Buscas mejor que los argonautas!', '¡Esta victoria vale oro!', 'Fui a por lana y salí trasquilado…')
r('Leprechaun Trébol', 'Olla de oro', f'En la cuarta jugada de la ronda esconde tu {K} en su olla y se la queda.',
  '¿Buscas mi oro? 💰', '¡Hop! ¡El «⚡», a la olla!', '¡La suerte está de mi lado!', '¡Qué suerte tienes!', '¡Un trébol de cuatro hojas nunca falla!', 'Se me ha acabado la suerte…')
r('Kitsune Nuevecolas', 'Nueve colas', 'Cuando ella está en «Templado» o más cerca, agita sus nueve colas: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Tengo nada menos que nueve colas! 🦊', '¡Magia de colas! ¿Y tus jugadas?', '¡Mis nueve colas lo notan: está cerca!', '¡A ti no hay quien te engañe!', '¡La más lista del bosque!', 'Me voy con las colas entre las patas…')
b('Rey Minotauro', 'Laberinto', 'Tras tu segunda jugada te mete en su laberinto: solo ves las dos últimas jugadas.',
  'Embestida', 'En su primera jugada embiste: te quedas de piedra y pierdes el turno.',
  '¡Te doy la bienvenida a mi laberinto! 👑', '¡Laberinto! ¿Qué había antes?', '¡Muuu! ¡De piedra te quedas!', '¡La salida está muy cerca!', '¡Has encontrado el hilo!', '¡De mi laberinto no sale nadie!', 'Ahora me he perdido yo…')

# 31 · Bosque de otoño
r('Ardilla Rayitas', 'Reparte nueces', f'Tras tu tercera jugada reparte sus provisiones: una {K} para ti y otra para ella.',
  '¡Tengo los mofletes llenos de nueces! 🐿️', '¡Reparto! ¡Una «⚡ +1 jugada» para cada uno!', 'Una nuez… ¡estoy cerca!', '¡Recoges más rápido que yo!', '¡Victoria a dos carrillos!', 'Voy a llenar la despensa…')
r('Picapinos Toctoc', 'Toc, toc', 'En la segunda jugada de la ronda golpea el tronco y te dice en qué mitad está el número.',
  '¡Toc, toc! ¿Quién es? 🪵', '¡Toc, toc! El tronco dice: {k}.', '¡Cada toc, más cerca!', '¡No se te escapa ni un toc!', '¡Toc, toc! ¡Soy la victoria!', 'Tengo el pico molido…')
r('Comadreja Arce', 'Crujido de hojas', 'Cuando ella se acerca, hace crujir las hojas y te dice si el número secreto es mayor o menor que el suyo. Una vez por ronda.',
  '¡Cris, cras! Estoy jugando con las hojas 🍁', '¡Cris, cras! ¡El número es {k}!', 'Las hojas susurran: ¡muy caliente!', '¡Me has encontrado entre las hojas!', '¡Cris, cras, victoria!', 'Se han volado las hojas…')
r('Marta Terciopelo', 'Patas de seda', f'En la tercera jugada de la ronda te quita con mucha finura tu {K} y se la queda.',
  '¡Mira qué abrigo tan elegante llevo! 🧣', '¡Con permiso! ¡El «⚡» es mío!', '¡Voy de puntillas hacia el número!', '¡Qué habilidad tienes!', '¡Una victoria de lo más fina!', 'Me subo corriendo a un árbol…')
r('Jabato Hocico', 'A cavar', 'En su tercera jugada se entierra entre las hojas y pierde su turno.',
  '¡Oinc! ¡Busco bellotas bajo las hojas! 🐗', 'Cavo, cavo… paso turno.', '¡Oinc! ¡Huelo el número!', '¡Cavas más rápido que yo!', '¡Oinc! ¡Soy todo un jabato!', 'Me entierro entre las hojas…')
r('Arrendajo Matraca', 'Dale que dale', 'No para de parlotear: no ves tu segunda jugada.',
  '¡Cra, cra! ¡Se lo cuento a todo el bosque! 🪶', '¡Cra, cra! ¿Dónde está tu jugada?', '¡Cra, qué cerca!', '¡No hay quien te distraiga!', '¡Cra, cra! ¡Ya tengo algo que contar!', 'Me voy a dar la matraca a otro bosque…')
r('Urogallo Gruñón', 'A regañadientes', 'Si estás en «Frío» o más lejos, refunfuña y te dice en qué mitad está el número. Una vez por ronda.',
  'Hum, hum… en fin, hola 🍂', 'Hum… venga, una pista: {k}.', '¡Hum! ¡Estoy cerca!', 'Hum… ¡qué sigilo el tuyo!', '¡Hum, victoria! Ya era hora.', 'Hum… pues muy bien.')
r('Mofeta Colonia', '¡Qué peste!', 'En su tercera jugada… ¡puaj! Te tapas la nariz y pierdes el turno.',
  'Soy un encanto, ¡pero no me asustes! 🦨', '¡Puaj! ¡Pierdes el turno!', '¡Uy, qué cerca!', '¡Ay, que me asustas!', '¡El dulce olor de la victoria!', 'Me esfumo…')
r('Zarigüeya Columpio', 'Se hace la dormida', 'Cuando ella está en «Ardiendo», se hace la dormida y pierde su turno. Una vez por ronda.',
  '¡Me encanta colgarme cabeza abajo! 💤', 'Estoy dormida… paso turno.', 'Uy, me despierto: ¡está cerca!', '¡Así no hay quien haga teatro!', '¡Victoria patas arriba!', 'Me hago la dormida…')
b('Rey Alce', 'Bramido', 'En la tercera jugada de la ronda brama por todo el bosque: te quedas de piedra y pierdes el turno.',
  'Sabiduría del bosque', 'Cuando él está en «Templado» o más cerca, escucha al bosque y averigua en qué mitad está el número. A ti no te lo dirá. Una vez por ronda.',
  '¡Soy el rey del Bosque de otoño! 👑', '¡Uoooh! ¡Ni te muevas!', 'El bosque me lo ha dicho: ¡ya sé en qué mitad está!', 'El bosque susurra: ¡cerca!', '¡Conoces el bosque mejor que yo!', '¡Victoria bajo una lluvia de hojas!', 'Me voy a la espesura…')

# 32 · Valle de las pirámides
r('Ibis Escriba', 'Papiro', 'Cuando él está en «Muy caliente» o más cerca, consulta su papiro y te dice en qué mitad está el número. Una vez por ronda.',
  'Lo anoto todo en mi papiro 📜', 'El papiro dice: {k}.', '¡Los jeroglíficos me guían!', '¡¿Estás leyendo mis papiros?!', 'Anoto: ¡victoria!', 'Anoto: has ganado.')
r('Escarabajo Pelotero', 'Bola rodante', f'Cuando estás en «Muy caliente» o más cerca, te lanza su bola rodando y {LAVA}. Una vez por ronda.',
  '¡Hago rodar el sol por el cielo! ☀️', '¡Allá va! ¡Tu jugada, a lo loco!', '¡Ruedo directo a la respuesta!', '¡¿Me quitas la bola?!', '¡He rodado hasta la victoria!', 'Se me ha ido la bola…')
r('Gata Bastet', 'Bendición', 'En su primera jugada te bendice: una «⚡ +1 jugada» para ti.',
  'Prrr… soy la guardiana del hogar 🐈‍⬛', 'Te bendigo: ¡una «⚡ +1 jugada» para ti!', '¡Prrr! ¡La suerte me acompaña!', 'Prrr… ¡qué habilidad!', '¡Prrr, prrr, victoria!', 'Prrr… aún me quedan seis vidas.')
r('Chacal Anubis', 'La balanza', 'En la cuarta jugada de la ronda usa su balanza e intercambia contigo las «⚡ +1 jugada»: las tuyas para él, las suyas para ti.',
  '¡Auuu! Soy el guardián de las pirámides 🐺', 'La balanza se inclina: ¡cambiamos los «⚡»!', '¡Auuu! ¡Huelo la respuesta!', '¡Te has colado en la pirámide!', '¡Auuu! ¡Victoria!', 'La balanza no está de mi parte…')
r('Halcón Horus', 'Ojo de Horus', 'En la quinta jugada de la ronda mira con el Ojo de Horus y te dice si el número secreto es mayor o menor que el de esa jugada.',
  '¡Mi ojo lo ve todo! 🦅', 'El Ojo de Horus lo ve: ¡el número es {k}!', '¡El Ojo nunca se equivoca!', '¡Tienes vista de halcón!', '¡Victoria bajo el sol!', 'El Ojo se ha cerrado…')
r('Hipopótama Tueris', 'Manazas', 'Tras tu tercera jugada se zambulle en el Nilo y pierde su propia «⚡ +1 jugada».',
  '¡Chof! Soy la giganta del río 🦛', '¡Chof! ¡Se me ha hundido el «⚡»!', '¡Chof, chof, muy caliente!', '¡¿Vienes nadando hacia mí?!', '¡Chof! ¡Victoria!', 'Chof… has ganado.')
r('Cocodrilo Sobek', 'Bajo el agua', 'Hace su primera jugada bajo el agua: no la ves.',
  'Blup… estoy aquí, en el Nilo 🐊', '¡Blup! ¡Mi primera jugada, bajo el agua!', '¡Me acerco nadando a la respuesta!', '¡¿Me ves bajo el agua?!', '¡Ñac! ¡Victoria!', 'Snif… lágrimas de cocodrilo.')
r('Mangosta Zarpazo', 'Captura', 'En la sexta jugada de la ronda atrapa una presa y gana una «⚡ +1 jugada».',
  '¡Rápida y valiente, esa soy yo! 🦡', '¡Zarpazo! ¡Una «⚡ +1 jugada» para mí!', '¡Huelo una presa!', '¡¿Más reflejos que yo?!', '¡Zas! ¡Victoria!', 'Se me ha escapado la presa…')
r('Garza Bennu', 'Señal del sol', 'Cuando te alejas, mira al sol y averigua si el número es par o impar. A ti no te lo dirá. Una vez por ronda.',
  'Saludo cada amanecer 🌅', '¡El sol me ha contado su secreto!', '¡El sol me señala el camino!', '¡Sigues el camino del sol!', '¡Amanece la victoria!', 'Se ha puesto el sol…')
b('Ra, el Rey Sol', 'Insolación', f'En la segunda jugada de la ronda abrasa con sus rayos y {LAVA}.',
  'Resplandor', 'Cuando él está en «Ardiendo», brilla aún más y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Soy el sol de las pirámides! 👑', '¡Sol abrasador! ¡Tu jugada, a lo loco!', 'Resplandor: ¡una «⚡ +1 jugada» para mí!',
  '¡El sol está en lo más alto!', '¡¿No temes al calor?!', '¡Victoria radiante! 👑', 'Se pone el sol… has ganado.')

# 33 · Atlántida (números negativos en todo el mundo)
r('Delfín Silbato', 'Pista silbada', 'Tras tu tercera jugada silba y te dice si el número secreto es mayor o menor que el tuyo.',
  '¡Fiu, fiu! ¿Jugamos entre las olas? 🐬', '¡Fiuuu! ¡El número es {k}!', '¡De salto en salto, hacia la meta!', '¡Nadas como un delfín!', '¡Fiu, fiu! ¡Pirueta de la victoria!', 'Un chapuzón y se me pasa…')
r('Mantarraya Vela', 'Alas como velas', 'En la quinta jugada de la ronda tapa esa jugada con sus alas: no la ves.',
  '¡Planeo bajo el agua! ⛵', '¡Aletazo! ¡Jugada tapada!', '¡Planeo hacia la meta!', '¡Me adelantas por babor!', '¡Victoria a toda vela!', 'Me alejo mar adentro…')
r('Pez globo Soplido', 'Se infla', 'Cuando él está en «Templado» o más cerca, se infla como un globo: te quedas de piedra y pierdes el turno. Una vez por ronda.',
  'No temas mis púas, ¡son blanditas! 🐡', '¡Puf! ¡Estatua!', 'Me inflo de alegría: ¡está cerca!', '¡Ay, que me desinflo!', '¡Me hincho de orgullo!', 'Me he desinflado…')
r('Caracola Susurro', 'Susurro del mar', 'Tras tu segunda jugada te susurra si el número es par o impar.',
  '¡Acércame a tu oído! 🐚', 'Escucha el mar: ¡el número es {k}!', 'El mar susurra: ¡cerca!', '¡Tú también oyes el mar!', '¡Una perla de victoria!', 'Me he quedado sin palabras…')
r('Sepia Borrón', 'Tinta', 'En su tercera jugada suelta tinta: no ves sus jugadas hasta el final de la ronda.',
  '¡Sé cambiar de color! 🦑', '¡Pfff! ¡Tinta!', '¡Me acerco a escondidas!', '¡Me has visto entre la tinta!', '¡Victoria firmada con tinta!', 'Borrón y cuenta nueva…')
r('Nautilo Espiral', 'Vuelta y vuelta', 'Cuando él se acerca, gira en espiral y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Mi familia ya nadaba con los dinosaurios! 🌀', 'Vueltas y más vueltas… ¡ya lo sé!', '¡Doy vueltas hacia la meta!', '¡Sabes más que el mar!', '¡Victoria prehistórica!', 'Me escondo en mi espiral…')
r('Manatí Tranqui', 'Cabezadita', 'En la cuarta jugada de la ronda da una cabezadita y pierde su turno.',
  '¡En el mar no hay nadie más tranquilo! 🦭', 'Una cabezadita… paso turno.', 'Sin prisa… ¡y ya estoy cerca!', '¡Uy, qué prisa llevas!', '¡Victoria sin despeinarme!', 'Me voy a comer algas…')
r('Pez loro Coral', '¡Ñam!', f'En su segunda jugada da un bocado: tu {K} pasa a ser suya.',
  '¡Me como el coral a mordiscos! 🐠', '¡Ñam! ¡El «⚡» es mío!', '¡El número está a un bocado!', '¡Qué manera de nadar!', '¡Victoria para chuparse las aletas!', 'Me escondo entre los corales…')
r('Pez espada Florete', '¡A fondo!', 'Cuando estás en «Muy caliente» o más cerca, se lanza a fondo y averigua si el número secreto es mayor o menor que el tuyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Defiendo la Atlántida! 🗡️', '¡En guardia! ¡Ya lo sé!', '¡Directo a la meta!', '¡Manejas la espada mejor que yo!', '¡Tocado y hundido!', 'Se me ha doblado la espada…')
b('Rey Neptuno', 'Gran oleaje', 'Cuando te acercas, te cubre con una ola: solo ves las dos últimas jugadas. Una vez por ronda.',
  'Marea alta', 'Cuando él está en «Templado» o más cerca, hace subir la marea: pierdes el turno. Una vez por ronda.',
  '¡Soy el señor de la Atlántida! 👑', '¡Oleaje! ¿Qué había antes?', '¡Marea alta! ¡Pierdes el turno!', '¡Mi tridente apunta al número!', '¡Has encontrado la Atlántida!', '¡Gana el señor de los mares!', 'La Atlántida se hunde…')

# 34 · País de los sueños
r('Baku Dulcesueño', 'Comesueños', 'Tras tu cuarta jugada se come un sueño: solo ves las dos últimas jugadas.',
  '¡Solo me como las pesadillas! 🐘', '¡Ñam! ¿Qué había antes?', '¡Huele a dulce victoria!', '¡¿No tienes sueño?!', '¡Dulce, dulce victoria!', 'Voy a echarme una siesta…')
r('Nutria Dormilona', 'Siesta en las olas', 'En la sexta jugada de la ronda se duerme sobre las olas y pierde su turno.',
  'Duermo panza arriba con mi piedrecita 🦦', 'Zzz… me mecen las olas… paso turno.', '¡Las olas me llevan a la respuesta!', '¡Que me despiertas!', '¡He ganado! Y ahora, ¡a la camita!', 'Uy… me he quedado frita.')
r('Polilla Lunera', 'Luz de luna', 'En la tercera jugada de la ronda vuela hacia la luna y averigua en qué mitad está el número. A ti no te lo dirá.',
  'Luna lunera, ¡allá voy! 🌙', 'La luz de la luna me lo ha enseñado todo…', '¡La luz me guía!', '¡¿Vuelas hacia mi luz?!', '¡Victoria cascabelera!', 'Se ha apagado la luz…')
r('Lirón Bostezos', 'Bostezo contagioso', 'Tras tu primera jugada bosteza tan a gusto que te duermes y pierdes el turno.',
  'Uaaah… 🥱', 'Uaaah… ¡Duérmete, pierdes el turno!', '¡Veo el número en sueños!', '¡¿No se te pega el bostezo?!', '¡He ganado durmiendo como un lirón!', 'Voy a ver cómo acaba mi sueño…')
r('Ole Cierraojos', 'Paraguas mágico', 'Cuando estás en «Muy caliente» o más cerca, abre sobre ti su paraguas de sueños: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  'Abro mi paraguas… ¡y sueñas un cuento! ☂️', '¡Dulces sueños! ¿Y tus jugadas?', 'El cuento se acaba… ¡qué cerca!', '¡¿Aún no te has dormido?!', '¡Un final de cuento!', 'Y este cuento se ha acabado…')
r('Murciélago Eco', 'Eco nocturno', 'Cuando él está en «Muy caliente» o más cerca, escucha el eco y averigua en qué mitad está el número. A ti no te lo dirá. Una vez por ronda.',
  '¡De noche lo oigo todo! 🦇', '¡Iii, iii! ¡Ya sé en qué mitad está!', '¡Oigo el número!', '¡Vuelas sin hacer ruido!', '¡Victoria… ictoria… oria!', 'Me cuelgo a dormir un rato…')
r('Tarsero Insomnio', 'Atrapasueños', 'Tras tu tercera jugada atrapa tu sueño y, con él, tu «⚡ +1 jugada»: se la queda.',
  '¡Mis ojos son más grandes que la luna! 👀', '¡Hop! ¡Tengo tu «⚡» y tu sueño!', '¡Veo la respuesta en la oscuridad!', '¡¿No duermes?!', '¡Victoria! ¡Dulces sueños!', 'Me he despertado… has ganado.')
r('Pingüino Sonámbulo', 'Camina dormido', 'Si estás en «Frío» o más lejos, camina dormido y te cede el paso: vuelves a jugar enseguida. Una vez por ronda.',
  'Zzz… camino dormido 🐧', 'Zzz… juega otra vez…', 'Zzz… estoy cerca…', '¡Ay, me has despertado!', 'He ganado… ¡en sueños!', 'Vaya… solo era un sueño.')
r('Gato Bayún', 'Nana', f'En la cuarta jugada de la ronda ronronea una nana y {LAVA}.',
  'Te voy a contar un cuento… 🐈', 'Prrr… ¡Juegas medio en sueños!', 'Érase una vez… ¡una respuesta muy cerca!', '¡A ti no hay nana que te duerma!', '¡Fui feliz y comí perdices!', 'Me voy a dormir junto a la estufa…')
b('Reina Luna', 'La noche', 'En su primera jugada llama a la noche: no ves sus jugadas hasta el final de la ronda.',
  'Estrella fugaz', f'Cuando estás en «Ardiendo», atrapa una estrella fugaz y gana una {K}. Una vez por ronda.',
  '¡Buenas noches, peque! 👑', '¡Ha caído la noche!', 'Una estrella fugaz: ¡un «⚡» para mí!', 'Las estrellas me lo dicen: ¡cerca!', '¡Brillas más que las estrellas!', '¡Victoria a la luz de la luna!', 'Ya se hace de día…')

# 35 · Forja de los enanos
r('Enanito Martillín', 'Martillazo', 'En su segunda jugada da un martillazo, ¡pum!, y pierdes el turno.',
  '¡Tin, tin, tin! ¡Estoy forjando! 🔨', '¡Pum! ¡Pierdes el turno!', '¡Ya casi está forjado!', '¡Forjas más rápido que yo!', '¡Victoria recién forjada!', 'Se me ha roto el martillo…')
r('Espíritu Fogata', 'Se apaga', 'Cuando te alejas, se apaga y todo queda a oscuras: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Fuuu! ¡Soy el fuego vivo de la forja! 🔥', '¡Pfff! A oscuras: ¡no ves tus propias jugadas!', 'Me enciendo: ¡muy caliente!', '¡Estás avivando mi fuego!', '¡La llama de la victoria!', 'Solo quedan cenizas…')
r('Enana Tintineo', 'Canta el yunque', 'En la tercera jugada de la ronda golpea el yunque y, por el sonido, averigua si el número secreto es mayor o menor que el de esa jugada. A ti no te lo dirá.',
  '¡Clin, clan! ¡Nadie forja mejor que yo! ⚒️', '¡Clin, clan! ¡El yunque me lo ha dicho todo!', '¡Al hierro candente, batir de repente!', '¡Martilleas más fuerte que yo!', '¡Clin, clan! ¡Victoria forjada!', 'Se me ha resbalado el martillo…')
r('Topo Vagoneta', '¡Me lo llevo!', 'En su tercera jugada se lleva tu «⚡ +1 jugada» en su vagoneta y se la queda.',
  '¡Nadie cava más hondo que yo! ⛏️', '¡Me lo llevo! ¡Tu «⚡», a la vagoneta!', '¡El filón está cerca!', '¡Oigo tu pico a mi lado!', '¡He sacado la victoria a la luz!', 'Derrumbe… has ganado.')
r('Trol Fuelle', 'Humo de la forja', 'Cuando estás en «Muy caliente» o más cerca, resopla y echa humo: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Fu, fu! ¡Yo avivo el horno! 💨', '¡Fuuu! Humo: ¡no ves mis jugadas!', '¡Fu, fu, muy caliente!', '¡¿Ves a través del humo?!', '¡Fuuu! ¡Victoria!', 'Todo se ha quedado en humo…')
r('Kóbold Quilates', 'Olfato para el oro', 'En la cuarta jugada de la ronda olfatea el oro y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Ji, ji! Sé dónde está escondido el oro 🪙', '¡Ji, ji! ¡Mi nariz lo ha olido todo!', '¡El oro está cerca!', '¡¿Buscas mi oro?!', '¡Victoria de veinticuatro quilates!', 'Adiós, oro mío…')
r('Enano Suertudo', 'Golpe de suerte', 'Tras tu segunda jugada encuentra una pepita de oro y gana una «⚡ +1 jugada».',
  '¡Ja! ¡Hoy es mi día de suerte! ✨', '¡Una pepita… y una «⚡ +1 jugada» para mí!', '¡Huelo un filón de oro!', '¡Buscas oro justo a mi lado!', '¡Ja! ¡Eso sí que es suerte!', 'Solo piedras…')
r('Enano Hacha', 'Grito de guerra', 'Cuando él está en «Ardiendo», lanza su grito de guerra: te quedas de piedra y pierdes el turno. Una vez por ronda.',
  '¡Ja! ¡Soy el enano más valiente! ⚔️', '¡AAAAH! ¡Ni te muevas: pierdes el turno!', '¡La victoria está cerca!', '¡Peleas con valor!', '¡Hurra! ¡Soy un hacha!', 'Me retiro… has ganado.')
r('Oso Herrero', 'Golpe de mazo', f'En su primera jugada da un mazazo, ¡bong!, y {LAVA}.',
  '¡Bong, bong! Forjo herraduras y espadas 🔨', '¡BONG! ¡Tu jugada ha salido volando!', '¡Golpe a golpe, ya llego!', '¡Golpeas tan bien como yo!', '¡Bong! ¡Victoria!', 'En casa del herrero, cuchillo de palo…')
b('Rey de los Enanos', 'Bajo tierra', 'En su segunda jugada te lleva bajo tierra: solo ves las dos últimas jugadas.',
  'Cámara del tesoro', f'En la segunda jugada de la ronda se lleva tu {K} a su cámara del tesoro y se la queda.',
  '¡Te doy la bienvenida a mi forja! 👑', '¡Bajo tierra! ¿Qué había antes?', '¡Al tesoro! ¡El «⚡» es mío!', '¡Ya casi tengo el tesoro!', '¡Has encontrado mi filón!', '¡Gana el Rey de los Enanos!', 'Me voy al corazón de la montaña…')

assert len(H) == 100, len(H)
