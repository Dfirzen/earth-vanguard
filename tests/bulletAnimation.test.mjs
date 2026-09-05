import test from 'node:test';
import assert from 'node:assert/strict';

import { Bullet } from '../js/bullet.js';


test('Vanguard projectile advances through three frames at 18 fps', () => {
  const bullet = new Bullet({ x: 100, y: 100, spriteKey: 'bullet_player' });

  bullet.lifetime = 0;
  assert.equal(bullet.getPlayerProjectileFrameIndex(), 0);

  bullet.lifetime = 0.06;
  assert.equal(bullet.getPlayerProjectileFrameIndex(), 1);

  bullet.lifetime = 0.115;
  assert.equal(bullet.getPlayerProjectileFrameIndex(), 2);

  bullet.lifetime = 0.17;
  assert.equal(bullet.getPlayerProjectileFrameIndex(), 0);
});

test('Projectile animation does not change its physical dimensions', () => {
  const bullet = new Bullet({ x: 20, y: 30, width: 6, height: 14, spriteKey: 'bullet_player' });
  bullet.update(0.06);

  assert.deepEqual(bullet.getBounds(), { x: 17, y: -13, width: 6, height: 14 });
});

test('Common enemy projectile cycles four frames at 12 fps', () => {
  const bullet = new Bullet({ x: 40, y: 50, isPlayer: false, type: 'enemy_orb' });

  bullet.lifetime = 0;
  assert.equal(bullet.getEnemyProjectileFrameIndex(), 0);
  bullet.lifetime = 0.09;
  assert.equal(bullet.getEnemyProjectileFrameIndex(), 1);
  bullet.lifetime = 0.17;
  assert.equal(bullet.getEnemyProjectileFrameIndex(), 2);
  bullet.lifetime = 0.26;
  assert.equal(bullet.getEnemyProjectileFrameIndex(), 3);
  bullet.lifetime = 0.34;
  assert.equal(bullet.getEnemyProjectileFrameIndex(), 0);
});
