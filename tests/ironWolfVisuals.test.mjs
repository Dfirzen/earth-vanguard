import test from 'node:test';
import assert from 'node:assert/strict';
import { ironWolfCue, drawIronWolfVisuals, ironWolfPlateOpening, drawIronWolfPlates } from '../js/bosses/ironWolfVisuals.js';
import { Boss } from '../js/boss.js';
import { WORLD_1_BOSS_ATTACKS } from '../js/bosses/world1Attacks.js';

test('Iron Wolf cues use only the last 350ms and hide outside combat', () => {
  const boss = new Boss(360);
  for (const state of ['entering', 'dying', 'dead']) {
    boss.state = state; assert.equal(ironWolfCue(boss), null);
  }
  boss.state = 'fighting';
  boss.attackTimer = 1;
  assert.equal(ironWolfCue(boss).charge, 0);
  boss.attackTimer = 0.175;
  assert.equal(ironWolfCue(boss).charge, 0.5);
  boss.attackTimer = 0;
  assert.equal(ironWolfCue(boss).charge, 1);
  boss.key = 'sparrow_guardian';
  assert.equal(ironWolfCue(boss), null);
});

test('Rendering all cues does not mutate combat; existing projectile counts and timers remain', () => {
  for (const [pattern, count, timer] of [[0, 10, 1.8], [1, 2, 1.4], [2, 5, 1.7]]) {
    const boss = new Boss(360);
    boss.state = 'fighting'; boss.currentPattern = pattern; boss.attackTimer = 0.1;
    const before = JSON.stringify(boss);
    const ctx = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
    drawIronWolfVisuals(ctx, boss);
    drawIronWolfPlates(ctx, boss);
    assert.equal(JSON.stringify(boss), before);
    const bullets = [];
    WORLD_1_BOSS_ATTACKS.iron_wolf(boss, { x: 180, y: 500 }, bullets, { spawnHitSparks() {} });
    assert.equal(bullets.length, count);
    assert.equal(boss.attackTimer, timer);
  }
});

test('Armor opens before fire and closes over 120ms without changing the clock', () => {
  const boss = new Boss(360);
  boss.state = 'fighting'; boss.currentPattern = 0;
  boss.attackTimer = 0.35;
  assert.equal(ironWolfPlateOpening(boss), 0);
  boss.attackTimer = 0.175;
  assert.equal(ironWolfPlateOpening(boss), 0.5);
  boss.attackTimer = 0;
  assert.equal(ironWolfPlateOpening(boss), 1);
  boss.currentPattern = 1; boss.attackTimer = 1.8;
  assert.equal(ironWolfPlateOpening(boss), 1);
  boss.attackTimer = 1.74;
  assert.ok(Math.abs(ironWolfPlateOpening(boss) - 0.5) < 1e-10);
  boss.attackTimer = 1.6;
  assert.equal(ironWolfPlateOpening(boss), 0);
  boss.state = 'dying';
  assert.equal(ironWolfPlateOpening(boss), 0);
});
