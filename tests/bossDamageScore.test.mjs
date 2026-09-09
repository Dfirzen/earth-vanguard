import test from 'node:test';
import assert from 'node:assert/strict';
import { Boss } from '../js/boss.js';
import { Player } from '../js/player.js';
import { Game } from '../js/game.js';

function setup(elite=false) {
  const g=Object.create(Game.prototype);
  g.score=0;g.highScore=0;
  g.particleSystem=new Proxy({}, {get:()=>()=>{}});
  g.audio=new Proxy({}, {get:()=>()=>{}});
  const boss=new Boss(360,elite?{isElite:true,maxHp:50,scoreValue:2000}:null);
  boss.state='fighting';
  return {g,boss};
}

test('weak, strong and overkill damage yield identical boss/elite score', () => {
  for(const elite of [false,true]) for(const amount of [0.08,0.8,1,1.4,4.2,9999]) {
    const {g,boss}=setup(elite);
    while(boss.hp>0) {
      const before=boss.hp;boss.takeDamage(amount,g.particleSystem);g.rewardBossDamage(boss,before);
    }
    assert.equal(g.score,elite?4000:12000);
    const before=g.score;
    g.rewardBossDamage(boss,0);
    assert.equal(g.score,before);
  }
});

test('EMP gets the same damage and defeat reward, including a lethal final pulse', () => {
  for(const elite of [false,true]) {
    const {g,boss}=setup(elite);
    const p=new Player(360,640);
    p.onBossDamage=(target,before)=>g.rewardBossDamage(target,before);
    while(boss.hp>0) p.triggerEMP([],g.particleSystem,[],boss);
    assert.equal(g.score,elite?4000:12000);
    p.triggerEMP([],g.particleSystem,[],boss);
    assert.equal(g.score,elite?4000:12000);
  }
});

test('immune boss awards no points', () => {
  const {g,boss}=setup();boss.state='entering';
  const before=boss.hp;boss.takeDamage(99,g.particleSystem);g.rewardBossDamage(boss,before);
  assert.equal(g.score,0);
});
