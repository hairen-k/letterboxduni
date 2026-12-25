// The deck. To add a card: `file` is the exact file name on Wikimedia Commons,
// `v` is Nonna's verdict: 'duce' or 'duci'. `pos` optionally shifts the crop.
const CARDS = [
  // Famous faces and famous confusion
  { id: 'putin-puppy', v: 'duce', file: 'Vladimir Putin and Gurbanguly Berdimuhamedow (2017-10-11) 05.jpg', name: 'Putin receives a puppy', alt: 'Vladimir Putin and Gurbanguly Berdimuhamedow with an Alabai puppy', line: 'A birthday present from the president of Turkmenistan. Count the ones in the photo who were freely elected: the puppy, by the litter.' },
  { id: 'putin-koni', v: 'duce', file: 'Vladimir Putin and Koni-1.jpg', name: 'Putin and Koni', alt: 'Vladimir Putin with a black Labrador', line: 'Koni once strolled into a meeting with Angela Merkel, who is afraid of dogs. The Labrador was only there for snacks.' },
  { id: 'umka', v: 'duci', file: 'Alexander Lukashenko with his dog Umka.jpg', name: 'Lukashenko and Umka', alt: 'Alexander Lukashenko with a small fluffy white dog', line: 'Belarus has one leader who is loved without conditions. He is white, fluffy and answers to Umka.' },
  { id: 'kim', v: 'duce', file: 'Kim Jong-un (2019-04-25) 01.jpg', name: 'Kim Jong Un', alt: 'Kim Jong Un in a dark suit', line: 'Nuclear codes, cheeks like a brioche col tuppo. Nonna is terrified, and still wants to feed him.' },
  { id: 'stalin', v: 'duce', file: 'Stalin 1902-1.jpg', name: 'Stalin, 1902', alt: 'Police photograph of a young bearded man with thick dark hair', line: 'A police photo with the hair of an indie singer. He could have released one album and stopped there.' },
  { id: 'baby-hitler', v: 'duce', file: 'Bundesarchiv Bild 183-1989-0322-506, Adolf Hitler, Kinderbild.jpg', name: 'Baby Adolf Hitler', alt: 'Old studio portrait of a baby in a white collar', line: 'Now you know why you should never tell a mother “he’ll go far”.' },
  { id: 'tito', v: 'duce', file: 'Marshal Tito during the Second World War in Yugoslavia, May 1944.jpg', name: 'Tito and his dog Tiger, 1944', alt: 'Marshal Tito in uniform with a dog in the foreground', line: 'Hiding from an entire army with a large dog named Tiger. Subtle.' },
  { id: 'nils', v: 'duci', file: 'Nils Olav inspects the Kings Guard of Norway after being bestowed with a knighthood at Edinburgh Zoo in Scotland.jpg', name: 'Sir Nils Olav', alt: 'A king penguin walking past a line of uniformed guards', line: 'A penguin, a knight, and an officer of the Norwegian King’s Guard. The only parade Nonna has ever enjoyed.' },
  { id: 'mango', v: 'duci', file: 'Maos-Mango.jpg', name: 'Mao’s mangoes', alt: 'Chinese Cultural Revolution image of mangoes', line: 'In 1968 Mao passed on a gift of mangoes to some workers, and people revered them like relics. Nonna has looked past the dictator and seen only the mango.' },
  { id: 'napoleon', v: 'duci', file: 'Napoleon cake 02.JPG', name: 'A Napoleon', alt: 'A slice of layered puff pastry and cream', line: 'Conquered most of Europe, collapses at the touch of a fork.' },
  { id: 'kitler', v: 'duce', file: 'Cat that looks like hitler in a sink.jpg', name: 'A Kitler, in its bunker', alt: 'A cat with a dark moustache-shaped patch sitting in a sink', line: 'The moustache is an accident. The plan to invade the kitchen is not.' },

  // Looks duci, is a Duce
  { id: 'balcony-cat', v: 'duce', file: 'Cat on balcony.jpg', name: 'The balcony address', alt: 'A cat on a balcony', line: 'He came out, looked down on the crowd and said nothing. The crowd was a pigeon. The pigeon wept.' },
  { id: 'malta-cat', v: 'duce', file: 'Citizen of Malta-1.jpg', name: 'The governor', alt: 'A cat on a balcony in Malta', line: 'Another balcony, another regime. Breakfast is now compulsory, and it is at five.' },
  { id: 'arm-cat', v: 'duce', file: 'Tonkinese with stretched paw.jpg', name: 'Just stretching', alt: 'A brown cat lying on a wooden deck with one front leg held straight out', line: '“My paw was numb,” said the cat’s lawyer.' },
  { id: 'arm-cat-2', v: 'duce', file: 'Orange Tabby Cat Reaching on Carpet.JPG', name: 'Reaching for something', alt: 'An orange cat on a carpet stretching out a front leg', line: 'He says he was reaching for a toy. There was no toy.' },
  { id: 'goose', v: 'duce', file: 'Canada goose hissing in JBWR (25191).jpg', name: 'A goose', alt: 'Close-up of a goose hissing with its beak open', line: 'No party, no programme, only rage. Controls the entire path and wants the pond.' },
  { id: 'goose-2', v: 'duce', file: 'Goose attack.jpg', name: 'Goose foreign policy', alt: 'A goose displaying aggressively', line: 'Negotiations have failed. There were no negotiations.' },
  { id: 'chihuahua', v: 'duce', file: 'Killer Chihuahua.jpg', name: 'The speech', alt: 'A snarling Chihuahua', line: 'Two kilos of dog, forty of ideology. History suggests watching the short ones who shout.' },
  { id: 'rooster', v: 'duce', file: 'Rooster portrait2.jpg', name: 'The jaw, the profile, the hat', alt: 'Portrait of a rooster with a large red comb', line: 'Takes personal credit for the sunrise, every day, very loudly.' },
  { id: 'angry-baby', v: 'duce', file: 'Angry Baby Vigelands Park Oslo 2011.JPG', name: 'Sinnataggen, the angry baby of Oslo', alt: 'Bronze statue of a furious toddler with clenched fists', line: 'Bald, furious, fists clenched, and already has a statue.' },
  { id: 'pilot-dog', v: 'duce', file: 'Dog Dressed as Air Force Pilot (8126558830).jpg', name: 'Commander of the air force', alt: 'A dog dressed as an air force pilot', line: 'Promoted himself on Tuesday. The medals are biscuits.' },

  // Looks like a Duce, is duci
  { id: 'chaplin', v: 'duci', file: 'Great Dictator Charlie Chaplin.jpg', name: 'Chaplin, The Great Dictator', alt: 'Black and white film still of a man with a small moustache at a dinner table', line: 'Right moustache, wrong man. This is the barber, and he just wants his dinner.' },
  { id: 'hynkel', v: 'duci', file: 'Dictator charlie5.jpg', name: 'Chaplin again', alt: 'Black and white still of Charlie Chaplin in The Great Dictator', line: 'He made a whole film to make a dictator look ridiculous. Nonna saved him the last cannolo.' },
  { id: 'pug', v: 'duci', file: 'Pug wearing a hat.JPG', name: 'A pug in a hat', alt: 'A pug on an armchair wearing a knitted hat with round ears', line: 'The frown of a colonel, the hat of a small bear. No territorial ambitions beyond the armchair.' },

  // Pure duci
  { id: 'minne', v: 'duci', file: "Minnuzze di sant'aita.jpg", name: 'Minnuzze di Sant’Àita', alt: 'A tray of small domed cakes with white icing and a cherry on top', line: 'Sponge, ricotta, icing, cherry. Catania’s answer to every political question.' },
  { id: 'martorana', v: 'duci', file: 'Pasta reale.jpg', name: 'Frutta martorana', alt: 'Marzipan shaped and painted like fruit', line: 'It looks like fruit and it is pure sugar. The only propaganda Nonna approves of.' },
  { id: 'cassata', v: 'duci', file: 'CASSATA SICILIANA.jpg', name: 'Cassata', alt: 'A decorated Sicilian cassata cake', line: 'More decorations than a general, and it earned every one of them.' },
  { id: 'cannolo', v: 'duci', file: 'Cannolo Siciliano.jpg', name: 'A cannolo', alt: 'A Sicilian cannolo filled with ricotta', line: 'Stands to attention, but is soft inside.' },
  { id: 'granita', v: 'duci', file: 'Granita brioche.JPG', name: 'Granita and brioche', alt: 'A glass of granita with a brioche', line: 'Breakfast. Anyone who bans this will be overthrown by ten o’clock.' },
  { id: 'donkey', v: 'duci', file: 'Donkey-Foal.jpg', name: 'A baby donkey', alt: 'A donkey foal lying asleep', line: 'Asleep at work, no opinions, enormous ears. Vote donkey.' },

  // Pure Duce
  { id: 'swimmer', v: 'duce', file: 'Benito Mussolini as swimmer (1928).jpg', name: 'Mussolini goes swimming, 1928', alt: 'Benito Mussolini in swimwear', line: 'Decades before Putin took his shirt off, there was this. The original, and still nobody asked.' },
  { id: 'wheat', v: 'duce', file: 'Benito Mussolini threshing wheat 01.jpg', name: 'Mussolini threshes wheat', alt: 'Benito Mussolini threshing wheat', line: 'One man does the threshing for the cameras; everyone else does it for the rest of the summer.' },
  { id: 'braschi', v: 'duce', file: 'Palazzo Braschi Fascist Poster, 1934.png', name: 'Palazzo Braschi, Rome, 1934', alt: 'Building covered by a giant face and the word SI repeated many times', line: 'A giant face and the word “sì” over a hundred times. The ballot was about as subtle.' },

  // Always last. "Duci" is also the Italian plural of "duce".
  { id: 'plural', v: 'duci', finale: true, file: 'Historical dictators.jpg', name: 'A trick question', alt: 'Six portraits of twentieth-century dictators', line: 'One duce, two duci. Italian grammar wins, and nobody here is sweet.' }
];
