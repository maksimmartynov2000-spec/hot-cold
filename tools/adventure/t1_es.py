WORLDS = ['Isla de los lémures', 'Ártico helado', 'Desierto ardiente', 'Granja alegre', 'Ciudad de las nubes',
          'Jardín de flores', 'Valle de los dinos', 'Isla pirata', 'Pueblo de Halloween', 'Castillo real']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '«⚡ +1 jugada»'
FOG = 'hasta el final de la ronda no ves sus jugadas'
LAVA = 'tu próxima jugada se hace sola (un tiro loco)'
TWICE = 'en su próximo turno hace dos jugadas seguidas'

# 6 · Isla de los lémures
r('Gorgojo Larguirucho', 'Barrera', 'Si estás en «Frío» o más lejos, baja su largo cuello como una barrera: pierdes el turno. Una vez por ronda.',
  '¿Has visto qué cuello? ¡El más alto de la isla! 🦒', '¡Barrera bajada! ¡Pierdes el turno!', '¡Desde aquí arriba el número se ve mejor!', '¡Uy, ya me llegas al cuello!', '¡He estirado el cuello hasta la victoria!', 'Mucho cuello, pero la victoria es tuya…')
r('Lémur Anillos', 'Mango para todos', f'Cuando él está en «Muy caliente» o más cerca, se pone tan contento que comparte su mango: una {K} para ti. Una vez por ronda.',
  '¡Hola! ¿Ves mi cola? ¡Es mi bandera! 🥭', '¡Un mango para ti: una «⚡ +1 jugada»!', 'Huele a mango maduro… ¡muy caliente!', '¡Eh, que vas a por mi mango!', '¡Cola en alto, he ganado!', 'Vale, hoy el mango es tuyo.')
r('Aye-aye Trasnochador', 'Medianoche', f'Después de tu primera jugada, para él llega la medianoche: {FOG}.',
  'Yo solo salgo de noche… 🌙', '¡Medianoche! ¡Ya no ves mis jugadas!', '¡A oscuras veo mejor que nadie!', '¡¿Tú también ves a oscuras?!', '¡La noche es mía!', 'Ya ha amanecido… has ganado.')
r('Sifaka Bailongo', 'Baile del sifaka', f'Cuando estás en «Muy caliente» o más cerca, se pone a bailar: {TWICE}. Una vez por ronda.',
  'Yo no ando: ¡yo bailo! 🕺', '¡Hop, hop! ¡Dos jugadas seguidas!', '¡Un par de saltitos y ya estoy al lado!', '¡Anda, me has pillado el ritmo!', '¡El baile de la victoria!', 'Se acabó la música…')
r('Lémur ratón Despensa', 'Cola-despensa', f'En su segunda jugada saca de su cola regordeta una {K} para él.',
  '¡Soy pequeño, pero muy ahorrador! 🐭', '¡De mi cola-despensa, una «⚡ +1 jugada» para mí!', '¡Uy, huele a victoria!', '¡No me toques las provisiones!', '¡Quien guarda, halla!', 'Me he quedado sin provisiones…')
r('Tortuga Rayitos', 'Sabio consejo', 'Después de tu primera jugada te da un sabio consejo: si el número es par o impar.',
  'Tengo cien años: sé muchas cosas 🐢', 'Sabiduría de siglos: ¡el número es {k}!', 'Poquito a poco… ¡ya llego!', '¡Corres más de lo que pensaba!', '¡Quien va despacio llega lejos!', 'Ay, esta juventud… has ganado.')
r('Gecko Hojarasca', 'Se hace la hoja', 'Cuando te acercas, se queda quieto como una hoja seca y pierde la próxima jugada. Una vez por ronda.',
  '¡A que no me encuentras! 🍂', 'Soy una hoja… solo una hoja… pierdo el turno.', '¡Crujo justo al lado del número!', '¡No me mires, que soy una hoja!', '¡Ja! ¡No me habías visto!', 'Me has pillado… qué mala hoja soy.')
r('Tenrec Marmota', 'Letargo', 'Después de tu segunda jugada bosteza, se duerme y pierde el turno.',
  'Uaaah… hola… 🥱', 'Rrr… avísame en el próximo turno…', '¡Medio dormido y ya estoy cerca!', 'Me despierto… ¡y ya estás al lado!', '¡He ganado! Y ahora, a dormir otra vez', 'Se me han pegado las sábanas…')
r('Rana Tomate', 'Croac atronador', 'Cuando estás en «Templado» o más cerca, croa tan fuerte que pierdes el hilo: solo ves las dos últimas jugadas. Una vez por ronda.',
  '¡Croac! ¡Soy redonda y roja como un tomate! 🐸', '¡CROAAAC! ¡Solo recuerdas dos jugadas!', '¡Croac! ¡Muy caliente!', 'Croac… ¡no te he oído llegar!', '¡Croac, croac, he ganado!', 'Croac… me has hecho puré.')
b('El Señor Fosa', 'Salto de caza', f'Cuando te acercas, salta y se queda con tu {K}. Una vez por ronda.',
  'Presa', f'En la cuarta jugada de la ronda se trae una presa: una {K} para él.',
  '¡Toda la isla es mía! 👑', '¡Salto! ¡Tu «⚡» es mío!', '¡Una presa! ¡Una «⚡ +1 jugada» para mí!',
  '¡Huelo presa fresca!', '¡Qué bichito más valiente!', '¡Gana el señor de la isla! 👑', 'Vale… por hoy, la isla es tuya.')

# 7 · Ártico helado
r('Osezno Copito', 'Bola de nieve', f'Después de tu primera jugada te lanza una bola de nieve: {LAVA}.',
  '¿Guerra de bolas de nieve? ⛄', '¡Toma bolazo! ¡Tiro loco!', '¡Calentito, como en mi cueva!', '¡Uy, estás en la puerta de mi cueva!', '¡Una victoria de nieve! ⛄', 'Me has derretido…')
r('Zorro Ventisca', 'Borra sus huellas', f'Cuando te alejas, levanta una ventisca: {FOG}. Una vez por ronda.',
  'Chsss… ¿oyes la ventisca? 🌨️', '¡Ventisca! ¡Adiós a mis huellas!', '¡Huelo algo bajo la nieve!', '¡¿Has encontrado mis huellas?!', '¡Lo que el viento se llevó… es mío!', 'La ventisca se ha calmado…')
r('Morsa Bigotes', 'Día de pesca', f'Cuando ella se aleja, no se disgusta: se va a pescar bajo el hielo y saca una {K} para ella. Una vez por ronda.',
  '¡Jo, jo! ¡Ya pican! 🎣', 'Peces no, ¡pero he pescado un «⚡»!', '¡Pican, pican!', '¡Eh, no me espantes los peces!', '¡Menuda pesca!', 'Se me ha escapado el pez gordo…')
r('Narval Brújula', 'Cuerno-brújula', 'Cuando él está en «Muy caliente» o más cerca, señala con el cuerno si el número secreto es mayor o menor que el suyo. Una vez por ronda.',
  'Mi cuerno siempre sabe el camino 🧭', 'El cuerno señala: ¡el número es {k}!', 'Me tiembla el cuerno… ¡muy caliente!', '¡Nadas justo hacia el número!', '¡La brújula nunca falla!', 'Mi cuerno ha perdido el norte…')
r('Búho Nevisca', 'Vuelo silencioso', 'Cada tercera jugada suya queda oculta para ti.',
  'Uh, uh… vuelo sin hacer ruido 🌙', '¡Uh, uh! ¡Jugada silenciosa!', '¡Veo una presa en la oscuridad!', '¡¿Cómo me has visto?!', '¡Sin ruido y al blanco! 🦉', 'Me pierdo en la nevada…')
r('Reno Cascabel', 'Cascabel', 'Cuando estás en «Templado» o más cerca, suena su cascabel: te dice si el número secreto es mayor o menor que el tuyo. Una vez por ronda.',
  '¡Tilín, tilín! ¡Hola! 🔔', '¡Tilín! ¡El número es {k}!', 'Suena el cascabel… ¡muy caliente!', '¡Tilín, tilín, casi lo tienes!', '¡Suena a victoria!', 'El cascabel se ha quedado mudo…')
r('Armiño Escarcha', 'Escarcha', 'Cuando estás en «Ardiendo», te cubre de escarcha: te congelas y pierdes el turno. Una vez por ronda.',
  'Soy blanco como la escarcha ❄️', '¡No te muevas! ¡Te cubre la escarcha!', 'Noto calorcito… ¡estoy cerca!', '¡Das demasiado calor para ser invierno!', '¡Una victoria helada!', 'Me has derretido la escarcha…')
r('Frailecillo Piquito', 'A pescar', f'Cuando te alejas, pesca un pececillo: una {K} para él. Una vez por ronda.',
  '¡Soy frailecillo, pero no de convento! 🐟', 'Tú te alejas… ¡y yo pesco un «⚡»!', '¡El pececillo está aquí mismo!', '¡Oye, buceas mejor que yo!', '¡El pico lleno de victoria!', 'Me quedo con el pico vacío…')
r('Husky Trineo', 'A todo trineo', f'Después de su segunda jugada coge carrerilla: {TWICE}.',
  '¡Auuu! ¡Allá vamos! 🛷', '¡Carrerilla! ¡La próxima, por dos!', '¡Voy lanzado a la meta!', '¡Corres más que mi trineo!', '¡El primero en la meta! 🛷', 'Al trineo se le ha acabado la nieve…')
b('El Abominable Yeti', 'Tormenta de nieve', f'Después de tu segunda jugada levanta una tormenta: {FOG}. Una vez por ronda.',
  'Rugido helado', 'Cuando te acercas, ruge: te congelas y pierdes el turno. Una vez por ronda.',
  '¿Quién me está pisando la nieve? ❄️', '¡TORMENTAAA!', '¡GRRR! ¡Ni te muevas!',
  '¡Huelo una visita calentita!', '¡¿No te da miedo el frío?!', '¡El Ártico es mío! ❄️', '¡Das más calor que el sol!')

# 8 · Desierto ardiente
r('Camello Duna', 'Escupitajo', f'Cuando estás en «Muy caliente» o más cerca, escupe: pierdes tu {K}. Una vez por ronda.',
  '¡Aguanto una semana sin agua! 🐪', '¡Ptu! ¡Adiós a tu «⚡»!', '¡El oasis está cerca!', '¡No te acerques a mi joroba!', '¡Las dunas son mías!', 'Me he quedado seco…')
r('Fénec Orejotas', 'Oído fino', 'Después de tu segunda jugada te susurra en qué mitad está el número.',
  '¡Lo oigo todo! 👂', 'Un secretito: es un número {k}.', 'Lo oigo… ¡aquí al lado!', 'Oigo tus pasos… ¡vas al número!', '¡Mis orejas no mienten!', 'Me entró por un oído… y me salió por el otro.')
r('Suricata Vigía', 'Prismáticos', 'En cada segunda jugada suya mira por los prismáticos y te dice si el número secreto es mayor o menor que el suyo.',
  '¡Vigía en su puesto! 🔭', 'Miro, miro… ¡el número es {k}!', '¡Lo veo en el horizonte!', '¡Alerta! ¡Estás cerca!', '¡El vigía nunca duerme!', 'Se me ha pasado por alto…')
r('Escorpión Alfiler', 'Aguijón', f'Cuando te acercas, te pica con la cola: {LAVA}. Una vez por ronda.',
  'Soy pequeño, pero pincho 🦂', '¡Pinchazo! ¡Tiro loco!', 'La arena quema… ¡estoy cerca!', '¡Cuidado, que pincho!', '¡He dado en el clavo!', 'He pinchado en hueso…')
r('Gecko Tumbona', 'Toma el sol', 'Cuando él está en «Templado» o más cerca, se tumba al sol y pierde la próxima jugada. Una vez por ronda.',
  '¡El sol es mi vida! 😎', 'Qué gustito… me tumbo al sol y pierdo el turno.', '¡Calorcito, como a mí me gusta!', '¡Eh, que me haces sombra!', '¡Una victoria muy soleada!', 'Se ha puesto el sol…')
r('Armadillo Rodillo', 'Hecho una bola', 'Cuando él se aleja, se hace una bola y rueda: vuelve a jugar enseguida. Una vez por ronda.',
  '¡Ruedo como una pelota! 🥎', '¿Más lejos? ¡Ruedo y vuelvo a jugar!', '¡Voy rodando hasta el número!', '¡Que me alcanzas!', '¡He llegado rodando a la victoria!', 'He rodado hasta un hoyo…')
r('Jerbo Brinco', 'Al revés', 'Salta al otro extremo: dice el número espejo del tuyo, si todavía puede ser el secreto.',
  '¡Boing, boing! 🔁', '¡Brinco a la otra punta!', '¡Un brinco más y acierto!', '¡Vaya brincos das!', '¡De un brinco, a la victoria!', 'Me he pasado de largo…')
r('Gata Sombra', 'Detrás de la duna', 'Si estás en «Templado» o más cerca, tapa tu jugada con arena: no la ves. Una vez por ronda.',
  'Miau… en la arena no se me ve 🏜️', 'Chsss… ¡tu jugada, bajo la arena!', '¡Huelo algo tras la duna!', '¡¿Has encontrado mi sendero?!', '¡Prrr! ¡El desierto es mío!', 'Miau… las huellas llevaban hasta ti.')
r('Lagartija Volantes', 'Volantes de miedo', 'En su primera jugada abre los volantes del cuello y te asusta: pierdes el turno.',
  '¡Verás cuando abra los volantes! 😱', '¡BUUU! ¿Qué tal el susto? ¡Pierdes el turno!', 'Me tiemblan los volantes… ¡cerca!', '¡¿No te doy miedo?!', '¡Susto y victoria!', 'Se me han plegado los volantes…')
b('La Esfinge Faraona', 'Tormenta de arena', 'Después de tu tercera jugada tapa las huellas con arena: solo ves las dos últimas jugadas.',
  'La maldición', 'Cuando estás en «Ardiendo», tu próxima jugada se hace sola: un tiro loco. Una vez por ronda.',
  'A ver si resuelves mi enigma… 🏺', '¡La arena borra tu memoria!', '¡Maldición de la pirámide! ¡Tiro loco!',
  '¡Las estrellas del desierto me ayudan!', '¡¿Has resuelto mi enigma?!', '¡El enigma sigue siendo mío! 🏺', '¡Sabes más que la Esfinge!')

# 9 · Granja alegre
r('Vaca Lechera', 'Leche fresquita', f'Si estás en «Frío» o más lejos, te invita a leche: una {K} para ti. Una vez por ronda.',
  '¡Muuu! ¡No soy una vaca cualquiera! 🥛', '¿Tienes frío? ¡Un vasito de leche y una «⚡ +1 jugada»!', '¡Muuu, qué templadito!', '¡Muuu! ¡Casi lo tienes!', '¡Muuu! ¡He ganado!', 'Muuu… ¡qué bien has jugado!')
r('Cerdito Churretes', 'Charco', 'Cuando te alejas, se tira a un charco: con tanta salpicadura, solo ves las dos últimas jugadas. Una vez por ronda.',
  '¡Oinc! ¡Me encantan los charcos! 🐽', '¡Plof! ¡Uy, todo salpicado!', '¡Oinc! ¡Huele a victoria!', '¡Oinc, oinc, no tan cerca!', '¡Oinc! ¡Soy el mejor!', 'Oinc… me ha salido un churro.')
r('Burrito Espiga', 'Cabezota', 'Es tan cabezota que se niega a hacer su tercera jugada y la pierde.',
  '¡Hiaaa! Yo, sin prisas 🌾', '¡Hiaaa! ¡Que no voy, y punto!', '¡Hiaaa! ¡Ya casi llego!', '¡Hiaaa! ¡Qué velocidad!', '¡Hiaaa, hiaaa! ¡Victoria!', 'Hiaaa… de nada sirve ser cabezota.')
r('Gallo Cresta', '¡Quiquiriquí!', 'En su primera jugada le canta a toda la granja si el número secreto es mayor o menor que el suyo.',
  '¡Quiquiriquí! ¡Arriba! 📣', '¡Quiquiriquí! ¡El número es {k}!', 'Me arde la cresta… ¡muy caliente!', '¡Cocorocó! ¡Casi lo tienes!', '¡En menos que canta un gallo, he ganado!', 'Vaya, me ha salido un gallo…')
r('Patita Katiuska', 'Charcos redondos', 'Chapotea en los números redondos, acabados en 0, mientras quedan muchos números.',
  '¡Cua! ¡Chof, chof! 🎯', '¡Cua! ¡Salto a un charco redondo!', '¡Cua, cua, templado!', '¡Cua! ¡Me has adelantado!', '¡Cua! ¡Victoria!', 'Cua… hoy pago yo el pato.')
r('Poni Trencitas', 'Galope', f'Cuando el poni está en «Muy caliente» o más cerca, echa a galopar: {TWICE}. Una vez por ronda.',
  '¡Hiiii! ¡A correr no me gana nadie! 🐎', '¡Hiiii! ¡Al galope, juego dos veces!', '¡Galopo hacia la victoria!', '¡Tú galopas más deprisa!', '¡Victoria al galope!', 'Mis cascos ya no pueden más…')
r('Perro Pastor', 'Al redil', 'Cuando te alejas, te lleva de vuelta al redil: pierdes el turno. Una vez por ronda.',
  '¡Guau! ¡El rebaño, todo junto! 🐕', '¡Guau! ¡Al redil! ¡Pierdes el turno!', '¡Lo huelo… está aquí al lado!', '¡Guau! ¡Vas corriendo hacia el número!', '¡Todo el rebaño dentro! ¡Victoria!', 'Se me han escapado las ovejas…')
r('Pavo Plumero', 'Cola-abanico', 'Esconde su segunda jugada detrás de la cola: no la ves.',
  '¡Mira, mira qué cola! 🎴', '¡Frrr! ¡Jugada detrás de la cola!', 'La cola se abre… ¡muy caliente!', '¡¿Estás mirando detrás de mi cola?!', '¡Qué victoria tan bonita!', 'Se me ha subido el pavo…')
r('Ratón Quesito', 'Mordisco al queso', f'Si estás en «Muy frío», roba un trocito de queso: una {K} para él. Una vez por ronda.',
  '¡Iii, iii! ¡El queso es mío! 🧀', '¡Ñam! ¡Un mordisquito y un «⚡» para mí!', 'Huele a queso… ¡estoy cerca!', '¡Iii! ¡Estás en la puerta de mi casa!', '¡Iii, iii! ¡Todo el queso para mí!', 'Iii… me la has dado con queso.')
b('El General Ganso', 'Picotazo', f'Cuando estás en «Templado» o más cerca, te da un picotazo y se queda con tu {K}. Una vez por ronda.',
  'De oca a oca', f'Cuando él se aleja, ordena «¡En marcha!»: {TWICE}. Una vez por ronda.',
  '¡Firmes! ¡En la granja mando yo! 👑', '¡Onc, onc! ¡Picotazo! ¡Tu «⚡» es mío!', '¡De oca a oca, y juego dos veces porque me toca!',
  '¡Onc! ¡Objetivo a la vista!', '¡Soldado, estás demasiado cerca!', '¡Victoria! ¡Grano para todos! 👑', 'Retirada… has ganado, onc.')

# 10 · Ciudad de las nubes
r('Loro Piloto', 'Lo repite todo', 'Cuando estás en «Ardiendo», repite lo que dices y se le escapa si el número secreto es mayor o menor que el tuyo. Una vez por ronda.',
  '¡Hola! ¡Hola! 🦜', '¡Ardiendo! ¡Ardiendo! ¡El número es {k}!', '¡Vuelo al número! ¡Vuelo!', '¡Cerca! ¡Cerca!', '¡Aterrizo y gano! ¡Gano!', '¡He perdido el rumbo! ¡El rumbo!')
r('Colibrí Néctar', 'Aleteo doble', 'En su primera jugada aletea dos veces: vuelve a jugar enseguida.',
  '¡Soy pequeñísimo y rapidísimo! 🌺', '¡Frr, frr! ¡Dos jugadas!', 'Huele a néctar… ¡muy caliente!', '¡¿Vas más rápido que un colibrí?!', '¡El dulce néctar de la victoria!', 'Me vuelvo con mis flores…')
r('Flamenco Olé', 'A la pata coja', 'En la quinta jugada de la ronda se queda a la pata coja y pierde su próxima jugada.',
  '¡Tengo más arte que nadie! 🦩', 'Me quedo a la pata coja… y pierdo el turno.', '¡Ay, qué calor, qué calor!', '¡Ole tú! ¡Casi lo tienes!', '¡Y olé! ¡Victoria con arte!', 'Ay… he perdido el equilibrio.')
r('Aguilucho Aviador', 'Vista de águila', 'Desde su segunda jugada sabe si el número es par o impar. A ti no te lo dice.',
  '¡Lo veo todo desde las alturas! 🦅', '¡Desde aquí arriba ya sé si es par o impar!', '¡Veo el blanco!', '¡Vuelas más alto que yo!', '¡Victoria a vista de pájaro!', 'Se me ha cruzado una nube…')
r('Vencejo Zas', 'Torbellino', 'Un torbellino se lleva tu tercera jugada: no la ves.',
  '¡Zas! ¡Soy más rápido que el viento! 💨', '¡Zas! ¡Tu jugada ha volado!', '¡Voy volando al número!', '¡¿Tú también vuelas?!', '¡Visto y no visto! ¡He ganado!', 'Me ha faltado un aletazo…')
r('Albatros Velero', 'Viento a favor', 'Cuando él se acerca, aprovecha el viento a favor y vuelve a jugar enseguida. Una vez por ronda.',
  'Cruzo el océano sin mover un ala 🌊', '¡Viento a favor! ¡Vuelvo a jugar!', '¡El viento me lleva al número!', 'Hay marejada… ¡estás cerca!', '¡He llegado el primero!', 'Ha cambiado el viento…')
r('Golondrina Flecha', 'Una carta', f'Cuando te alejas, te trae una carta con una {K}. Una vez por ronda.',
  '¡Tengo una carta para ti! ✉️', 'No estés triste: ¡toma una «⚡ +1 jugada»!', '¡Vuelo como una flecha!', '¡Vas más rápido que una golondrina!', '¡He llegado la primera!', 'La carta ha llegado tarde…')
r('Ardilla Ala Delta', 'Planeo', 'Cuando ella se aleja, sale planeando: esa jugada suya no se ve.',
  '¡Vuelo sin alas! 🪂', '¡Fiuuu! ¡Planeo sin que me veas!', '¡Planeo justo hacia el blanco!', '¡Me pisas la cola!', '¡Aterrizaje suave y victoria!', 'Me he ido por las ramas…')
r('Cigüeña Cartera', 'Paquete', f'Después de tu segunda jugada te trae un paquete: una {K} para ti.',
  '¡Correo! ¿Para quién es el paquete? 📦', '¡Paquete para ti: una «⚡ +1 jugada»!', '¡Ya casi tengo la dirección!', '¡¿Has encontrado la dirección sin mí?!', '¡Entregado! ¡Victoria!', 'Me han devuelto el paquete…')
b('El Pájaro del Trueno', 'Trueno', 'Cuando te acercas, retumba un trueno: pierdes el turno. Una vez por ronda.',
  'Chaparrón', 'La cuarta jugada de la ronda se esconde en el chaparrón: no se ve.',
  '¡El cielo es mi reino! 👑', '¡BRRRUM! ¡Pierdes el turno!', '¡Chaparrón! ¡Esta jugada no se ve!',
  '¡Se acerca la tormenta!', '¡Vuelas a través de mi tormenta!', '¡El trueno de la victoria! 👑', 'Ha dejado de llover… has ganado.')

# 11 · Jardín de flores
r('Abejita Zumbona', 'Miel', f'Cuando ella está en «Muy caliente» o más cerca, guarda miel: una {K} para ella. Una vez por ronda.',
  '¡Bzzz! ¡Hola! 🐝', '¡Bzz! ¡Miel y una «⚡ +1 jugada» para mí!', 'Huele a flor… ¡muy caliente!', '¡Bzz! ¡Estás en mi colmena!', '¡Miel sobre hojuelas! 🍯', 'Bzz… me voy volando.')
r('Mariposa Purpurina', 'Polen con pista', 'Cuando estás en «Templado» o más cerca, te da una pista: si el número es par o impar. Una vez por ronda.',
  '¡Voy a ponerle color a tu partida! 🌈', 'El polen susurra: ¡el número es {k}!', '¡Revoloteo hacia el número!', '¡Casi me atrapas!', '¡Una victoria de todos los colores!', 'Me voy a otra flor…')
r('Oruga Devoralibros', '¡Libro leído!', 'En su tercera jugada termina de leer la pista: ya sabe en qué mitad está el número. A ti no te lo dice.',
  '¡Leo todo lo que pillo! 📖', '¡Terminado! ¡Ya sé en qué mitad está!', 'El libro dice… ¡cerca!', '¡¿Tú también has leído este libro?!', '¡Y colorín, colorado, te he ganado!', 'Me faltaba el último capítulo…')
r('Caracol Margarita', 'Pasitos', 'Avanza a pasitos, cerca de su número anterior. Y piensa mucho rato.',
  'Caracol, col, col… ya voy, ya voy 🐌', 'Un pasito… otro pasito…', 'Poco a poco… ¡muy caliente!', 'Qué prisa llevas… ¡que soy un caracol!', '¡Sin correr también se llega! 🐌', 'No me ha dado tiempo a llegar…')
r('Saltamontes Violín', 'Melodía', 'En la tercera jugada de la ronda toca una melodía que te dice si el número es par o impar.',
  '¡Escucha mi violín! 🎻', '¡Tralará! ¡El número es {k}!', 'La música suena más fuerte… ¡cerca!', '¡No fallas ni una nota!', '¡Música de victoria!', 'Se me ha roto una cuerda…')
r('Libélula Hélice', 'Helicóptero', 'Cuando ella está en «Templado» o más cerca, sube como un helicóptero y vuelve a jugar enseguida. Una vez por ronda.',
  '¡Brrrr! ¡Despegamos! 🚁', '¡Templado! ¡Subo y juego otra vez!', '¡Lo tengo justo debajo!', '¡Vuelas más rápido que yo!', '¡Aterrizo con la victoria!', 'Mi hélice necesita un descanso…')
r('Hormiga Forzuda', 'Se queda pasmada', f'Cuando activas tu {K}, la hormiga se sorprende tanto que pierde el turno. Una vez por ronda.',
  '¡Levanto lo que haga falta! 💪', '¡Hala, un «⚡»! Me quedo pasmada… ¡pierdo el turno!', '¡Me llevo la victoria a cuestas!', '¡¿Tienes más fuerza que yo?!', '¡La fuerza está en no rendirse!', 'Esto pesaba demasiado…')
r('Abejorro Peluche', 'Lo comparte', f'Cuando él se acerca, quiere compartir: una {K} para ti. Una vez por ronda.',
  '¡Bzzz! ¡Vamos a llevarnos bien! 🌸', '¡Más cerca! Yo comparto: ¡toma un «⚡»!', '¡Bzz, la flor está cerca!', '¡Bzz! ¡Has encontrado mi flor!', '¡Una victoria de peluche!', 'Bzzz… ¿me das un abrazo?')
r('Topo Jardinero', 'Túnel', 'En su tercera jugada cava un túnel: vuelve a jugar enseguida.',
  '¡A cavar, a cavar! 🕳️', '¡Un túnel! ¡Juego otra vez!', 'Huele a raíz… ¡cerca!', '¡Cavas más deprisa que un topo!', '¡He cavado hasta la victoria!', 'Es que veo menos que un topo…')
b('La Abeja Reina', 'Enjambre', f'Cuando te acercas, acude su enjambre: {FOG}. Una vez por ronda.',
  'Trampa de miel', 'Cuando estás en «Ardiendo», te atrapa la miel y pierdes el turno. Una vez por ronda.',
  '¡Todo el jardín está a mis pies! 🐝', '¡Enjambre, al ataque! ¡Bzzz!', '¡La miel te atrapa! ¡Pierdes el turno!',
  '¡Ya saboreo las mieles del triunfo!', '¡Con qué valor vuelas!', '¡Soy la reina del jardín! 🐝', '¡Eres más dulce que la miel!')

# 12 · Valle de los dinos
r('Tricerátops Torito', 'Embestida', 'Cuando él está en «Ardiendo», embiste: pierdes el turno. Una vez por ronda.',
  '¡Tres cuernos, tres victorias! 🦏', '¡Embestida! ¡Pierdes el turno!', '¡Mis cuernos apuntan al número!', '¡¿No te asustan mis cuernos?!', '¡De cabeza a la victoria!', 'Se me han despuntado los cuernos…')
r('Estegosaurio Púas', 'Púas', 'Cuando activas tu «⚡ +1 jugada», se pincha con sus púas y la pierdes. Una vez por ronda.',
  '¡Se mira, pero no se toca! 🦔', '¡Pum! ¡Tu «⚡» se ha pinchado!', 'Me tiemblan las púas… ¡cerca!', '¡Esquivas todas mis púas!', '¡Una victoria muy punzante!', 'De nada han servido mis púas…')
r('Pterodáctilo Picudo', 'En picado', f'Cuando te alejas, baja en picado: {TWICE}. Una vez por ronda.',
  '¡Soy el rey del cielo! 🪶', '¡En picado! ¡La próxima, doble!', '¡Veo el número desde el cielo!', '¡¿Vuelas más alto que yo?!', '¡Una victoria caída del cielo!', 'Aterrizaje forzoso…')
r('Bronto Cuellilargo', 'Cuello largo', 'Estira el cuello: después de su tercera jugada te dice en qué mitad está el número.',
  '¿Qué tal por ahí abajo? 🦒', '¡Ya llego! Veo un número {k}.', '¡Mi cuello ya roza el número!', '¡Qué alto has subido!', '¡Cuello largo, victoria larga!', 'No llego… ¡ni con este cuello!')
r('Anquilosaurio Mazo', 'Mazazo', f'Cuando estás en «Ardiendo», da un mazazo con la cola: pierdes tu {K}. Una vez por ronda.',
  '¡Pum, pum! ¡Llevo armadura! 🔨', '¡PUM! ¡Tu «⚡», hecho trizas!', '¡Mi mazo nota que está cerca!', '¡¿Me has roto la armadura?!', '¡Una victoria blindada!', 'Se me ha rajado la armadura…')
r('Raptor Rayo', 'Veloz', 'Piensa rápido y, en su segunda jugada, vuelve a jugar enseguida.',
  '¡Soy el más rápido! 💨', '¡Fiuuu! ¡Otra jugada!', '¡Ya casi alcanzo el número!', '¡Tú también vas como un rayo!', '¡Victoria relámpago!', 'Me he quedado sin aliento…')
r('Dino Cascarón', 'Sale del huevo', 'En su segunda jugada todavía está saliendo del huevo, así que la pierde.',
  'Toc, toc… ¡que salgo! 🥚', 'Crac… sigo saliendo, ¡pierdo el turno!', '¡Hala, casi acierto!', '¡Cuántas cosas sabes!', '¡Pequeño, pero matón!', 'Me vuelvo al cascarón…')
r('Parasaurio Trompeta', 'Trompeta', 'Si estás en «Frío» o más lejos, toca la trompeta: te dice si el número secreto es mayor o menor que el tuyo.',
  '¡Tararí! ¡Escucha mi trompeta! 🎺', '¡Tararí! ¡El número es {k}!', 'Suena la trompeta… ¡templado!', '¡Tararí que te vi! ¡Casi lo tienes!', '¡La marcha de la victoria!', 'La trompeta se ha quedado afónica…')
r('Plesiosaurio Buzo', 'Bajo el agua', 'Cuando él está en «Templado» o más cerca, se zambulle: esa jugada suya no se ve. Una vez por ronda.',
  '¡Plof! ¡Vengo del lago! 🌊', '¡Al agua, patos! ¡Jugada sumergida!', 'Huele a pescadito… ¡cerca!', '¡¿Buceas más hondo que yo?!', '¡Victoria desde las profundidades!', 'He salido con las aletas vacías…')
b('Rey T-Rex', 'Pisotón', 'Cuando él está en «Muy caliente» o más cerca, da un pisotón: el susto te paraliza y pierdes el turno. Una vez por ronda.',
  'Zancada real', f'Después de su cuarta jugada da una zancada real: {TWICE}.',
  '¡Soy el rey de los dinosaurios! ¡GRRR! 🦖', '¡PUM, PUM! ¡Que nadie se mueva!', '¡Zancada real! ¡Juego dos veces!',
  '¡El rey huele una presa!', '¡¿No te da miedo el rey?!', '¡El valle es mío! 🦖', '¡Has vencido al rey!')

# 13 · Isla pirata
r('Gaviota Grumete', 'Gritona', 'Cada vez que ella se aleja, grita si el número secreto es mayor o menor que el suyo.',
  '¡Grumete en cubierta! ⚓', '¡Kiaaa! ¡El número es {k}!', '¡Tierra! ¡Tierra a la vista!', '¡Kiaaa! ¡¿Has encontrado el tesoro?!', '¡Hoy grumete, mañana capitana!', 'Kiaaa… ¡gaviota al agua!')
r('Carlino Bucanero', 'Abordaje', f'Cuando estás en «Muy caliente» o más cerca, va al abordaje y se queda con tu {K}. Una vez por ronda.',
  '¡Guau! ¡Todos a cubierta! 🏴‍☠️', '¡Al abordaje! ¡Tu «⚡» es mío!', '¡Huelo un tesoro!', '¡Guau! ¡Estás junto a mi cofre!', '¡El botín es mío!', 'Me rindo… ¡tú mandas a bordo!')
r('Loro Doblón', '¡Doblones!', f'Cuando estás en «Ardiendo», grita «¡Doblones!» y te lanza una moneda: una {K} para ti. Una vez por ronda.',
  '¡Doblones! ¡Doblones! ¡Hola, grumete! 🦜', '¡Doblones! ¡Atrapa una «⚡ +1 jugada»!', '¡El lorito huele un tesoro!', '¡Casi tienes el tesoro, grumete!', '¡Los doblones son míos!', 'Los doblones… son tuyos.')
r('Estrella Polar', 'Estrella guía', 'Al principio de la ronda te dice si el número es par o impar.',
  '¡Yo te enseño el camino! ⭐', 'La estrella guía dice: ¡el número es {k}!', '¡Rumbo correcto!', '¡A ti también te guían las estrellas!', '¡Una victoria de cinco puntas!', 'Mi estrella se ha apagado…')
r('Rata Contramaestre', 'Silbato', 'En su tercera jugada toca el silbato: te paras en seco y pierdes el turno.',
  '¡A fregar la cubierta! 📯', '¡Piiii! ¡Alto ahí! ¡Pierdes el turno!', '¡Rumbo al tesoro!', '¡Vas más rápido que toda la tripulación!', '¡Así se navega! ¡Victoria!', 'Se me ha caído el silbato al mar…')
r('Bogavante Pinzón', 'Pinza', 'Cuando te acercas, agarra tu jugada con la pinza: no la ves. Una vez por ronda.',
  '¡Clac, clac! ¡Pinzón, para servirte! 🦞', '¡Clac! ¡Tu jugada, en mi pinza!', '¡Mis pinzas ya rozan el número!', '¡Te has colado entre mis pinzas!', '¡He pillado la victoria!', 'Se me han aflojado las pinzas…')
r('Pelícano Timonel', 'El mapa', 'Después de su segunda jugada despliega el mapa y te dice en qué mitad está el número.',
  '¡Timonel en el puente! 🗺️', 'El mapa dice: un número {k}.', '¡Rumbo derecho al tesoro!', '¡¿Tú también tienes un mapa?!', '¡El mapa me ha llevado a la victoria!', 'Se me ha mojado el mapa…')
r('Gata Tres Picos', 'Al cofre', f'Cuando te alejas, se lleva tu {K} a su cofre. Una vez por ronda.',
  '¡Miau! ¡Mi sombrero tiene tres picos! 🗝️', '¡Prrr! ¡Tu «⚡», a mi cofre!', 'Prrr… ¡huele a pescadito!', '¡Miau! ¡Estás junto a mi tesoro!', '¡Prrr! ¡Todo el botín para mí!', 'Miau… se me ha escapado.')
r('Iguana Cañonazo', '¡Fuego!', f'Cuando ella está en «Ardiendo», dispara el cañón: {LAVA}. Una vez por ronda.',
  '¡Cañón cargado! 💥', '¡BUUUM! ¡Tiro loco!', '¡Lo tengo en el punto de mira!', '¡Has esquivado la bala de cañón!', '¡Puntería perfecta!', 'Se me ha mojado la pólvora…')
b('Capitán Tigre', '¡Al abordaje!', f'Cuando estás en «Ardiendo», se queda con tu {K}. Una vez por ronda.',
  'Cañonazos', 'En la quinta jugada de la ronda disparan todos los cañones: pierdes el turno.',
  '¡Esta isla es mía! ¡Grrr! 🏴‍☠️', '¡Al abordaje! ¡El «⚡», para mí!', '¡Fuego! ¡Pierdes el turno!',
  '¡El tesoro es casi mío!', '¡Qué pirata más valiente!', '¡La isla es mía! 🐯', '¡Nadie capitanea como tú!')

# 14 · Pueblo de Halloween
r('Fantasma Farolillo', 'Atraviesa paredes', 'Cuando él está en «Muy caliente» o más cerca, atraviesa la pared: esa jugada suya no se ve. Una vez por ronda.',
  '¡Bu! No te asustes, soy majo 👻', '¡Uuuh! ¡Jugada a través de la pared!', 'Mi farolillo brilla más… ¡cerca!', '¡¿Puedes verme?!', '¡Uuuh! ¡Una victoria de miedo!', 'Me desvanezco…')
r('Gárgola Índice', 'Dedo de piedra', 'Después de tu segunda jugada señala con su dedo de piedra si el número secreto es mayor o menor que el tuyo.',
  'No temas: soy de piedra, pero buena 🗿', 'Mi dedo señala: ¡el número es {k}!', '¡Lo noto, como la piedra nota la lluvia!', '¡Vas por buen camino!', '¡Firme como una roca! ¡He ganado!', 'Me he quedado de piedra…')
r('Gata Brujita', 'Escoba', 'Cuando ella está en «Ardiendo», sale volando en su escoba y vuelve a jugar enseguida. Una vez por ronda.',
  '¡Miau! ¡Abracadabra, pata de cabra! 🧹', '¡Miau! ¡A la escoba! ¡Otra jugada!', '¡El hechizo funciona!', '¡Miau! ¡¿Tú también haces magia?!', '¡Una victoria mágica!', 'Se me ha roto la escoba…')
r('Momia Tirita', 'Vendas', 'Después de tu tercera jugada te envuelve en vendas: pierdes el turno.',
  'Mmm… vengo de la pirámide 🩹', '¡Mmm! ¡Vendas y más vendas! ¡Pierdes el turno!', 'Mmm… templadito…', '¡No me tires de la venda!', '¡Mmm! ¡Victoria!', 'Se me ha caído la venda…')
r('Monstruito Puntadas', 'Calambrazo', f'En su segunda jugada suelta un calambrazo: {LAVA}.',
  '¡Estoy hecho de retales! 🔌', '¡Bzzzt! ¡Calambrazo! ¡Tiro loco!', 'Saltan chispas… ¡muy caliente!', '¡Ay, que me da un cortocircuito!', '¡Una victoria electrizante!', 'Me he quedado sin pilas…')
r('Arañita Chistera', 'Telaraña', 'Si estás en «Templado» o más cerca, te enredas en su telaraña y pierdes el turno. Una vez por ronda.',
  '¡Pasa, pasa a mi telaraña! 🕸️', '¡Has caído en mi red! ¡Pierdes el turno!', 'Tiembla la telaraña… ¡cerca!', '¡Que me rompes la telaraña!', '¡Una victoria elegante!', 'Me toca tejerla otra vez…')
r('Cuervo Cra-Cra', '¡Cra!', f'Cuando te alejas, te grazna al oído: {LAVA}. Una vez por ronda.',
  '¡Cra! ¡Soy el rey de la noche! 😵', '¡CRAAA! ¡Tiro loco!', '¡Cra! ¡Cerca!', '¡Cra, cra! ¡Casi lo tienes!', '¡Cra, victoria!', 'Cra… ahueco el ala.')
r('Lobezno Lunático', 'Luna llena', f'En la sexta jugada de la ronda sale la luna: {TWICE}.',
  '¡Auuu! ¡Pronto saldrá la luna! 🌕', '¡Luna llena! ¡Auuu! ¡Dos jugadas!', '¡Mi hocico huele el número!', '¡Aúllas mejor que yo!', '¡Auuu! ¡Victoria!', 'Me he quedado a la luna de Valencia…')
r('Duende Zancadilla', 'Zancadilla', 'Cuando él se acerca, te pone la zancadilla: pierdes el turno. Una vez por ronda.',
  '¡Je, je! ¡Chas, y aparezco a tu lado! 👀', '¡Ups, zancadilla! ¡Pierdes el turno!', '¡Je, je, ya casi lo tengo!', '¡Uy, me has visto!', '¡Je, je! ¡Te la he jugado!', 'Chas… y desaparezco. Has ganado.')
b('Conde Colmillitos', 'Nube de murciélagos', f'Cuando él está en «Ardiendo», suelta a sus murciélagos: {FOG}. Una vez por ronda.',
  'Mordisco', f'Cuando te acercas, le da un mordisco a tu {K} y la pierdes. Una vez por ronda.',
  'Te doy la bienvenida a mi castillo… 🦇', '¡A volar, murciélagos míos!', '¡Ñac! ¡Adiós a tu «⚡»!',
  'Huelo algo… ¡calentito!', '¡¿Cómo has encontrado mi castillo?!', '¡La noche me pertenece! 🦇', 'Amanece… he perdido.')

# 15 · Castillo real
r('Príncipe Rana', 'Buen corazón', 'Si estás en «Muy frío», le das pena: vuelves a jugar enseguida. Una vez por ronda.',
  '¡Croac! Soy un príncipe que ha salido rana 🐸', '¡Croac! ¡Ánimo, juega otra vez!', '¡Croac! ¡La corona me avisa: cerca!', '¡Croac! ¡Casi rompes mi hechizo!', '¡Croac! ¡Una victoria de príncipe!', 'Croac… ¿otra partida?')
r('Princesa Corgi', 'Orden real', 'Después de tu primera jugada te ordena esperar: pierdes la próxima jugada.',
  '¡Guau! ¡Una reverencia a la princesa! 📜', '¡Es una orden: pierdes el turno!', '¡La princesa huele la victoria!', '¡Qué osadía ante una princesa!', '¡Victoria de sangre azul!', '¡Está bien, te has ganado un premio!')
r('Hurón Bufón', 'Ataque de risa', f'En la tercera jugada de la ronda te hace reír tanto que {LAVA}.',
  '¡Ji, ji! ¡Te vas a partir de risa! 🃏', '¡Ja, ja! ¡Del ataque de risa, tiro loco!', '¡Ji, ji, muy caliente!', '¡¿No te ríes?!', '¡Ha ganado el bufón! ¡Qué risa!', 'Ja… el chiste no ha hecho gracia.')
r('Cisne Tutú', 'Pirueta', 'Cuando él se acerca, hace una pirueta: esa jugada suya no se ve. Una vez por ronda.',
  '¡Nadie baila como yo! 🩰', '¡Pirueta! ¡Y la jugada desaparece!', '¡El baile me lleva al número!', '¡Tú también bailas de maravilla!', '¡El vals de la victoria!', 'He dado un traspié…')
r('Pavo real Pregonero', 'Pregonero', 'En su primera jugada anuncia a todo el castillo en qué mitad está el número.',
  '¡Atención, mucha atención! 🦚', '¡Se hace saber: un número {k}!', '¡Que suenen las trompetas!', '¡Se te oye más que al pregonero!', '¡Proclamo mi victoria!', 'Me he quedado afónico…')
r('Grifo Plumita', 'Garras', f'Cuando él se acerca, se lleva tu {K} entre las garras. Una vez por ronda.',
  '¡Soy un grifo que vuela, no que gotea! 🦅', '¡Más cerca! ¡Tu «⚡», entre mis garras!', '¡Veo el blanco desde el cielo!', '¡Tienes más valor que un león!', '¡Victoria a chorros!', 'Cierro el grifo… has ganado.')
r('Perro Mosquetero', 'Estocada', f'Cuando él está en «Muy caliente» o más cerca, lanza una estocada: pierdes tu {K}. Una vez por ronda.',
  '¡Todos para uno! 🤺', '¡Estocada! ¡Adiós a tu «⚡»!', '¡Mi espada apunta al número!', '¡En guardia!', '¡Por el rey, victoria!', 'Tocado… has ganado.')
r('Tejón Valiente', 'Empieza el caballero', 'Siempre juega primero, y en su segunda jugada te dice con toda sinceridad si el número es par o impar.',
  '¡Un caballero siempre va primero! 🛡️', 'Palabra de caballero: ¡el número es {k}!', '¡Adelante, a por la victoria!', '¡Un rival a mi altura!', '¡Victoria para el caballero!', 'Inclino mi escudo… has ganado.')
r('Trol Peaje', 'Peaje', f'Después de tu segunda jugada te cobra el peaje del puente: tu {K} es para él.',
  '¿Quieres cruzar mi puente? ¡A pagar! 🌉', '¡Peaje! ¡El «⚡», para mí!', '¡El trol huele la victoria!', '¡Tienes más trucos que un trol!', '¡El puente es mío!', 'Pasa, pasa… hoy es gratis.')
b('Rey León', 'Rugido real', 'Cuando estás en «Ardiendo», ruge tan fuerte que solo ves las dos últimas jugadas. Una vez por ronda.',
  'Corona', f'Cuando él está en «Templado» o más cerca, {TWICE}. Una vez por ronda.',
  '¡Soy el rey de este castillo! 🦁', '¡GROAAAR! ¿A que se te ha olvidado todo?', '¡Brilla la corona! ¡Dos jugadas!',
  '¡El reino es casi mío!', '¡Tienes más valor que todos mis caballeros!', '¡Viva el rey! 🦁', '¡Te mereces la corona!')

assert len(H) == 100, len(H)
