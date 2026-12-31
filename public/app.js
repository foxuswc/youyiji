import { species, capacities, upgradeCosts, findSpecies, newGame, validGame, remaining, buyFish, feedFish, sellFish, upgradeTank, makeFish } from './game.js';

const $ = id => document.getElementById(id);
const key = 'youyiji-aquarium-v1';
let game;
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null');
  if (validGame(saved)) game = saved;
} catch {}
if (!game) {
  game = newGame();
  try {
    const old = JSON.parse(localStorage.getItem('youyiji-favorites') || '[]');
    if (Array.isArray(old)) game.favorites = old.filter(id => game.discovered.includes(id));
  } catch {}
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(game)); }
  catch { announce('浏览器无法保存进度，请检查存储权限。'); }
}
let noticeTimer;
function announce(message) {
  $('notice').textContent = message;
  $('notice').classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('notice').classList.remove('visible'), 2600);
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, className, action) {
  const b = el('button', className, text);
  b.type = 'button';
  b.addEventListener('click', action);
  return b;
}
function image(f, className = '') {
  const img = el('img', className);
  img.src = f.image;
  img.alt = '';
  img.draggable = false;
  return img;
}
function changed(message) {
  save();
  render();
  if (message) announce(message);
}
function statusText(instance, now = Date.now()) {
  const seconds = remaining(instance, now);
  return seconds ? '成长中 · ' + Math.floor(seconds / 60) + '分' + String(seconds % 60).padStart(2,'0') + '秒' : '已成熟 · 可出售';
}
function progress(instance, now = Date.now()) {
  const duration = findSpecies(instance.speciesId).grow * 1000;
  return Math.max(0, Math.min(1, 1 - (instance.readyAt - now) / duration));
}
let selected = null;
let confirmSale = false;
function openDetail(id, uid = null) {
  const f = findSpecies(id);
  if (!f) return;
  selected = { id, uid };
  confirmSale = false;
  $('detail-image').src = f.image;
  $('detail-image').alt = f.name + '手绘插画';
  $('detail-number').textContent = 'PLATE / ' + String(species.indexOf(f) + 1).padStart(2,'0');
  $('detail-name').textContent = f.name;
  $('detail-latin').textContent = f.latin;
  $('detail-note').textContent = f.note;
  $('detail-habitat').textContent = '栖息环境 · ' + f.habitat;
  updateDetail();
  if (!$('detail').open) $('detail').showModal();
}
function updateDetail() {
  if (!selected) return;
  const f = findSpecies(selected.id);
  const instance = game.fish.find(x => x.uid === selected.uid);
  $('growth').hidden = !instance;
  $('favorite').hidden = !game.discovered.includes(f.id);
  const favorite = game.favorites.includes(f.id);
  $('favorite').textContent = favorite ? '取消收藏' : '收藏图鉴';
  $('favorite').setAttribute('aria-pressed', String(favorite));
  const actions = $('detail-actions');
  const signature = instance ? [instance.uid, remaining(instance, Date.now()) === 0,
    instance.lastFed > 0 && Date.now() - instance.lastFed < 10000, confirmSale].join(':') : 'atlas';
  if (actions.dataset.signature !== signature) {
    actions.dataset.signature = signature;
    actions.replaceChildren();
    if (instance) {
      const ready = remaining(instance, Date.now()) === 0;
      const feed = button('喂食 −8秒', 'secondary', () => {
        if (feedFish(game, instance.uid)) changed('喂食成功，成长时间已缩短。');
        updateDetail();
      });
      feed.disabled = ready || (instance.lastFed > 0 && Date.now() - instance.lastFed < 10000);
      const sell = button(confirmSale ? '确认出售 · +' + f.value : '出售 · +' + f.value, 'primary', () => {
        if (!confirmSale) { confirmSale = true; updateDetail(); return; }
        if (sellFish(game, instance.uid)) {
          $('detail').close();
          selected = null;
          changed('已出售 ' + f.name + '，获得 ' + f.value + ' 金币。');
        }
      });
      sell.disabled = !ready;
      actions.append(feed, sell);
    }
  }
  if (instance) {
    $('progress-bar').style.width = (progress(instance) * 100).toFixed(1) + '%';
    $('growth-text').textContent = statusText(instance) + ' · 售价 ' + f.value + ' 金币';
  }
}
$('close').addEventListener('click', () => $('detail').close());
$('detail').addEventListener('close', () => { selected = null; confirmSale = false; });
$('detail').addEventListener('click', e => { if (e.target === $('detail')) $('detail').close(); });
$('favorite').addEventListener('click', () => {
  if (!selected || !game.discovered.includes(selected.id)) return;
  const id = selected.id;
  if (game.favorites.includes(id)) game.favorites = game.favorites.filter(x => x !== id);
  else game.favorites.push(id);
  changed();
  updateDetail();
});

const stage = $('water-stage');
let swimmers = [];
let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pointer = null;
const hitMaps = new Map();
function prepareMap(img, id) {
  if (hitMaps.has(id) || !img.naturalWidth) return;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = Math.max(1, Math.round(256 * img.naturalHeight / img.naturalWidth));
  const ctx = canvas.getContext('2d', { willReadFrequently:true });
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  hitMaps.set(id, { data:ctx.getImageData(0,0,canvas.width,canvas.height).data, height:canvas.height });
}
function renderSwimmers() {
  const previous = new Map(swimmers.map(s => [s.uid, s.time]));
  $('swimmers').replaceChildren();
  swimmers = game.fish.map((instance, index) => {
    const f = findSpecies(instance.speciesId);
    const b = button('', 'swimmer', () => openDetail(f.id, instance.uid));
    b.setAttribute('aria-label', '管理' + f.name);
    const img = image(f);
    img.addEventListener('load', () => prepareMap(img, f.id));
    b.append(img);
    $('swimmers').append(b);
    if (img.complete) prepareMap(img, f.id);
    return { uid:instance.uid, instance, f, b, img, time:previous.get(instance.uid) ?? (index * 1.73 + 0.7), held:false, focused:false };
  });
  $('tank-empty').hidden = game.fish.length > 0;
  swimmers.forEach(s => {
    s.b.addEventListener('focus', () => { s.focused = s.b.matches(':focus-visible'); });
    s.b.addEventListener('blur', () => { s.focused = false; });
  });
}
function renderStats() {
  $('coins').textContent = game.coins;
  $('capacity').textContent = game.fish.length + ' / ' + capacities[game.level];
  $('sold').textContent = game.sold + ' 条';
  $('discovered').textContent = game.discovered.length + ' / ' + species.length;
  const cost = upgradeCosts[game.level];
  $('upgrade').textContent = cost === undefined ? '鱼池已满级' : '扩建至 ' + capacities[game.level + 1] + ' 格 · ' + cost + ' 金币';
  $('upgrade').disabled = cost === undefined || game.coins < cost;
}
$('upgrade').addEventListener('click', () => {
  if (upgradeTank(game)) changed('鱼池扩建成功。');
});
function renderTankList() {
  const list = $('tank-list');
  list.replaceChildren();
  if (!game.fish.length) {
    list.append(el('p','muted','鱼池目前没有鱼。'));
    if (game.coins < 20) list.append(button('领取免费神仙鱼苗', 'primary', () => {
      if (game.fish.length || game.coins >= 20) return;
      game.fish.push(makeFish('coral', Date.now()));
      changed('已领取一条神仙鱼苗。');
    }));
    else {
      const link = el('a','primary','去鱼市购买');
      link.href = '#shop';
      list.append(link);
    }
  }
  for (const instance of game.fish) {
    const f = findSpecies(instance.speciesId);
    const b = button('', 'tank-row', () => openDetail(f.id, instance.uid));
    b.append(image(f), el('strong','',f.name));
    const status = el('span','tank-status');
    status.dataset.uid = instance.uid;
    status.textContent = statusText(instance);
    b.append(status, el('span','row-arrow','→'));
    list.append(b);
  }
}
function renderShop() {
  const list = $('shop-list');
  list.replaceChildren();
  for (const f of species) {
    const locked = game.sold < f.unlock;
    const card = el('article','fish-card' + (locked ? ' locked' : ''));
    const art = el('div','card-art');
    art.append(image(f));
    const body = el('div','card-body');
    body.append(el('p','eyebrow','SPECIES / ' + String(species.indexOf(f)+1).padStart(2,'0')),
      el('h2','',f.name), el('p','latin',f.latin));
    if (locked) body.append(el('p','muted','累计出售 ' + f.unlock + ' 条鱼解锁 · ' + game.sold + '/' + f.unlock));
    else body.append(el('p','muted','成长 ' + f.grow + ' 秒 · 成熟售价 ' + f.value + ' 金币'));
    let reason = locked ? '尚未解锁' : game.fish.length >= capacities[game.level] ? '鱼池已满' : game.coins < f.price ? '金币不足' : '';
    const buy = button(reason || '购买鱼苗 · ' + f.price + ' 金币', 'primary', () => {
      if (buyFish(game, f.id)) changed('已购买 ' + f.name + ' 鱼苗。');
    });
    buy.disabled = Boolean(reason);
    body.append(buy);
    card.append(art,body);
    list.append(card);
  }
}
function renderAtlas() {
  const list = $('atlas-list');
  list.replaceChildren();
  $('atlas-count').textContent = game.discovered.length + ' / ' + species.length;
  const query = $('search').value.trim().toLowerCase();
  const onlyFavorites = $('favorites-only').checked;
  for (const f of species) {
    const found = game.discovered.includes(f.id);
    if (onlyFavorites && !game.favorites.includes(f.id)) continue;
    if (query && (!found || !(f.name + ' ' + f.latin).toLowerCase().includes(query))) continue;
    const card = el('article','fish-card' + (found ? '' : ' locked'));
    const art = el('div','card-art');
    const body = el('div','card-body');
    if (found) {
      art.append(image(f));
      body.append(el('p','eyebrow','PLATE / ' + String(species.indexOf(f)+1).padStart(2,'0')),
        el('h2','',f.name), el('p','latin',f.latin), el('p','muted',f.note),
        button('查看图鉴 →','secondary',() => openDetail(f.id)));
    } else {
      art.append(el('span','unknown','?'));
      body.append(el('h2','','未发现的鱼'), el('p','muted','在鱼市首次购买后解锁。'));
    }
    card.append(art,body);
    list.append(card);
  }
  if (!list.children.length) list.append(el('p','muted','没有符合条件的图鉴。'));
}
$('search').addEventListener('input', renderAtlas);
$('favorites-only').addEventListener('change', renderAtlas);
function render() {
  renderStats();
  renderSwimmers();
  renderTankList();
  renderShop();
  renderAtlas();
}
function navigate() {
  const hash = location.hash.slice(1);
  const page = ['water','shop','atlas'].includes(hash) ? hash : 'water';
  document.querySelectorAll('.page').forEach(p => { p.hidden = p.id !== page; });
  document.querySelectorAll('nav [data-page]').forEach(a => {
    if (a.dataset.page === page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  pointer = null;
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', navigate);
function motionLabel() {
  $('motion').textContent = paused ? '▷ 继续游动' : 'Ⅱ 暂停游动';
  $('motion').setAttribute('aria-pressed', String(paused));
}
$('motion').addEventListener('click', () => { paused = !paused; motionLabel(); });
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
  if (e.matches) { paused = true; motionLabel(); }
});
function point(e) {
  const r = stage.getBoundingClientRect();
  return { x:e.clientX-r.left-stage.clientLeft, y:e.clientY-r.top-stage.clientTop };
}
function hit(p) {
  if (!p) return null;
  for (let i=swimmers.length-1; i>=0; i--) {
    const s=swimmers[i], r=s.rect, map=hitMaps.get(s.f.id);
    if (!r || !map) continue;
    let u=(p.x-r.x)/r.w;
    const v=(p.y-r.y)/r.h;
    if (u<0 || u>=1 || v<0 || v>=1) continue;
    if (s.dir < 0) u=1-u;
    const x=Math.min(255,Math.floor(u*256)), y=Math.min(map.height-1,Math.floor(v*map.height));
    if (map.data[(y*256+x)*4+3] > 35) return s;
  }
  return null;
}
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') pointer=point(e); });
stage.addEventListener('pointerleave', () => { pointer=null; });
stage.addEventListener('click', e => {
  if (!e.detail) return;
  const s=hit(point(e));
  if (s) openDetail(s.f.id,s.uid);
});
let last=0, lastTick=0;
function frame(now) {
  const dt=last ? Math.min((now-last)/1000,0.05) : 0;
  last=now;
  if (!$('water').hidden) {
    const w=stage.clientWidth, h=stage.clientHeight, cols=w>=760 ? 3 : 2;
    const rows=Math.max(1,Math.ceil(swimmers.length/cols));
    const cw=w/cols, ch=h/rows;
    const hovered=hit(pointer);
    stage.classList.toggle('over-fish',!!hovered);
    swimmers.forEach((s,i) => {
      s.held=s===hovered;
      if (!paused && !s.held && !s.focused && !$('detail').open) s.time+=dt*(0.35+(i%4)*0.035);
      const size=0.72+0.28*progress(s.instance,nowDate());
      const ratio=s.img.naturalWidth && s.img.naturalHeight ? s.img.naturalWidth/s.img.naturalHeight : 1.5;
      const fw=Math.min(240,cw*0.72,ch*0.72*ratio)*s.f.size*size;
      const fh=fw/ratio;
      const x=(i%cols+0.5)*cw-fw/2+Math.sin(s.time)*cw*0.075;
      const y=(Math.floor(i/cols)+0.5)*ch-fh/2+Math.cos(s.time*1.7)*ch*0.055;
      s.dir=Math.cos(s.time)>=0 ? 1 : -1;
      s.rect={x,y,w:fw,h:fh};
      s.b.style.width=fw+'px';
      s.b.style.transform='translate3d('+x+'px,'+y+'px,0)';
      s.img.style.transform='scale('+s.dir+','+(0.995+0.005*Math.sin(s.time*4)).toFixed(4)+')';
      s.b.classList.toggle('is-hovered',s.held);
    });
  }
  if (now-lastTick>500) {
    lastTick=now;
    document.querySelectorAll('.tank-status').forEach(node => {
      const f=game.fish.find(x => x.uid===node.dataset.uid);
      if (f) node.textContent=statusText(f);
    });
    if ($('detail').open) updateDetail();
  }
  requestAnimationFrame(frame);
}
const nowDate = () => Date.now();
save();
render();
navigate();
motionLabel();
requestAnimationFrame(frame);
