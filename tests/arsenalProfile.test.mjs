import test from 'node:test';
import assert from 'node:assert/strict';
import { PlayerProfile } from '../js/progression/playerProfile.js';
import { arsenalLevels } from '../js/ui/arsenalPreview.js';

test('Arsenal reads global zero levels without writing or depending on ship', () => {
  const profile = new PlayerProfile(null);
  const before = profile.getData();
  assert.deepEqual(arsenalLevels(profile), [0, 0, 0, 0]);
  assert.deepEqual(profile.getData(), before);
  profile.setSelectedShip('cherry_blossom');
  assert.deepEqual(arsenalLevels(profile), [0, 0, 0, 0]);
});

test('Arsenal maps EMP and missiles to the right modules', () => {
  assert.deepEqual(arsenalLevels({getGlobalUpgrades: () => ({primary: 2, emp: 3, missiles: 7, shield: 1})}), [2,3,7,1]);
});
