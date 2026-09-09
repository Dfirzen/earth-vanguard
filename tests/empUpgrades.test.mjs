import test from 'node:test';
import assert from 'node:assert/strict';
import { empDamage } from '../js/progression/upgradeEffects.js';
import { Player } from '../js/player.js';
import { getAllShips } from '../js/ships/shipRegistry.js';

test('EMP curve safely preserves boss damage ratio', () => {
  for(const [level, damage] of [[0,2.4],[1,2.52],[5,3],[15,4.2],[99,4.2],[-1,2.4],[NaN,2.4]]) {
    assert.equal(empDamage(level),damage);
    assert.equal(empDamage(level,true),damage*2);
  }
});

test('EMP global level works for every ship while preserving clear, allies and cooldown', () => {
  const fx=new Proxy({}, {get:()=>()=>{}});
  for(const ship of getAllShips()) for(const level of [0,1,15]) {
    const p=new Player(360,640,ship);p.empUpgradeLevel=level;
    const friendly={isPlayer:true},bullets=[{isPlayer:false},friendly,{isPlayer:false}];
    let normalDamage=0,bossDamage=0;
    const enemies=[{active:true,takeDamage(n){normalDamage=n;}},{active:false,takeDamage(){assert.fail('inactive enemy');}}];
    const boss={active:true,takeDamage(n){bossDamage=n;}};
    p.updateSkills(0,{consumeKey:key=>key==='q'},bullets,fx,enemies,boss);
    assert.equal(normalDamage,empDamage(level));
    assert.equal(bossDamage,empDamage(level,true));
    assert.deepEqual(bullets,[friendly]);
    assert.equal(p.skills.q.cooldown,10);
    p.reset();assert.equal(p.skills.q.cooldown,0);
    assert.equal(p.empUpgradeLevel,level);
  }
});
