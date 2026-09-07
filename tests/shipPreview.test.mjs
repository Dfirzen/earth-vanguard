import test from 'node:test';
import assert from 'node:assert/strict';
import { drawShipPreview } from '../js/ships/drawShipPreview.js';

test('Menu crops Vanguard idle cells, preserving static ships and fallback', () => {
  let call;
  const ctx = { drawImage(...args) { call = args; } };
  const sheet = { width:192, height:80 };
  for (const [time, frame] of [[0,0],[0.09,1],[0.18,2],[0.26,3],[0.34,0]]) {
    drawShipPreview(ctx, sheet, 'player', time, 10, 20, 60, 68);
    assert.deepEqual(call, [sheet, frame*32, 0, 32, 40, 10, 20, 60, 68]);
  }
  const staticSprite = {width:32,height:40};
  for (const key of ['player','player_cherry_blossom']) {
    drawShipPreview(ctx, staticSprite, key, 1, 10, 20, 60, 68);
    assert.deepEqual(call, [staticSprite,10,20,60,68]);
  }
});
