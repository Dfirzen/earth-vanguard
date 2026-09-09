import { GLOBAL_UPGRADE_CAP } from './economy.js';

export function primaryDamageMultiplier(level = 0) {
  const safeLevel = Number.isFinite(level) ? Math.max(0, Math.min(GLOBAL_UPGRADE_CAP, Math.floor(level))) : 0;
  return (80 + safeLevel * 4) / 100;
}

export function missileDamage(level = 0) {
  return Number((3 * primaryDamageMultiplier(level)).toFixed(2));
}

export function empDamage(level = 0, againstBoss = false) {
  return Number(((againstBoss ? 6 : 3) * primaryDamageMultiplier(level)).toFixed(2));
}

export function shieldDuration(level = 0) {
  const safeLevel = Number.isFinite(level) ? Math.max(0, Math.min(GLOBAL_UPGRADE_CAP, Math.floor(level))) : 0;
  return (30 + safeLevel * 2) / 10;
}
