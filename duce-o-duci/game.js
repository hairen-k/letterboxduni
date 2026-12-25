{
const ROUND = 12;
const $ = id => document.getElementById(id);
const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

// A saved copy if there is one, then a 960px copy from Commons, then the original
// (Commons has no 960px copy of smaller photos).
function sources(c) {
  const local = PHOTOS[c.id] ? [PHOTOS[c.id].img] : [];
  if (c.src) return local; // not on Commons: the saved copy is the only one
  const base = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(c.file.replaceAll(' ', '_'));
  return [...local, base + '?width=960', base];
}
function load(img, c, failed) {
  const list = sources(c);
  img.onerror = () => {
    if (list.length) img.src = list.shift();
    else { img.onerror = null; img.removeAttribute('src'); failed?.(); }
  };
  img.src = list.shift();
}
const page = c => c.src || 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c.file.replaceAll(' ', '_'));

// One phrase per photo, in order, so a redraw never changes it.
const RIGHT = [
  'Occhio di lince!', 'Plebiscito: cento per cento di sì!', 'Fiuto da pasticciere… di guance!',
  'Applausi scroscianti dal balcone.', 'Promosso generale sul campo.', 'Chapeau! Anzi, coppola!',
  'Preciso come un gatto sul bordo del tavolo.', 'Il popolo ti acclama.', 'Ci hai visto lungo, lunghissimo.'
];
const WRONG = [
  'Cantonata monumentale!', 'Pomodori in arrivo.', 'Hai preso fischi per fiaschi.',
  'L’oca ti giudica in silenzio.', 'Degradato sul campo.', 'Ritenta, sarai più fortunato.',
  'La folla rumoreggia sotto il balcone.', 'Mizzica, che svista!', 'Il tuo fiuto è in ferie.'
];

// Fireworks for a right answer, thrown tomatoes for a wrong one.
function effect(ok) {
  clearEffect();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.id = 'fx';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const add = (cls, x, y) => {
    const el = document.createElement('i');
    el.className = cls;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    layer.append(el);
    return el;
  };
  if (ok) {
    const colours = ['#ffd338', '#2456d6', '#12915a', '#d0103a', '#ff7a1a', '#fff'];
    for (let b = 0; b < 6; b++) {
      const x = rnd(.12, .88) * innerWidth, y = rnd(.12, .6) * innerHeight;
      const reach = rnd(90, 190), delay = b * 230;
      for (let i = 0; i < 30; i++) {
        const angle = i / 30 * 2 * Math.PI, r = reach * rnd(.65, 1);
        const dot = add('spark', x, y), dx = Math.cos(angle) * r, dy = Math.sin(angle) * r;
        dot.style.background = colours[(b + (i % 2)) % colours.length];
        dot.animate([
          { transform: 'translate(0,0) scale(1.4)', opacity: 1 },
          { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1, offset: .6 },
          { transform: `translate(${dx}px,${dy + 70}px) scale(.2)`, opacity: 0 }
        ], { duration: 1100, delay, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'both' });
      }
    }
  } else {
    const photo = document.querySelector('.photo').getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const x = photo.left + rnd(.08, .92) * photo.width, y = photo.top + rnd(.08, .85) * photo.height;
      const t = add('tomato', x, y), delay = i * 110, turn = rnd(-200, 200);
      t.animate([
        { transform: `translate(${innerWidth / 2 - x}px,${innerHeight - y + 80}px) rotate(0) scale(2.2)` },
        { transform: `translate(0,0) rotate(${turn}deg) scale(1)` }
      ], { duration: 320, delay, easing: 'ease-out', fill: 'both' });
      t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 60, delay: delay + 320, fill: 'forwards' });
      add('splat', x, y).animate([
        { opacity: 0, transform: 'scale(.3)' },
        { opacity: 1, transform: 'scale(1)', offset: .1 },
        { opacity: 1, transform: 'scale(1.05) translateY(6px)', offset: .7 },
        { opacity: 0, transform: 'scale(1.05) translateY(40px)' }
      ], { duration: 1600, delay: delay + 320, fill: 'both' });
    }
    document.querySelector('.panel').animate(
      [0, -14, 12, -9, 6, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 450 });
  }
  setTimeout(() => layer.remove(), 2900);
}
function clearEffect() { document.getElementById('fx')?.remove(); }

let shown;
let s = { deck: [], i: 0, picks: [] };

function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The finale card always closes the round.
function deal() {
  const last = CARDS.filter(c => c.finale);
  const rest = shuffle(CARDS.filter(c => !c.finale)).slice(0, ROUND - last.length);
  return [...rest, ...last].map(c => c.id);
}

function start() {
  s = { deck: deal(), i: 0, picks: [] };
  render();
}

function render() {
  const done = s.i >= s.deck.length;
  $('game').hidden = done;
  $('end').hidden = !done;
  if (done) return renderEnd();
  const c = byId[s.deck[s.i]], pick = s.picks[s.i];
  $('progress').innerHTML = s.deck.map((_, i) => `<i class="${i <= s.i ? 'on' : ''}"></i>`).join('');
  $('progress').setAttribute('aria-label', `Foto ${s.i + 1} di ${s.deck.length}`);
  if (shown !== c.id) {
    shown = c.id;
    $('missing').hidden = true;
    load($('pic'), c, () => { $('missing').hidden = false; });
    // Wide group shots are shown whole, over a blurred copy of themselves.
    $('backdrop').style.backgroundImage = c.fit && PHOTOS[c.id] ? `url("${PHOTOS[c.id].img}")` : '';
  }
  $('pic').alt = c.alt;
  $('pic').style.objectPosition = c.pos || '';
  $('pic').style.objectFit = c.fit || '';
  $('game').className = pick ? c.v : '';
  $('slot').className = pick && c.v === 'duci' ? 'i' : '';
  $('slot').textContent = !pick ? '' : c.v === 'duci' ? 'ı' : 'e';
  $('spoken').textContent = pick ? c.v : 'Duce o duci?';
  $('choices').hidden = !!pick;
  $('verdict').hidden = !pick;
  if (pick) {
    $('name').textContent = c.name;
    $('line').textContent = c.line;
    $('result').textContent = pick === c.v ? RIGHT[s.i % RIGHT.length] : `${WRONG[s.i % WRONG.length]} È ${c.v}.`;
    $('next').textContent = s.i + 1 === s.deck.length ? 'Guarda il risultato' : 'Prossima foto';
  }
  const n = byId[s.deck[s.i + 1]];
  if (n) load(new Image(), n);
}

function answer(a) {
  if (s.i >= s.deck.length || s.picks[s.i]) return;
  s.picks[s.i] = a;
  render();
  effect(a === byId[s.deck[s.i]].v);
  $('next').focus({ preventScroll: true });
}

function next() {
  if (!s.picks[s.i]) return;
  clearEffect();
  s.i++;
  render();
  scrollTo(0, 0);
  if (s.i >= s.deck.length) $('title').focus({ preventScroll: true });
}

function renderEnd() {
  const total = s.picks.length, duce = s.picks.filter(p => p === 'duce').length;
  const agree = s.picks.filter((p, i) => p === byId[s.deck[i]].v).length;
  const [title, blurb] =
    duce > total / 2 ? ['Vedi balconi ovunque', 'Per te ogni zampa alzata è un’adunata. Vai ad accarezzare qualcosa.'] :
    duce < total / 2 ? ['Abbracceresti chiunque', 'Basta un cucciolo nella foto e perdoni tutto. Attento alle elezioni.'] :
    ['Perfettamente a metà', 'Mezzo pugno di ferro, mezzo pizzicotto sulle guance. Equilibrio, ma un po’ preoccupante.'];
  $('title').textContent = title;
  $('blurb').textContent = `${blurb} Ne hai indovinate ${agree} su ${total}.`;
  $('recap').replaceChildren(...s.deck.map((id, i) => {
    const c = byId[id], li = document.createElement('li'), im = new Image(), b = document.createElement('b');
    load(im, c); im.alt = ''; im.style.objectPosition = c.pos || '';
    b.textContent = c.name;
    li.append(im, b, s.picks[i] === c.v ? `Giusto: ${c.v}` : `Tu: ${s.picks[i]}. Risposta: ${c.v}`);
    return li;
  }));
}

$('credits').replaceChildren(...CARDS.map(c => {
  const li = document.createElement('li'), a = document.createElement('a');
  a.href = page(c); a.textContent = c.file;
  const p = PHOTOS[c.id];
  li.append(a, p?.by ? `, ${p.by}, ${p.lic}` : '');
  return li;
}));

document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => answer(b.dataset.a)));
$('next').addEventListener('click', next);
$('again').addEventListener('click', () => { shown = null; start(); scrollTo(0, 0); });
addEventListener('keydown', e => {
  const a = { ArrowLeft: 'duce', ArrowRight: 'duci', e: 'duce', i: 'duci' }[e.key];
  if (a && !e.metaKey && !e.ctrlKey && !e.altKey && !$('game').hidden && !s.picks[s.i]) { e.preventDefault(); answer(a); }
});

// Keeps a game in progress when the hosted page is updated; unused elsewhere.
const hot = window.claude?.hot;
hot?.snapshot?.(() => s);
const boot = d => {
  if (d?.deck?.length && d.deck.every(id => byId[id])) { s = d; render(); } else start();
};
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
