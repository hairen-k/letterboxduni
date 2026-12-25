{
const ROUND = 12;
const $ = id => document.getElementById(id);
const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));

// A saved copy if there is one, then a 960px copy from Commons, then the original
// (Commons has no 960px copy of smaller photos).
function sources(c) {
  const local = PHOTOS[c.id] ? [PHOTOS[c.id].img] : [];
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
const page = c => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(c.file.replaceAll(' ', '_'));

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
  }
  $('pic').alt = c.alt;
  $('pic').style.objectPosition = c.pos || '';
  $('game').className = pick ? c.v : '';
  $('slot').className = pick && c.v === 'duci' ? 'i' : '';
  $('slot').textContent = !pick ? '' : c.v === 'duci' ? 'ı' : 'e';
  $('spoken').textContent = pick ? c.v : 'Duce o duci?';
  $('choices').hidden = !!pick;
  $('verdict').hidden = !pick;
  if (pick) {
    $('name').textContent = c.name;
    $('line').textContent = c.line;
    $('result').textContent = pick === c.v ? 'Indovinato!' : `Hai detto ${pick}. È ${c.v}.`;
    $('next').textContent = s.i + 1 === s.deck.length ? 'Guarda il risultato' : 'Prossima foto';
  }
  const n = byId[s.deck[s.i + 1]];
  if (n) load(new Image(), n);
}

function answer(a) {
  if (s.i >= s.deck.length || s.picks[s.i]) return;
  s.picks[s.i] = a;
  render();
  $('next').focus({ preventScroll: true });
}

function next() {
  if (!s.picks[s.i]) return;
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
  li.append(a, p ? `, ${p.by}, ${p.lic}` : '');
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
