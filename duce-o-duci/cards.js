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
  { id: 'balcony-cat', v: 'duce', file: 'Cat on balcony.jpg', name: 'Il discorso dal balcone', alt: 'Un gatto su un balcone', line: 'Si è affacciato, ha guardato la folla e non ha detto niente. La folla era un piccione. Il piccione ha pianto.' },
  { id: 'malta-cat', v: 'duci', file: 'Citizen of Malta-1.jpg', name: 'Il vicino di Malta', alt: 'Un gatto su un balcone a Malta', line: 'Stesso genere di balcone, altra politica. Questo vuole solo che lo saluti.' },
  { id: 'arm-cat', v: 'duce', file: 'Tonkinese with stretched paw.jpg', name: 'Si stava solo stiracchiando', alt: 'Un gatto marrone sdraiato su un pavimento di legno con una zampa tesa', line: '“Mi si era addormentata la zampa”, ha dichiarato l’avvocato del gatto.' },
  { id: 'arm-cat-2', v: 'duci', file: 'Orange Tabby Cat Reaching on Carpet.JPG', name: 'La zampina', alt: 'Un gatto arancione su un tappeto che allunga una zampa', line: 'Non è un saluto romano. Ti sta chiedendo di tenergli la zampa.' },
  { id: 'goose', v: 'duce', file: 'Canada goose hissing in JBWR (25191).jpg', name: 'Un’oca', alt: 'Primo piano di un’oca che soffia con il becco aperto', line: 'Nessun partito, nessun programma, solo rabbia. Controlla tutto il sentiero e vuole anche lo stagno.' },
  { id: 'goose-2', v: 'duce', file: 'Goose attack.jpg', name: 'Politica estera da oca', alt: 'Un’oca in posa aggressiva', line: 'Le trattative sono fallite. Non c’erano trattative.' },
  { id: 'chihuahua', v: 'duce', file: 'Killer Chihuahua.jpg', name: 'Il comizio', alt: 'Un chihuahua che ringhia', line: 'Due chili di cane, quaranta di ideologia. La storia insegna: occhio ai piccoletti che urlano.' },
  { id: 'rooster', v: 'duce', file: 'Rooster portrait2.jpg', name: 'La mascella, il profilo, il copricapo', alt: 'Ritratto di un gallo con una grande cresta rossa', line: 'Si prende il merito del sorgere del sole, ogni giorno, a gran voce.' },
  { id: 'angry-baby', v: 'duce', file: 'Angry Baby Vigelands Park Oslo 2011.JPG', name: 'Sinnataggen, il bimbo arrabbiato di Oslo', alt: 'Statua in bronzo di un bimbo furioso con i pugni chiusi', line: 'Pelato, furioso, pugni chiusi, e ha già la sua statua.' },
  { id: 'pilot-dog', v: 'duce', file: 'Dog Dressed as Air Force Pilot (8126558830).jpg', name: 'Il comandante dell’aviazione', alt: 'Un cane vestito da pilota militare', line: 'Si è promosso da solo martedì. Le medaglie sono biscotti.' },

  // Looks like a Duce, is duci
  { id: 'chaplin', v: 'duci', file: 'Great Dictator Charlie Chaplin.jpg', name: 'Chaplin, Il grande dittatore', alt: 'Scena in bianco e nero: un uomo con i baffetti seduto a tavola', line: 'Baffi giusti, uomo sbagliato. Questo è il barbiere, e vuole solo cenare.' },
  { id: 'hynkel', v: 'duci', file: 'Dictator charlie5.jpg', name: 'Ancora Chaplin', alt: 'Foto in bianco e nero di Charlie Chaplin ne Il grande dittatore', line: 'Ha fatto un film intero per ridicolizzare un dittatore. Quella fronte si merita un bacio.' },
  { id: 'pug', v: 'duci', file: 'Pug wearing a hat.JPG', name: 'Un carlino col cappello', alt: 'Un carlino su una poltrona con un berretto di lana con le orecchie tonde', line: 'Il cipiglio di un colonnello, il cappello di un orsetto. Nessuna mira espansionistica oltre la poltrona.' },

  { id: 'donkey', v: 'duci', file: 'Donkey-Foal.jpg', name: 'Un asinello', alt: 'Un puledro d’asino che dorme', line: 'Dorme sul lavoro, non ha opinioni, ha orecchie enormi. Vota asinello.' },

  // Pure Duce
  { id: 'portrait', v: 'duce', file: 'Mussolini mezzobusto.jpg', name: 'Lui in persona', alt: 'Ritratto in bianco e nero di Benito Mussolini in uniforme a braccia conserte', line: 'L’originale. Se hai detto duci, dobbiamo parlare.' },
  { id: 'swimmer', v: 'duce', file: 'Benito Mussolini as swimmer (1928).jpg', name: 'Mussolini al mare, 1928', alt: 'Benito Mussolini in costume da bagno', line: 'Decenni prima che Putin si togliesse la maglietta, c’era questo. L’originale, e nessuno l’aveva chiesto.' },
  { id: 'wheat', v: 'duce', file: 'Benito Mussolini threshing wheat 01.jpg', name: 'Mussolini trebbia il grano', alt: 'Benito Mussolini che trebbia il grano', line: 'Uno trebbia per le telecamere, tutti gli altri trebbiano per il resto dell’estate.' },
  { id: 'braschi', v: 'duce', file: 'Palazzo Braschi Fascist Poster, 1934.png', name: 'Palazzo Braschi, Roma, 1934', alt: 'Un palazzo coperto da un faccione gigante e dalla parola SI ripetuta molte volte', line: 'Un faccione e più di cento “sì”. La votazione era di una sottigliezza unica.' },

  // Always last. "Duci" is also the Italian plural of "duce".
  { id: 'plural', v: 'duci', finale: true, file: 'Historical dictators.jpg', name: 'Domanda trabocchetto', alt: 'Sei ritratti di dittatori del Novecento', line: 'Un duce, due duci. Vince la grammatica italiana, e qui di carino non c’è nessuno.' }
];
