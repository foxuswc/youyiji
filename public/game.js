export const species = [
  { id:'coral', name:'神仙鱼', latin:'Pterophyllum scalare', image:'/art/swim-coral.webp', habitat:'南美洲亚马孙流域', note:'侧扁的身体适合在水草和树根之间穿行。', price:20, value:34, grow:45, unlock:0, size:1.12 },
  { id:'butter', name:'金蝴蝶鱼', latin:'Chaetodon semilarvatus', image:'/art/swim-butter.webp', habitat:'红海珊瑚礁', note:'身体呈金黄色，眼部有醒目的蓝色斑纹。', price:28, value:48, grow:60, unlock:0, size:0.88 },
  { id:'lagoon', name:'蓝纹神仙鱼', latin:'Pomacanthus annularis', image:'/art/swim-lagoon.webp', habitat:'印度洋与西太平洋礁区', note:'成鱼身体两侧有弯曲的蓝色线纹。', price:42, value:74, grow:90, unlock:2, size:1.1 },
  { id:'plum', name:'绯紫斗鱼', latin:'Betta splendens', image:'/art/swim-plum.webp', habitat:'东南亚浅水湿地', note:'斗鱼拥有迷鳃器官，可以到水面呼吸空气。', price:55, value:95, grow:120, unlock:4, size:1.12 },
  { id:'gold', name:'黄纹蝶鱼', latin:'Chaetodon auriga', image:'/art/swim-gold.webp', habitat:'印度洋与太平洋浅海珊瑚礁', note:'成鱼背鳍后部常有延长的丝状鳍条。', price:75, value:130, grow:150, unlock:7, size:0.88 },
  { id:'teal', name:'蓝绿虾虎鱼', latin:'Elacatinus oceanops', image:'/art/swim-teal.webp', habitat:'加勒比海珊瑚礁', note:'清洁虾虎鱼会帮助其他鱼清理体表寄生物。', price:100, value:175, grow:180, unlock:10, size:1.1 }
];
export const capacities = [4, 6, 8, 12];
export const upgradeCosts = [100, 240, 500];
export const findSpecies = id => species.find(f => f.id === id);
export function makeFish(id, now, mature = false) {
  const f = findSpecies(id);
  if (!f) throw Error('Unknown species');
  return { uid: globalThis.crypto.randomUUID(), speciesId:id, readyAt:now + (mature ? 0 : f.grow * 1000), lastFed:0 };
}
export function newGame(now = Date.now()) {
  return { version:1, coins:80, sold:0, level:0, discovered:['coral','butter'], favorites:[],
    fish:[makeFish('coral', now, true), makeFish('butter', now)] };
}
export function remaining(f, now) { return Math.max(0, Math.ceil((f.readyAt - now) / 1000)); }
export function buyFish(game, id, now = Date.now()) {
  const f = findSpecies(id);
  if (!f || game.sold < f.unlock || game.coins < f.price || game.fish.length >= capacities[game.level]) return false;
  game.coins -= f.price;
  game.fish.push(makeFish(id, now));
  if (!game.discovered.includes(id)) game.discovered.push(id);
  return true;
}
export function feedFish(game, uid, now = Date.now()) {
  const f = game.fish.find(x => x.uid === uid);
  if (!f || f.readyAt <= now || (f.lastFed && now - f.lastFed < 10000)) return false;
  f.readyAt = Math.max(now, f.readyAt - 8000);
  f.lastFed = now;
  return true;
}
export function sellFish(game, uid, now = Date.now()) {
  const index = game.fish.findIndex(x => x.uid === uid);
  if (index < 0 || game.fish[index].readyAt > now) return false;
  const f = findSpecies(game.fish[index].speciesId);
  if (!f) return false;
  game.coins += f.value;
  game.sold++;
  game.fish.splice(index, 1);
  return true;
}
export function upgradeTank(game) {
  const cost = upgradeCosts[game.level];
  if (cost === undefined || game.coins < cost) return false;
  game.coins -= cost;
  game.level++;
  return true;
}
export function validGame(g) {
  return g && g.version === 1 && Number.isFinite(g.coins) && g.coins >= 0 &&
    Number.isInteger(g.sold) && g.sold >= 0 && Number.isInteger(g.level) && g.level >= 0 && g.level < capacities.length &&
    Array.isArray(g.fish) && g.fish.length <= capacities[g.level] &&
    g.fish.every(f => f && typeof f.uid === 'string' && findSpecies(f.speciesId) && Number.isFinite(f.readyAt) && Number.isFinite(f.lastFed)) &&
    Array.isArray(g.discovered) && g.discovered.every(id => findSpecies(id)) &&
    Array.isArray(g.favorites) && g.favorites.every(id => findSpecies(id));
}
