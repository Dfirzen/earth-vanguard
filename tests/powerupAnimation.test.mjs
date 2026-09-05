import test from 'node:test';
import assert from 'node:assert/strict';

import { PowerUp } from '../js/powerup.js';


test('Power-up pickup cycles six frames at 10 fps', () => {
  const pickup = new PowerUp(100, 100);

  pickup.time = 0;
  assert.equal(pickup.getAnimationFrameIndex(), 0);
  pickup.time = 0.31;
  assert.equal(pickup.getAnimationFrameIndex(), 1);
  pickup.time = 0.61;
  assert.equal(pickup.getAnimationFrameIndex(), 2);
  pickup.time = 1.51;
  assert.equal(pickup.getAnimationFrameIndex(), 5);
  pickup.time = 1.81;
  assert.equal(pickup.getAnimationFrameIndex(), 0);
});

test('Power-up animation preserves the 18px collection bounds', () => {
  const pickup = new PowerUp(40, 50);
  pickup.time = 1.2;
  assert.deepEqual(pickup.getBounds(), { x: 31, y: 41, width: 18, height: 18 });
});
