import test from 'node:test';
import assert from 'node:assert/strict';

import { Enemy } from '../js/enemy.js';

test('Carrier uses authored hit brightness while static fallback retains damage flash', () => {
  const carrier = new Enemy({ x: 100, y: 100, type: 'powerup_carrier' });
  carrier.takeDamage(1, { spawnHitSparks() {} });
  assert.equal(carrier.hp, 9);
  for (const [sprite, expected] of [[{ width: 240, height: 40 }, 'none'], [{ width: 40, height: 40 }, 'brightness(2.2)']]) {
    let drawnFilter;
    const ctx = { filter: 'none', save() {}, restore() {}, drawImage() { drawnFilter = this.filter; } };
    carrier.render(ctx, { get: () => sprite });
    assert.equal(drawnFilter, expected);
  }
  carrier.update(0.05, null, [], { spawnThruster() {} });
  assert.equal(carrier.getFlightFrameIndex(), 5);
  carrier.update(0.04, null, [], { spawnThruster() {} });
  assert.ok(carrier.getFlightFrameIndex() < 4);
});

test('Fast render preserves all 28 source rows and the 20x24 destination', () => {
  const enemy = new Enemy({ x: 100, y: 100, type: 'fast' });
  enemy.shootTimer = 0.08;
  const sprite = { width: 96, height: 28 };
  let call;
  enemy.render({ save() {}, restore() {}, drawImage(...args) { call = args; } }, { get: () => sprite });
  assert.deepEqual(call, [sprite, 72, 0, 24, 28, 90, 88, 20, 24]);
});


test('Basic alternates idle frames and telegraphs before firing', () => {
  const enemy = new Enemy({ x: 100, y: 100, type: 'basic' });

  enemy.time = 0;
  enemy.shootTimer = 1;
  assert.equal(enemy.getFlightFrameIndex(), 0);

  enemy.time = 0.13;
  assert.equal(enemy.getFlightFrameIndex(), 1);

  enemy.shootTimer = 0.2;
  assert.equal(enemy.getFlightFrameIndex(), 2);

  enemy.shootTimer = 0.1;
  assert.equal(enemy.getFlightFrameIndex(), 3);
});

test('Fast uses its idle and 180ms attack frames', () => {
  const fast = new Enemy({ x: 100, y: 100, type: 'fast' });
  fast.time = 0;
  fast.shootTimer = 1;
  assert.equal(fast.getFlightFrameIndex(), 0);

  fast.time = 0.13;
  assert.equal(fast.getFlightFrameIndex(), 1);

  fast.shootTimer = 0.15;
  assert.equal(fast.getFlightFrameIndex(), 2);

  fast.shootTimer = 0.08;
  assert.equal(fast.getFlightFrameIndex(), 3);
});

test('Enemy types without flight sheets stay on the static path', () => {
  const heavy = new Enemy({ x: 100, y: 100, type: 'heavy' });
  assert.equal(heavy.getFlightFrameIndex(), null);
});

test('Carrier cycles four idle frames and prioritizes its hit frames', () => {
  const carrier = new Enemy({ x: 100, y: 100, type: 'powerup_carrier' });

  carrier.time = 0.26;
  carrier.hitFlashTimer = 0;
  assert.equal(carrier.getFlightFrameIndex(), 2);

  carrier.hitFlashTimer = 0.08;
  assert.equal(carrier.getFlightFrameIndex(), 4);

  carrier.hitFlashTimer = 0.03;
  assert.equal(carrier.getFlightFrameIndex(), 5);
});
