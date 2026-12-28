WORLDS = ['Île aux lémuriens', 'Arctique glacé', 'Désert torride', 'Ferme joyeuse', 'Ville des nuages']
H = []
def r(n, t, d, hi, rule, luck, worry, win, lose):
    H.append(dict(n=n, t=t, d=d, hi=hi, rule=rule, luck=luck, worry=worry, win=win, lose=lose))
def b(n, a1t, a1d, a2t, a2d, hi, a1, a2, luck, worry, win, lose):
    H.append(dict(n=n, a1t=a1t, a1d=a1d, a2t=a2t, a2d=a2d, hi=hi, a1=a1, a2=a2, luck=luck, worry=worry, win=win, lose=lose))
K = '« ⚡ +1 coup »'
FOG = 'jusqu’à la fin de la manche, tu ne vois plus ses coups'
MEM = 'jusqu’à la fin de la manche, tu ne vois que les deux derniers coups'
LAVA = 'ton coup suivant se joue tout seul — un lancer fou'
TWICE = 'au tour suivant, il joue deux fois de suite'
TWICE_F = 'au tour suivant, elle joue deux fois de suite'

# 6 · Île aux lémuriens
r('Charançon-girafe Échasse', 'Barrière', 'Si tu es « Froid » ou plus loin, il baisse son long cou comme une barrière : tu passes ton tour. Une fois par manche.',
  'Tu as vu mon cou ? Le plus haut de l’île ! 🦒', 'Barrière baissée — tu passes ton tour !', 'De là-haut, la réponse se voit mieux !', 'Oh, tu es déjà à mon cou !', 'J’ai tendu le cou jusqu’à la victoire !', 'Long cou, mais la victoire est à toi…')
r('Maki Panache', 'Mangue pour tous', 'Quand il est « Très chaud » ou plus près, il est si content qu’il partage une mangue : un « ⚡ +1 coup » pour toi. Une fois par manche.',
  'Salut ! Tu vois ma queue ? C’est mon drapeau ! 🥭', 'Tiens, une mangue — un « ⚡ +1 coup » !', 'Ça sent la mangue mûre — très chaud !', 'Eh, tu t’approches de ma mangue !', 'Queue en l’air — j’ai gagné !', 'Bon, la mangue est à toi aujourd’hui.')
r('Aye-aye Minuit', 'Minuit', 'Après ton premier coup, minuit sonne pour lui : jusqu’à la fin de la manche, tu ne vois plus ses coups.',
  'Je ne sors que la nuit… 🌙', 'Minuit ! Tu ne vois plus mes coups !', 'Dans le noir, je vois mieux que tous !', 'Toi aussi, tu vois dans le noir ?!', 'La nuit m’appartient !', 'Le jour se lève… tu as gagné.')
r('Propithèque Gambade', 'Danse du propithèque', 'Quand tu es « Très chaud » ou plus près, il se met à danser : au tour suivant, il joue deux fois de suite. Une fois par manche.',
  'Je ne marche pas — je danse ! 🕺', 'Hop-hop ! Deux coups de suite !', 'Quelques bonds et j’y suis presque !', 'Oh, tu as pris mon rythme !', 'Danse de la victoire !', 'J’ai trop dansé…')
r('Microcèbe Grenier', 'Réserve dans la queue', 'À son deuxième coup, il sort de sa queue dodue un « ⚡ +1 coup » pour lui.',
  'Je suis petit, mais je garde tout ! 🐭', 'Ma queue-grenier — un « ⚡ +1 coup » pour moi !', 'Oh, ça sent la victoire !', 'Ne touche pas à mes réserves !', 'Mes réserves m’ont servi !', 'Mes réserves sont vides…')
r('Tortue Rayon', 'Sage conseil', 'Après ton premier coup, elle te donne un sage conseil : le nombre est-il pair ou impair.',
  'J’ai cent ans — je sais beaucoup de choses 🐢', 'Sagesse des siècles : le nombre est {k} !', 'Lentement, mais sûrement !', 'Tu es plus rapide que je ne pensais !', 'Rien ne sert de courir !', 'Ah, la jeunesse… tu as gagné.')
r('Gecko Feuillu', 'Il fait la feuille', 'Quand tu chauffes, il se fige comme une feuille sèche et passe son tour suivant. Une fois par manche.',
  'Trouve-moi si tu peux ! 🍂', 'Je suis une feuille… juste une feuille… je passe mon tour.', 'Je bruisse tout près de la réponse !', 'Ne me regarde pas, je suis une feuille !', 'Ha ! Tu ne m’as pas vu !', 'Trouvé… je suis une piètre feuille.')
r('Tenrec Roupillon', 'Hibernation', 'Après ton deuxième coup, il bâille, s’endort et passe son tour.',
  'Aaah… salut… 🥱', 'Rrr… réveillez-moi dans un tour…', 'Même endormi, je suis tout près !', 'Je me réveille — et tu es déjà près !', 'Gagné — et au dodo !', 'J’ai trop dormi…')
r('Grenouille Tomate', 'Gros coassement', 'Quand tu es « Tiède » ou plus près, elle coasse si fort que tu perds le fil : jusqu’à la fin de la manche, tu ne vois que les deux derniers coups. Une fois par manche.',
  'Croâ ! Je suis ronde et rouge comme une tomate ! 🐸', 'CROÂÂ ! Tu ne te souviens que de deux coups !', 'Croâ ! Très chaud !', 'Croâ… tu m’as surprise !', 'Croâ-croâ — j’ai gagné !', 'Croâ… je me dégonfle.')
b('Le Seigneur Fossa', 'Bond du chasseur', 'Quand tu chauffes, il bondit et te prend ton « ⚡ +1 coup ». Une fois par manche.',
  'Butin', 'Au quatrième coup de la manche, il rapporte son butin : un « ⚡ +1 coup » pour lui.',
  'Toute l’île est à moi ! 👑', 'Bond ! Ton « ⚡ » est à moi !', 'Butin — un « ⚡ +1 coup » pour moi !',
  'Je sens une proie !', 'Tu es une petite bête courageuse !', 'Le Seigneur de l’île a gagné ! 👑', 'Bon… l’île est à toi pour aujourd’hui.')

# 7 · Arctique glacé
r('Ourson Glaçon', 'Boule de neige', f'Après ton premier coup, il te lance une boule de neige : {LAVA}.',
  'Bataille de boules de neige ? ⛄', 'Attrape ma boule de neige ! Un lancer fou !', 'Bien au chaud comme dans ma tanière !', 'Oh, tu es devant ma tanière !', 'Une victoire toute blanche ! ⛄', 'Tu m’as fait fondre…')
r('Renard Blizzard', 'Traces effacées', f'Quand tu refroidis, il soulève un blizzard : {FOG}. Une fois par manche.',
  'Chut… tu entends le blizzard ? 🌨️', 'Blizzard ! Mes traces ont disparu !', 'Je sens une proie sous la neige !', 'Tu as trouvé mes traces ?!', 'Emportée par le vent — la victoire est à moi !', 'Le blizzard s’est calmé…')
r('Morse Moustache', 'Partie de pêche', f'Quand il refroidit, pas grave — il pêche sous la glace un {K} pour lui. Une fois par manche.',
  'Oh-oh ! Ça mord ! 🎣', 'Pas de poisson — mais j’ai pêché un « ⚡ » !', 'Ça mord de plus en plus !', 'Hé, ne fais pas peur à mes poissons !', 'Quelle prise !', 'Il s’est échappé…')
r('Narval Boussole', 'Corne-boussole', 'Quand il est « Très chaud » ou plus près, sa corne indique si le nombre est plus grand ou plus petit que le sien. Une fois par manche.',
  'Ma corne connaît toujours le chemin 🧭', 'Ma corne indique : c’est {k} !', 'Ma corne picote — c’est chaud !', 'Tu nages droit vers le but !', 'La boussole ne se trompe jamais !', 'Ma corne s’est perdue…')
r('Chouette Flocon', 'Vol silencieux', 'Un coup sur trois de la chouette t’est caché.',
  'Hou… je vole sans bruit 🌙', 'Hou ! Ce coup est silencieux !', 'Je vois une proie dans le noir !', 'Tu m’as repérée ?!', 'Silencieuse et précise ! 🦉', 'Je m’envole dans la tempête…')
r('Renne Grelot', 'Clochette', 'Quand tu es « Tiède » ou plus près, sa clochette sonne : le nombre est plus grand ou plus petit que le tien. Une fois par manche.',
  'Ding-ding ! Salut ! 🔔', 'Ding ! C’est {k} !', 'Ma clochette sonne — c’est chaud !', 'Ding-ding, tu y es presque !', 'La clochette sonne la victoire !', 'Ma clochette s’est tue…')
r('Hermine Givre', 'Givre', 'Quand tu es « Brûlant », elle te couvre de givre : tu gèles et tu passes ton tour. Une fois par manche.',
  'Je suis blanche comme le givre ❄️', 'Gèle ! Te voilà couvert de givre !', 'Je sens la chaleur — je suis tout près !', 'Tu es trop chaud pour l’hiver !', 'Une victoire gelée !', 'Tu as fait fondre mon givre…')
r('Macareux Bec', 'La prise', f'Quand tu refroidis, il attrape un poisson : un {K} pour lui. Une fois par manche.',
  'Je suis un macareux, et je suis malin ! 🐟', 'Tu refroidis — j’ai un poisson ! « ⚡ » pour moi !', 'Le poisson est juste là !', 'Oh, tu plonges plus profond que moi !', 'Un bec plein de victoire !', 'Le poisson s’est enfui…')
r('Husky Tempête', 'Attelage', f'Après son deuxième coup, il accélère : {TWICE}.',
  'Aouh ! En route ! 🛷', 'À toute vitesse ! Prochain coup — deux fois !', 'Je fonce vers le but !', 'Tu cours plus vite que mon traîneau !', 'Premier à l’arrivée ! 🛷', 'Mon attelage est fatigué…')
b('Le Yéti des neiges', 'Tempête de neige', f'Après ton deuxième coup, il soulève une tempête : {FOG}.',
  'Rugissement glacé', 'Quand tu chauffes, il rugit : tu gèles et tu passes ton tour. Une fois par manche.',
  'Qui piétine ma neige ? ❄️', 'TEM-PÊ-ÊTE !', 'GRRR ! Gèle !',
  'Je sens un invité tout chaud !', 'Tu n’as pas peur du froid ?!', 'L’Arctique est à moi ! ❄️', 'Tu es plus chaud que le soleil !')

# 8 · Désert torride
r('Chameau Dune', 'Crachat', f'Quand tu es « Très chaud » ou plus près, il crache : ton {K} disparaît. Une fois par manche.',
  'Je tiens une semaine sans boire ! 🐪', 'Ptou ! Ton « ⚡ » a disparu !', 'L’oasis est tout près !', 'Éloigne-toi de ma bosse !', 'Les dunes sont à moi !', 'Je suis tout desséché…')
r('Fennec Oreilles', 'Fine oreille', 'Après ton deuxième coup, il te chuchote dans quelle moitié est le nombre.',
  'J’entends tout ! 👂', 'Un petit secret : {k}.', 'Je l’entends — tout près !', 'Tu marches droit vers la réponse !', 'Mes oreilles ne m’ont pas trompé !', 'Je n’ai rien entendu…')
r('Suricate Vigie', 'Jumelles', 'Un coup sur deux, il regarde dans ses jumelles et te dit si le nombre est plus grand ou plus petit que le sien.',
  'La vigie est à son poste ! 🔭', 'Dans mes jumelles : c’est {k} !', 'Cible à l’horizon !', 'Alerte ! Tu es tout près !', 'La vigie ne dort jamais !', 'Je ne l’ai pas vu…')
r('Scorpion Piquant', 'Piqûre', f'Quand tu chauffes, il pique avec sa queue : {LAVA}. Une fois par manche.',
  'Je suis petit mais piquant 🦂', 'Pique ! Un lancer fou !', 'Le sable est chaud — je suis tout près !', 'Attention, je pique !', 'En plein dans le mille !', 'Ma queue est retombée…')
r('Gecko Soleil', 'Bain de soleil', 'Quand il est « Tiède » ou plus près, il s’étire au soleil et passe son tour suivant. Une fois par manche.',
  'Le soleil, c’est la vie ! 😎', 'Il fait si bon… je bronze et je passe mon tour.', 'Chaud — comme j’aime !', 'Tu brilles comme le soleil de midi !', 'Une victoire ensoleillée !', 'Le soleil s’est couché…')
r('Tatou Boule', 'Roule-boule', 'Quand il refroidit, il se roule en boule et rejoue tout de suite. Une fois par manche.',
  'Je suis comme une balle ! 🥎', 'Je refroidis ? Je roule — et je rejoue !', 'Je roule droit vers le but !', 'Tu me rattrapes !', 'J’ai roulé jusqu’à la victoire !', 'Je suis tombé dans un trou…')
r('Gerboise Hop', 'À l’opposé', 'Elle saute à l’autre bout : elle dit le nombre « en miroir » du tien — s’il peut encore être le nombre secret.',
  'Hop-hop ! 🔁', 'Hop — à l’autre bout !', 'Encore un saut et je l’ai !', 'Tu sautes mieux que moi !', 'Un bond vers la victoire !', 'J’ai sauté trop loin…')
r('Chatte des sables Ombre', 'Derrière la dune', 'Si tu es « Tiède » ou plus près, elle recouvre ton coup de sable : on ne le voit pas. Une fois par manche.',
  'Miaou… dans le sable, tu ne me verras pas 🏜️', 'Chut… ton coup est enseveli sous le sable !', 'Je sens une proie derrière la dune !', 'Tu as trouvé mon sentier ?!', 'Ronron ! Le désert est à moi !', 'Miaou… les traces mènent à toi.')
r('Lézard Collerette', 'Collerette effrayante', 'À son premier coup, il ouvre sa collerette et te fait peur : tu passes ton tour.',
  'Regarde, j’ouvre ma collerette ! 😱', 'Bouh ! Peur ? Passe ton tour !', 'Ma collerette frémit — tout près !', 'Je ne te fais pas peur ?!', 'Je t’ai fait peur et j’ai gagné !', 'Ma collerette s’est refermée…')
b('Le Sphinx Pharaon', 'Tempête de sable', f'Après ton troisième coup, il ensevelit les traces sous le sable : {MEM}.',
  'Malédiction de la pyramide', f'Quand tu es « Brûlant », {LAVA}. Une fois par manche.',
  'Résous mon énigme, voyageur 🏺', 'Le sable ensevelit ta mémoire !', 'Malédiction ! Un lancer fou !',
  'Les étoiles du désert sont avec moi !', 'Tu as résolu mon énigme ?!', 'L’énigme reste à moi ! 🏺', 'Tu es plus sage que le Sphinx !')

# 9 · Ferme joyeuse
r('Vache Marguerite', 'Lait frais', f'Si tu es « Froid » ou plus loin, elle t’offre du lait : un {K} pour toi. Une fois par manche.',
  'Meuh ! Salut ! 🥛', 'Froid ? Bois un peu de lait — « ⚡ +1 coup » !', 'Meuh, c’est chaud !', 'Meuh ! Tu as presque trouvé !', 'Meuh ! Victoire !', 'Meuh… bravo !')
r('Porcelet Gadoue', 'Flaque', f'Quand tu refroidis, il saute dans une flaque : splash ! Et {MEM}. Une fois par manche.',
  'Groin ! J’adore les flaques ! 🐽', 'Splash ! Oups, de la boue partout !', 'Groin ! Ça sent la victoire !', 'Groin-groin, pas si près !', 'Groin ! Je suis le meilleur !', 'Groin… quel désordre.')
r('Âne Paille', 'Têtu', 'Il est têtu et passe son troisième coup.',
  'Hi-han ! Rien ne presse 🌾', 'Hi-han ! Je n’avance pas — un point c’est tout !', 'Hi-han ! J’y suis presque !', 'Hi-han ! Tu es rapide !', 'Hi-han ! Victoire !', 'Hi-han… être têtu n’a pas aidé.')
r('Coq Crête', 'Cocorico !', 'À son premier coup, il crie à toute la ferme si le nombre est plus grand ou plus petit que le sien.',
  'Cocorico ! Debout ! 📣', 'Cocorico ! C’est {k} !', 'Ma crête brûle — c’est chaud !', 'Cot-cot ! Tu as presque trouvé !', 'Cocorico — victoire !', 'Je suis tout enroué…')
r('Cane Botte', 'Flaques rondes', 'Elle saute dans les nombres ronds — qui finissent par 0 — tant qu’il reste beaucoup de nombres.',
  'Coin ! Plouf-plouf ! 🎯', 'Coin ! Je saute dans une flaque ronde !', 'Coin-coin, c’est chaud !', 'Coin ! Tu m’as dépassée !', 'Coin ! Victoire !', 'Coin… je suis toute mouillée.')
r('Poney Tresse', 'Galop', f'Quand il est « Très chaud » ou plus près, il part au galop : {TWICE}. Une fois par manche.',
  'Hiii ! Je suis le plus rapide ! 🐎', 'Hiii ! Au galop — deux fois !', 'Au galop vers la victoire !', 'Tu galopes plus vite !', 'Une victoire au galop !', 'Mes sabots sont fatigués…')
r('Colley Berger', 'Rassemblement', 'Quand tu refroidis, il te ramène dans l’enclos : tu passes ton tour. Une fois par manche.',
  'Ouaf ! Je rassemble tout le monde ! 🐕', 'Ouaf ! Dans l’enclos — passe ton tour !', 'Je le sens — tout près !', 'Ouaf ! Tu cours droit vers le but !', 'Tout le monde est dans l’enclos — victoire !', 'Ils se sont tous sauvés…')
r('Dindon Éventail', 'Queue en éventail', 'Son deuxième coup est caché derrière sa queue.',
  'Admire ma queue ! 🎴', 'Frrr ! Ce coup est derrière ma queue !', 'Ma queue s’ouvre — c’est chaud !', 'Tu regardes derrière ma queue ?!', 'Une belle victoire !', 'Ma queue est retombée…')
r('Souris Fromage', 'Grignotage', f'Si tu es « Très froid », elle grignote en douce : un {K} pour elle. Une fois par manche.',
  'Couic ! Le fromage est à moi ! 🧀', 'Couic ! Je grignote — « ⚡ » pour moi !', 'Ça sent le fromage — tout près !', 'Couic ! Tu es devant mon trou !', 'Couic ! Tout le fromage est à moi !', 'Couic… le fromage m’a échappé.')
b('Le Général Jars', 'Pincement', 'Quand tu es « Tiède » ou plus près, il te pince et te prend ton « ⚡ +1 coup ». Une fois par manche.',
  'Marche de l’oie', 'Quand il refroidit, il ordonne « En avant, marche ! » : au tour suivant, il joue deux fois de suite. Une fois par manche.',
  'Garde-à-vous ! Ici, c’est moi qui commande ! 👑', 'Cacarder ! Pincé — ton « ⚡ » est à moi !', 'En avant, marche ! Deux coups de suite !',
  'Cac-cac ! Cible en vue !', 'Soldat, tu es trop près !', 'Victoire ! Du grain pour tout le monde ! 👑', 'Retraite… tu as gagné, cac.')

# 10 · Ville des nuages
r('Perroquet Pilote', 'Perroquet bavard', 'Quand tu es « Brûlant », il répète après toi et laisse échapper : le nombre est plus grand ou plus petit que le tien. Une fois par manche.',
  'Bonjour ! Bonjour ! 🦜', 'Brûlant ! Brûlant ! C’est {k} !', 'Cap sur le but ! Cap !', 'Tout près ! Tout près !', 'Atterrissage — victoire !', 'J’ai perdu le cap !')
r('Colibri Nectar', 'Battements d’ailes', 'À son premier coup, il bat des ailes deux fois : il rejoue tout de suite.',
  'Je suis le plus petit et le plus rapide ! 🌺', 'Frrr-frrr — deux coups !', 'Ça sent le nectar — c’est chaud !', 'Tu es plus rapide qu’un colibri ?!', 'Le doux nectar de la victoire !', 'Je m’envole vers les fleurs…')
r('Flamant Fifi', 'Sur une patte', 'Au cinquième coup de la manche, il se met sur une patte et passe son tour suivant.',
  'Je suis le plus gracieux ! 🦩', 'Je tiens sur une patte… je passe mon tour.', 'Oh, comme c’est chaud !', 'Oh ! Tu as presque trouvé !', 'Une victoire gracieuse !', 'Oh… j’ai perdu l’équilibre.')
r('Aiglon Altitude', 'Œil d’aigle', 'À partir de son deuxième coup, il sait si le nombre est pair ou impair. Il ne te le dira pas.',
  'D’en haut, je vois tout ! 🦅', 'D’ici, je sais s’il est pair ou pas !', 'Cible en vue !', 'Tu voles plus haut que moi !', 'Une victoire d’aigle !', 'Un nuage m’a gêné…')
r('Martinet Foudre', 'Tourbillon', 'Un tourbillon emporte ton troisième coup : on ne le voit pas.',
  'Fiou ! Je suis plus rapide que le vent ! 💨', 'Fiou ! Ton coup s’est envolé !', 'Je vole droit au but !', 'Toi aussi, tu voles ?!', 'Fiou — j’ai gagné !', 'Je ne suis pas arrivé…')
r('Albatros Brise', 'Vent arrière', 'Quand il chauffe, il attrape un vent arrière et rejoue tout de suite. Une fois par manche.',
  'Je traverse tout l’océan sans un battement d’ailes 🌊', 'Vent arrière ! Je rejoue !', 'Le vent me porte vers la réponse !', 'Ça souffle fort… tu es tout près !', 'Je suis arrivé le premier !', 'Le vent a tourné…')
r('Hirondelle Flèche', 'Une lettre', f'Quand tu refroidis, elle t’apporte une lettre avec un {K}. Une fois par manche.',
  'J’ai une lettre pour toi ! ✉️', 'Ne sois pas triste — voilà un « ⚡ +1 coup » !', 'Je vole droit vers le but !', 'Tu es plus rapide qu’une hirondelle !', 'Je suis arrivée la première !', 'La lettre est arrivée en retard…')
r('Écureuil Planeur', 'Vol plané', 'Quand il refroidit, il plane en douce : ce coup-là t’est caché.',
  'Je vole sans ailes ! 🪂', 'Whoosh — je plane en cachette !', 'Je plane droit sur la cible !', 'Tu me rattrapes !', 'Atterrissage en douceur — victoire !', 'Je me suis accroché à une branche…')
r('Cigogne Facteur', 'Un colis', f'Après ton deuxième coup, elle t’apporte un colis : un {K} pour toi.',
  'Courrier ! Pour qui est le colis ? 📦', 'Un colis pour toi — « ⚡ +1 coup » !', 'J’ai presque trouvé l’adresse !', 'Tu as trouvé l’adresse tout seul ?!', 'Livré — victoire !', 'Le colis est revenu…')
b('L’Oiseau-Tonnerre', 'Coup de tonnerre', 'Quand tu chauffes, le tonnerre gronde : tu passes ton tour. Une fois par manche.',
  'Averse', 'Le quatrième coup de la manche se cache sous l’averse : on ne le voit pas.',
  'Le ciel est mon royaume ! 👑', 'BRAOUM ! Tu passes ton tour !', 'Averse ! Ce coup, on ne le voit pas !',
  'L’orage approche !', 'Tu voles à travers ma tempête !', 'Le tonnerre de la victoire ! 👑', 'La tempête s’est calmée… tu as gagné.')
