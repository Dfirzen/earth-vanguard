import test from 'node:test';
import assert from 'node:assert/strict';
import { alphaBounds } from '../js/sprites/prepareIronWolf.js';
import { Boss } from '../js/boss.js';

test('Iron Wolf trim ignores transparent padding and faint alpha noise', () => {
  const pixels = new Uint8ClampedArray(4 * 4 * 4);
  pixels[3] = 1;
  pixels[(1 * 4 + 1) * 4 + 3] = 255;
  pixels[(2 * 4 + 3) * 4 + 3] = 255;
  assert.deepEqual(alphaBounds(pixels, 4, 4), { x: 1, y: 1, width: 3, height: 2 });
  assert.equal(alphaBounds(new Uint8ClampedArray(64), 4, 4), null);
});

test('Iron Wolf prepared art and fallback preserve current combat size and hurtbox', () => {
  const boss = new Boss(360);
  boss.y = 100;
  const bounds = boss.getBounds();
  let call;
  const ctx = { save() {}, restore() {}, drawImage(...args) { call = args; } };
  for (const sprite of [{ width: 112, height: 96 }, { width: 72, height: 64 }]) {
    boss.render(ctx, { get: () => sprite });
    assert.deepEqual(call, [sprite, 144, 68, 72, 64]);
    assert.equal(ctx.imageSmoothingEnabled, false);
    assert.deepEqual(boss.getBounds(), bounds);
  }
  assert.deepEqual(bounds, { x: 151, y: 75, width: 58, height: 50 });
  assert.equal(boss.maxHp, 140);
});
