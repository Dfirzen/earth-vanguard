import { scoreToCoins, upgradePrice } from './economy.js';

const PROFILE_VERSION = 4;
const PROFILE_STORAGE_KEY = 'earth_vanguard_profile_v4';
const PREVIOUS_PROFILE_STORAGE_KEY = 'earth_vanguard_profile_v3';
const LEGACY_PROGRESS_KEY = 'earth_vanguard_progress_v2';
const LEGACY_STAGE_KEY = 'earth_vanguard_unlocked_stage';
const LEGACY_HIGH_SCORE_KEY = 'earth_vanguard_highscore';

const DEFAULT_SHIP_ID = 'vanguard_blue';
const UPGRADE_KEYS = ['primary', 'missiles', 'emp', 'shield'];

function toSafeInteger(value, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createWorldProgress(unlockedStage = 1) {
  return {
    sideAUnlockedStage: toSafeInteger(unlockedStage, 1, 1, 999),
    sideBUnlocked: false,
    sideBUnlockedStage: 1,
    ratings: { A: {}, B: {} },
    highScores: { A: {}, B: {} }
  };
}

export function createDefaultProfile() {
  return {
    version: PROFILE_VERSION,
    currency: 0,
    rewardedAttempts: [],
    globalUpgrades: { primary: 0, missiles: 0, emp: 0, shield: 0 },
    selectedShip: DEFAULT_SHIP_ID,
    lastSelection: {
      worldId: 1,
      side: 'A',
      stage: 1
    },
    campaign: {
      1: createWorldProgress(1)
    },
    upgrades: {
      [DEFAULT_SHIP_ID]: {
        primary: 0,
        missiles: 0,
        emp: 0,
        shield: 0
      }
    },
    stats: {
      highScore: 0
    }
  };
}

function sanitizeRatings(value) {
  if (!isObject(value)) return {};
  const result = {};
  for (const [stage, stars] of Object.entries(value)) {
    const stageNumber = toSafeInteger(stage, 0, 1, 999);
    if (stageNumber > 0) result[stageNumber] = toSafeInteger(stars, 0, 0, 5);
  }
  return result;
}

function sanitizeHighScores(value) {
  if (!isObject(value)) return {};
  const result = {};
  for (const [stage, score] of Object.entries(value)) {
    const stageNumber = toSafeInteger(stage, 0, 1, 999);
    if (stageNumber > 0) result[stageNumber] = toSafeInteger(score, 0);
  }
  return result;
}

function sanitizeWorldProgress(value) {
  const source = isObject(value) ? value : {};
  const ratings = isObject(source.ratings) ? source.ratings : {};
  const highScores = isObject(source.highScores) ? source.highScores : {};

  return {
    sideAUnlockedStage: toSafeInteger(source.sideAUnlockedStage, 1, 1, 999),
    sideBUnlocked: source.sideBUnlocked === true,
    sideBUnlockedStage: toSafeInteger(source.sideBUnlockedStage, 1, 1, 999),
    ratings: {
      A: sanitizeRatings(ratings.A),
      B: sanitizeRatings(ratings.B)
    },
    highScores: {
      A: sanitizeHighScores(highScores.A),
      B: sanitizeHighScores(highScores.B)
    }
  };
}

function sanitizeCampaign(value) {
  const result = {};
  if (isObject(value)) {
    for (const [worldId, worldProgress] of Object.entries(value)) {
      const id = toSafeInteger(worldId, 0, 1, 999);
      if (id > 0) result[id] = sanitizeWorldProgress(worldProgress);
    }
  }
  if (!result[1]) result[1] = createWorldProgress(1);
  return result;
}

function sanitizeUpgrades(value) {
  const result = {};
  if (isObject(value)) {
    for (const [shipId, shipUpgrades] of Object.entries(value)) {
      if (!shipId || !isObject(shipUpgrades)) continue;
      result[shipId] = {};
      for (const key of UPGRADE_KEYS) {
        result[shipId][key] = toSafeInteger(shipUpgrades[key], 0, 0, 5);
      }
    }
  }
  if (!result[DEFAULT_SHIP_ID]) {
    result[DEFAULT_SHIP_ID] = { primary: 0, missiles: 0, emp: 0, shield: 0 };
  }
  return result;
}

export function sanitizeProfile(value) {
  const source = isObject(value) ? value : {};
  const selection = isObject(source.lastSelection) ? source.lastSelection : {};
  const stats = isObject(source.stats) ? source.stats : {};

  return {
    version: PROFILE_VERSION,
    currency: toSafeInteger(source.currency, 0),
    rewardedAttempts: Array.isArray(source.rewardedAttempts)
      ? [...new Set(source.rewardedAttempts.filter(id => typeof id === 'string' && id.length > 0 && id.length <= 100))] : [],
    globalUpgrades: sanitizeGlobalUpgrades(source.globalUpgrades),
    selectedShip: typeof source.selectedShip === 'string' && source.selectedShip
      ? source.selectedShip
      : DEFAULT_SHIP_ID,
    lastSelection: {
      worldId: toSafeInteger(selection.worldId, 1, 1, 999),
      side: selection.side === 'B' ? 'B' : 'A',
      stage: toSafeInteger(selection.stage, 1, 1, 999)
    },
    campaign: sanitizeCampaign(source.campaign),
    upgrades: sanitizeUpgrades(source.upgrades),
    stats: {
      highScore: toSafeInteger(stats.highScore, 0)
    }
  };
}

function sanitizeGlobalUpgrades(value) {
  const source = isObject(value) ? value : {};
  return Object.fromEntries(UPGRADE_KEYS.map(key => [key, toSafeInteger(source[key], 0)]));
}

function migrateLegacyProgress(progress, profile) {
  if (!isObject(progress)) return profile;

  const unlockedStages = isObject(progress.unlockedStages) ? progress.unlockedStages : {};
  for (const [worldId, unlockedStage] of Object.entries(unlockedStages)) {
    const id = toSafeInteger(worldId, 0, 1, 999);
    if (id > 0) profile.campaign[id] = createWorldProgress(unlockedStage);
  }

  profile.lastSelection.worldId = toSafeInteger(progress.currentWorld, 1, 1, 999);
  profile.lastSelection.stage = toSafeInteger(progress.currentStage, 1, 1, 999);
  return profile;
}

function getBrowserStorage() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

/**
 * Fonte única de verdade para progresso permanente do jogador.
 * Faz leitura defensiva, migra chaves legadas e mantém fallback em memória
 * quando localStorage não está disponível.
 */
export class PlayerProfile {
  constructor(storage = getBrowserStorage()) {
    this.storage = storage;
    this.profile = this.load();
  }

  load() {
    // Retain v3 unchanged as a migration backup, including when v4 cannot be saved.
    const stored = this.readJson(PROFILE_STORAGE_KEY) || this.readJson(PREVIOUS_PROFILE_STORAGE_KEY);
    if (stored) {
      const profile = sanitizeProfile(stored);
      this.write(profile);
      return profile;
    }

    const profile = createDefaultProfile();
    const legacyProgress = this.readJson(LEGACY_PROGRESS_KEY);
    migrateLegacyProgress(legacyProgress, profile);

    if (!legacyProgress) {
      const legacyStage = this.readNumber(LEGACY_STAGE_KEY);
      if (legacyStage !== null) profile.campaign[1].sideAUnlockedStage = Math.max(1, legacyStage);
    }

    const legacyHighScore = this.readNumber(LEGACY_HIGH_SCORE_KEY);
    if (legacyHighScore !== null) profile.stats.highScore = Math.max(0, legacyHighScore);

    const sanitized = sanitizeProfile(profile);
    if (this.write(sanitized)) this.removeLegacyKeys();
    return sanitized;
  }

  readJson(key) {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return isObject(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  readNumber(key) {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(key);
      if (raw === null) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? Math.floor(parsed) : null;
    } catch {
      return null;
    }
  }

  write(profile = this.profile) {
    if (!this.storage) return false;
    try {
      this.storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      return true;
    } catch {
      return false;
    }
  }

  save() {
    this.profile = sanitizeProfile(this.profile);
    return this.write(this.profile);
  }

  removeLegacyKeys() {
    if (!this.storage) return;
    try {
      this.storage.removeItem(LEGACY_PROGRESS_KEY);
      this.storage.removeItem(LEGACY_STAGE_KEY);
      this.storage.removeItem(LEGACY_HIGH_SCORE_KEY);
    } catch {
      // O perfil atual já está válido em memória; falha de limpeza não bloqueia o jogo.
    }
  }

  getData() {
    return clone(this.profile);
  }

  // One set for the player, independent of selectedShip. No purchase API yet.
  getGlobalUpgrades() {
    return clone(this.profile.globalUpgrades);
  }

  purchaseGlobalUpgrade(key, expectedLevel) {
    if (!UPGRADE_KEYS.includes(key)) return { ok: false, reason: 'invalid' };
    const level = this.profile.globalUpgrades[key];
    if (expectedLevel !== level) return { ok: false, reason: 'stale' };
    const price = upgradePrice(key, level);
    if (price === null) return { ok: false, reason: 'limit' };
    if (this.profile.currency < price) return { ok: false, reason: 'funds' };
    const next = clone(this.profile);
    next.currency -= price;
    next.globalUpgrades[key]++;
    // A failed write must not spend coins or grant an unsaved level.
    if (!this.write(next)) return { ok: false, reason: 'storage' };
    this.profile = next;
    return { ok: true, level: level + 1, price };
  }

  creditAttempt(attemptId, points) {
    if (typeof attemptId !== 'string' || !attemptId || attemptId.length > 100
      || this.profile.rewardedAttempts.includes(attemptId)) return { coins: 0, duplicate: true, saved: true };
    const coins = Math.min(scoreToCoins(points), Number.MAX_SAFE_INTEGER - this.profile.currency);
    this.profile.currency += coins;
    this.profile.rewardedAttempts.push(attemptId);
    return { coins, duplicate: false, saved: this.save() };
  }

  getWorldProgress(worldId = 1) {
    const id = toSafeInteger(worldId, 1, 1, 999);
    if (!this.profile.campaign[id]) this.profile.campaign[id] = createWorldProgress(1);
    return this.profile.campaign[id];
  }

  getUnlockedStage(worldId = 1, side = 'A') {
    const world = this.getWorldProgress(worldId);
    return side === 'B' ? world.sideBUnlockedStage : world.sideAUnlockedStage;
  }

  unlockStage(worldId = 1, stageNumber = 1, side = 'A') {
    const world = this.getWorldProgress(worldId);
    const key = side === 'B' ? 'sideBUnlockedStage' : 'sideAUnlockedStage';
    const next = toSafeInteger(stageNumber, 1, 1, 999);
    if (next <= world[key]) return false;
    world[key] = next;
    this.save();
    return true;
  }

  setLastSelection(worldId = 1, stage = 1, side = 'A') {
    this.profile.lastSelection = {
      worldId: toSafeInteger(worldId, 1, 1, 999),
      side: side === 'B' ? 'B' : 'A',
      stage: toSafeInteger(stage, 1, 1, 999)
    };
    this.save();
  }

  getSelectedShip() {
    return this.profile.selectedShip;
  }

  setSelectedShip(shipId) {
    if (typeof shipId !== 'string' || !shipId) return false;
    if (this.profile.selectedShip === shipId) return false;
    this.profile.selectedShip = shipId;
    this.save();
    return true;
  }

  getHighScore() {
    return this.profile.stats.highScore;
  }

  updateHighScore(score) {
    const next = toSafeInteger(score, 0);
    if (next <= this.profile.stats.highScore) return false;
    this.profile.stats.highScore = next;
    this.save();
    return true;
  }
}

export const PLAYER_PROFILE_VERSION = PROFILE_VERSION;
export const PLAYER_PROFILE_STORAGE_KEY = PROFILE_STORAGE_KEY;
