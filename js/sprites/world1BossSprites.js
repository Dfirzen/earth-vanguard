import { createCanvas } from './spriteUtils.js';

/**
 * Fábrica de Sprites Procedurais dos Chefes do Mundo 1 (Terra)
 * 
 * Contém o desenho em Pixel Art de todos os 10 chefes de Earth Vanguard:
 * 1. Iron Wolf
 * 2. Sparrow Guardian
 * 3. Mountain Fang
 * 4. Aqua Viper
 * 5. Urban Reaper
 * 6. Raven Striker
 * 7. War Hammer
 * 8. Xeno Hunter
 * 9. Dread Talon
 * 10. Terra Breaker
 */

export function generateWorld1BossSprites() {
  return {
    boss_iron_wolf: createBossIronWolfSprite(),
    boss_sparrow_guardian: createBossSparrowGuardianSprite(),
    boss_mountain_fang: createBossMountainFangSprite(),
    boss_aqua_viper: createBossAquaViperSprite(),
    boss_urban_reaper: createBossUrbanReaperSprite(),
    boss_raven_striker: createBossRavenStrikerSprite(),
    boss_war_hammer: createBossWarHammerSprite(),
    boss_xeno_hunter: createBossXenoHunterSprite(),
    boss_dread_talon: createBossDreadTalonSprite(),
    boss_terra_breaker: createBossTerraBreakerSprite()
  };
}

function createBossIronWolfSprite() {
  const { canvas, ctx } = createCanvas(72, 64);
  
  // Mini-Boss 'Iron Wolf' (Blindagem Titânica e Asas de Predador)
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(24, 6, 24, 50);
  ctx.fillRect(16, 16, 40, 36);
  ctx.fillRect(8, 26, 56, 22);

  ctx.fillStyle = '#485460';
  ctx.fillRect(26, 10, 20, 42);
  ctx.fillRect(12, 28, 48, 16);

  // Asas e garras metálicas frontais
  ctx.fillStyle = '#d63031';
  ctx.fillRect(4, 32, 8, 24);
  ctx.fillRect(60, 32, 8, 24);
  ctx.fillRect(0, 44, 4, 16);
  ctx.fillRect(68, 44, 4, 16);

  // Baterias de Canhões Pesados
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(14, 48, 6, 12);
  ctx.fillRect(52, 48, 6, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(16, 58, 2, 4);
  ctx.fillRect(54, 58, 2, 4);

  // Núcleo Central de Reator Quântico
  ctx.fillStyle = '#ff9f1a';
  ctx.fillRect(30, 26, 12, 12);
  ctx.fillStyle = '#fff200';
  ctx.fillRect(33, 29, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(35, 31, 2, 2);

  // Sensores de Olho de Lobo Cibernético
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(28, 18, 4, 3);
  ctx.fillRect(40, 18, 4, 3);

  return canvas;
}

function createBossSparrowGuardianSprite() {
  const { canvas, ctx } = createCanvas(74, 60);
  
  ctx.fillStyle = '#2f3542';
  ctx.fillRect(26, 8, 22, 44);
  ctx.fillRect(18, 16, 38, 28);
  ctx.fillRect(10, 24, 54, 18);

  // Fuselagem bronze militar / olive
  ctx.fillStyle = '#57606f';
  ctx.fillRect(28, 12, 18, 36);
  ctx.fillRect(14, 26, 46, 12);

  // Asas em formato de ave com lâminas afiadas
  ctx.fillStyle = '#e58e26';
  ctx.fillRect(4, 20, 10, 28);
  ctx.fillRect(60, 20, 10, 28);
  ctx.fillRect(0, 32, 6, 20);
  ctx.fillRect(68, 32, 6, 20);

  // Garras / Canhões de Penas de Plasma
  ctx.fillStyle = '#ff4757';
  ctx.fillRect(12, 44, 4, 12);
  ctx.fillRect(58, 44, 4, 12);
  ctx.fillStyle = '#ffa502';
  ctx.fillRect(20, 48, 6, 8);
  ctx.fillRect(48, 48, 6, 8);

  // Visor Sensor Predatório Esmeralda
  ctx.fillStyle = '#00b894';
  ctx.fillRect(32, 16, 10, 4);
  ctx.fillStyle = '#55efc4';
  ctx.fillRect(35, 17, 4, 2);

  // Propulsores Traseiros
  ctx.fillStyle = '#ff6348';
  ctx.fillRect(30, 2, 4, 6);
  ctx.fillRect(40, 2, 4, 6);

  return canvas;
}

function createBossMountainFangSprite() {
  const { canvas, ctx } = createCanvas(78, 68);
  
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(22, 6, 34, 54);
  ctx.fillRect(12, 14, 54, 38);
  ctx.fillRect(4, 24, 70, 22);

  // Placas de rocha e liga pesada
  ctx.fillStyle = '#485460';
  ctx.fillRect(24, 10, 30, 44);
  ctx.fillRect(14, 20, 50, 22);

  // Presas dianteiras / Ariete de perfuração
  ctx.fillStyle = '#747d8c';
  ctx.fillRect(20, 52, 8, 14);
  ctx.fillRect(50, 52, 8, 14);
  ctx.fillRect(30, 54, 18, 10);

  // Núcleo de Magma e dutos incandescentes
  ctx.fillStyle = '#eb4d4b';
  ctx.fillRect(32, 28, 14, 14);
  ctx.fillStyle = '#ff793f';
  ctx.fillRect(35, 31, 8, 8);
  ctx.fillStyle = '#fffa65';
  ctx.fillRect(37, 33, 4, 4);

  // Baterias de Canhões de Rocha Pesada
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(6, 40, 6, 14);
  ctx.fillRect(66, 40, 6, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(8, 52, 2, 4);
  ctx.fillRect(68, 52, 2, 4);

  return canvas;
}

function createBossAquaViperSprite() {
  const { canvas, ctx } = createCanvas(76, 70);
  
  ctx.fillStyle = '#0c2461';
  ctx.fillRect(28, 4, 20, 58);
  ctx.fillRect(18, 16, 40, 38);
  ctx.fillRect(10, 28, 56, 18);

  // Revestimento azul marinho e turquesa
  ctx.fillStyle = '#1e3799';
  ctx.fillRect(30, 8, 16, 50);
  ctx.fillRect(20, 20, 36, 30);

  // Aletas serpentinas e garras hidrodinâmicas
  ctx.fillStyle = '#00d2d3';
  ctx.fillRect(6, 22, 10, 32);
  ctx.fillRect(60, 22, 10, 32);
  ctx.fillRect(2, 36, 6, 20);
  ctx.fillRect(68, 36, 6, 20);

  // Injetores de Veneno / Canhões de Plasma Aquático
  ctx.fillStyle = '#10ac84';
  ctx.fillRect(22, 54, 6, 14);
  ctx.fillRect(48, 54, 6, 14);
  ctx.fillStyle = '#54a0ff';
  ctx.fillRect(34, 58, 8, 10);

  // Núcleo Bio-Aquático Pulsante
  ctx.fillStyle = '#2e86de';
  ctx.fillRect(32, 26, 12, 14);
  ctx.fillStyle = '#48dbfb';
  ctx.fillRect(35, 29, 6, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(37, 31, 2, 4);

  // Olhos de Serpente Ciber-Óptica
  ctx.fillStyle = '#00ff88';
  ctx.fillRect(30, 14, 4, 3);
  ctx.fillRect(42, 14, 4, 3);

  return canvas;
}

function createBossUrbanReaperSprite() {
  const { canvas, ctx } = createCanvas(76, 66);
  
  ctx.fillStyle = '#0a0d1a';
  ctx.fillRect(26, 6, 24, 48);
  ctx.fillRect(16, 14, 44, 32);
  ctx.fillRect(8, 22, 60, 18);

  // Armadura composta de carbono
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(28, 10, 20, 40);
  ctx.fillRect(18, 18, 40, 22);

  // Asas Delta Stealth com garras urbanas
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(4, 18, 8, 32);
  ctx.fillRect(64, 18, 8, 32);
  ctx.fillRect(0, 32, 6, 20);
  ctx.fillRect(70, 32, 6, 20);

  // Canhões de Varredura Urbana
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(14, 46, 6, 14);
  ctx.fillRect(56, 46, 6, 14);
  ctx.fillRect(32, 50, 12, 10);

  // Visor HUD Carmesim Tático
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(30, 18, 16, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(35, 19, 6, 2);

  // Reator Central Sub-Urbano
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(33, 28, 10, 10);
  ctx.fillStyle = '#fff200';
  ctx.fillRect(36, 31, 4, 4);

  return canvas;
}

function createBossRavenStrikerSprite() {
  const { canvas, ctx } = createCanvas(80, 66);
  
  ctx.fillStyle = '#181326';
  ctx.fillRect(28, 6, 24, 50);
  ctx.fillRect(18, 14, 44, 34);
  ctx.fillRect(10, 22, 60, 20);

  // Fuselagem plumagem de titânio violeta
  ctx.fillStyle = '#40407a';
  ctx.fillRect(30, 10, 20, 42);
  ctx.fillRect(20, 18, 40, 24);

  // Asas de Corvo com Foices de Energia
  ctx.fillStyle = '#706fd3';
  ctx.fillRect(4, 16, 10, 34);
  ctx.fillRect(66, 16, 10, 34);
  ctx.fillStyle = '#ff5252';
  ctx.fillRect(0, 28, 6, 26);
  ctx.fillRect(74, 28, 6, 26);

  // Bico e Pods de Disparo em Espiral
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(35, 52, 10, 12);
  ctx.fillRect(16, 46, 6, 12);
  ctx.fillRect(58, 46, 6, 12);

  // Olhos Cibernéticos Agressivos
  ctx.fillStyle = '#ff5252';
  ctx.fillRect(32, 16, 4, 4);
  ctx.fillRect(44, 16, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(33, 17, 2, 2);
  ctx.fillRect(45, 17, 2, 2);

  // Núcleo de Vórtice Escuro
  ctx.fillStyle = '#ff793f';
  ctx.fillRect(34, 28, 12, 12);
  ctx.fillStyle = '#fffa65';
  ctx.fillRect(37, 31, 6, 6);

  return canvas;
}

function createBossWarHammerSprite() {
  const { canvas, ctx } = createCanvas(86, 74);
  
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(24, 6, 38, 60);
  ctx.fillRect(12, 14, 62, 44);
  ctx.fillRect(4, 22, 78, 28);

  // Placas de blindagem militar cinza-aço
  ctx.fillStyle = '#485460';
  ctx.fillRect(26, 10, 34, 52);
  ctx.fillRect(14, 18, 58, 32);

  // Listras de Alerta Tático (Amarelo e Preto)
  ctx.fillStyle = '#fbc531';
  ctx.fillRect(30, 24, 26, 6);
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(34, 24, 4, 6);
  ctx.fillRect(42, 24, 4, 6);
  ctx.fillRect(50, 24, 4, 6);

  // 4 Baterias de Canhões Pesados (Sponsons Laterais)
  ctx.fillStyle = '#e84118';
  ctx.fillRect(6, 42, 8, 22);
  ctx.fillRect(72, 42, 8, 22);
  ctx.fillRect(18, 48, 8, 18);
  ctx.fillRect(60, 48, 8, 18);

  // Canhão de Cerco Central (Morteiro)
  ctx.fillStyle = '#c23616';
  ctx.fillRect(36, 56, 14, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(40, 68, 6, 4);

  // Ponte de Comando Blindada
  ctx.fillStyle = '#00d2d3';
  ctx.fillRect(34, 12, 18, 6);

  return canvas;
}

function createBossXenoHunterSprite() {
  const { canvas, ctx } = createCanvas(82, 72);
  
  ctx.fillStyle = '#2c003e';
  ctx.fillRect(26, 6, 30, 56);
  ctx.fillRect(16, 14, 50, 40);
  ctx.fillRect(8, 22, 66, 24);

  // Carapaça orgânico-metálica
  ctx.fillStyle = '#512b58';
  ctx.fillRect(28, 10, 26, 48);
  ctx.fillRect(18, 18, 46, 30);

  // Mandíbulas e tentáculos cristalinos laterais
  ctx.fillStyle = '#8b008b';
  ctx.fillRect(4, 18, 10, 38);
  ctx.fillRect(68, 18, 10, 38);
  ctx.fillStyle = '#e040fb';
  ctx.fillRect(0, 30, 6, 30);
  ctx.fillRect(76, 30, 6, 30);

  // Cristais de Foco de Plasma
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(14, 48, 6, 16);
  ctx.fillRect(62, 48, 6, 16);
  ctx.fillRect(34, 56, 14, 14);

  // Coração Biomecânico Pulsante
  ctx.fillStyle = '#ff007f';
  ctx.fillRect(33, 26, 16, 16);
  ctx.fillStyle = '#ea80fc';
  ctx.fillRect(37, 30, 8, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(39, 32, 4, 4);

  return canvas;
}

function createBossDreadTalonSprite() {
  const { canvas, ctx } = createCanvas(88, 76);
  
  ctx.fillStyle = '#051d18';
  ctx.fillRect(28, 6, 32, 60);
  ctx.fillRect(16, 14, 56, 44);
  ctx.fillRect(6, 22, 76, 28);

  // Placas esmeralda / obsidiana alien
  ctx.fillStyle = '#0a3d36';
  ctx.fillRect(30, 10, 28, 52);
  ctx.fillRect(18, 18, 52, 34);

  // Grandes Garras de Energia 'Talon'
  ctx.fillStyle = '#00e676';
  ctx.fillRect(4, 16, 10, 44);
  ctx.fillRect(74, 16, 10, 44);
  ctx.fillStyle = '#69f0ae';
  ctx.fillRect(0, 32, 6, 34);
  ctx.fillRect(82, 32, 6, 34);

  // Projetores Triplos de Lança de Plasma
  ctx.fillStyle = '#00bfa5';
  ctx.fillRect(18, 50, 8, 18);
  ctx.fillRect(62, 50, 8, 18);
  ctx.fillRect(38, 58, 12, 16);

  // Núcleo de Vórtice Quântico
  ctx.fillStyle = '#76ff03';
  ctx.fillRect(34, 26, 20, 18);
  ctx.fillStyle = '#b9f6ca';
  ctx.fillRect(38, 30, 12, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(42, 33, 4, 4);

  return canvas;
}

function createBossTerraBreakerSprite() {
  const { canvas, ctx } = createCanvas(108, 92);
  
  // BOSS FINAL DO MUNDO 1: 'TERRA BREAKER' (Grande Encouraçado Flagship Alienígena)
  // 1. Chassi Base Titânico
  ctx.fillStyle = '#150024';
  ctx.fillRect(34, 4, 40, 80);
  ctx.fillRect(20, 14, 68, 62);
  ctx.fillRect(8, 24, 92, 42);
  ctx.fillRect(0, 36, 108, 24);

  // 2. Blindagem de Decks Camada 2
  ctx.fillStyle = '#31094a';
  ctx.fillRect(36, 8, 36, 72);
  ctx.fillRect(24, 18, 60, 52);
  ctx.fillRect(12, 28, 84, 32);

  // 3. Decks de Comando e Asas de Ataque
  ctx.fillStyle = '#5c108c';
  ctx.fillRect(38, 12, 32, 64);
  ctx.fillRect(28, 22, 52, 42);

  // 4. Asas e Aletas de Energia Quântica
  ctx.fillStyle = '#e91e63';
  ctx.fillRect(4, 22, 10, 52);
  ctx.fillRect(94, 22, 10, 52);
  ctx.fillRect(0, 42, 6, 36);
  ctx.fillRect(102, 42, 6, 36);

  // 5. Baterias de Canhões Orbitais Frontais
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(18, 62, 10, 24);
  ctx.fillRect(80, 62, 10, 24);
  ctx.fillRect(32, 70, 10, 20);
  ctx.fillRect(66, 70, 10, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(21, 82, 4, 6);
  ctx.fillRect(83, 82, 4, 6);
  ctx.fillRect(35, 86, 4, 6);
  ctx.fillRect(69, 86, 4, 6);

  // 6. Canhão Principal Rail-Plasma Central
  ctx.fillStyle = '#d500f9';
  ctx.fillRect(46, 74, 16, 16);
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(50, 84, 8, 8);

  // 7. Grande Reator Hyper-Core em Overdrive (Centro da Nave)
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(40, 30, 28, 28);
  ctx.fillStyle = '#ff9f1a';
  ctx.fillRect(44, 34, 20, 20);
  ctx.fillStyle = '#fff200';
  ctx.fillRect(48, 38, 12, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(51, 41, 6, 6);

  // 8. Sensores da Ponte de Comando Superior
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(42, 14, 24, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(48, 16, 12, 2);

  return canvas;
}
