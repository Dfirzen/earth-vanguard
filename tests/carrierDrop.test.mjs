import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../js/game.js';
import { Player } from '../js/player.js';
import { Enemy } from '../js/enemy.js';
import { Bullet } from '../js/bullet.js';
import { ParticleSystem } from '../js/particle.js';

function fixture(type = 'powerup_carrier') {
  const g = Object.create(Game.prototype);
  Object.assign(g, {
    player: new Player(360, 640), enemies: [], bullets: [], powerups: [],
    activeElite: null, boss: null, particleSystem: new ParticleSystem(),
    audio: new Proxy({}, { get: () => () => {} }), score: 0, highScore: 0,
    powerupKills: 10, powerupTargetKills: 10, powerupCarrierSpawned: true,
  });
  const enemy = new Enemy({ x: g.player.x, y: g.player.y, type });
  g.enemies.push(enemy);
  return { g, enemy };
}

test('Carrier body collision drops and collects once, retaining collision damage', () => {
  const { g, enemy } = fixture();
  const lives = g.player.lives;
  g.checkCollisions();
  assert.equal(enemy.active, false);
  assert.equal(g.player.lives, lives - 1);
  assert.equal(g.powerups.length, 1);
  // Same-position drop is collected in the collection pass of the same tick.
  assert.equal(g.powerups[0].active, false);
  assert.equal(g.player.power, 2);
  assert.equal(g.score, 250);
  assert.equal(g.powerupKills, 0);
  assert.equal(g.powerupCarrierSpawned, false);
  g.checkCollisions();
  assert.equal(g.powerups.length, 1);
  assert.equal(g.score, 250);
});

test('Lethal bullet overlapping Carrier and player does not duplicate drop or deal body damage', () => {
  const { g, enemy } = fixture();
  const lives = g.player.lives;
  g.bullets.push(new Bullet({ x: enemy.x, y: enemy.y, damage: 999, isPlayer: true }));
  g.checkCollisions();
  assert.equal(g.powerups.length, 1);
  assert.equal(g.player.lives, lives);
  assert.equal(g.score, enemy.scoreValue + 250);
});

test('Ordinary body collision does not create a Carrier reward', () => {
  const { g } = fixture('basic');
  g.checkCollisions();
  assert.equal(g.powerups.length, 0);
  assert.equal(g.powerupKills, 10);
});
