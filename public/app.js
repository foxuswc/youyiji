const fish = [
  {
    id: 'coral', name: '神仙鱼', latin: 'Pterophyllum scalare', number: '01',
    image: '/art/coral.webp', habitat: '南美洲亚马孙流域的淡水水域',
    description: '高高的背鳍与臀鳍舒展开来，游动时像一片缓缓展开的帆。画页以珊瑚粉勾勒它的柔和轮廓。',
    note: '侧扁的身体适合在水草和树根之间穿行。', keywords: '珊瑚粉 淡水 长鳍'
  },
  {
    id: 'butter', name: '金蝴蝶鱼', latin: 'Chaetodon semilarvatus', number: '02',
    image: '/art/butter.webp', habitat: '红海的珊瑚礁水域',
    description: '明亮的金黄色身体搭配眼部蓝色斑纹，像把一小片阳光带进了珊瑚礁。',
    note: '常成对活动，身体侧扁，适合在礁区附近游动。', keywords: '奶油黄 金色 海水 珊瑚礁'
  },
  {
    id: 'lagoon', name: '蓝纹神仙鱼', latin: 'Pomacanthus annularis', number: '03',
    image: '/art/lagoon.webp', habitat: '印度洋与西太平洋的礁石水域',
    description: '蓝色弧线穿过深浅变化的体色。插画以湖蓝和淡金的笔触，捕捉它在水中的流动感。',
    note: '成鱼身体两侧有弯曲的蓝色线纹，幼鱼的花纹与成鱼不同。', keywords: '湖蓝 海水 蓝色 线纹'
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
    info.append(number, name, latin);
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
  $('motion').title = paused ? '播放水面动效' : '暂停水面动效';
  $('motion').setAttribute('aria-label', $('motion').title);
});
$('search').addEventListener('input', renderAtlas);
window.addEventListener('hashchange', navigate);
renderCards('featured', fish, '');
renderAtlas();
renderCollection();
updateCount();
navigate();
