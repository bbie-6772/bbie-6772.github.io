import { albums, picks, sections } from './albums.mjs';
import { cover } from './covers.mjs';
import { stories } from './stories.mjs';
import { mountReader } from './reader.mjs';

const shop = document.querySelector('#shop');
const page = document.querySelector('#album');
const $ = selector => shop.querySelector(selector);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 1020px)');
const number = i => String(i + 1).padStart(2, '0');
const homeTitle = document.title;
const find = id => albums.find(a => a.id === id);
const shelves = [
  { name: '대표 사례', list: picks.map(([id]) => find(id)) },
  ...sections.map((name, s) => ({ name, list: albums.filter(a => a.s === s) })),
];

let tier = 0, turn;
const current = () => shelves[tier].list[shelves[tier].pos];
const caseButton = $('#case');
const room = $('#room');
const memos = $('#memos');
const nav = $('nav');

$('#count').textContent = `앨범 ${albums.length}장　·　이야기 ${Object.values(stories).flat().length}편`;
nav.innerHTML = shelves.map(({ name, list }, t) => `
  <section>
    <h2><button aria-controls="tier-${t}">${name}<small>${list.length}</small></button></h2>
    <ul id="tier-${t}">${list.map((a, k) => `<li><button>${a.title}<small>${t ? a.about : picks[k][1]}</small></button></li>`).join('')}</ul>
  </section>`).join('');

// 옆 재킷은 목차와 같은 앨범을 고른다. 키보드와 화면 낭독기에는 목차만 노출한다.
$('#shelf').innerHTML = shelves.map(({list}, t) => `
  <div class="tier" style="--t:${t}">${list.map(a => `<div class="rec">${cover(a)}</div>`).join('')}</div>`).join('');
shelves.forEach((s, t) => {
  const section = nav.children[t];
  s.pos = 0;
  s.head = section.querySelector('h2 button');
  s.menu = section.querySelector('ul');
  s.items = [...s.menu.querySelectorAll('button')];
  s.jackets = [...$('#shelf').children[t].children];
  s.head.onclick = event => pick(event, () => select(t, s.pos));
  // 이미 고른 이름을 한 번 더 누르면 앨범을 연다.
  s.items.forEach((el, k) => el.onclick = () => k === s.pos ? openAlbum(el) : select(t, k));
  s.jackets.forEach((el, k) => el.onclick = () => select(t, k));
});

function arrange() {
  $('#shelf').style.setProperty('--tier', tier);
  for (const [t, s] of shelves.entries()) {
    s.head.setAttribute('aria-expanded', String(t === tier));
    s.menu.hidden = t !== tier;
    s.jackets.forEach((el, k) => {
      let distance = k - s.pos;
      if (Math.abs(distance) > s.list.length / 2) distance -= Math.sign(distance) * s.list.length;
      const side = Math.sign(distance);
      el.style.setProperty('--offset', side * (.77 + .18 * Math.abs(distance)) + (side > 0 ? .06 : 0));
      el.style.setProperty('--turn', `${side * -70}deg`);
      el.style.setProperty('--dim', Math.max(.32, .86 - .16 * Math.abs(distance)));
      el.style.zIndex = 20 - Math.abs(distance);
      el.classList.toggle('on', distance === 0);
      s.items[k].removeAttribute('aria-current');
      if (t === tier && !distance) s.items[k].setAttribute('aria-current', 'true');
    });
  }
  revealSelection();
}

// 한 축에서만 목차를 옮겨 작은 화면의 세로 읽기 위치를 보존한다.
function revealSelection() {
  const {items, menu, pos} = shelves[tier];
  const outer = compact.matches ? menu : nav;
  const item = items[pos].getBoundingClientRect();
  const box = outer.getBoundingClientRect();
  if (compact.matches) {
    if (item.left < box.left || item.right > box.right) outer.scrollLeft += item.left - box.left - 12;
  } else if (item.bottom > box.bottom || item.top < box.top) {
    outer.scrollTop += item.top - box.top - box.height / 2 + item.height / 2;
  }
}

function select(t, k, animate = true) {
  const previous = shelves[t].pos, count = shelves[t].list.length;
  const down = Math.sign(t - tier), across = Math.sign(k - previous);
  tier = t;
  shelves[t].pos = (k + count) % count;
  const a = current();
  arrange();
  if (shop.dataset.id === a.id && !down) return;
  shop.dataset.id = a.id;
  a.c.forEach((color, i) => shop.style.setProperty('--c' + i, color));
  $('.front').innerHTML = cover(a);
  $('.disc').innerHTML = `<span class="label"><span>${a.title}</span><small>SIDE A<br>33⅓ RPM</small></span>`;
  caseButton.setAttribute('aria-label', `${a.title} 앨범 열기`);
  const index = `${shelves[t].name}　${number(shelves[t].pos)} / ${count.toString().padStart(2, '0')}`;
  $('#plate span').textContent = a.feature ? `${index}　·　${a.title}` : index;
  $('#title').textContent = a.feature?.title || a.title;
  $('#plate p').textContent = a.feature?.summary || a.about;
  $('#caption').innerHTML = `<b>${a.role}</b><span>${a.when}</span>`;
  $('footer .skills').innerHTML = a.skills.map(s => `<li>${s}</li>`).join('');
  memos.innerHTML = stories[a.id].map(({name, title}, n) => `
    <button class="memo${a.feature?.track === n + 1 ? ' featured' : ''}" data-track="${n + 1}">
      <span><small>${number(n)}</small><b>${name}</b><i aria-hidden="true">↗</i></span>
      <span>${title}</span>
    </button>`).join('');
  memos.dataset.count = stories[a.id].length;
  if (!animate || calm.matches || shop.hidden) return;
  turn?.cancel();
  turn = caseButton.animate([
    { transform: down ? `translateY(${down * 105}%)` : `translateX(${across * 65}%) translateZ(-90px) rotateY(${-65 * across}deg)`, opacity: .1 },
    { opacity: 1, offset: .55 },
    {},
  ], { duration: 450, easing: 'cubic-bezier(.24,.78,.2,1)' });
  [...memos.children].forEach((el, i) => el.animate(
    [{ opacity: 0, translate: '16px 0' }, { opacity: 1, translate: '0 0' }],
    { duration: 220, delay: 55 + i * 32, fill: 'backwards' }
  ));
  $('#bbie').classList.remove('hop');
  void $('#bbie').offsetWidth;
  $('#bbie').classList.add('hop');
}

calm.addEventListener('change', () => {
  if (calm.matches) shop.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
});

const move = by => select(tier, shelves[tier].pos + by);
const climb = by => {
  const t = (tier + by + shelves.length) % shelves.length;
  select(t, shelves[t].pos);
};
// 마우스로 고른 뒤 Enter를 누르면 화면의 안내대로 앨범이 열리게 초점을 재킷에 둔다.
function pick(event, action) {
  action();
  if (event.detail) caseButton.focus({ preventScroll: true });
}
$('#prev').onclick = event => pick(event, () => move(-1));
$('#next').onclick = event => pick(event, () => move(1));
$('#bbie').onanimationend = () => $('#bbie').classList.remove('hop');

let leave, opener;
function openAlbum(button) {
  opener = button;
  const track = opener.dataset.track;
  location.hash = current().id + (track ? '/' + track : '');
}
caseButton.onclick = $('#open').onclick = event => openAlbum(event.currentTarget);
memos.addEventListener('click', event => {
  const button = event.target.closest('.memo');
  if (button) openAlbum(button);
});

function back() {
  if (opener) history.back();
  else {
    history.replaceState(null, '', location.pathname + location.search);
    route();
  }
}

function route() {
  leave?.();
  leave = undefined;
  const [id, track] = location.hash.slice(1).split('/');
  const a = find(id);
  const returning = !page.hidden;
  shop.hidden = !!a;
  page.hidden = !a;
  if (!a) {
    document.title = homeTitle;
    page.replaceChildren();
    revealSelection();
    if (returning) {
      const target = opener?.isConnected ? opener : caseButton;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    }
    return;
  }
  if (a !== current()) select(a.s + 1, shelves[a.s + 1].list.indexOf(a), false);
  const list = shelves[tier].list;
  const nextAlbum = list[(shelves[tier].pos + 1) % list.length];
  const direct = Number.isInteger(+track) && +track >= 1 && +track <= stories[id].length;
  a.c.forEach((color, i) => page.style.setProperty('--c' + i, color));
  document.title = `${a.title} | 삐에 레코드`;
  page.focus({ preventScroll: true });
  scrollTo(0, 0);
  leave = mountReader(page, {
    album: a, number: albums.indexOf(a) + 1, cover: cover(a), next: nextAlbum,
    track: direct ? +track : 1, direct,
    onNext() {
      move(1);
      location.replace('#' + nextAlbum.id);
    },
    onBack: back,
  });
}

addEventListener('hashchange', route);
addEventListener('resize', () => { if (!shop.hidden) revealSelection(); });
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (shop.hidden) {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) back();
    return;
  }
  if (e.key === 'Enter' && e.target === document.body) return caseButton.click();
  const action = { ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowUp: () => climb(-1), ArrowDown: () => climb(1) }[e.key];
  if (!action) return;
  e.preventDefault();
  const fromNav = nav.contains(e.target), fromMemo = memos.contains(e.target);
  action();
  if (fromNav) shelves[tier].items[shelves[tier].pos].focus({preventScroll: true});
  if (fromMemo) caseButton.focus({preventScroll: true});
});

let drag, suppressClick = false, lastWheel = -Infinity;
room.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  suppressClick = false;
  if (e.target.closest('.arrow')) return;
  drag = { x: e.clientX, y: e.clientY };
});
addEventListener('pointercancel', () => { drag = null; });
addEventListener('pointerup', e => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 46) return;
  suppressClick = true;
  if (Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  else if (!compact.matches) climb(dy < 0 ? 1 : -1);
});
room.addEventListener('click', e => {
  if (suppressClick && e.detail) { e.stopPropagation(); suppressClick = false; }
}, true);
room.addEventListener('wheel', e => {
  if (e.ctrlKey || compact.matches || shop.offsetHeight > innerHeight) return;
  e.preventDefault();
  // 트랙패드 관성까지 한 번의 동작으로 보고 한 칸만 옮긴다.
  const sameGesture = e.timeStamp - lastWheel < 180;
  lastWheel = e.timeStamp;
  if (sameGesture || Math.max(Math.abs(e.deltaY), Math.abs(e.deltaX)) < (e.deltaMode ? 1 : 8)) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) move(Math.sign(e.deltaX));
  else climb(Math.sign(e.deltaY));
}, { passive: false });
caseButton.addEventListener('pointermove', e => {
  if (calm.matches || e.pointerType !== 'mouse') return;
  const rect = caseButton.getBoundingClientRect();
  caseButton.style.setProperty('--tiltX', `${6 * ((e.clientY - rect.top) / rect.height - .5)}deg`);
  caseButton.style.setProperty('--tiltY', `${8 * ((e.clientX - rect.left) / rect.width - .5)}deg`);
});
caseButton.addEventListener('pointerleave', () => {
  caseButton.style.removeProperty('--tiltX');
  caseButton.style.removeProperty('--tiltY');
});

select(0, 0, false);
route();
