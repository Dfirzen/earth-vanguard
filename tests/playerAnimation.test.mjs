import test from 'node:test';
import assert from 'node:assert/strict';

import { Player } from '../js/player.js';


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
