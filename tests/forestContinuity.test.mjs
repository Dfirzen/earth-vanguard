import test from 'node:test';
import assert from 'node:assert/strict';
import { ForestRenderer } from '../js/backgrounds/forestRenderer.js';

test('Forest terrain stays fixed across scroll wrap and draws one proportional image', () => {
  const renderer = new ForestRenderer(360, 640);
  renderer.drawForestSpores = () => {};
  renderer.drawHighAltitudeMist = () => {};
  renderer.drawGameplayReadability = () => {};
  const image = { width: 768, height: 1216 };
  const calls = [];
  const ctx = { save() {}, restore() {}, drawImage(...args) { calls.push(args); } };
  for (const time of [0, 1, 9, 1000]) {
    renderer.render(ctx, { assetLoader: { get: () => image }, offsets: [0, time * 62, time * 122], time });
  }
  assert.equal(calls.length, 4);
  for (const call of calls) {
    assert.deepEqual(call, calls[0]);
    const [, x, y, w, h] = call;
    assert.ok(x <= 0 && y <= 0 && x + w >= 360 && y + h >= 640);
    assert.ok(Math.abs(w / h - image.width / image.height) < 1e-10);
  }
});
