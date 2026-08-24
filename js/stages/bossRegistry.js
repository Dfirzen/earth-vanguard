/**
 * Registro Global de Mini-Bosses e Sistema de Elite Enemies (BossRegistry)
 * 
 * Permite que mini-bosses apresentados em fases e mundos anteriores
 * retornem dinamicamente como ELITE ENEMIES em fases futuras,
 * com vida balanceada, ataques simplificados e DROP 100% GARANTIDO de Power-Up.
 * 
 * Escalável para suportar Mundo 1, Mundo 2, Mundo 3, etc.
 */

export const BOSS_REGISTRY = [
  {
    id: 'iron_wolf',
    originWorld: 1,
    originStage: 1,
    name: 'IRON WOLF',
    spriteKey: 'boss_iron_wolf',
    width: 68,
    height: 60,
    normalHp: 140,
    eliteHp: 50, // ~35% de vida como Elite
    scoreValueNormal: 5000,
    scoreValueElite: 2000,
    eliteAttacks: ['radial', 'twin_heavy'],
    eliteReward: 'powerup'
  },
  {
    id: 'sparrow_guardian',
    originWorld: 1,
    originStage: 2,
    name: 'SPARROW GUARDIAN',
    spriteKey: 'boss_sparrow_guardian',
    width: 70,
    height: 56,
    normalHp: 165,
    eliteHp: 60,
    scoreValueNormal: 6000,
    scoreValueElite: 2400,
    eliteAttacks: ['feather_spread', 'dive_burst'],
    eliteReward: 'powerup'
  },
  {
    id: 'mountain_fang',
    originWorld: 1,
    originStage: 3,
    name: 'MOUNTAIN FANG',
    spriteKey: 'boss_mountain_fang',
    width: 74,
    height: 64,
    normalHp: 195,
    eliteHp: 75,
    scoreValueNormal: 7500,
    scoreValueElite: 2800,
    eliteAttacks: ['heavy_boulder', 'targeted_tri'],
    eliteReward: 'powerup'
  },
  {
    id: 'aqua_viper',
    originWorld: 1,
    originStage: 4,
    name: 'AQUA VIPER',
    spriteKey: 'boss_aqua_viper',
    width: 72,
    height: 66,
    normalHp: 230,
    eliteHp: 90,
    scoreValueNormal: 9000,
    scoreValueElite: 3200,
    eliteAttacks: ['water_fan', 'diagonal_venom'],
    eliteReward: 'powerup'
  },
  {
    id: 'urban_reaper',
    originWorld: 1,
    originStage: 5,
    name: 'URBAN REAPER',
    spriteKey: 'boss_urban_reaper',
    width: 72,
    height: 62,
    normalHp: 270,
    eliteHp: 105,
    scoreValueNormal: 11000,
    scoreValueElite: 3600,
    eliteAttacks: ['lateral_strafe', 'pulse_salvo'],
    eliteReward: 'powerup'
  },
  {
    id: 'raven_striker',
    originWorld: 1,
    originStage: 6,
    name: 'RAVEN STRIKER',
    spriteKey: 'boss_raven_striker',
    width: 76,
    height: 62,
    normalHp: 320,
    eliteHp: 125,
    scoreValueNormal: 13000,
    scoreValueElite: 4000,
    eliteAttacks: ['spiral_feather', 'swoop_burst'],
    eliteReward: 'powerup'
  },
  {
    id: 'war_hammer',
    originWorld: 1,
    originStage: 7,
    name: 'WAR HAMMER',
    spriteKey: 'boss_war_hammer',
    width: 82,
    height: 70,
    normalHp: 370,
    eliteHp: 145,
    scoreValueNormal: 15000,
    scoreValueElite: 4500,
    eliteAttacks: ['quad_cannon', 'multi_flak'],
    eliteReward: 'powerup'
  },
  {
    id: 'xeno_hunter',
    originWorld: 1,
    originStage: 8,
    name: 'XENO HUNTER',
    spriteKey: 'boss_xeno_hunter',
    width: 78,
    height: 68,
    normalHp: 420,
    eliteHp: 165,
    scoreValueNormal: 18000,
    scoreValueElite: 5000,
    eliteAttacks: ['phase_burst', 'tracking_needles'],
    eliteReward: 'powerup'
  },
  {
    id: 'dread_talon',
    originWorld: 1,
    originStage: 9,
    name: 'DREAD TALON',
    spriteKey: 'boss_dread_talon',
    width: 84,
    height: 72,
    normalHp: 480,
    eliteHp: 190,
    scoreValueNormal: 22000,
    scoreValueElite: 6000,
    eliteAttacks: ['vortex_rings', 'lance_beam'],
    eliteReward: 'powerup'
  }
];

/**
 * Retorna a lista de mini-bosses elegíveis para aparecerem como Elite Enemies
 * na fase atual (apenas chefes que foram apresentados em fases ou mundos anteriores).
 */
export function getAvailableEliteBosses(currentWorld, currentStage) {
  return BOSS_REGISTRY.filter(boss => {
    if (boss.originWorld < currentWorld) return true;
    if (boss.originWorld === currentWorld && boss.originStage < currentStage) return true;
    return false;
  });
}

/**
 * Escolhe aleatoriamente um mini-boss elegível para aparecer como Elite Enemy
 */
export function getRandomEliteConfig(currentWorld, currentStage) {
  const available = getAvailableEliteBosses(currentWorld, currentStage);
  if (!available || available.length === 0) return null;

  const choice = available[Math.floor(Math.random() * available.length)];
  return {
    key: choice.id,
    name: `${choice.name}`,
    title: '[ELITE]',
    isFinalBoss: false,
    isElite: true,
    maxHp: choice.eliteHp,
    scoreValue: choice.scoreValueElite,
    spriteKey: choice.spriteKey,
    width: choice.width,
    height: choice.height,
    attacks: choice.eliteAttacks,
    guaranteedReward: 'powerup'
  };
}
