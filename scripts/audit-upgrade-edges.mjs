// Diagnostic reproduction only; no production/profile changes.
import { Game } from '../js/game.js';
import { Player } from '../js/player.js';
import { Enemy } from '../js/enemy.js';
import { ParticleSystem } from '../js/particle.js';
import { getShipById } from '../js/ships/shipRegistry.js';

const findings = {};
for (const type of ['basic', 'powerup_carrier']) {
  const g = Object.create(Game.prototype);
  Object.assign(g, { player: new Player(360,640), enemies:[], bullets:[], powerups:[],
    activeElite:null,boss:null,particleSystem:new ParticleSystem(),score:0,highScore:0,
    audio:new Proxy({}, {get:()=>()=>{}}),powerupKills:0,powerupTargetKills:10,powerupCarrierSpawned:true });
  const enemy = new Enemy({x:180,y:100,type,hp:1});
  g.player.onEnemyDefeated = enemy => g.rewardEnemyDefeated(enemy);
  g.enemies.push(enemy);
  g.player.triggerEMP(g.bullets,g.particleSystem,g.enemies,null);
  g.checkCollisions();
  findings[type] = {dead:!enemy.active,score:g.score,drops:g.powerups.length,kills:g.powerupKills,carrierFlag:g.powerupCarrierSpawned};
}
findings.sunflower = [];
for(const level of [0,5,15]) {
  const p=new Player(360,640,getShipById('sunflower'));p.primaryUpgradeLevel=level;
  const bullets=[];p.fireAutoWeapon(bullets);
  const seed=bullets[0];const seedDamage=seed.damage;
  seed.y=seed.startY-200;
  seed.update(0.01,[],null,bullets,new ParticleSystem());
  findings.sunflower.push({level,seedDamage,shardDamage:bullets.slice(1).map(b=>b.damage)});
}
console.log(JSON.stringify(findings,null,2));
