import test from 'node:test';
import assert from 'node:assert/strict';
import {Game} from '../js/game.js';
import {Player} from '../js/player.js';
import {Enemy} from '../js/enemy.js';
import {ParticleSystem} from '../js/particle.js';
import {getShipById} from '../js/ships/shipRegistry.js';
import {primaryDamageMultiplier} from '../js/progression/upgradeEffects.js';

function fixture() {
 const g=Object.create(Game.prototype);
 Object.assign(g,{player:new Player(360,640),enemies:[],powerups:[],score:0,highScore:0,
  particleSystem:new ParticleSystem(),audio:new Proxy({}, {get:()=>()=>{}}),
  powerupKills:0,powerupTargetKills:10,powerupCarrierSpawned:false,width:360});
 g.player.onEnemyDefeated=e=>g.rewardEnemyDefeated(e);
 return g;
}
test('EMP common kills award score once and Carrier drops reset the spawn cycle',()=>{
 for(const type of ['basic','powerup_carrier']) {
  const g=fixture(),e=new Enemy({x:180,y:100,type,hp:1});g.enemies=[e];
  g.powerupCarrierSpawned=type==='powerup_carrier';
  g.player.triggerEMP([],g.particleSystem,g.enemies,null);
  g.rewardEnemyDefeated(e);
  g.player.triggerEMP([],g.particleSystem,g.enemies,null);
  assert.equal(g.score,e.scoreValue);
  assert.equal(g.powerups.length,type==='powerup_carrier'?1:0);
  assert.equal(g.powerupKills,type==='powerup_carrier'?0:1);
  assert.equal(g.powerupCarrierSpawned,false);
 }
});
test('EMP spawn threshold produces one unharmed Carrier outside the current pulse',()=>{
 const g=fixture();g.powerupKills=9;
 g.enemies=[new Enemy({x:180,y:100,type:'basic',hp:1})];
 g.player.triggerEMP([],g.particleSystem,g.enemies,null);
 const carriers=g.enemies.filter(e=>e.isPowerupCarrier);
 assert.equal(carriers.length,1);
 assert.equal(carriers[0].hp,carriers[0].maxHp);
 assert.equal(g.powerupCarrierSpawned,true);
});
test('Sunflower fragments inherit original shot level through delayed detonation at every POWER',()=>{
 const fx=new ParticleSystem();
 for(const power of [1,2,3,4,5]) {
  function shards(level) {
   const p=new Player(360,640,getShipById('sunflower'));p.power=power;p.primaryUpgradeLevel=level;
   const shots=[];p.fireAutoWeapon(shots);
   p.primaryUpgradeLevel=0; // Changing player later must not rewrite a projectile in flight.
   const fragments=[];
   for(const shot of shots) if(shot.onUpdate){shot.y=shot.startY-200;shot.update(.01,[],null,fragments,fx);}
   return fragments;
  }
  const baseline=shards(5);
  for(const level of [0,1,15]) {
   const actual=shards(level);assert.equal(actual.length,baseline.length);
   actual.forEach((b,i)=>{
    assert.equal(b.damage,baseline[i].damage*primaryDamageMultiplier(level));
    for(const k of ['x','y','vx','vy','width','height']) assert.equal(b[k],baseline[i][k]);
   });
  }
 }
});
