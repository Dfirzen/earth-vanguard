// Initial tuning only; separate from score/records and future shop prices.
export const POINTS_PER_COIN = 100;
export const GLOBAL_UPGRADE_CAP = 15;
const BASE_PRICES = Object.freeze({ primary: 180, emp: 150, missiles: 240, shield: 120 });
export function upgradePrice(key, level) {
  if (!Object.hasOwn(BASE_PRICES, key) || !Number.isSafeInteger(level) || level < 0 || level >= GLOBAL_UPGRADE_CAP) return null;
  return BASE_PRICES[key] + level * 30;
}
export function scoreToCoins(points) {
  if (typeof points !== 'number' || !Number.isFinite(points) || points <= 0) return 0;
  return Math.floor(Math.min(points, Number.MAX_SAFE_INTEGER) / POINTS_PER_COIN);
}
