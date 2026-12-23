// Dati dell'app: distretti, esercizi, momenti fissi, bonus, sessioni.
const DISTRETTI = {
  mob: 'Mobilità', cav: 'Caviglia', cos: 'Coscia', fgi: 'Flessori del ginocchio', glu: 'Glutei',
  abd: 'Abduttori e adduttori', fan: "Flessori d'anca", tro: 'Tronco', bra: 'Dorsali, spalle e braccia',
  man: 'Mano e polso', equ: 'Equilibrio', aer: 'Cammino, scale e bici'
};
// g = attrezzo: '' corpo libero, 'L' elastico lungo, 'A' elastico ad anello, altro testo = oggetto
// q = quantità, u = 'r' ripetizioni o 's' secondi, l = 1 se va fatto per lato
const E = [
  // Mobilità
  ['M1','mob','Polpaccio al muro, ginocchio dritto',"Mani al muro, un passo indietro con la gamba da allungare, punta verso il muro, tallone a terra, ginocchio dritto. Porta il bacino verso il muro.",'Tallone che si alza; piede girato in fuori.','Passo più lungo.','',45,'s',1],
  ['M2','mob','Polpaccio al muro, ginocchio piegato',"Come il precedente con un passo più corto, piegando il ginocchio dietro.",'Tallone che si alza.','Piega di più il ginocchio.','',45,'s',1],
  ['M3','mob',"Allungamento con l'asciugamano","Seduto a gambe distese, asciugamano sotto l'avampiede: tira verso di te tenendo il ginocchio dritto. Se la presa è scomoda, avvolgi i capi intorno ai polsi.",'Ginocchio che si piega.','Tira di più.','Asciugamano',45,'s',1],
  ['M4','mob','Catena posteriore con elastico',"Supino, elastico morbido sotto l'avampiede e capi intorno ai polsi. Solleva la gamba tesa finché tira.",'Ginocchio che si piega.','Gamba più in alto.','L',45,'s',1],
  ['M5','mob',"Flessori d'anca in ginocchio",'Un ginocchio sul tappetino, mano su una sedia. Porta il bacino in avanti.','Inarcare la schiena.','Bacino più avanti.','',45,'s',1],
  ['M6','mob','Retropiede assistito','Seduto, caviglia appoggiata sul ginocchio opposto. Con la mano porta il calcagno in dentro e in fuori.','Forzare fino al dolore.','Movimento più ampio, senza forzare.','',10,'r',1],
  // Caviglia
  ['P4','cav','Punta avanti senza gravità',"Sul fianco, senza tutore. Allontana la punta del piede, poi torna aiutandoti con l'altro piede.",'Muovere il ginocchio.','Ritmo più lento.','',15,'r',1],
  ['P5','cav','Spinta contro il muro',"Seduto a terra a gambe distese, senza tutore, avampiede contro il muro. Spingi 5 secondi, rilascia.",'Spingere con la coscia.','Spinta di 8–10 secondi.','',10,'r',1],
  ['P6','cav','Dentro e fuori senza gravità','Supino, senza tutore, tallone su un piano liscio. Porta la pianta in dentro e in fuori.','Ruotare tutta la gamba.','Ritmo più lento, movimento più ampio.','',10,'r',1],
  ['P7','cav','Discesa lenta da seduto','Seduto, senza tutore. Solleva il tallone aiutandoti con le mani sotto la coscia, poi scendi in 3–4 secondi senza aiuto.','Lasciar cadere il tallone.','Meno aiuto delle mani in salita.','',10,'r',1],
  // Coscia
  ['Q1','cos','Alzate dalla sedia',"Seduto a metà sedia, piedi un po' indietro, busto in avanti. Alzati del tutto, siediti contando 3.",'Lasciarsi cadere; ginocchia che si avvicinano.','Braccia incrociate, poi zaino al petto da 3, 5, 8 kg, poi sedia più bassa.','',10,'r',0],
  ['Q2','cos','Step-up sul gradino',"Primo gradino della scala, mano sul corrimano. Sali con una gamba, porta su l'altra, scendi partendo dalla stessa.",'Punta che si impiglia: alza bene il ginocchio.','Gradino più alto, poi zaino.','Gradino',10,'r',1],
  ['Q3','cos','Squat al muro','Schiena al muro, piedi 30–40 cm avanti. Scivola giù finché le ginocchia sono piegate a 45–60° e tieni.','Ginocchia oltre le punte dei piedi.','Più in basso, più a lungo.','',30,'s',0],
  ['Q4','cos','Estensione del ginocchio da seduto','Seduto, distendi il ginocchio fino in fondo, tieni 2 secondi, scendi lentamente.','Slanciare la gamba.',"Passa alla versione con l'elastico ad anello (Q5).",'',12,'r',1],
  ['Q5','cos','Estensione del ginocchio con elastico',"Seduto, elastico ad anello intorno alle due caviglie, un piede fermo. Distendi l'altro ginocchio, tieni 2 secondi.",'Slanciare la gamba.','Elastico più duro.','A',12,'r',1],
  ['Q6','cos','Squat con appoggio','Mani alla spalliera o al tavolo. Scendi come per sederti, risali.','Ginocchia che si avvicinano.','Meno aiuto delle braccia, poi zaino.','',12,'r',0],
  ['Q7','cos','Discesa dal gradino','Sul primo gradino, mano al corrimano. Porta un piede a terra in 3 secondi, torna su.',"Ginocchio che cede verso l'interno.",'Discesa in 5 secondi.','Gradino',10,'r',1],
  ['Q8','cos','Alzate con un piede avanti',"Alzate dalla sedia con un piede più avanti: lavora di più l'altra gamba.",'Lasciarsi cadere.','Piede più avanti, poi zaino.','',8,'r',1],
  // Flessori del ginocchio
  ['F1','fgi','Curl da seduto','Elastico fissato in basso davanti a te e girato sopra la caviglia. Porta il tallone sotto la sedia.','Ritorno veloce.','Elastico più duro.','L',12,'r',1],
  ['F2','fgi','Curl da prono','A pancia in giù, elastico fissato in basso dietro e girato sopra la caviglia. Porta il tallone verso il gluteo.','Bacino che si alza.','Elastico più duro.','L',12,'r',1],
  ['F3','fgi','Ponte con talloni lontani','Supino, piedi più lontani dal bacino che nel ponte. Solleva il bacino spingendo sui talloni, tieni 3 secondi.','Crampo dietro la coscia: avvicina i piedi.','Piedi ancora più lontani.','',10,'r',0],
  ['F4','fgi','Scivolata dei talloni','Dal ponte, talloni su un panno. Allunga le gambe in 3 secondi, scendi, ricomincia.','Bacino che cade subito.','Discesa in 5 secondi.','Panno',8,'r',0],
  ['F5','fgi','Stacco con elastico',"In piedi sull'elastico, capi girati ai polsi, tavolo vicino. Porta indietro il bacino a schiena dritta, risali.",'Schiena che si curva.','Elastico più duro.','L',12,'r',0],
  // Glutei
  ['G1','glu','Ponte','Supino, ginocchia piegate, piedi a terra. Stringi i glutei e solleva il bacino fino alla linea spalle-anche-ginocchia, scendi lentamente.','Inarcare la schiena.','Pausa di 3 secondi in alto, poi zaino sul bacino.','',12,'r',0],
  ['G2','glu','Ponte con marcia','In posizione di ponte, solleva un piede di pochi centimetri alternando, senza far scendere il bacino.','Bacino che ruota.','Ponte su una gamba sola.','',8,'r',1],
  ['G3','glu',"Estensione d'anca da prono",'A pancia in giù, cuscino sotto la pancia. Solleva la gamba dritta di 10–15 cm, tieni 2 secondi.','Ruotare il bacino; inarcare la schiena.','Tenuta di 5 secondi.','Cuscino',12,'r',1],
  ['G4','glu','Ponte con elastico','Elastico ad anello sopra le ginocchia. Solleva il bacino spingendo le ginocchia in fuori.','Ginocchia che si chiudono.','Elastico più duro.','A',12,'r',0],
  ['G5','glu',"Estensione d'anca in piedi",'Mani sul tavolo, elastico ad anello ai polpacci. Porta indietro la gamba tesa.','Busto che si piega in avanti.','Elastico più duro.','A',12,'r',1],
  ['G6','glu','Spinta indietro a quattro zampe','Elastico ad anello alle cosce. Porta indietro e in alto un ginocchio piegato.','Schiena che si inarca.','Elastico più duro.','A',12,'r',1],
  ['G7','glu',"Spinta d'anca al divano",'Scapole sul divano, elastico sul bacino fermato sotto i piedi. Solleva il bacino.','Spingere con la schiena.','Elastico più duro.','L',12,'r',0],
  // Abduttori e adduttori
  ['AB1','abd','Gamba laterale sul fianco',"Sul fianco, gamba sotto piegata, gamba sopra dritta e un po' indietro, punta in avanti. Sollevala di 30–40 cm.","Ruotare il bacino all'indietro.",'Elastico ad anello sopra le ginocchia.','',12,'r',1],
  ['AB2','abd','Conchiglia','Sul fianco, ginocchia piegate a 45°, piedi uniti, elastico ad anello sopra le ginocchia. Apri il ginocchio di sopra senza ruotare il bacino.','Bacino che si apre insieme al ginocchio.','Elastico più duro.','A',12,'r',1],
  ['AB3','abd','Abduzione in piedi','Elastico ad anello intorno alle caviglie, mano sul tavolo. Porta la gamba dritta di lato e torna.','Busto che si inclina.',"Passi laterali con l'elastico lungo il corridoio, 6 per lato.",'A',12,'r',1],
  ['AB4','abd','Aperture da seduto','Seduto, elastico ad anello sopra le ginocchia. Aprile, tieni 2 secondi, torna.','Ritorno veloce.','Elastico più duro.','A',15,'r',0],
  ['AB5','abd','Stringi il cuscino','Seduto, cuscino tra le ginocchia. Stringi 5 secondi, rilascia.','Trattenere il respiro.','Stretta di 8–10 secondi.','Cuscino',10,'r',0],
  ['AB6','abd','Plank laterale con apertura',"Sull'avambraccio, ginocchia piegate, elastico ad anello alle cosce, bacino sollevato. Apri il ginocchio di sopra.",'Bacino che scende.','Elastico più duro.','A',8,'r',1],
  // Flessori d'anca
  ['FA1','fan','Marcia da seduto','Sul bordo della sedia, schiena dritta. Solleva un ginocchio di 10–15 cm, tieni 1 secondo, scendi lentamente.','Buttare il busto indietro.','Tenuta di 3 secondi.','',10,'r',1],
  ['FA2','fan','Gamba tesa da supino',"Supino, una gamba piegata. Solleva l'altra dritta fino all'altezza del ginocchio opposto, scendi lentamente.",'Inarcare la schiena.','Discesa in 5 secondi.','',10,'r',1],
  ['FA3','fan','Marcia in piedi con appoggio','Mani sul tavolo. Alza le ginocchia alternando, come per salire un gradino alto.','Allontanarti dal tavolo.','Tenuta di 2 secondi in alto.','',10,'r',1],
  ['FA4','fan','Ginocchio al petto con elastico',"Supino, elastico ad anello intorno alle caviglie. Porta un ginocchio al petto, l'altra gamba ferma.",'Schiena che si inarca.','Elastico più duro.','A',10,'r',1],
  ['FA5','fan','Gamba tesa da seduto a terra','Seduto a terra, mani di lato. Solleva una gamba tesa di pochi centimetri.','Buttare il busto indietro.','Tenuta di 3 secondi.','',8,'r',1],
  ['FA6','fan','Tocco del secondo gradino','Mano al corrimano. Tocca con il piede il secondo gradino, alternando.','Strisciare la punta.','Più lento, tocco più leggero.','Gradino',10,'r',1],
  // Tronco
  ['T1','tro','Dead bug','Supino, braccia verso il soffitto, anche e ginocchia a 90°, zona lombare appoggiata. Allunga lentamente una gamba fino a sfiorare il pavimento con il tallone, torna, alterna.','La schiena si stacca dal pavimento.','Muovi anche il braccio opposto; più lento.','',10,'r',1],
  ['T2','tro','Curl-up','Supino, una gamba piegata e una distesa, mani sotto la zona lombare. Solleva testa e spalle di pochi centimetri, tieni 8–10 secondi.','Tirare il collo.','Tenuta più lunga.','',6,'r',1],
  ['T3','tro','Plank sugli avambracci','Avambracci a terra, sulle punte dei piedi, corpo in linea dalle spalle ai talloni. Respira normalmente.','Bacino che cade o sale.','Passa al plank con gamba sollevata (T7) o a leva lunga (T8).','',60,'s',0],
  ['T4','tro','Plank laterale',"Sull'avambraccio, gomito sotto la spalla. Solleva il bacino in linea.",'Bacino che scende.','Gambe tese; più tempo.','',25,'s',1],
  ['T5','tro','Bird-dog','A quattro zampe. Distendi una gamba indietro e il braccio opposto, schiena ferma, tieni 2 secondi. Se la mano dà fastidio, appoggia i pugni o gli avambracci.','Schiena che ruota o si inarca.','Tenuta di 5 secondi.','',8,'r',1],
  ['T6','tro','Anti-rotazione con elastico',"Seduto, elastico fissato di lato all'altezza del petto e girato ai polsi. Spingi le mani avanti, tieni 3 secondi.",'Busto che ruota.','Elastico più duro.','L',10,'r',1],
  ['T7','tro','Plank con gamba sollevata','Dal plank sugli avambracci, solleva una gamba di pochi centimetri, alterna.','Bacino che ruota.','Tenuta di 3 secondi per gamba.','',8,'r',1],
  ['T8','tro','Plank a leva lunga','Plank sugli avambracci con i gomiti 10–15 cm più avanti delle spalle.','Bacino che cade.','Gomiti più avanti, poi più tempo.','',30,'s',0],
  ['T9','tro','Rotazione con elastico','Seduto, elastico fissato di lato e girato ai polsi. Ruota il busto a braccia tese, torna lentamente.','Tirare solo con le braccia.','Elastico più duro.','L',12,'r',1],
  ['T10','tro','Estensione del dorso','A pancia in giù, braccia lungo i fianchi. Solleva il petto, tieni 2–3 secondi.','Tirare indietro la testa.','Braccia aperte di lato.','',12,'r',0],
  // Dorsali, spalle, braccia
  ['U1','bra','Piegamenti al muro',"Mani appoggiate al muro all'altezza delle spalle, piega i gomiti e torna. Se il palmo dà fastidio, appoggia i pugni chiusi.",'Bacino che resta indietro.','Bordo del tavolo al posto del muro.','',12,'r',0],
  ['U2','bra','Rematore con elastico','Elastico fissato davanti a te, capi girati ai polsi. Porta i gomiti indietro stringendo le scapole.','Spalle che salgono.','Elastico più duro.','L',12,'r',0],
  ['U3','bra','Alzate laterali','Una bottiglia per mano, presa con 4 dita. Alza le braccia di lato fino alle spalle.','Slanciare le braccia.','Bottiglie più pesanti.','Bottiglie',12,'r',0],
  ['U4','bra','Tirata in basso','Seduto, elastico fissato in alto e girato ai polsi. Porta i gomiti ai fianchi.','Spalle che salgono.','Elastico più duro.','L',12,'r',0],
  ['U5','bra','Apertura davanti al petto','Elastico morbido girato ai polsi. Apri le braccia stringendo le scapole.','Spalle che salgono.','Elastico più duro.','L',15,'r',0],
  ['U6','bra','Curl dei bicipiti','Seduto, elastico sotto i piedi e girato ai polsi. Piega i gomiti.','Gomiti che si allontanano dai fianchi.','Elastico più duro.','L',12,'r',0],
  ['U7','bra','Tricipiti in spinta','Elastico fissato in alto e girato ai polsi. Distendi i gomiti verso il basso.','Gomiti che si allontanano dai fianchi.','Elastico più duro.','L',12,'r',0],
  ['U8','bra','Spinta in avanti','Seduto, elastico fissato dietro e girato ai polsi. Spingi avanti le braccia.','Schiena che si stacca.','Elastico più duro.','L',12,'r',0],
  ['U9','bra','Rotazione esterna della spalla','Gomiti ai fianchi a 90°, elastico ad anello ai polsi. Apri gli avambracci.','Gomiti che si staccano dai fianchi.','Elastico più duro.','A',12,'r',0],
  // Mano e polso
  ['H1','man','Apertura della prima commissura',"Con l'altra mano allontana il pollice dall'indice di lato, come una L grande, poi in avanti, come per abbracciare una bottiglia.",'Forzare fino al dolore.','Serve a mantenere il movimento: non va aumentato.','',30,'s',1],
  ['H2','man','Nocche "a tavolino"',"Dita dritte, piega solo le nocche alla base delle dita a 90°, aiutandoti con l'altra mano.",'Dita che si piegano.','Serve a mantenere il movimento: non va aumentato.','',30,'s',1],
  ['H3','man','Opposizione accompagnata',"Con l'altra mano porta il pollice a toccare la punta di ogni dito, partecipando al movimento per quanto riesci.",'Aggiungere resistenza.','Nessuna: resta senza carico.','',5,'r',1],
  ['H4','man','Pollice in avanti senza gravità','Mano appoggiata di taglio sul tavolo, mignolo giù. Porta il pollice in avanti, lontano dal palmo, facendolo scivolare sul piano.','Muovere tutto il polso.','Nessuna: resta senza carico.','',10,'r',1],
  ['H5','man','Dita a ventaglio','Palmo sul tavolo. Allarga e chiudi le dita facendole scivolare.','Sollevare il palmo.','Nessuna: resta senza carico.','',10,'r',1],
  ['H6','man','Pallina con 4 dita','Stringi con le 4 dita per 3 secondi, il pollice appoggiato dove sta comodo, poi apri bene.','Non aprire del tutto tra una stretta e l\'altra.','Pasta più dura.','Pallina',15,'r',1],
  ['H7','man','Estensori del polso','Avambraccio sul tavolo, palmo in giù, mano oltre il bordo, bottiglia in mano. Solleva il dorso della mano, tieni 2 secondi, scendi lentamente. Se la presa scivola, fissa la bottiglia con un elastico.',"Sollevare l'avambraccio.",'Bottiglia da 0,5, poi 1, poi 1,5 litri.','Bottiglia',12,'r',1],
  ['H8','man','Flessori del polso','Avambraccio sul tavolo, palmo in su, bottiglia in mano. Solleva piegando il polso verso l\'alto.',"Sollevare l'avambraccio.",'Bottiglia più pesante.','Bottiglia',12,'r',1],
  ['H9','man','Pronosupinazione',"Avambraccio sul tavolo, impugna un martello o una bottiglia da un'estremità. Ruota lentamente il palmo in su e in giù.",'Muovere il gomito.','Impugnatura più lontana dal peso.','Martello o bottiglia',10,'r',1],
  ['H10','man','Asciugamano strizzato',"Asciugamano arrotolato tenuto con due mani. Torci in un senso e nell'altro.",'Alzare le spalle.','Asciugamano bagnato, più resistente.','Asciugamano',10,'r',0],
  ['H11','man','Presa a gancio','Tieni una borsa con le 4 dita, pollice rilassato.','Manico sottile che segna la pelle.','Borsa più pesante.','Borsa',25,'s',1],
  ['H12','man','Dita dritte, uncino, pugno',"Passa lentamente tra le tre posizioni, aiutandoti con l'altra mano se serve.",'Forzare.','Serve a mantenere il movimento: non va aumentato.','',10,'r',1],
  ['H13','man','Estensori del polso con elastico','Avambraccio sul tavolo, elastico girato sul dorso della mano e fermato sotto il piede. Solleva la mano.',"Avambraccio che si alza.",'Elastico più duro.','L',12,'r',1],
  ['H14','man','Polso verso il pollice','Avambraccio sul tavolo, mano di taglio, bottiglia impugnata con 4 dita. Solleva dal lato del pollice. Se la presa scivola, fissa la bottiglia con un elastico.',"Sollevare l'avambraccio.",'Bottiglia più pesante.','Bottiglia',12,'r',1],
  // Equilibrio
  ['E1','equ','Equilibrio al lavandino','Mentre ti lavi i denti, piedi uniti, mano libera sopra il bordo senza appoggiarla. Quando per 3 sere di fila non tocchi, porta un piede mezzo passo avanti.','Allontanarti dal bordo.','Piedi uniti, poi un piede mezzo passo avanti.','',120,'s',0],
  ['E9','equ','In linea e su un piede','Al lavandino, a mani libere sopra il bordo. Prima un piede davanti all\'altro, in linea; poi su un piede, cambiando ogni 30 secondi.','Farlo mentre ti lavi i denti.','30 secondi senza toccare per 3 volte di fila.','',30,'s',1],
  ['E2','equ','Spostamenti di carico','Davanti al tavolo, piedi alla larghezza delle anche. Sposta il peso avanti e indietro, poi a destra e sinistra, senza staccare i piedi.','Staccare talloni o punte.','Piedi più vicini.','',10,'r',0],
  ['E3','equ','Cammino in linea',"Lungo il corridoio, una mano che sfiora il muro: tallone davanti alle dita. 5 metri, due volte.",'Guardare i piedi per tutto il percorso.','Mano che non tocca il muro.','',2,'r',0],
  ['E4','equ','Superficie morbida',"Piedi uniti su un cuscino spesso, appoggio a portata di mano. Solo dopo aver tenuto 30 secondi in linea sul pavimento.",'Appoggio troppo lontano.','Un piede mezzo passo avanti.','Cuscino',30,'s',0],
  ['E5','equ','Orologio',"Mano sul tavolo, peso su una gamba. Con l'altro piede tocca avanti, di lato e dietro.",'Allontanarti dal tavolo.','Mano che sfiora soltanto.','',5,'r',1],
  ['E6','equ','Testa che gira','Piedi uniti, appoggio vicino. Gira lentamente la testa a destra e a sinistra.','Muoverti troppo in fretta.','Un piede mezzo passo avanti.','',10,'r',1],
  ['E7','equ','Allungo laterale','Piedi uniti, bancone di fianco. Allunga un braccio di lato lungo il bancone, torna.','Staccare i piedi.','Più lontano.','',8,'r',1],
  ['E8','equ','Equilibrio e scacchiera',"Piedi uniti, appoggio vicino. Di' a voce il colore delle case, o il percorso di un cavallo da una casa all'altra.","Mani lontane dall'appoggio.",'Un piede mezzo passo avanti, percorsi più lunghi.','',60,'s',0],
  // Cammino, scale, bici
  ['W1','aer','Camminata continua','Scarpe a suola rigida e tutore, percorso in piano. 2–3 minuti tranquilli all\'inizio e alla fine. Riesci a parlare ma non a cantare.','Sterrati e superfici sconnesse; di sera, percorsi non illuminati.','Prima più minuti, poi passo più svelto.','',20,'m',0],
  ['W2','aer','Camminata a intervalli','5 minuti normali, poi cicli di 2 minuti a passo svelto e 2 normali, infine 5 minuti normali.','Strisciare la punta: nei tratti veloci alza bene le ginocchia.','Un ciclo in più.','',26,'m',0],
  ['W3','aer','Bici','Tutore e scarpa rigida. Appoggia il pedale sotto la parte centrale del piede. Pedali larghi e antiscivolo, casco, ciclabili in piano.','Piede che scivola: se capita più di una volta per uscita, torna alla camminata.','Più minuti, poi percorsi più mossi.','',30,'m',0],
  ['W4','aer','Scale al lavoro','Sali 3–4 piani con la mano al corrimano, poi prendi l\'ascensore. Scendi sempre in ascensore.','Strisciare la punta sul gradino.','Un piano in più a settimana, fino a 8.','',4,'p',0],
  ['W5','aer','Tragitto allungato','Allunga il percorso casa-lavoro fino a 10–15 minuti.','Superfici irregolari.','Anche al ritorno.','',10,'m',0]
].map(([c,d,n,h,x,p,g,q,u,l]) => ({c,d,n,h,x,p,g,q,u,l}));
const EX = Object.fromEntries(E.map(e => [e.c, e]));

// Momenti fissi della giornata
const MOMENTI = {
  matt:   {t:'Mattina, dopo la doccia o col caffè', n:'Polpaccio al muro', d:'3 min', s:['M1','M2']},
  pranzo: {t:'Prima di pranzo', n:'10 alzate dalla sedia', d:'1 min', s:['Q1']},
  cena:   {t:'Prima di cena', n:'10 alzate dalla sedia', d:'1 min', s:['Q1']},
  mano:   {t:'Sera, davanti alla TV', n:'Mano', d:'5–6 min', s:['H1','H2','H3','H4','H6']},
  denti:  {t:'Sera, mentre ti lavi i denti', n:'Equilibrio al lavandino', d:'2 min', s:['E1']}
};
// Bonus: w = 1 solo nei giorni di lavoro
const BONUS = [
  {id:'letto', t:'Al risveglio, ancora a letto', n:'10 ponti', c:'G1'},
  {id:'scale', t:'Arrivo in ufficio', n:'Scale, poi ascensore', c:'W4', w:1},
  {id:'tragitto', t:'Andata o ritorno dal lavoro', n:'Tragitto allungato', c:'W5', w:1},
  {id:'pc', t:"Al PC, una volta l'ora", n:'5 alzate dalla sedia', c:'Q1', q:5, w:1},
  {id:'riunione', t:'In riunione o mentre leggi', n:'15 aperture con elastico', c:'AB4'},
  {id:'telefono', t:'Telefonata da seduto', n:'Stringi il cuscino', c:'AB5'},
  {id:'scacchi', t:"Su chess.com, turno dell'avversario", n:'Pallina con 4 dita', c:'H6'},
  {id:'pausa', t:'Pausa alla scrivania', n:'Dita dritte, uncino, pugno', c:'H12', w:1},
  {id:'fornelli', t:'Mentre cucini', n:'Glutei e cosce contratti, 10 volte per 5 secondi', d:'glu', h:'Piedi fermi, un passo indietro dal piano cottura. Contrai glutei e cosce per 5 secondi, rilascia.'},
  {id:'forno', t:'Aspettando il forno o il microonde', n:'Squat al muro, 30 secondi', c:'Q3'},
  {id:'piatti', t:'Mentre lavi i piatti', n:'Spostamenti di carico', c:'E2'},
  {id:'coda', t:'In coda', n:'Glutei stretti, 10 volte per 5 secondi', d:'glu', h:'In piedi, peso su entrambi i piedi. Stringi i glutei per 5 secondi, rilascia.'},
  {id:'spesa', t:'Portando la spesa', n:'Presa a gancio', c:'H11'},
  {id:'tv', t:'Pubblicità o fine episodio', n:'Estensione del dorso', c:'T10'},
  {id:'notte', t:'Prima di dormire', n:'Catena posteriore con elastico', c:'M4'}
];
const BONUS_EQ = ['E9','E5','E6','E8','E7','E2','E3']; // il mercoledì un bonus è di equilibrio

// Sessioni: per ogni posto [distretto, varianti in ordine di rotazione ogni 4 settimane]
const SESSIONI = {
  A: [['cos',['Q1','Q8','Q5']], ['tro',['T8','T1','T2']], ['glu',['G4','G7','G2','G5']], ['man',['H7','H13','H14','H9']],
      ['abd',['AB1','AB6','AB3']], ['tro',['T4','T5','T10']], ['cav',['P5','P7']], ['fan',['FA4','FA1','FA5'],3]],
  B: [['cos',['Q2','Q7','Q6']], ['tro',['T7','T3','T8']], ['fgi',['F1','F3','F5','F4','F2']], ['bra',['U2','U4','U1','U5','U8']],
      ['abd',['AB2','AB3','AB5']], ['tro',['T6','T5','T9']], ['cav',['P6','P4']], ['fan',['FA6','FA3','FA2'],3]]
};
const MINI = {1:['T1','T7'], 4:['T5','T8']}; // tronco 5 minuti: lunedì e giovedì, fase 1

const FASI = [null, {n:'Avvio', s:'settimane 1–3'}, {n:'Costruzione', s:'settimane 4–8'}, {n:'Consolidamento', s:'settimane 9–12'}, {n:'Mantenimento', s:'dalla settimana 13'}];

const TEST = [
  {id:'alz', n:'Alzate in 30 secondi', h:'Sedia senza braccioli, braccia incrociate: alzate complete in 30 secondi.', u:'n'},
  {id:'plk', n:'Plank sugli avambracci', h:'Sulle punte dei piedi, posizione corretta.', u:'s'},
  {id:'tan', n:'Equilibrio in linea', h:"Al lavandino, un piede davanti all'altro: secondi senza toccare, massimo 30.", u:'s'},
  {id:'und', n:'Su un piede, destro', h:'Al lavandino: secondi senza toccare, massimo 30.', u:'s'},
  {id:'uns', n:'Su un piede, sinistro', h:'Al lavandino: secondi senza toccare, massimo 30.', u:'s'},
  {id:'dm',  n:'Camminata di 10 metri', h:'Tempo a passo normale su un tratto misurato.', u:'s'},
  {id:'pad', n:'Pallina, mano destra', h:'Strette complete con 4 dita in 30 secondi.', u:'n'},
  {id:'pas', n:'Pallina, mano sinistra', h:'Strette complete con 4 dita in 30 secondi.', u:'n'}
];
const COLORI = {viola:'#8a4fd0', arancione:'#f07a1c', rosso:'#d9303a', nero:'#26232b', verde:'#2f9e57'};
