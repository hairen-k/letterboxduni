// The deck. To add a card: `file` is the exact file name on Wikimedia Commons,
// `v` is the answer: 'duce' or 'duci'. Duci means cute, said of a person, an animal
// or a gesture. It never means sugary, so no desserts. `pos` optionally shifts the crop.
const CARDS = [
  // Famous faces and famous confusion
  { id: 'putin-puppy', v: 'duci', file: 'Vladimir Putin and Gurbanguly Berdimuhamedow (2017-10-11) 05.jpg', name: 'Putin riceve un cucciolo', alt: 'Vladimir Putin e Gurbanguly Berdimuhamedow con un cucciolo di alabai', line: 'Regalo di compleanno del presidente del Turkmenistan. Basta guardare il cucciolo e finiscono tutte le domande.' },
  { id: 'putin-koni', v: 'duce', file: 'Vladimir Putin and Koni-1.jpg', name: 'Putin e Koni', alt: 'Vladimir Putin con un labrador nero', line: 'Koni una volta si è infilata in un incontro con Angela Merkel, che ha paura dei cani. La labrador voleva solo uno spuntino.' },
  { id: 'umka', v: 'duci', file: 'Alexander Lukashenko with his dog Umka.jpg', name: 'Lukashenko e Umka', alt: 'Alexander Lukashenko con un cagnolino bianco e soffice', line: 'La Bielorussia ha un solo leader amato senza condizioni. È bianco, batuffoloso e risponde al nome di Umka.' },
  { id: 'kim', v: 'duci', file: 'Kim Jong-un (2019-04-25) 01.jpg', name: 'Kim Jong Un', alt: 'Kim Jong Un in abito scuro', line: 'Codici nucleari e quelle guanciotte. Fa paura, ma un pizzicotto glielo daresti.' },
  { id: 'stalin', v: 'duce', file: 'Stalin 1902-1.jpg', name: 'Stalin, 1902', alt: 'Foto segnaletica di un giovane con la barba e folti capelli scuri', line: 'Una foto della polizia con i capelli da cantante indie. Poteva fare un disco e fermarsi lì.' },
  { id: 'baby-hitler', v: 'duce', file: 'Bundesarchiv Bild 183-1989-0322-506, Adolf Hitler, Kinderbild.jpg', name: 'Adolf Hitler da neonato', alt: 'Vecchio ritratto in studio di un neonato con il colletto bianco', line: 'Ecco perché non bisogna mai dire a una madre “farà strada”.' },
  { id: 'tito', v: 'duci', file: 'Marshal Tito during the Second World War in Yugoslavia, May 1944.jpg', name: 'Tito e il suo cane Tigre, 1944', alt: 'Il maresciallo Tito in uniforme con un cane in primo piano', line: 'Lo cerca un esercito intero e lui si è portato il cane. A chi si porta il cane si perdona tutto.' },
  { id: 'nils', v: 'duci', file: 'Nils Olav inspects the Kings Guard of Norway after being bestowed with a knighthood at Edinburgh Zoo in Scotland.jpg', name: 'Sir Nils Olav', alt: 'Un pinguino reale che passa davanti a una fila di guardie in uniforme', line: 'Pinguino, cavaliere e ufficiale della Guardia del Re di Norvegia. Finalmente una parata che vale la pena guardare.' },
  { id: 'kitler', v: 'duce', file: 'Cat that looks like hitler in a sink.jpg', name: 'Un gatto-Hitler nel suo bunker', alt: 'Un gatto con una macchia scura a forma di baffetti, seduto in un lavandino', line: 'I baffetti sono un caso. Il piano per invadere la cucina no.' },

  // Looks duci, is a Duce
  { id: 'balcony-cat', v: 'duce', file: 'dog-animal_HT4QMOFM1R.jpg', src: 'https://stocksnap.io/photo/dog-animal-HT4QMOFM1R', pos: '50% 50%', name: 'Il discorso dal balcone', alt: 'Uno shiba inu affacciato dietro una ringhiera', line: 'Si è affacciato, ha guardato la folla e non ha detto niente. La folla si è commossa lo stesso.' },
  { id: 'malta-cat', v: 'duce', file: 'cat-blackcat_PONWAT2C3P.jpg', src: 'https://stocksnap.io/photo/cat-blackcat-PONWAT2C3P', pos: '55% 40%', name: 'Il trono', alt: 'Un gatto nero sdraiato in alto su un tronco, con aria di comando', line: 'Guarda i sudditi dall’alto. La cena è in ritardo e qualcuno pagherà.' },
  { id: 'arm-cat', v: 'duce', file: 'Tonkinese with stretched paw.jpg', name: 'Si stava solo stiracchiando', alt: 'Un gatto marrone sdraiato su un pavimento di legno con una zampa tesa', line: '“Mi si era addormentata la zampa”, ha dichiarato l’avvocato del gatto.' },
  { id: 'arm-cat-2', v: 'duce', file: 'cat-grooming_7BXCZNT5JF.jpg', src: 'https://stocksnap.io/photo/cat-grooming-7BXCZNT5JF', pos: '45% 40%', name: 'Il saluto', alt: 'Un gatto con una zampa alzata, gli occhi chiusi e la lingua fuori', line: 'Dice che si stava lavando. La zampa, però, è un po’ troppo tesa.' },
  { id: 'goose', v: 'duce', file: 'Canada goose hissing in JBWR (25191).jpg', name: 'Un’oca', alt: 'Primo piano di un’oca che soffia con il becco aperto', line: 'Nessun partito, nessun programma, solo rabbia. Controlla tutto il sentiero e vuole anche lo stagno.' },
  { id: 'goose-2', v: 'duce', file: 'goose-wildlife_D2Q1OTYK3S.jpg', src: 'https://stocksnap.io/photo/goose-wildlife-D2Q1OTYK3S', pos: '50% 50%', name: 'L’adunata', alt: 'Un’oca con le ali spalancate sull’acqua', line: 'Apre le ali e pretende un applauso. Nessuno osa andarsene.' },
  { id: 'chihuahua', v: 'duci', file: 'animals-dogs_27CFY256HO.jpg', src: 'https://stocksnap.io/photo/animals-dogs-27CFY256HO', pos: '45% 50%', name: 'Un chihuahua sotto le coperte', alt: 'Un piccolo chihuahua avvolto in una coperta bianca e blu', line: 'Oggi il comizio è annullato: fa troppo freddo.' },
  { id: 'rooster', v: 'duce', file: 'rooster-chicken_QO1T5C5HPY.jpg', src: 'https://stocksnap.io/photo/rooster-chicken-QO1T5C5HPY', pos: '50% 40%', name: 'La mascella, il profilo, il copricapo', alt: 'Primo piano di profilo di un gallo con una grande cresta rossa', line: 'Si prende il merito del sorgere del sole, ogni giorno, a gran voce.' },
  { id: 'angry-baby', v: 'duce', file: 'Angry Baby Vigelands Park Oslo 2011.JPG', name: 'Sinnataggen, il bimbo arrabbiato di Oslo', alt: 'Statua in bronzo di un bimbo furioso con i pugni chiusi', line: 'Pelato, furioso, pugni chiusi, e ha già la sua statua.' },
  { id: 'pilot-dog', v: 'duce', file: 'Dog Dressed as Air Force Pilot (8126558830).jpg', name: 'Il comandante dell’aviazione', alt: 'Un cane vestito da pilota militare', line: 'Si è promosso da solo martedì. Le medaglie sono biscotti.' },

  // Looks like a Duce, is duci
  { id: 'chaplin', v: 'duci', file: 'Great Dictator Charlie Chaplin.jpg', name: 'Chaplin, Il grande dittatore', alt: 'Scena in bianco e nero: un uomo con i baffetti seduto a tavola', line: 'Baffi giusti, uomo sbagliato. Questo è il barbiere, e vuole solo cenare.' },
  { id: 'hynkel', v: 'duci', file: 'Dictator charlie5.jpg', name: 'Ancora Chaplin', alt: 'Foto in bianco e nero di Charlie Chaplin ne Il grande dittatore', line: 'Ha fatto un film intero per ridicolizzare un dittatore. Quella fronte si merita un bacio.' },
  { id: 'pug', v: 'duci', file: 'Pug wearing a hat.JPG', name: 'Un carlino col cappello', alt: 'Un carlino su una poltrona con un berretto di lana con le orecchie tonde', line: 'Il cipiglio di un colonnello, il cappello di un orsetto. Nessuna mira espansionistica oltre la poltrona.' },

  { id: 'donkey', v: 'duci', file: 'donkey-horse_C2TG4BQESV.jpg', src: 'https://stocksnap.io/photo/donkey-horse-C2TG4BQESV', pos: '40% 40%', name: 'Un asinello', alt: 'Un asinello con le orecchie dritte su un prato', line: 'Non ha opinioni, ha orecchie enormi. Vota asinello.' },

  // Pure Duce
  { id: 'portrait', v: 'duce', file: 'Mussolini mezzobusto.jpg', name: 'Lui in persona', alt: 'Ritratto in bianco e nero di Benito Mussolini in uniforme a braccia conserte', line: 'L’originale. Se hai detto duci, dobbiamo parlare.' },
  { id: 'swimmer', v: 'duce', file: 'Benito Mussolini as swimmer (1928).jpg', name: 'Mussolini al mare, 1928', alt: 'Benito Mussolini in costume da bagno', line: 'Decenni prima che Putin si togliesse la maglietta, c’era questo. L’originale, e nessuno l’aveva chiesto.' },
  { id: 'wheat', v: 'duce', file: 'Benito Mussolini threshing wheat 01.jpg', name: 'Mussolini trebbia il grano', alt: 'Benito Mussolini che trebbia il grano', line: 'Uno trebbia per le telecamere, tutti gli altri trebbiano per il resto dell’estate.' },
  { id: 'braschi', v: 'duce', file: 'Palazzo Braschi Fascist Poster, 1934.png', name: 'Palazzo Braschi, Roma, 1934', alt: 'Un palazzo coperto da un faccione gigante e dalla parola SI ripetuta molte volte', line: 'Un faccione e più di cento “sì”. La votazione era di una sottigliezza unica.' },

  // Animals from StockSnap (CC0)
  { id: 'shiba', v: 'duce', file: 'dog-animal_DOTORLBDD7.jpg', src: 'https://stocksnap.io/photo/dog-animal-DOTORLBDD7', pos: '55% 40%', name: 'Il mento in fuori', alt: 'Uno shiba inu che tiene il mento alto con aria soddisfatta', line: 'Sguardo all’orizzonte, mento alto, nessun dubbio. Mai.' },
  { id: 'puppy', v: 'duci', file: 'dog-puppy_TBA5BQMCQE.jpg', src: 'https://stocksnap.io/photo/dog-puppy-TBA5BQMCQE', pos: '60% 50%', name: 'Un cucciolo', alt: 'Un cucciolo di spaniel color miele sdraiato', line: 'Ha rosicchiato una ciabatta. È già stato perdonato.' },
  { id: 'kitten', v: 'duci', file: 'cat-kitten_ANDO7YTHVB.jpg', src: 'https://stocksnap.io/photo/cat-kitten-ANDO7YTHVB', pos: '50% 40%', name: 'Un gattino sul velluto rosso', alt: 'Un gattino bianco e nero su una coperta rossa', line: 'Il tappeto rosso c’è, le manie di grandezza no.' },
  { id: 'kitten-2', v: 'duci', file: 'animal-face_PP1NWE5XWK.jpg', src: 'https://stocksnap.io/photo/animal-face-PP1NWE5XWK', pos: '50% 40%', name: 'Un gattino tigrato', alt: 'Un gattino tigrato che guarda in camera', line: 'Ti chiede solo una cosa: tutto. Con molta gentilezza.' },
  { id: 'goslings', v: 'duci', file: 'goose-animal_WB3YDYHF0D.jpg', src: 'https://stocksnap.io/photo/goose-animal-WB3YDYHF0D', pos: '50% 50%', name: 'Gli ochetti', alt: 'Quattro pulcini d’oca gialli e soffici', line: 'Da grandi comanderanno tutto il parco. Per ora sono batuffoli.' },

  // Always last. "Duci" is also the Italian plural of "duce".
  { id: 'plural', v: 'duci', finale: true, file: 'Historical dictators.jpg', name: 'Domanda trabocchetto', alt: 'Sei ritratti di dittatori del Novecento', line: 'Un duce, due duci. Vince la grammatica italiana, e qui di carino non c’è nessuno.' }
];
