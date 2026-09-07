import test from 'node:test';
import assert from 'node:assert/strict';
import { Boss } from '../js/boss.js';
import { ironWolfDeathProgress, drawIronWolfDeath } from '../js/bosses/ironWolfDeath.js';

test('Death render is deterministic, isolated to Iron Wolf, and leaves combat untouched', () => {
  const boss = new Boss(360);
  assert.equal(ironWolfDeathProgress(boss), null);
  boss.state = 'dying'; boss.deathTimer = 1.2;
  assert.equal(ironWolfDeathProgress(boss), 0.5);
  const before = JSON.stringify(boss);
  const ctx = new Proxy({}, { get: (target, key) => target[key] ?? (() => {}) });
  assert.equal(drawIronWolfDeath(ctx, boss, { width: 112, height: 96 }), true);
  assert.equal(JSON.stringify(boss), before);
  boss.key = 'sparrow_guardian';
  assert.equal(drawIronWolfDeath(ctx, boss, {}), false);
});

test('Iron Wolf death still ends after 2.4s with a single final burst and no shots', () => {
  const boss = new Boss(360);
  boss.state = 'fighting';
  let finals = 0;
  const fx = new Proxy({ spawnFloatingText() { finals++; } }, { get: (t,k) => t[k] ?? (() => {}) });
  boss.takeDamage(140, fx);
  const bullets = [];
  for (let i = 0; i < 23; i++) boss.update(0.1, null, bullets, fx);
  assert.equal(boss.state, 'dying');
  boss.update(0.1, null, bullets, fx);
  assert.equal(boss.state, 'dead');
  assert.equal(boss.active, false);
  boss.update(0.1, null, bullets, fx);
  assert.equal(finals, 1);
  assert.equal(bullets.length, 0);
  assert.equal(boss.scoreValue, 5000);
});
