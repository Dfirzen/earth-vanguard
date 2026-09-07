import test from 'node:test';
import assert from 'node:assert/strict';

import { Player } from '../js/player.js';

test('render recorta todos os onze frames utilizados sem alterar tamanho ou hitbox', () => {
  const player = new Player(360, 640);
  const sheet = { width: 192, height: 80 };
  const bounds = player.getBounds();
  let call;
  const ctx = { save() {}, restore() {}, drawImage(...args) { call = args; } };
  for (let frame = 0; frame <= 10; frame++) {
    player.getCombatFrameIndex = () => frame;
    player.render(ctx, { get: () => sheet });
    assert.deepEqual(call, [sheet, frame % 6 * 32, Math.floor(frame / 6) * 40,
      32, 40, player.x - player.width / 2, player.y - player.height / 2, player.width, player.height]);
    assert.deepEqual(player.getBounds(), bounds);
  }
});


test('seleciona frames da spritesheet da Vanguard por estado visual', () => {
  const player = new Player(360, 640);

  player.spriteAnimationTime = 0;
  assert.equal(player.getCombatFrameIndex(), 0);

  player.fireAnimationTimer = 0.05;
  assert.equal(player.getCombatFrameIndex(), 4);

  player.fireAnimationTimer = 0;
  player.horizontalMotion = -1;
  assert.equal(player.getCombatFrameIndex(), 6);

  player.horizontalMotion = 1;
  assert.equal(player.getCombatFrameIndex(), 8);

  player.hitAnimationTimer = 0.05;
  assert.equal(player.getCombatFrameIndex(), 10);
});


test('reset restaura o estado de animação da Vanguard', () => {
  const player = new Player(360, 640);
  player.spriteAnimationTime = 4;
  player.horizontalMotion = 2;
  player.fireAnimationTimer = 1;
  player.hitAnimationTimer = 1;

  player.reset();

  assert.equal(player.spriteAnimationTime, 0);
  assert.equal(player.horizontalMotion, 0);
  assert.equal(player.fireAnimationTimer, 0);
  assert.equal(player.hitAnimationTimer, 0);
});
