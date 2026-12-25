WORLDS = ['Sabana', 'Valle de los dragones', 'Abismo oscuro', 'Bosque de bambú', 'Estación OVNI',
          'Australia', 'Circo', 'Cuevas de cristal', 'Era de los mamuts', 'País del arcoíris']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '«⚡ +1 jugada»'

# 16 · Sabana
r('Rinoceronte Bubú', 'Pajarito en el cuerno', 'Cuando te acercas, el pajarito de su cuerno te canta si el número es par o impar. Una vez por ronda.',
  'Yo soy enorme, ¡y el pajarito es mi amigo! 🐤', '¡Pío, pío! ¡El número es {k}!', '¡Me pica el cuerno: el número está cerca!', '¡Uy, estás muy cerca!', '¡Victoria a lo rinoceronte!', 'Vámonos volando, pajarito…')
r('Facóquero Petunio', 'Colmillos buenos', 'Si él está en «Frío» o más lejos, no se enfada: te regala una «⚡ +1 jugada». Una vez por ronda.',
  'Tengo colmillos, pero soy un trozo de pan 🌼', '¡He fallado! Toma una florecilla… ¡y una «⚡ +1 jugada»!', '¡Oinc! ¡Estoy cerca!', '¡Ay, qué cerca estás!', '¡Oinc, oinc, victoria!', 'Quédate la flor de recuerdo…')
r('Guepardo Turbo', 'Acelerón', 'Tras su primera jugada, acelera: en su próximo turno hace dos jugadas seguidas.',
  '¡Soy el más rápido de la sabana! 🏁', '¡Acelero! En mi próximo turno, ¡dos seguidas!', '¡Ya casi llego!', '¡¿Corres más que yo?!', '¡Primero en la meta!', 'Me he quedado sin gasolina…')
r('Hiena Risitas', 'Risa floja', 'Cuando te alejas, se ríe tanto que se le escapa si el número secreto es mayor o menor que el tuyo. Una vez por ronda.',
  '¡Ji, ji, vamos a jugar! 😆', '¡Ja, ja, ja! ¡Es {k}!', '¡Ja! ¡Que me quemo!', 'Eso no tiene gracia: ¡estás al lado!', '¡Ja, ja, he ganado!', 'Ja… ¡vaya crack!')
r('Avestruz Pisotón', 'La cabeza en la arena', 'Cuando estás en «Muy caliente» o más cerca, mete la cabeza en la arena, y con ella tu jugada: esa jugada no la ves. Una vez por ronda.',
  'Soy peque, ¡pero corro un montón! 🙈', '¡Escondo la cabeza… y tu jugada!', 'Tacatá, tacatá… ¡casi!', '¡Ay, qué miedo, estás cerca!', '¡He ganado yo!', 'Me escondo en la arena…')
r('Gacela Saltarina', 'Gran salto', 'Cuando ella se acerca, da un salto enorme: en su próximo turno hace dos jugadas seguidas. Una vez por ronda.',
  '¡Soy ligera como el viento! 🌿', '¡Hop! En mi próximo turno, ¡dos seguidas!', '¡La meta está cerca!', '¡Saltas tan bien como yo!', '¡De un salto, a la victoria!', 'Vaya tropezón…')
r('Ñu Barbas', 'La gran migración', 'En la cuarta jugada de la ronda pasa la manada corriendo: pierdes el turno.',
  '¡Somos muchos, muchísimos! 🐃', '¡Estampida! ¡Pierdes el turno!', '¡La manada huele el número!', '¡Has adelantado a la manada!', '¡Gana la manada!', 'La manada se marcha…')
r('Gálago Ojazos', 'Ojos nocturnos', 'Desde su segunda jugada ve en qué mitad está el número. A ti no te lo dirá.',
  '¡Mira qué ojazos tengo! 👀', 'Mis ojos lo ven todo: ¡ya sé en qué mitad está!', '¡Ya lo veo, ya lo veo!', '¡¿Tú también ves en la oscuridad?!', '¡Victoria en un abrir y cerrar de ojos!', 'Se me cierran los ojitos…')
r('Secretario Tintero', 'Apuntes', 'Tras tu tercera jugada, toma nota y te dice en qué mitad está el número.',
  '¡Lo apunto todo! ✒️', 'Apuntado: {k}.', '¡El número ya está en mi lista!', '¡Escribes más rápido que yo!', '¡Me apunto la victoria!', 'Se me ha roto la pluma…')
b('Reina Leopardo', 'Cambio de manchas', 'Cuando te acercas, intercambia contigo las «⚡ +1 jugada»: las tuyas para ella, las suyas para ti. Una vez por ronda.',
  'Emboscada', 'Cuando estás en «Muy caliente» o más cerca, salta desde su escondite: pierdes el turno. Una vez por ronda.',
  '¡La sabana es mi reino! 🐆', '¡Cambio! ¡Tus «⚡» son míos, y los míos, tuyos!', '¡Emboscada! ¡Pierdes el turno!',
  '¡Mi presa está cerca!', '¡Cuánto valor!', '¡La reina de la sabana! 👑', '¡Corres más que un leopardo!')

# 17 · Valle de los Dragones
r('Dragoncito Tizón', 'Aviva las brasas', 'Cuando te acercas, aviva las brasas y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Fuuu! ¡Me caliento las patas en una brasa! 🔥', '¡Fuuu! Calorcito… ¡y una «⚡ +1 jugada» para mí!', '¡Que me quemo, que me quemo!', '¡¿Te calientas con mi fuego?!', '¡Una victoria que echa humo!', 'Se me ha apagado la brasa…')
r('Guiverno Veleta', 'Cola de veleta', 'Cuando él está en «Templado» o más cerca, su cola gira como una veleta y te dice si el número secreto es mayor o menor que el suyo. Una vez por ronda.',
  '¡Mi cola siempre sabe de dónde sopla el viento! 🐉', 'Mi cola lo señala: ¡es {k}!', '¡Voy viento en popa!', '¡Vuelas con el viento a favor!', '¡El viento me ha traído la victoria!', 'El viento ha cambiado…')
r('Dragoncito Achís', '¡Achís!', 'Tras tu segunda jugada estornuda chispas y, del susto, tu próxima jugada se hace sola: un tiro loco.',
  'Hola… a… a… ¡ACHÍS! 🤧', '¡ACHÍS! ¡Tu jugada ha salido volando!', '¡Achís! ¡Uy, estoy al lado!', '¡Salud! Digo… ¡qué cerca estás!', '¡Achís! ¡He ganado!', 'Achís… con catarro y sin victoria.')
r('Dragón Vendaval', 'Batir de alas', 'Tras su tercera jugada despliega las alas: en su próximo turno hace dos jugadas seguidas.',
  '¡Mis alas adelantan al viento! 🌬️', '¡Aletazo! ¡Dos jugadas seguidas!', '¡Vuelo a toda mecha!', '¡¿Vienes volando detrás de mí?!', '¡He volado hasta la victoria!', 'Pliego las alas…')
r('Dragoncito Espejismo', 'Invisible', 'Su tercera jugada se desvanece en el aire: no la ves.',
  '¿Me ves? ¿Y ahora? ✨', '¡Puf! ¡Esta jugada se ha esfumado!', '¡Estoy justo donde no miras!', '¡¿Ves a través del espejismo?!', '¡Gana el espejismo!', 'El espejismo se ha borrado…')
r('Dragoncito Bonachón', 'Segunda oportunidad', 'Cuando te alejas, es tan bueno que te deja probar otra vez: vuelves a jugar enseguida. Una vez por ronda.',
  '¡Soy el dragón más bueno del valle! 💛', 'No pasa nada, ¡juega otra vez!', '¡Anda, casi lo adivino yo!', 'Estás cerca, ¡qué alegría me da!', '¡He ganado! ¡Pero lo has hecho genial!', '¡Bien, has ganado! ¡Y yo tan contento!')
r('Dragón Retumbo', 'Rugido', 'En la tercera jugada de la ronda ruge tan fuerte que pierdes el turno.',
  'Grrr… así digo yo «hola» 🐲', '¡GRRR! ¡Pierdes el turno!', 'Grrr, ¡huelo la victoria!', '¡¿No te doy miedo?!', '¡Grrr! ¡El rugido de la victoria!', 'Grr… bueno, vale.')
r('Dragón Tacaño', 'Montaña de oro', 'Tras tu segunda jugada esconde tu «⚡ +1 jugada» entre su tesoro, y la pierdes.',
  '¡Todo el oro es mío! ¡Y el tuyo, también! 💰', '¡Mío! ¡A mi tesoro!', '¡Aquí huele a oro!', '¡No te acerques a mi oro!', '¡Otra monedita para el montón!', 'Mi oro… snif.')
r('Serpiente Plumas', 'Entre las nubes', 'Cuando ella se aleja, planea entre las nubes y pierde su turno. Una vez por ronda.',
  'Sss… plumas y escamas: ¡qué elegancia! 🪶', 'Sss… planeo y paso turno.', 'Sss, ¡estoy al lado!', '¡Me has erizado las plumas!', 'Sss, ¡victoria!', 'Se me caen las plumas…')
b('Rey Dragón', 'Cortina de fuego', 'Cuando él está en «Ardiendo», echa una cortina de fuego: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  'Despegue', 'En la cuarta jugada de la ronda se eleva hacia el cielo: en su próximo turno hace dos jugadas seguidas.',
  '¡Inclínate ante el Rey Dragón! 👑', '¡Fuego! ¡No ves tus propias jugadas!', '¡Despego! ¡Dos jugadas seguidas!',
  '¡Mis llamas huelen la victoria!', '¡¿No temes al fuego?!', '¡Victoria de dragón! 👑', 'Se ha apagado mi llama… has ganado.')

# 18 · Abismo Oscuro
r('Pez Bombilla', 'Farolillo', 'Si estás en «Frío» o más lejos, enciende su farolillo y te dice si el número es par o impar. Una vez por ronda.',
  'Conmigo la oscuridad no da miedo 🏮', 'Te ilumino: ¡el número es {k}!', '¡Mi farolillo brilla más: está cerca!', '¡Has encontrado la luz!', '¡Se me ha encendido la bombilla!', 'Se me ha fundido la bombilla…')
r('Pulpo Orejitas', 'Nube de tinta', 'Cuando él está en «Muy caliente» o más cerca, suelta tinta: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Te saludo con las orejitas! 🐙', '¡Pfff! ¡Tinta: ya no ves nada!', '¡Estoy cerca!', '¡¿Ves a través de la tinta?!', '¡Una victoria muy profunda!', 'Me voy nadando a lo oscuro…')
r('Pez linterna Guiños', 'Lucecitas', 'En su primera jugada enciende las lucecitas y averigua en qué mitad está el número. A ti no te lo dirá.',
  '¡Brillo con luz propia! ✨', 'Luces encendidas: ¡ya sé en qué mitad está!', '¡Mis luces brillan más!', '¡¿Tú también brillas?!', '¡Una victoria deslumbrante!', 'Vaya, un apagón…')
r('Isópodo Coraza', 'Armadura', 'Cuando activas tu «⚡ +1 jugada», se enrosca en su armadura y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Tengo un caparazón durísimo! 🛡️', '¡Clonc! Armadura… ¡y un «⚡» para mí!', '¡Pasito a pasito, hacia la meta!', '¡Has atravesado mi coraza!', '¡Una victoria acorazada!', 'Me hago una bolita…')
r('Ángel de mar Alitas', 'Ángel de la guarda', 'Si estás en «Muy frío», le das pena y te regala una «⚡ +1 jugada». Una vez por ronda.',
  'Floto en las profundidades 😇', 'No te pongas triste: ¡toma una «⚡ +1 jugada»!', '¡Ay, qué cerca!', '¡Ya casi lo tienes!', '¡Una victoria caída del cielo!', '¡Qué bien lo has hecho!')
r('Gamba Castañuela', '¡Clac!', 'Cuando ella se acerca, da un fuerte chasquido con la pinza y tu próxima jugada se hace sola: un tiro loco. Una vez por ronda.',
  '¡Soy pequeña, pero me hago oír! 🦐', '¡CLAC! ¡Tiro loco!', '¡Clac, clac, estoy cerca!', '¡¿No te has asustado?!', '¡Clac! ¡Olé! ¡Victoria!', 'Tengo la pinza cansada…')
r('Anguila Bocazas', 'Boca enorme', 'Cuando estás en «Ardiendo», se traga tu jugada: no la ves. Una vez por ronda.',
  '¡Qué boca tan grande tengo! 😮', '¡Ñam! ¡Me he tragado tu jugada!', 'Ñam… ¡casi!', '¡Más vale que no te pille!', '¡Victoria de un bocado!', 'Me he atragantado…')
r('Pez gota Plof', 'Qué pereza', 'En la tercera jugada de la ronda se desparrama y pierde su turno.',
  'Soy blandito y muy feliz 🫠', 'Plof… qué pereza… paso turno.', '¡Uy, qué calor!', '¡Cuánta energía tienes!', '¡Plof, victoria!', 'Me he desparramado…')
r('Pez hacha Espejito', 'Costado de plata', 'Cuando él está en «Muy caliente» o más cerca, ve en el reflejo de su costado si el número es par o impar. A ti no te lo dirá. Una vez por ronda.',
  '¡Mírate en mis escamas! 🪞', '¡Destello! ¡Ya sé si es par o impar!', '¡Cómo brilla! ¡Está cerca!', '¡Brillas tanto como yo!', '¡Espejito, espejito, he ganado yo!', 'He perdido el brillo…')
b('Reina del Abismo', 'Oscuridad total', 'Cuando ella está en «Muy caliente» o más cerca, apaga la luz: no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  'Corriente fría', f'Cuando te alejas, la corriente apaga tu {K}. Una vez por ronda.',
  'Te doy la bienvenida a mi abismo… ✨', '¡Oscuridad! ¡No ves tus propias jugadas!', '¡La corriente se ha llevado tu «⚡»!',
  '¡Las profundidades me guían!', '¡¿No te asusta la oscuridad?!', '¡El abismo es mío! 👑', '¡Has iluminado el abismo!')

# 19 · Bosque de Bambú
r('Monita Pepita', 'Patitas rápidas', 'Cuando ella está en «Templado» o más cerca, te quita tu «⚡ +1 jugada» y se la queda. Una vez por ronda.',
  '¡Uh, uh, ah! ¡Soy toda dorada! 🐒', '¡Zas! ¡El «⚡» es mío!', '¡Casi lo alcanzo!', '¡Eres más ágil que un mono!', '¡Victoria de oro!', 'Me he caído de la rama…')
r('Panda rojo Canela', 'La merienda', 'Tras tu tercera jugada te invita a merendar: una «⚡ +1 jugada» para ti.',
  '¡Hola! ¡Soy suave como un peluche! 🍎', 'Toma una manzana… ¡y una «⚡ +1 jugada»!', '¡Uy, qué calorcito!', '¡Casi lo adivinas!', '¡Victoria con mucho pelo!', '¡Muy bien jugado!')
r('Grulla Bailarina', 'Danza de la grulla', 'Tras su cuarta jugada se pone a bailar y pierde su turno.',
  '¿Bailamos? 💃', 'La, la, la… bailo y paso turno.', '¡Paso a paso, hacia la meta!', '¡Bailas mejor que yo!', '¡El baile de la victoria!', 'He perdido el ritmo…')
r('Carpa Deseo', 'Deseo concedido', 'En la quinta jugada de la ronda concede un deseo: una «⚡ +1 jugada» para ti.',
  '¡Pide un deseo! 🎏', 'Deseo concedido: ¡una «⚡ +1 jugada»!', '¡Nado hacia la meta!', '¡Adivinas hasta los deseos!', '¡Mi deseo se ha cumplido!', 'Me voy nadando…')
r('Faisán Llamarada', 'Cola de fuego', 'Cuando él está en «Ardiendo», abre la cola en abanico: esa jugada suya no la ves. Una vez por ronda.',
  '¡Admira mis plumas! 🎐', 'Abanico de plumas: ¡no ves mi jugada!', '¡Me arden las plumas!', '¡Brillas más que yo!', '¡Una victoria de gala!', 'Se me ha chafado la cola…')
r('Tanuki Truquitos', 'Transformación', 'Esconde tu primera jugada debajo de una hoja: no la ves.',
  '¡Me convierto en lo que quiera! 🍃', '¡Puf! ¡Tu jugada, debajo de la hoja!', 'Ji, ji, ¡qué cerca!', '¡¿Me has pillado el truco?!', '¡Victoria por arte de magia!', 'Se me ha caído la hoja…')
r('Luciérnaga Candil', 'Luz en la noche', 'Cuando te alejas, te alumbra el camino: te dice en qué mitad está el número. Una vez por ronda.',
  '¡Yo te alumbro el camino! 💡', 'Alumbro… y veo: {k}.', '¡Brillo cada vez más!', '¡Ves hasta sin luz!', '¡Una victoria luminosa!', 'Se me apaga la lucecita…')
r('Pangolín Escamas', 'Hecho una bola', f'Cuando estás en «Templado» o más cerca, se hace una bola: tu {K} rebota en sus escamas y se apaga. Una vez por ronda.',
  '¡Mis escamas son una armadura! 🧶', '¡Bola! ¡Tu «⚡» ha rebotado!', 'Lo noto… ¡está cerca!', '¡¿No te asustan mis escamas?!', '¡Victoria sin un rasguño!', 'Me enrosco y no salgo…')
r('Gibón Liana', 'Cada vez más alto', 'Trepa cada vez más: cada número suyo es mayor que el anterior, mientras se pueda.',
  '¡Uh, uh! ¡Cuanto más alto, mejor! 🐒', '¡Uh, uh! ¡Sigo trepando!', '¡Ya casi en la copa!', '¡¿Trepas detrás de mí?!', '¡Uh, uh! ¡Estoy en lo más alto!', 'Me he soltado de la liana…')
b('Emperador Panda', 'Sabiduría', 'En su segunda jugada reflexiona y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá.',
  'Meditación', 'Cuando estás en «Templado» o más cerca, te quedas meditando sin moverte y pierdes el turno. Una vez por ronda.',
  'El Bosque de bambú es mi imperio 🐼', '¡La sabiduría ha hablado!', 'Ommm… ¡estatua!',
  '¡El camino está claro!', '¡¿Sabes más que yo?!', '¡Triunfa la sabiduría! 👑', 'Mereces todo mi respeto.')

# 20 · Estación OVNI
r('Alienígena Blup', 'Señal', 'En la sexta jugada de la ronda capta una señal de la órbita y te dice en qué mitad está el número.',
  '¡Blup, blup! ¡Hola, terrícola! 👽', '¡Blup, blup! La señal dice: {k}.', '¡Blup! ¡Me tiemblan las antenas!', '¡Terrícola a la vista, y muy cerca!', '¡Blup, blup! ¡Victoria!', 'Blup… regreso a la base.')
r('Tardígrado Globito', 'Gravedad cero', 'Tras tu tercera jugada activa la gravedad cero y tu próxima jugada se hace sola: un tiro loco.',
  '¡Sobrevivo hasta en el espacio! 🚀', '¡Gravedad cero! ¡Tu jugada se va flotando!', '¡Floto directo a la respuesta!', '¡¿Vienes flotando hacia mí?!', '¡Soy duro de pelar! ¡Victoria!', 'Me voy flotando…')
r('Marciano Doblete', 'Dos cabezas', 'Tras su cuarta jugada, sus dos cabezas se ponen de acuerdo: vuelve a jugar enseguida.',
  '¡Hola, hola! ¡Somos dos en uno! 🪐', '¡Dos cabezas: otra jugada!', '¡Dos cabezas piensan mejor que una!', '¡Dos cabezas, dos sustos!', '¡Victoria por partida doble!', 'Mis dos cabezas están tristes…')
r('Babosa espacial Chof', 'Rastro pegajoso', 'Si estás en «Muy frío», pisas su rastro pegajoso y pierdes el turno. Una vez por ronda.',
  '¡Chof! ¡Saludos desde la nebulosa! 🌌', '¡Chof! ¡Te has pegado: pierdes el turno!', 'Chof, chof, ¡estoy al lado!', '¡Anda! ¡¿Tú no te pegas?!', '¡Chof! ¡Victoria!', 'Chof… me derrito.')
r('Erizo Calambre', 'Descarga', 'Cuando él se acerca, suelta una chispa: tu «⚡ +1 jugada» se quema. Una vez por ronda.',
  'No me acaricies, ¡que doy calambre! ⚡', '¡Bzz! ¡Tu «⚡» se ha quemado!', '¡Echo chispas de alegría!', '¡¿No te asustan las chispas?!', '¡Bzz! ¡Victoria!', 'Me he descargado…')
r('Ratona Escafandra', 'Reserva de despegue', 'En su primera jugada saca de la escafandra una «⚡ +1 jugada» para ella.',
  '¡Piloto lista para despegar! 🚀', 'Reserva de despegue: ¡una «⚡ +1 jugada» para mí!', '¡Rumbo a la victoria!', '¡Estás en mi órbita!', '¡Aterrizo en la victoria!', 'Vuelo cancelado…')
r('Alienígena Radar', 'Antena parabólica', 'En la segunda jugada de la ronda capta una señal con su radar y te dice si el número secreto es mayor o menor que el de esa jugada.',
  'Bip, bip… ¡detecto vida terrícola! 📡', '¡Bip, bip! ¡Es {k}!', '¡La señal es cada vez más fuerte!', '¡Me haces interferencias!', '¡Bip, bip! ¡Victoria!', 'Se ha perdido la señal…')
r('Pulpo Telépata', 'Lee la mente', 'En cada tercera jugada suya lee la mente y averigua si el número secreto es mayor o menor que el suyo. A ti no te lo dirá.',
  'Sé lo que estás pensando… 🐙', 'Leo la mente… ¡ya sé por dónde ir!', '¡Tus pensamientos me guían!', '¡Piensas demasiado alto!', '¡Ya lo veía venir!', 'Esto no lo he visto venir…')
r('Perro Cohete', 'Mochila propulsora', 'Cuando estás en «Muy caliente» o más cerca, enciende su mochila propulsora y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Guau! ¡A las estrellas! 🚀', '¡Guau! Mochila a tope: ¡una «⚡ +1 jugada» para mí!', '¡Guau! ¡Huelo polvo de estrellas!', '¡Vuelas más rápido que yo!', '¡Guau, guau! ¡Victoria espacial!', 'Guau… toca aterrizar.')
b('Osa Mayor', 'Frío estelar', 'En la cuarta jugada de la ronda sopla el frío del espacio: te congelas y pierdes el turno.',
  'Estrella Polar', 'Cuando ella está en «Muy caliente» o más cerca, consulta la Estrella Polar y vuelve a jugar enseguida. Una vez por ronda.',
  '¡Brillo en el cielo cada noche! 👑', '¡Frío estelar! ¡Pierdes el turno!', 'La Estrella Polar me guía: ¡juego otra vez!',
  '¡Las estrellas me hacen guiños!', '¡Vuelas hacia mis estrellas!', '¡Victoria estelar! 👑', 'Se apagan las estrellas… has ganado.')

# 21 · Australia
r('Canguro Bolsillo', 'Boing, boing', 'Tras tu primera jugada da un salto: en su próximo turno hace dos jugadas seguidas.',
  '¡Mi bebé y yo saltamos juntos! 🦘', '¡Boing, boing! ¡Dos jugadas seguidas!', '¡De un salto llego!', '¡Saltas más lejos que yo!', '¡Salto a la victoria!', 'Uf, cuánto salto…')
r('Koala Siesta', 'Modorra', 'Cuando estás en «Templado» o más cerca, le entra la modorra y pierde su turno. Una vez por ronda.',
  'Qué a gustito se está en mi rama 🐨', 'Calorcito… sueñito… paso turno.', 'Uy, qué calor…', '¡Me has despertado!', '¡Gano con los ojos cerrados!', 'Cinco minutitos más…')
r('Wombat Rechoncho', 'La madriguera', f'Si estás en «Frío» o más lejos, tu {K} cae en su madriguera y la pierdes. Una vez por ronda.',
  'Soy redondito y hago madrigueras 🟫', '¡Plof! ¡Tu «⚡», a mi madriguera!', '¡Cavo hacia el número!', '¡Has encontrado mi madriguera!', '¡Una victoria redonda!', 'Me escondo en la madriguera…')
r('Ornitorrinco Aletas', 'Pico sensible', 'Tras su segunda jugada nota con el pico si el número secreto es mayor o menor que el suyo, y te lo dice.',
  '¡Soy mitad pato, mitad castor! 📡', 'Mi pico lo nota: ¡es {k}!', '¡Me hace cosquillas el pico!', '¡Tú sí que tienes olfato!', '¡Victoria a golpe de aleta!', 'Me sumerjo más hondo…')
r('Equidna Pinchitos', 'Púas', 'Cuando estás en «Templado» o más cerca, gana una «⚡ +1 jugada», bien pinchada en sus púas. Una vez por ronda.',
  '¡Cuidado, que pincho! 🪡', '¡Pinchado! ¡Un «⚡» para mí!', 'Mi nariz lo sabe: ¡está cerca!', '¡¿No te asustan mis púas?!', '¡Una victoria muy aguda!', 'Me he hecho una bola de púas…')
r('Cacatúa Copete', 'Todo lo repite', 'En la tercera jugada de la ronda repite ese número y grita si el número secreto es mayor o menor que él.',
  '¡Hola! ¡Hola! 🗯️', '¡Cruaaa! ¡Es {k}!', '¡Cerca! ¡Cerca!', '¡Lo adivinas! ¡Lo adivinas!', '¡Victoria! ¡Victoria!', '¡Adiós! ¡Adiós!')
r('Cucaburra Carcajada', 'Se parte de risa', 'Cuando te alejas, se ríe tanto que pierde su turno. Una vez por ronda.',
  '¡Ja, ja! ¡Qué divertido! 😂', '¡Ja, ja, ja! ¡Me parto! Paso turno.', '¡Ja! ¡Casi, casi!', 'Ya no me río tanto: ¡estás cerca!', '¡Quien ríe el último ríe mejor!', 'Se me ha acabado la risa…')
r('Quokka Sonrisa', 'Sonrisa feliz', 'Cuando te acercas, se alegra tanto que te regala una «⚡ +1 jugada» y se queda otra para él. Una vez por ronda.',
  '¡Soy el animal más sonriente! 😊', '¡Yupi! ¡Una «⚡ +1 jugada» para cada uno!', 'Sonrío… ¡porque está cerca!', '¡Me has devuelto la sonrisa!', '¡Victoria de oreja a oreja!', '¡Y yo sigo sonriendo!')
r('Diablillo Torbellino', 'Huracán', f'En su primera jugada pasa como un torbellino y tu {K} desaparece.',
  '¡Grrr! ¡No paro quieto! 🔥', '¡Fiuuu! ¡Tu «⚡» ha salido volando!', '¡Voy lanzado a la meta!', '¡¿Más veloz que un torbellino?!', '¡Victoria huracanada!', 'El torbellino se calma…')
b('Rey Cocodrilo', 'Fauces de cocodrilo', 'Cuando estás en «Muy caliente» o más cerca, te atrapa: no te puedes mover y pierdes el turno. Una vez por ronda.',
  'Baño de sol', 'Tras su tercera jugada toma el sol y gana una «⚡ +1 jugada».',
  '¡Toda Australia es mi río! 🐊', '¡Ñac! ¡No te muevas!', 'Qué solecito… ¡un «⚡» para mí!',
  '¡Tengo la presa cerca!', '¡¿No te asustan mis dientes?!', '¡El rey del río! 👑', 'Me voy río abajo…')

# 22 · Circo
r('Payaso Pompón', 'Siete de la suerte', 'Le encanta el siete: mientras quedan muchos números, dice números con la cifra 7.',
  '¡Hola, hola! ¡Empieza la función! 7️⃣', '¡El siete es mi número de la suerte!', '¡Ja, por poquito!', '¡Tienes más gracia que un payaso!', '¡Victoria con nariz roja!', '¡Bravo, bravo!')
r('Lémur Equilibrista', 'En las alturas', 'Cuando él se acerca, ve desde la cuerda floja en qué mitad está el número. A ti no te lo dirá. Una vez por ronda.',
  '¡Ando por la cuerda floja! ☂️', '¡Desde la cuerda se ve en qué mitad está!', '¡Un pasito más y llego!', '¡Qué buen equilibrio tienes!', '¡He ganado sin tambalearme!', 'Me he caído… ¡en la red!')
r('Capibara Malabares', 'Malabarismos', 'En la tercera jugada de la ronda hace malabares y gana una «⚡ +1 jugada».',
  'Calma, que más vale maña que fuerza 🤹', '¡Hop! ¡Un «⚡» para mí!', '¡Las pelotas vuelan hacia el número!', '¡Tú lo coges todo al vuelo!', '¡Y no se me ha caído nada!', 'Se me ha caído todo…')
r('Tigrecito Aro', 'Salto por el aro', 'Cuando él está en «Ardiendo», se emociona, salta por el aro y pierde su propia «⚡ +1 jugada». Una vez por ronda.',
  '¡Groar! ¡Mira cómo salto! 🐯', '¡Hop! ¡Se me ha caído mi «⚡»!', '¡Groar! ¡Estoy al lado!', '¡Saltas mejor que yo!', '¡Groar! ¡El salto de la victoria!', 'No he pasado por el aro…')
r('Llama Acróbata', '¡Escupitajo!', 'Cuando te alejas, escupe: esa jugada tuya no la ves. Una vez por ronda.',
  '¡Hago equilibrios en una pelota! 🦙', '¡Ptuuu! ¡Ya no ves tu jugada!', 'Me balanceo… ¡qué cerca!', '¡Tú no te caes ni queriendo!', '¡Una victoria acrobática!', 'Me he resbalado de la pelota…')
r('Toro Pesas', 'Forzudo', 'Cuando él está en «Muy caliente» o más cerca, te quita tu «⚡ +1 jugada» y se la queda. Una vez por ronda.',
  '¡Soy el más fuerte del circo! 🏋️', '¡Aúpa! ¡El «⚡» es mío!', '¡Levanto la victoria!', '¡¿Tienes más fuerza que yo?!', '¡Fuerte como un toro!', 'Cómo pesa esta pesa…')
r('Mariquita Bala', '¡Al cañón!', 'En la segunda jugada de la ronda sale disparada del cañón: en su próximo turno hace dos jugadas seguidas.',
  '¡Allá voy! 🐞', '¡Bum! ¡Salgo volando: dos jugadas!', '¡Voy derecha al número!', '¡Tú vuelas más lejos!', '¡Justo donde apuntaba!', 'Me he pasado de largo…')
r('Hámster Voltereta', 'Pista con voltereta', 'En la cuarta jugada de la ronda da una voltereta y te dice si el número es par o impar.',
  '¡Voltereta! ¡Y otra! ¡Hola! 🐹', '¡Voltereta! ¡El número es {k}!', '¡La cabeza me da vueltas!', '¡Vas rodando hacia el número!', '¡La voltereta de la victoria!', 'Tantas vueltas para nada…')
r('Chistera Abracadabra', 'Desaparición', 'Cuando ella está en «Templado» o más cerca, desaparece entre el humo: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  'Atención… ¡magia! 🎩', '¡Abracadabra! ¡Desaparezco!', '¡La magia funciona!', '¡¿Has descubierto el truco?!', 'Nada por aquí… ¡victoria por allá!', 'Se ha escapado el conejo…')
b('Jefe de Pista', '¡Ale hop!', 'En la quinta jugada de la ronda anuncia la siguiente actuación: en su próximo turno hace dos jugadas seguidas.',
  'El ojo del director', 'Cuando te acercas, se da cuenta y averigua si el número secreto es mayor o menor que el tuyo. A ti no te lo dirá. Una vez por ronda.',
  '¡Respetable público! ¡Empezamos! 🎪', '¡Ale hop! ¡Dos jugadas!', '¡Ajá! ¡Lo veo todo!',
  '¡Se acerca el gran final!', '¡Qué talento!', '¡El mayor espectáculo del mundo! 👑', '¡Un gran aplauso para ti!')

# 23 · Cuevas de Cristal
r('Topo Narizotas', 'Colecciona cristales', 'Si estás en «Frío» o más lejos, desentierra un cristal y gana una «⚡ +1 jugada». Una vez por ronda.',
  '¡Mi nariz es una estrella! Lo encuentra todo ⭐', 'Cava que te cava… ¡una «⚡ +1 jugada» para mí!', '¡Mi nariz huele cristales!', '¡Cavas justo a mi lado!', '¡He desenterrado la victoria!', 'Vuelvo a mi agujero… has ganado.')
r('Ajolote Rosita', 'Buen amigo', 'Cuando él se aleja, no se enfada y te regala una «⚡ +1 jugada». Una vez por ronda.',
  '¡Hola! Yo siempre sonrío 💗', 'Para ti: ¡una «⚡ +1 jugada»!', '¡Uy, uy, uy, qué cerca!', '¡Te falta poquísimo!', '¡Lo veo todo de color de rosa!', '¡Qué bien juegas!')
r('Proteo Pálpito', 'Sexto sentido', 'Tras tu segunda jugada nota a través de la roca en qué mitad está el número. A ti no te lo dirá.',
  'Vivo a oscuras: no me hacen falta ojos 🦎', 'Lo noto, lo noto… ¡ya sé dónde buscar!', '¡La oscuridad me guía!', '¡¿Tú también lo notas?!', '¡He ganado a ciegas!', 'Me ha fallado el pálpito…')
r('Pez Casco', 'Linterna de minero', 'Cuando estás en «Muy caliente» o más cerca, te ilumina y te dice si el número es par o impar. Una vez por ronda.',
  '¡Llevo casco porque soy minero! 🔦', 'Ilumino: ¡el número es {k}!', '¡Mi linterna brilla más!', '¡Has encontrado el camino!', '¡He dado con el filón!', 'Me he quedado sin pilas…')
r('Estalactita Ploc', '¡Ploc!', 'Tras su segunda jugada deja caer una gota: te quedas de piedra y pierdes el turno.',
  'Cuelgo cabeza abajo… 💧', '¡Ploc! ¡Ni te muevas!', 'Ploc… ¡cerca!', '¡Te has colado debajo de mí!', '¡Gota a gota, he ganado!', 'Crac… me he roto.')
r('Lagartija Destello', 'Brillo cegador', 'Cuando estás en «Ardiendo», sus cristales brillan tanto que no ves tus propias jugadas hasta el final de la ronda. Una vez por ronda.',
  '¡Mira cómo brillo! 💎', '¡Destello! ¡No ves tus propias jugadas!', '¡Mis cristales resplandecen!', '¡¿Y no te deslumbro?!', '¡Una victoria reluciente!', 'Necesito que me saquen brillo…')
r('Polilla Mosaico', 'Dibujo en las alas', 'Cuando ella se acerca, el dibujo de sus alas le dice si el número es par o impar. A ti no te lo dirá. Una vez por ronda.',
  'Mis alas brillan en la oscuridad 🕯️', 'Mis alas lo dicen: ¡sé si es par o impar!', '¡Vuelo hacia la luz!', '¡Brillas más que una llama!', '¡Me ha salido bordado!', 'Me voy volando…')
r('Grillo Cricrí', 'Eco de la cueva', 'En la tercera jugada de la ronda escucha el eco y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Cri, cri! ¿Oyes el eco? 🦗', 'Cri, cri… ¡el eco me lo ha contado todo!', 'El eco resuena: ¡qué cerca!', '¡Tus pasos hacen mucho ruido!', '¡Cri, cri, victoria!', 'El eco me ha engañado…')
r('Pica Piqueta', 'Pica a tu lado', 'Cuando te acercas, te dice en qué mitad está el número. Una vez por ronda.',
  '¡Iii! ¡Aquí, picando piedra! ⛏️', 'Toc, toc con la piqueta: {k}.', '¡Iii, qué cerca!', '¡Picas más rápido que yo!', '¡A pico y pala, victoria!', 'Iii… qué cansancio.')
b('Reina de Cristal', 'Trampa de cristal', f'Tras tu tercera jugada, tu {K} se queda atrapada en el cristal y la pierdes.',
  'Frío de cristal', 'Cuando ella se acerca, todo se congela: no te puedes mover y pierdes el turno. Una vez por ronda.',
  'Mis cuevas brillan eternamente 🔷', '¡Cristal! ¡Tu «⚡» se ha congelado!', '¡Congélate como el cristal!',
  '¡Los cristales me susurran!', '¡¿No temes al frío?!', '¡Una victoria cristalina! 👑', '¡Brillas más que todos mis cristales!')

# 24 · Era de los Mamuts
r('Mamut Lanitas', 'Polvo de hielo', 'Si estás en «Frío» o más lejos, sacude la trompa y te cubre de polvo de hielo: te congelas y pierdes el turno. Una vez por ronda.',
  '¡Tu-tuuu! ¡Soy el mamut más peludo! 🦣', '¡Puf! ¡Te congelas: pierdes el turno!', '¡Tu-tuuu! ¡Estoy al lado!', '¡Sigues mis huellas!', '¡Tu-tuuuuu! ¡Victoria!', 'Se me eriza la lana… has ganado.')
r('Esmilodonte Colmillo', 'Colmillo afilado', 'Tras su segunda jugada le da un mordisco a tu «⚡ +1 jugada», y la pierdes.',
  'Que no cunda el pánico: solo parezco fiero 🐯', '¡Ñac! ¡Adiós a tu «⚡»!', '¡Mis colmillos huelen la victoria!', '¡Qué valentía la tuya!', '¡Grr! ¡Victoria!', 'Me toca ir al dentista…')
r('Rinoceronte Nevada', 'Gigante bueno', 'Tras tu primera jugada te regala una «⚡ +1 jugada» para que entres en calor.',
  '¡Soy enorme, pero muy bueno! 🦏', 'Toma una «⚡ +1 jugada», ¡y entra en calor!', 'Pom, pom, ¡estoy al lado!', 'Qué cerca estás, ¡muy bien!', '¡Pom, pom, victoria!', '¡Te lo has ganado!')
r('Oso Cavernas', 'Cueva calentita', 'Si estás en «Frío» o más lejos, se va a su cueva a calentarse y pierde su turno. Una vez por ronda.',
  'Hum… me acabo de despertar 🐻', 'Voy a calentarme… paso turno.', 'Huele a miel… ¡qué cerca!', '¡Estás en mi cueva!', '¡Grr! He ganado… ¡y a dormir!', 'Me vuelvo a la cama…')
r('Ciervo Cornamenta', 'Gran bramido', 'Tras su tercera jugada brama una pista: si el número es par o impar.',
  '¿Ves mis astas? ¡No las hay más anchas! 🦌', '¡Uoooh! ¡El número es {k}!', '¡Mis astas notan la victoria!', '¡Has llegado hasta mis astas!', '¡Uoooh! ¡Victoria!', 'Agacho las astas…')
r('León Escondite', 'Al acecho', 'La tercera jugada de la ronda se hunde en la nieve: no la ves.',
  'Grr… en la nieve no se me ve 🦁', 'Chis… ¡esta jugada está escondida!', '¡La presa está cerca!', '¡¿Has encontrado mi escondite?!', '¡Por mí y por todos mis compañeros!', 'Me has pillado…')
r('Gliptodonte Escudo', 'Caparazón generoso', 'Tras su tercera jugada entreabre el caparazón y te regala una «⚡ +1 jugada».',
  '¡Mi caparazón es más duro que la piedra! 🛡️', 'De mi caparazón para ti: ¡una «⚡ +1 jugada»!', '¡Despacio, pero ya llego!', '¡¿Quién llama a mi caparazón?!', '¡Victoria dura como una roca!', 'Me meto en el caparazón…')
r('Megaterio Abrazos', 'Gran abrazo', 'Cuando te alejas, te da un abrazo: una «⚡ +1 jugada» para ti y otra para él. Una vez por ronda.',
  'Hooola… ¿un abraaazo? 🦥', '¡Abrazo! ¡Una «⚡ +1 jugada» para cada uno!', 'Ya… casi… llego…', 'Qué… rapidez…', 'Despacito… ¡pero he ganado!', 'No pasa nada… ¿un abrazo?')
r('Lince Pincelitos', 'Salto de lince', 'Cuando él está en «Ardiendo», salta, te quita tu «⚡ +1 jugada» y se la queda. Una vez por ronda.',
  '¡Mira qué pinceles tengo en las orejas! 🐈', '¡Salto! ¡El «⚡» es mío!', 'Me acerco sin hacer ruido…', '¡¿Me has visto?!', '¡Vista de lince, victoria de lince!', 'Me escondo en la nieve…')
b('Rey Mamut', 'Tormenta de hielo', 'En la sexta jugada de la ronda desata una tormenta con la trompa: te congelas y pierdes el turno.',
  'Jefe generoso', 'Tras su segunda jugada comparte contigo: una «⚡ +1 jugada» para ti y otra para él.',
  '¡Guío a mi manada por los hielos eternos! 👑', '¡Tu-tuuu! ¡Tormenta: pierdes el turno!', 'El jefe es generoso: ¡una «⚡ +1 jugada» para cada uno!',
  'El hielo cruje… ¡qué cerca!', '¡Cuánta fuerza, peque!', '¡Victoria del rey! 👑', 'Inclino los colmillos… has ganado.')

# 25 · País del Arcoíris
r('Unicornio Melena', 'Cuerno mágico', 'En su primera jugada toca el arcoíris con el cuerno y averigua si el número es par o impar. A ti no te lo dirá.',
  '¡Soy pura magia! 🦄', '¡Mi cuerno sabe si es par o impar!', '¡La magia está cerca!', '¡¿Tú también haces magia?!', '¡Victoria mágica!', 'Se me ha acabado la magia…')
r('Pegaso Algodón', 'Desde lo alto', 'Cuando él está en «Templado» o más cerca, te dice desde lo alto en qué mitad está el número. Una vez por ronda.',
  '¡Vuelo entre las nubes! ☁️', 'Desde aquí arriba veo: {k}.', '¡Voy directo a la meta!', '¡Vuelas más alto que yo!', '¡Victoria por todo lo alto!', 'Me toca bajar de las nubes…')
r('Kelpie Remolino', 'Al remolino', 'Tras tu tercera jugada te arrastra a un remolino: no te puedes mover y pierdes el turno.',
  '¿Cabalgamos sobre las olas? 🌊', '¡Glu, glu! ¡Remolino: pierdes el turno!', '¡La ola me lleva a la respuesta!', '¡Nadas contra corriente!', '¡Glu, glu, victoria!', 'Me lleva la corriente…')
r('Pata Mandarina', 'Pluma de colores', 'En la séptima jugada de la ronda deja caer una pluma de colores: una «⚡ +1 jugada» para ti.',
  '¡Cua! ¡Soy la pata más elegante! 🦆', '¡Cua! Toma una pluma… ¡y una «⚡ +1 jugada»!', '¡Cua! ¡Casi!', '¡Cua, cua, estás cerca!', '¡Cua! ¡Victoria!', 'Cua… he metido la pata.')
r('Qilin Sabio', 'Sabiduría del qilin', 'Tras tu primera jugada medita y averigua en qué mitad está el número. A ti no te lo dirá.',
  'Traigo sabiduría y buena suerte ✨', 'La sabiduría me muestra el camino…', '¡La suerte me acompaña!', '¡Cuánto sabes para tu edad!', '¡Más sabe el qilin por viejo!', 'Hasta los sabios se equivocan…')
r('Medusa Picapica', 'Tentáculo que pica', 'Cuando ella está en «Muy caliente» o más cerca, te pica con un tentáculo: pierdes la próxima jugada. Una vez por ronda.',
  '¡Brillo con todos los colores! 🪼', '¡Ay, ay! ¡Pierdes la próxima jugada!', '¡Floto directa a la respuesta!', '¡Cuidado, que pico!', '¡Una victoria de mil colores!', 'Me deshago entre las olas…')
r('Ave del paraíso Rumba', 'Pista de baile', 'Cuando estás en «Muy caliente» o más cerca, baila y te enseña con las plumas si el número secreto es mayor o menor que el tuyo. Una vez por ronda.',
  '¿Bailamos? ¡Soy la reina de la pista! 🦚', 'Mi baile lo dice: ¡es {k}!', '¡Bailando se llega a la victoria!', '¡Qué ritmo tienes!', '¡Que no pare la música!', 'Me he pisado las plumas…')
r('Lori Golosina', 'Néctar', 'En la segunda jugada de la ronda bebe néctar y gana una «⚡ +1 jugada».',
  '¡Pío! ¡Nadie tiene más colores que yo! 🦜', 'Néctar dulce: ¡una «⚡ +1 jugada» para mí!', '¡Pío! ¡Que me quemo!', '¡Pío! ¡Estás al lado!', '¡Pío, pío! ¡Victoria!', 'No digo ni pío… has ganado.')
r('Calamar Centella', 'Chorro de tinta', 'En su cuarta jugada suelta un chorro de tinta: no ves sus jugadas hasta el final de la ronda.',
  '¡Centelleo en las profundidades! 🦑', '¡Pffft! Tinta: ¡no ves mis jugadas!', '¡Centelleo junto a la respuesta!', '¡¿Ves entre tanta tinta?!', '¡He ganado sin sudar tinta!', 'Me he apagado…')
b('Dragona Arcoíris', 'Llamas de colores', 'Cuando estás en «Ardiendo», echa llamas de colores: no ves sus jugadas hasta el final de la ronda. Una vez por ronda.',
  'Cambio de colores', 'Cuando ella está en «Muy caliente» o más cerca, intercambia contigo las «⚡ +1 jugada»: las tuyas para ella, las suyas para ti. Una vez por ronda.',
  '¡El País del arcoíris es mío! 🐉', '¡Llamas de colores!', '¡Cambiamos los «⚡»!',
  '¡El arcoíris me guía!', '¡¿Brillas más que un arcoíris?!', '¡Victoria a todo color! 👑', '¡Has vencido a la dragona!')

assert len(H) == 100, len(H)
