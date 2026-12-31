const fish = [
  {
    id: 'coral', name: '神仙鱼', latin: 'Pterophyllum scalare', number: '01',
    image: '/art/swim-coral.webp', habitat: '南美洲亚马孙流域的淡水水域',
    description: '高高的背鳍与臀鳍舒展开来，游动时像一片缓缓展开的帆。画页以珊瑚粉勾勒它的柔和轮廓。',
    note: '侧扁的身体适合在水草和树根之间穿行。', keywords: '珊瑚粉 淡水 长鳍'
  },
  {
    id: 'butter', name: '金蝴蝶鱼', latin: 'Chaetodon semilarvatus', number: '02',
    image: '/art/swim-butter.webp', habitat: '红海的珊瑚礁水域',
    description: '明亮的金黄色身体搭配眼部蓝色斑纹，像把一小片阳光带进了珊瑚礁。',
    note: '常成对活动，身体侧扁，适合在礁区附近游动。', keywords: '奶油黄 金色 海水 珊瑚礁'
  },
  {
    id: 'lagoon', name: '蓝纹神仙鱼', latin: 'Pomacanthus annularis', number: '03',
    image: '/art/swim-lagoon.webp', habitat: '印度洋与西太平洋的礁石水域',
    description: '蓝色弧线穿过深浅变化的体色。插画以湖蓝和淡金的笔触，捕捉它在水中的流动感。',
    note: '成鱼身体两侧有弯曲的蓝色线纹，幼鱼的花纹与成鱼不同。', keywords: '湖蓝 海水 蓝色 线纹'
  },
  {
    id: 'plum', name: '绯紫斗鱼', latin: 'Betta splendens', number: '04',
    image: '/art/swim-plum.webp', habitat: '东南亚的浅水湿地与水草密集的水域',
    description: '绯红与灰紫的长鳍层层舒展，游动时像柔软的绸带。',
    note: '斗鱼拥有辅助呼吸的迷鳃器官，可以到水面呼吸空气。', keywords: '紫红 长鳍 淡水 斗鱼'
  },
  {
    id: 'gold', name: '黄纹蝶鱼', latin: 'Chaetodon auriga', number: '05',
    image: '/art/swim-gold.webp', habitat: '印度洋与太平洋的浅海珊瑚礁',
    description: '暖金色的身体上点缀蓝色弧纹，圆润的轮廓在水中轻轻摇摆。',
    note: '成鱼背鳍后部常有一根延长的丝状鳍条。', keywords: '金黄 蓝纹 海水 珊瑚礁'
  },
  {
    id: 'teal', name: '蓝绿虾虎鱼', latin: 'Elacatinus oceanops', number: '06',
    image: '/art/swim-teal.webp', habitat: '加勒比海的珊瑚礁',
    description: '蓝绿色的细长身影掠过水面，浅金色笔触勾出轻盈的鱼鳍。',
    note: '这类清洁虾虎鱼会为其他鱼类清理体表寄生物。', keywords: '湖蓝 青绿 海水 虾虎鱼'
  }
];
const $ = id => document.getElementById(id);
let favorites = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('youyiji-favorites') || '[]');
  if (Array.isArray(saved)) favorites = new Set(saved.filter(id => fish.some(f => f.id === id)));
} catch {}
let selected = null;
function updateCount() {
  $('count').textContent = favorites.size ? String(favorites.size) : '';
}
function renderCards(target, items, emptyText) {
  const container = $(target);
  container.replaceChildren();
  if (!items.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = emptyText;
    container.append(p);
    return;
  }
  for (const f of items) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.fish = f.id;
    const picture = document.createElement('div');
    picture.className = 'card-image';
    const img = document.createElement('img');
    img.src = f.image;
    img.alt = '';
    picture.append(img);
    const info = document.createElement('div');
    info.className = 'card-info';
    const number = document.createElement('p');
    number.className = 'eyebrow';
    number.textContent = 'PLATE / ' + f.number;
    const name = document.createElement('h3');
    name.textContent = f.name;
    const latin = document.createElement('p');
    latin.className = 'latin';
    latin.textContent = f.latin;
    const description = document.createElement('p');
    description.className = 'card-description';
    description.textContent = f.note;
    const habitat = document.createElement('span');
    habitat.className = 'card-habitat';
    habitat.textContent = f.habitat + ' · 查看画页 →';
    info.append(number, name, latin, description, habitat);
    card.append(picture, info);
    container.append(card);
  }
}
function renderAtlas() {
  const query = $('search').value.trim().toLowerCase();
  renderCards('atlas-cards', fish.filter(f => [f.name, f.latin, f.keywords].join(' ').toLowerCase().includes(query)), '没有找到符合条件的鱼，试试其他关键词。');
}
function renderCollection() {
  renderCards('collection-cards', fish.filter(f => favorites.has(f.id)), '收藏册还空着。打开一张鱼类画页，就可以把喜欢的鱼收进来。');
}
function openFish(id) {
  const f = fish.find(item => item.id === id);
  if (!f) return;
  selected = id;
  $('detail-number').textContent = 'PLATE / ' + f.number;
  $('detail-image').src = f.image;
  $('detail-image').alt = f.name + '手绘插画';
  $('detail-name').textContent = f.name;
  $('detail-latin').textContent = f.latin;
  $('detail-description').textContent = f.description;
  $('detail-habitat').textContent = f.habitat;
  $('detail-note').textContent = f.note;
  updateFavorite();
  $('detail').showModal();
}
function updateFavorite() {
  const saved = favorites.has(selected);
  $('favorite').textContent = saved ? '移出收藏' : '收入收藏';
  $('favorite').setAttribute('aria-pressed', String(saved));
}
$('favorite').addEventListener('click', () => {
  if (!selected) return;
  if (favorites.has(selected)) favorites.delete(selected); else favorites.add(selected);
  try { localStorage.setItem('youyiji-favorites', JSON.stringify([...favorites])); } catch {}
  updateFavorite();
  updateCount();
  renderCollection();
});
$('close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('click', event => {
  if (event.target === $('detail')) $('detail').close();
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-fish]');
  if (button) openFish(button.dataset.fish);
});
function navigate() {
  const requested = location.hash.slice(1);
  const page = ['water', 'atlas', 'collection'].includes(requested) ? requested : 'water';
  document.querySelectorAll('.page').forEach(el => { el.hidden = el.id !== page; });
  document.querySelectorAll('nav [data-page]').forEach(el => {
    if (el.dataset.page === page) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  if (page === 'collection') renderCollection();
  window.scrollTo(0, 0);
}
let paused = false;
$('motion').addEventListener('click', () => {
  paused = !paused;
  document.body.classList.toggle('motion-off', paused);
  $('motion').textContent = paused ? '▷' : 'Ⅱ';
  $('motion').title = paused ? '继续游动' : '暂停游动';
  $('motion').setAttribute('aria-label', $('motion').title);
});
$('search').addEventListener('input', renderAtlas);
window.addEventListener('hashchange', navigate);

renderAtlas();
renderCollection();
updateCount();
navigate();

// Each fish follows its own slow path. Hover and keyboard focus freeze its clock.
const stage = $('water-stage');
const swimmerLayer = $('swimmers');
const swimmers = fish.map((f, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swimmer';
  button.dataset.fish = f.id;
  button.setAttribute('aria-label', '查看' + f.name + '图鉴');
  const img = document.createElement('img');
  img.src = f.image;
  img.alt = '';
  img.draggable = false;
  button.append(img);
  swimmerLayer.append(button);
  const state = { button, img, time: [1.2, 3.4, 5.3, 4.2, 0.6, 2.5][index], held: false, focused: false,
    lane: [0.38, 0.60, 0.82][index % 3], side: Math.floor(index / 3),
    speed: [0.24, 0.29, 0.21, 0.26, 0.23, 0.27][index] };
  const prepareHitMap = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = Math.max(1, Math.round(256 * img.naturalHeight / img.naturalWidth));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || !img.naturalWidth) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    state.alpha = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    state.mapHeight = canvas.height;
  };
  img.addEventListener('load', prepareHitMap);
  if (img.complete && img.naturalWidth) prepareHitMap();
  button.addEventListener('focus', () => { state.focused = button.matches(':focus-visible'); });
  button.addEventListener('blur', () => { state.focused = false; });
  return state;
});
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (reducedMotion.matches) $('motion').click();
reducedMotion.addEventListener('change', e => {
  if (e.matches && !paused) $('motion').click();
});
let pointer = null;
function hitFish(point) {
  if (!point) return null;
  for (let i = swimmers.length - 1; i >= 0; i--) {
    const s = swimmers[i], r = s.rect;
    if (!r || !s.alpha) continue;
    let u = (point.x - r.x) / r.w;
    const v = (point.y - r.y) / r.h;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    if (s.direction < 0) u = 1 - u;
    const px = Math.min(255, Math.floor(u * 256));
    const py = Math.min(s.mapHeight - 1, Math.floor(v * s.mapHeight));
    if (s.alpha[(py * 256 + px) * 4 + 3] > 35) return s;
  }
  return null;
}
function stagePoint(e) {
  const r = stage.getBoundingClientRect();
  return { x: e.clientX - r.left - stage.clientLeft, y: e.clientY - r.top - stage.clientTop };
}
stage.addEventListener('pointermove', e => {
  if (e.pointerType !== 'touch') pointer = stagePoint(e);
});
stage.addEventListener('pointerleave', () => { pointer = null; });
stage.addEventListener('click', e => {
  if (e.detail === 0) return;
  const hit = hitFish(stagePoint(e));
  if (hit) openFish(hit.button.dataset.fish);
});
let lastFrame = 0;
function swimFrame(now) {
  const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
  lastFrame = now;
  if (!stage.closest('[hidden]')) {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const dialogOpen = $('detail').open;
    const hovered = hitFish(pointer);
    stage.classList.toggle('over-fish', Boolean(hovered));
    swimmers.forEach((s, index) => {
      s.held = s === hovered;
      s.button.classList.toggle('is-hovered', s.held);
      if (!paused && !s.held && !s.focused && !dialogOpen) s.time += dt * s.speed;
      const fw = s.button.offsetWidth;
      const fh = s.button.offsetHeight;
      const margin = w * 0.035;
      const travel = Math.max(0, w / 2 - fw - margin * 2);
      const x = s.side * w / 2 + margin + travel * (0.5 + 0.5 * Math.sin(s.time));
      const y = Math.max(h * 0.23, Math.min(h - fh - 35,
        h * (s.lane + 0.026 * Math.sin(s.time * 2 + index)) - fh / 2));
      s.button.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
      const direction = Math.cos(s.time) >= 0 ? 1 : -1;
      s.direction = direction;
      s.rect = { x, y, w: fw, h: fh };
      const flex = 0.995 + 0.005 * Math.sin(s.time * 4 + index);
      s.img.style.transform = 'scale(' + direction + ',' + flex.toFixed(4) + ')';
    });
  }
  requestAnimationFrame(swimFrame);
}
requestAnimationFrame(swimFrame);
