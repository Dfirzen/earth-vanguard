import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreToCoins } from '../js/progression/economy.js';
import { PlayerProfile } from '../js/progression/playerProfile.js';
import { Game } from '../js/game.js';

test('conversion floors points and rejects invalid/negative values', () => {
  for (const [points, coins] of [[0,0],[99,0],[100,1],[12999,129],[-1,0],[NaN,0],[Infinity,0]]) {
    assert.equal(scoreToCoins(points), coins);
  }
});

test('coins and receipt persist together, duplicate attempt cannot pay again', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k) };
  const p = new PlayerProfile(storage);
  assert.deepEqual(p.creditAttempt('one', 12500), {coins:125,duplicate:false,saved:true});
  const reload = new PlayerProfile(storage);
  assert.equal(reload.creditAttempt('one', 99999).coins, 0);
  assert.equal(reload.getData().currency, 125);
  assert.equal(reload.creditAttempt('two', 500).coins, 5);
  assert.equal(reload.getData().currency, 130);
  assert.equal(reload.getHighScore(), 0);
  assert.equal(reload.getGlobalUpgrades().primary, 0);
});

test('settlement credits only stage delta once and DEV never pays', () => {
  const original = globalThis.document;
  globalThis.document = {getElementById: () => null};
  try {
    const g = Object.create(Game.prototype);
    g.playerProfile = new PlayerProfile(null);
    g.currencyAttempt = {id:'stage2',startScore:12000,result:null};
    g.score = 15000;
    g.settleAttemptCoins('screen-stage-clear');
    g.settleAttemptCoins('screen-gameover');
    assert.equal(g.playerProfile.getData().currency, 30);
    assert.equal(g.currencyAttempt.result.saved, false);
    g.isDevSession = true;
    g.currencyAttempt = {id:'dev',startScore:0,result:null};
    g.settleAttemptCoins('screen-stage-clear');
    assert.equal(g.playerProfile.getData().currency, 30);
  } finally { globalThis.document = original; }
});
