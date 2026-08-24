/**
 * Definição de Dados do Mundo 1: TERRA (10 Fases)
 * 
 * Estrutura de dados modular que define cada uma das 10 fases:
 * - Nome e subtítulo do bioma
 * - Identificador de cenário para o Background Parallax
 * - Composição de inimigos e ondas
 * - Configurações detalhadas dos Mini-Bosses e do Boss Final TERRA BREAKER
 */

export const WORLD_1_STAGES = [
  {
    id: 1,
    world: 1,
    stage: 1,
    name: 'FLORESTA',
    title: 'STAGE 01: FLORESTA',
    subtitle: 'Primeiro contato com a invasão',
    biome: 'forest',
    wavesCount: 3,
    enemiesPerWave: 14,
    spawnInterval: 1.2,
    enemyPool: [
      { type: 'basic', weight: 0.6 },
      { type: 'fast', weight: 0.4 }
    ],
    bossConfig: {
      key: 'iron_wolf',
      name: 'IRON WOLF',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 140,
      scoreValue: 5000,
      spriteKey: 'boss_iron_wolf',
      width: 72,
      height: 64,
      attacks: ['radial', 'twin_heavy', 'arc_sweep']
    }
  },
  {
    id: 2,
    world: 1,
    stage: 2,
    name: 'ESTRADA DA FLORESTA',
    title: 'STAGE 02: ESTRADA DA FLORESTA',
    subtitle: 'Avanço pelas rodovias abandonadas',
    biome: 'road',
    wavesCount: 3,
    enemiesPerWave: 15,
    spawnInterval: 1.1,
    enemyPool: [
      { type: 'basic', weight: 0.4 },
      { type: 'fast', weight: 0.35 },
      { type: 'shooter', weight: 0.25 }
    ],
    bossConfig: {
      key: 'sparrow_guardian',
      name: 'SPARROW GUARDIAN',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 165,
      scoreValue: 6000,
      spriteKey: 'boss_sparrow_guardian',
      width: 74,
      height: 60,
      attacks: ['feather_spread', 'dive_burst', 'rapid_darts']
    }
  },
  {
    id: 3,
    world: 1,
    stage: 3,
    name: 'MONTANHAS',
    title: 'STAGE 03: MONTANHAS',
    subtitle: 'Desfiladeiros e picos rochosos',
    biome: 'mountain',
    wavesCount: 3,
    enemiesPerWave: 16,
    spawnInterval: 1.0,
    enemyPool: [
      { type: 'basic', weight: 0.3 },
      { type: 'fast', weight: 0.25 },
      { type: 'shooter', weight: 0.25 },
      { type: 'heavy', weight: 0.2 }
    ],
    bossConfig: {
      key: 'mountain_fang',
      name: 'MOUNTAIN FANG',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 195,
      scoreValue: 7500,
      spriteKey: 'boss_mountain_fang',
      width: 78,
      height: 68,
      attacks: ['heavy_boulder', 'targeted_tri', 'frontal_shockwave']
    }
  },
  {
    id: 4,
    world: 1,
    stage: 4,
    name: 'REPRESA',
    title: 'STAGE 04: REPRESA',
    subtitle: 'Instalações hidráulicas e fluviais',
    biome: 'dam',
    wavesCount: 3,
    enemiesPerWave: 17,
    spawnInterval: 0.95,
    enemyPool: [
      { type: 'basic', weight: 0.25 },
      { type: 'fast', weight: 0.3 },
      { type: 'shooter', weight: 0.3 },
      { type: 'kamikaze', weight: 0.15 }
    ],
    bossConfig: {
      key: 'aqua_viper',
      name: 'AQUA VIPER',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 230,
      scoreValue: 9000,
      spriteKey: 'boss_aqua_viper',
      width: 76,
      height: 70,
      attacks: ['water_fan', 'diagonal_venom', 'sinusoidal_barrage']
    }
  },
  {
    id: 5,
    world: 1,
    stage: 5,
    name: 'CIDADE PERIFÉRICA',
    title: 'STAGE 05: CIDADE PERIFÉRICA',
    subtitle: 'Invasão nos subúrbios urbanos',
    biome: 'city',
    wavesCount: 3,
    enemiesPerWave: 18,
    spawnInterval: 0.9,
    enemyPool: [
      { type: 'basic', weight: 0.2 },
      { type: 'fast', weight: 0.25 },
      { type: 'shooter', weight: 0.3 },
      { type: 'heavy', weight: 0.15 },
      { type: 'kamikaze', weight: 0.1 }
    ],
    bossConfig: {
      key: 'urban_reaper',
      name: 'URBAN REAPER',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 270,
      scoreValue: 11000,
      spriteKey: 'boss_urban_reaper',
      width: 76,
      height: 66,
      attacks: ['lateral_strafe', 'cross_fire', 'pulse_salvo']
    }
  },
  {
    id: 6,
    world: 1,
    stage: 6,
    name: 'CIDADE DESTRUÍDA',
    title: 'STAGE 06: CIDADE DESTRUÍDA',
    subtitle: 'Ruínas e áreas sob intenso bombardeio',
    biome: 'ruins',
    wavesCount: 3,
    enemiesPerWave: 19,
    spawnInterval: 0.85,
    enemyPool: [
      { type: 'basic', weight: 0.15 },
      { type: 'fast', weight: 0.25 },
      { type: 'shooter', weight: 0.3 },
      { type: 'heavy', weight: 0.18 },
      { type: 'kamikaze', weight: 0.12 }
    ],
    bossConfig: {
      key: 'raven_striker',
      name: 'RAVEN STRIKER',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 320,
      scoreValue: 13000,
      spriteKey: 'boss_raven_striker',
      width: 80,
      height: 66,
      attacks: ['spiral_feather', 'swoop_burst', 'pinning_laser']
    }
  },
  {
    id: 7,
    world: 1,
    stage: 7,
    name: 'BASE MILITAR',
    title: 'STAGE 07: BASE MILITAR',
    subtitle: 'Última linha de defesa terrestre',
    biome: 'military',
    wavesCount: 3,
    enemiesPerWave: 20,
    spawnInterval: 0.82,
    enemyPool: [
      { type: 'basic', weight: 0.1 },
      { type: 'fast', weight: 0.2 },
      { type: 'shooter', weight: 0.3 },
      { type: 'heavy', weight: 0.25 },
      { type: 'kamikaze', weight: 0.15 }
    ],
    bossConfig: {
      key: 'war_hammer',
      name: 'WAR HAMMER',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 370,
      scoreValue: 15000,
      spriteKey: 'boss_war_hammer',
      width: 86,
      height: 74,
      attacks: ['quad_cannon', 'heavy_mortar', 'multi_flak']
    }
  },
  {
    id: 8,
    world: 1,
    stage: 8,
    name: 'COMPLEXO ALIENÍGENA',
    title: 'STAGE 08: COMPLEXO ALIENÍGENA',
    subtitle: 'Entrada na infraestrutura extraterrestre',
    biome: 'alien_complex',
    wavesCount: 3,
    enemiesPerWave: 21,
    spawnInterval: 0.78,
    enemyPool: [
      { type: 'basic', weight: 0.1 },
      { type: 'fast', weight: 0.25 },
      { type: 'shooter', weight: 0.3 },
      { type: 'heavy', weight: 0.2 },
      { type: 'kamikaze', weight: 0.15 }
    ],
    bossConfig: {
      key: 'xeno_hunter',
      name: 'XENO HUNTER',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 420,
      scoreValue: 18000,
      spriteKey: 'boss_xeno_hunter',
      width: 82,
      height: 72,
      attacks: ['phase_burst', 'crystal_arc', 'tracking_needles']
    }
  },
  {
    id: 9,
    world: 1,
    stage: 9,
    name: 'BASE ALIENÍGENA',
    title: 'STAGE 09: BASE ALIENÍGENA',
    subtitle: 'Coração do território ocupado',
    biome: 'alien_base',
    wavesCount: 3,
    enemiesPerWave: 22,
    spawnInterval: 0.75,
    enemyPool: [
      { type: 'basic', weight: 0.1 },
      { type: 'fast', weight: 0.2 },
      { type: 'shooter', weight: 0.35 },
      { type: 'heavy', weight: 0.2 },
      { type: 'kamikaze', weight: 0.15 }
    ],
    bossConfig: {
      key: 'dread_talon',
      name: 'DREAD TALON',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 480,
      scoreValue: 22000,
      spriteKey: 'boss_dread_talon',
      width: 88,
      height: 76,
      attacks: ['claw_wave', 'vortex_rings', 'lance_beam']
    }
  },
  {
    id: 10,
    world: 1,
    stage: 10,
    name: 'FORTALEZA ALIENÍGENA',
    title: 'STAGE 10: FORTALEZA ALIENÍGENA',
    subtitle: 'Confronto final contra o invasor',
    biome: 'alien_fortress',
    wavesCount: 2, // Onda curta pré-boss para clima épico
    enemiesPerWave: 16,
    spawnInterval: 0.8,
    enemyPool: [
      { type: 'fast', weight: 0.25 },
      { type: 'shooter', weight: 0.35 },
      { type: 'heavy', weight: 0.25 },
      { type: 'kamikaze', weight: 0.15 }
    ],
    bossConfig: {
      key: 'terra_breaker',
      name: 'TERRA BREAKER',
      title: '[WORLD 1 BOSS]',
      isFinalBoss: true,
      maxHp: 650,
      scoreValue: 35000,
      spriteKey: 'boss_terra_breaker',
      width: 108,
      height: 92,
      phases: 3,
      attacks: ['rail_plasma', 'spore_cluster', 'lateral_sweep', 'flower_spiral', 'overdrive_burst']
    }
  }
];

export function getStageConfig(stageNumber) {
  return WORLD_1_STAGES.find(s => s.stage === stageNumber) || WORLD_1_STAGES[0];
}
