import test from 'node:test';
import assert from 'node:assert/strict';
import { missileDamage } from '../js/progression/upgradeEffects.js';
import { Player } from '../js/player.js';
import { getAllShips } from '../js/ships/shipRegistry.js';

test('missile damage safely ranges from 2.4 to 4.2', () => {
  for (const [level, damage] of [[0,2.4],[1,2.52],[5,3],[15,4.2],[99,4.2],[-1,2.4],[NaN,2.4]]) {
    assert.equal(missileDamage(level),damage);
  }
});

test('all ships retain four homing missiles, trajectories and cooldown across levels', () => {
  for (const ship of getAllShips()) {
    const p=new Player(360,640,ship), fx={spawnFloatingText(){}};
    const base=[];p.triggerMissileSalvo(base,fx);
    for(const level of [1,5,15]) {
      p.missileUpgradeLevel=level;
      const shots=[];p.triggerMissileSalvo(shots,fx);
      assert.equal(shots.length,4);
      shots.forEach((b,i)=>{
        assert.equal(b.damage,missileDamage(level));
        for(const key of ['x','y','vx','vy','width','height','type','homing','isPlayer']) assert.equal(b[key],base[i][key]);
      });
      assert.equal(p.skills.e.maxCooldown,8);
      assert.equal(p.primaryUpgradeLevel,0);
    }
  }
});
