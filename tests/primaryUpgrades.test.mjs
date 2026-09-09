import test from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../js/player.js';
import { getAllShips } from '../js/ships/shipRegistry.js';
import { getShipWeaponHandler } from '../js/ships/weaponRegistry.js';
import { primaryDamageMultiplier } from '../js/progression/upgradeEffects.js';

test('primary damage curve has safe endpoints', () => {
  assert.equal(primaryDamageMultiplier(0),0.8);
  assert.equal(primaryDamageMultiplier(5),1);
  assert.equal(primaryDamageMultiplier(15),1.4);
  assert.equal(primaryDamageMultiplier(99),1.4);
  assert.equal(primaryDamageMultiplier(NaN),0.8);
});

test('all ship patterns P1-P5 retain geometry and scale only newly fired damage', () => {
  for(const ship of getAllShips()) for(const power of [1,2,3,4,5]) for(const level of [0,5,15]) {
    const player=new Player(360,640,ship);
    player.power=power; player.primaryUpgradeLevel=level;
    const baseline=[];
    getShipWeaponHandler(ship.id)(player,baseline,player.getBulletSpeedMultiplier(),power,player.isOverdrive());
    const existing={damage:7}; const actual=[existing];
    player.fireAutoWeapon(actual);
    assert.equal(actual.length,baseline.length+1);
    assert.equal(existing.damage,7);
    baseline.forEach((bullet,i)=>{
      assert.equal(actual[i+1].damage,bullet.damage*primaryDamageMultiplier(level));
      for(const key of ['x','y','vx','vy','width','height','type','isPlayer']) assert.equal(actual[i+1][key],bullet[key]);
    });
    const missiles=[];
    player.triggerMissileSalvo(missiles,{spawnFloatingText(){}});
    assert.ok(missiles.every(b=>b.damage===2.4));
  }
});
