import test from 'node:test';
import assert from 'node:assert/strict';

import { ParticleSystem } from '../js/particle.js';


test('Light hit effect advances through five frames and expires', () => {
  const particles = new ParticleSystem();
  particles.spawnHitSparks(40, 50, '#ffffff', 0);

  assert.equal(particles.hitEffects.length, 1);
  const effect = particles.hitEffects[0];
  assert.equal(particles.getHitEffectFrameIndex(effect), 0);

  particles.update(0.09);
  assert.equal(particles.getHitEffectFrameIndex(effect), 2);

  particles.update(0.08);
  assert.equal(particles.getHitEffectFrameIndex(effect), 4);

  particles.update(0.05);
  assert.equal(particles.hitEffects.length, 0);
});

test('Clearing particles also clears animated hit effects', () => {
  const particles = new ParticleSystem();
  particles.spawnHitSparks(20, 30, '#ffffff', 0);
  particles.clear();
  assert.equal(particles.hitEffects.length, 0);
});

test('Animated common explosion advances through seven frames and expires', () => {
  const particles = new ParticleSystem();
  particles.spawnExplosion(60, 70, '#ff7700', 0, 0, true);

  assert.equal(particles.explosionEffects.length, 1);
  const effect = particles.explosionEffects[0];
  assert.equal(particles.getExplosionEffectFrameIndex(effect), 0);

  particles.update(0.15);
  assert.equal(particles.getExplosionEffectFrameIndex(effect), 3);

  particles.update(0.13);
  assert.equal(particles.getExplosionEffectFrameIndex(effect), 6);

  particles.update(0.04);
  assert.equal(particles.explosionEffects.length, 0);
});

test('Non-enemy explosion calls keep the animated core opt-in', () => {
  const particles = new ParticleSystem();
  particles.spawnExplosion(10, 20, '#ffffff', 0, 0);
  assert.equal(particles.explosionEffects.length, 0);
});
