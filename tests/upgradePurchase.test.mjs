import test from 'node:test';
import assert from 'node:assert/strict';
import { PlayerProfile } from '../js/progression/playerProfile.js';
import { upgradePrice } from '../js/progression/economy.js';
function fixture() {
  const map = new Map();
  const storage = {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const profile = new PlayerProfile(storage);
  profile.creditAttempt('fixture', 1000000);
  return {profile,storage};
}
test('purchase persists one global level and rejects stale level without spending', () => {
  const {profile,storage} = fixture();
  assert.deepEqual(profile.purchaseGlobalUpgrade('primary',0), {ok:true,level:1,price:180});
  assert.equal(profile.purchaseGlobalUpgrade('primary',0).reason,'stale');
  const reload = new PlayerProfile(storage);
  reload.setSelectedShip('cherry_blossom');
  assert.equal(reload.getGlobalUpgrades().primary,1);
  assert.equal(reload.getData().currency,9820);
});
test('failed save, invalid key and insufficient funds do not mutate profile', () => {
  const {profile,storage} = fixture();
  const before=profile.getData();
  storage.setItem=()=>{throw new Error('quota');};
  assert.equal(profile.purchaseGlobalUpgrade('shield',0).reason,'storage');
  assert.equal(profile.purchaseGlobalUpgrade('__proto__',0).reason,'invalid');
  assert.deepEqual(profile.getData(),before);
  assert.equal(new PlayerProfile(null).purchaseGlobalUpgrade('emp',0).reason,'funds');
});
test('fifteen levels fill three bars and enforce the shared cap', () => {
  const {profile}=fixture();
  for(let level=0;level<15;level++) assert.equal(profile.purchaseGlobalUpgrade('shield',level).ok,true);
  assert.equal(profile.purchaseGlobalUpgrade('shield',15).reason,'limit');
  assert.equal(upgradePrice('primary',1),210);
  assert.equal(upgradePrice('constructor',0),null);
});
