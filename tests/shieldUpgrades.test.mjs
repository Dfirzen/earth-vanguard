import test from 'node:test';
import assert from 'node:assert/strict';
import { shieldDuration } from '../js/progression/upgradeEffects.js';
import { Player } from '../js/player.js';
import { getAllShips } from '../js/ships/shipRegistry.js';

test('shield duration is bounded, incremental and nonzero at level zero', () => {
  for(const [level,seconds] of [[0,3],[1,3.2],[5,4],[15,6],[99,6],[-2,3],[NaN,3]]) assert.equal(shieldDuration(level),seconds);
});

test('all ships get protection for purchased duration with unchanged cooldown and reset', () => {
  const fx=new Proxy({}, {get:()=>()=>{}});
  for(const ship of getAllShips()) for(const level of [0,1,15]) {
    const p=new Player(360,640,ship);
    p.skills.w.activeDuration=shieldDuration(level);
    p.updateSkills(0,{consumeKey:key=>key==='w'},[],fx,[],null);
    assert.equal(p.skills.w.activeTimer,shieldDuration(level));
    assert.equal(p.skills.w.cooldown,15);
    const lives=p.lives;
    assert.equal(p.takeDamage(fx),false);
    assert.equal(p.lives,lives);
    p.updateSkills(shieldDuration(level)+0.001,{consumeKey:()=>false},[],fx,[],null);
    assert.equal(p.takeDamage(fx),true);
    assert.equal(p.lives,lives-1);
    p.reset();
    assert.equal(p.skills.w.activeTimer,0);
    assert.equal(p.skills.w.activeDuration,shieldDuration(level));
  }
});
