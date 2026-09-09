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

test('cria e persiste um perfil v4 padrão', () => {
  const storage = new MemoryStorage();
  const profile = new PlayerProfile(storage);
  const data = profile.getData();

  assert.equal(data.version, PLAYER_PROFILE_VERSION);
  assert.equal(data.campaign[1].sideAUnlockedStage, 1);
  assert.equal(data.selectedShip, 'vanguard_blue');
  assert.deepEqual(data.globalUpgrades, { primary: 0, missiles: 0, emp: 0, shield: 0 });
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

test('migra v3 preservando saldo, campanha, seleção, recorde e backup sem ativar upgrades antigos', () => {
  const old = { version: 3, currency: 456, selectedShip: 'cherry_blossom',
    campaign: { 1: { sideAUnlockedStage: 5, sideBUnlocked: true, sideBUnlockedStage: 2,
      ratings: { A: { 1: 4 }, B: {} }, highScores: { A: { 1: 800 }, B: {} } } },
    lastSelection: { worldId: 1, side: 'B', stage: 2 }, stats: { highScore: 12345 },
    upgrades: { cherry_blossom: { primary: 3, missiles: 2, emp: 1, shield: 4 } } };
  const raw = JSON.stringify(old);
  const storage = new MemoryStorage({ earth_vanguard_profile_v3: raw });
  const p = new PlayerProfile(storage);
  const data = p.getData();
  assert.equal(data.version, 4);
  assert.equal(data.currency, old.currency);
  assert.equal(data.selectedShip, old.selectedShip);
  assert.deepEqual(data.campaign, old.campaign);
  assert.deepEqual(data.lastSelection, old.lastSelection);
  assert.deepEqual(data.stats, old.stats);
  assert.deepEqual(data.upgrades.cherry_blossom, old.upgrades.cherry_blossom);
  assert.deepEqual(p.getGlobalUpgrades(), { primary: 0, missiles: 0, emp: 0, shield: 0 });
  assert.equal(storage.getItem('earth_vanguard_profile_v3'), raw);
  assert.deepEqual(new PlayerProfile(storage).getData(), data);
});

test('níveis globais sobrevivem ao reload e troca de nave sem limitar a cinco melhorias', () => {
  const storage = new MemoryStorage({ [PLAYER_PROFILE_STORAGE_KEY]: JSON.stringify({
    globalUpgrades: { primary: 12, missiles: '6.8', emp: -1, shield: 'invalid', unknown: 99 }
  }) });
  const p = new PlayerProfile(storage);
  const expected = { primary: 12, missiles: 6, emp: 0, shield: 0 };
  assert.deepEqual(p.getGlobalUpgrades(), expected);
  const copy = p.getGlobalUpgrades(); copy.primary = 999;
  p.setSelectedShip('cherry_blossom');
  assert.deepEqual(new PlayerProfile(storage).getGlobalUpgrades(), expected);
});

test('falha ao gravar migração não remove v3 e mantém perfil utilizável', () => {
  const storage = new MemoryStorage({ earth_vanguard_profile_v3: JSON.stringify({currency: 42}) });
  storage.setItem = () => { throw new Error('quota'); };
  const p = new PlayerProfile(storage);
  assert.equal(p.getData().currency, 42);
  assert.equal(p.getGlobalUpgrades().primary, 0);
  assert.ok(storage.getItem('earth_vanguard_profile_v3'));
  assert.equal(storage.getItem(PLAYER_PROFILE_STORAGE_KEY), null);
});
