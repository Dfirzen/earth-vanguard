import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PlayerProfile,
  PLAYER_PROFILE_STORAGE_KEY,
  PLAYER_PROFILE_VERSION
} from '../js/progression/playerProfile.js';
import { WorldManager } from '../js/stages/worldManager.js';

class MemoryStorage {
  constructor(initial = {}) {
    this.data = new Map(Object.entries(initial));
  }

  getItem(key) {
    return this.data.has(key) ? this.data.get(key) : null;
  }

  setItem(key, value) {
    this.data.set(key, String(value));
  }

  removeItem(key) {
    this.data.delete(key);
  }
}

test('cria e persiste um perfil v3 padrão', () => {
  const storage = new MemoryStorage();
  const profile = new PlayerProfile(storage);
  const data = profile.getData();

  assert.equal(data.version, PLAYER_PROFILE_VERSION);
  assert.equal(data.campaign[1].sideAUnlockedStage, 1);
  assert.equal(data.selectedShip, 'vanguard_blue');
  assert.ok(storage.getItem(PLAYER_PROFILE_STORAGE_KEY));
});

test('migra progresso v2 e recorde legado sem perder dados', () => {
  const storage = new MemoryStorage({
    earth_vanguard_progress_v2: JSON.stringify({
      currentWorld: 1,
      currentStage: 3,
      unlockedStages: { 1: 4, 2: 2 }
    }),
    earth_vanguard_highscore: '12500'
  });

  const profile = new PlayerProfile(storage);
  const data = profile.getData();

  assert.equal(data.lastSelection.stage, 3);
  assert.equal(data.campaign[1].sideAUnlockedStage, 4);
  assert.equal(data.campaign[2].sideAUnlockedStage, 2);
  assert.equal(data.stats.highScore, 12500);
  assert.equal(storage.getItem('earth_vanguard_progress_v2'), null);
  assert.equal(storage.getItem('earth_vanguard_highscore'), null);
});

test('normaliza dados inválidos e preserva campos válidos', () => {
  const storage = new MemoryStorage({
    [PLAYER_PROFILE_STORAGE_KEY]: JSON.stringify({
      version: 99,
      currency: -50,
      selectedShip: 'sunflower',
      lastSelection: { worldId: -2, side: 'X', stage: '3.8' },
      campaign: {
        1: {
          sideAUnlockedStage: 4.9,
          sideBUnlocked: 'yes',
          ratings: { A: { 1: 9 }, B: {} },
          highScores: { A: { 1: 4200 }, B: {} }
        }
      },
      upgrades: { sunflower: { primary: 9, missiles: 2 } },
      stats: { highScore: '8000' }
    })
  });

  const data = new PlayerProfile(storage).getData();

  assert.equal(data.version, PLAYER_PROFILE_VERSION);
  assert.equal(data.currency, 0);
  assert.equal(data.selectedShip, 'sunflower');
  assert.deepEqual(data.lastSelection, { worldId: 1, side: 'A', stage: 3 });
  assert.equal(data.campaign[1].sideAUnlockedStage, 4);
  assert.equal(data.campaign[1].sideBUnlocked, false);
  assert.equal(data.campaign[1].ratings.A[1], 5);
  assert.equal(data.upgrades.sunflower.primary, 5);
  assert.equal(data.upgrades.sunflower.emp, 0);
  assert.equal(data.stats.highScore, 8000);
});

test('progresso, nave e recorde sobrevivem a uma nova instância', () => {
  const storage = new MemoryStorage();
  const first = new PlayerProfile(storage);

  first.unlockStage(1, 3);
  first.setSelectedShip('night_orchid');
  first.setLastSelection(1, 2, 'A');
  first.updateHighScore(9900);

  const second = new PlayerProfile(storage);
  assert.equal(second.getUnlockedStage(1), 3);
  assert.equal(second.getSelectedShip(), 'night_orchid');
  assert.equal(second.getData().lastSelection.stage, 2);
  assert.equal(second.getHighScore(), 9900);
});

test('WorldManager limita e persiste desbloqueios no perfil', () => {
  const storage = new MemoryStorage();
  const profile = new PlayerProfile(storage);
  const worlds = new WorldManager(profile);

  assert.equal(worlds.getUnlockedStage(1), 1);
  assert.equal(worlds.unlockStage(1, 3), true);
  assert.equal(worlds.getUnlockedStage(1), 3);
  assert.equal(worlds.unlockStage(1, 99), true);
  assert.equal(worlds.getUnlockedStage(1), 10);

  const reloaded = new WorldManager(new PlayerProfile(storage));
  assert.equal(reloaded.getUnlockedStage(1), 10);
});

test('continua funcional quando storage não está disponível', () => {
  const profile = new PlayerProfile(null);
  assert.equal(profile.getUnlockedStage(1), 1);
  assert.equal(profile.unlockStage(1, 2), true);
  assert.equal(profile.getUnlockedStage(1), 2);
});
