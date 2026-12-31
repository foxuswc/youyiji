import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, buyFish, feedFish, sellFish, upgradeTank, remaining, validGame, capacities } from '../public/game.js';

test('new aquarium starts playable and valid', () => {
  const game = newGame(100000);
  assert.equal(game.coins, 80);
  assert.equal(game.fish.length, 2);
  assert.equal(remaining(game.fish[0], 100000), 0);
  assert.equal(remaining(game.fish[1], 100000), 60);
  assert.ok(validGame(game));
});
test('selling requires maturity and preserves discovery', () => {
  const game = newGame(100000);
  assert.equal(sellFish(game, game.fish[1].uid, 100000), false);
  assert.equal(sellFish(game, game.fish[0].uid, 100000), true);
  assert.equal(game.coins, 114);
  assert.equal(game.sold, 1);
  assert.ok(game.discovered.includes('coral'));
  assert.ok(validGame(game));
});
test('purchase checks unlock, balance and capacity', () => {
  const game = newGame(100000);
  assert.equal(buyFish(game, 'lagoon', 100000), false);
  assert.equal(buyFish(game, 'coral', 100000), true);
  assert.equal(buyFish(game, 'butter', 100000), true);
  assert.equal(game.fish.length, capacities[0]);
  assert.equal(buyFish(game, 'coral', 100000), false);
  assert.equal(upgradeTank(game), false);
});
test('feeding reduces time with a cooldown', () => {
  const game = newGame(100000);
  const fish = game.fish[1];
  assert.equal(feedFish(game, fish.uid, 100000), true);
  assert.equal(remaining(fish, 100000), 52);
  assert.equal(feedFish(game, fish.uid, 105000), false);
  assert.equal(feedFish(game, fish.uid, 110000), true);
  assert.equal(remaining(fish, 200000), 0);
});
test('sales unlock new species and upgrades add capacity', () => {
  const game = newGame(100000);
  game.sold = 2;
  game.coins = 200;
  assert.equal(buyFish(game, 'lagoon', 100000), true);
  assert.ok(game.discovered.includes('lagoon'));
  assert.equal(upgradeTank(game), true);
  assert.equal(capacities[game.level], 6);
  assert.equal(game.coins, 58);
  assert.ok(validGame(game));
});
test('invalid saved data is rejected', () => {
  assert.ok(!validGame(null));
  assert.ok(!validGame({ version:1, coins:-1 }));
});
