/**
 * Gerenciador de Recursos e Sprites (AssetLoader)
 * 
 * Permite carregar imagens de arquivos externos (assets/) e gera
 * sprites em Pixel Art procedural de alta qualidade em Offscreen Canvas
 * como fallback garantido caso os arquivos .png ainda não existam.
 */

export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.proceduralSprites = new Map();
    this.loaded = false;
    this.initProceduralPixelArt();
  }

  /**
   * Tenta carregar um conjunto de imagens externas de assets/.
   * Caso o arquivo falhe (404/não exista ainda), usará o sprite procedural correspondente.
   */
  async loadAll(assetMap) {
    const promises = [];
    for (const [key, path] of Object.entries(assetMap)) {
      promises.push(this.loadImage(key, path));
    }
    await Promise.allSettled(promises);
    this.loaded = true;
  }

  loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => {
        // Usa o sprite procedural como fallback sem travar a execução
        resolve(null);
      };
      img.src = src;
    });
  }

  /**
   * Retorna o sprite para renderização (imagem externa carregada ou fallback procedural)
   */
  get(key) {
    if (this.images.has(key)) {
      return this.images.get(key);
    }
    return this.proceduralSprites.get(key) || null;
  }

  /**
   * Inicializa sprites em Pixel Art procedural estilizados em canvases offscreen
   */
  initProceduralPixelArt() {
    this.proceduralSprites.set('player', this.createPlayerSprite(false));
    this.proceduralSprites.set('player_overdrive', this.createPlayerSprite(true));
    this.proceduralSprites.set('enemy_basic', this.createEnemyBasicSprite());
    this.proceduralSprites.set('enemy_fast', this.createEnemyFastSprite());
    this.proceduralSprites.set('enemy_shooter', this.createEnemyShooterSprite());
    this.proceduralSprites.set('enemy_kamikaze', this.createEnemyKamikazeSprite());
    this.proceduralSprites.set('enemy_heavy', this.createEnemyHeavySprite());
    this.proceduralSprites.set('enemy_powerup', this.createEnemyPowerupCarrierSprite());
    this.proceduralSprites.set('boss_iron_wolf', this.createBossIronWolfSprite());
    this.proceduralSprites.set('boss_sparrow_guardian', this.createBossSparrowGuardianSprite());
    this.proceduralSprites.set('boss_mountain_fang', this.createBossMountainFangSprite());
    this.proceduralSprites.set('boss_aqua_viper', this.createBossAquaViperSprite());
    this.proceduralSprites.set('boss_urban_reaper', this.createBossUrbanReaperSprite());
    this.proceduralSprites.set('boss_raven_striker', this.createBossRavenStrikerSprite());
    this.proceduralSprites.set('boss_war_hammer', this.createBossWarHammerSprite());
    this.proceduralSprites.set('boss_xeno_hunter', this.createBossXenoHunterSprite());
    this.proceduralSprites.set('boss_dread_talon', this.createBossDreadTalonSprite());
    this.proceduralSprites.set('boss_terra_breaker', this.createBossTerraBreakerSprite());
    this.proceduralSprites.set('bullet_player', this.createPlayerBulletSprite());
    this.proceduralSprites.set('bullet_enemy', this.createEnemyBulletSprite());
    this.proceduralSprites.set('bullet_enemy_heavy', this.createEnemyHeavyBulletSprite());
    this.proceduralSprites.set('bullet_missile', this.createMissileSprite());
    this.proceduralSprites.set('powerup', this.createPowerupSprite());
    this.proceduralSprites.set('shield', this.createShieldSprite());
  }

  // --- MÉTODOS DE CRIAÇÃO DE PIXEL ART PROCEDURAL ---

  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  createPlayerSprite(isOverdrive = false) {
    const { canvas, ctx } = this.createCanvas(32, 36);
    
    // Paleta de cores da nave do jogador
    const hullDark = '#101c38';
    const hullMid = '#1e3c72';
    const hullLight = isOverdrive ? '#ffb703' : '#00f0ff';
    const wingColor = isOverdrive ? '#ff0077' : '#00a8ff';
    const cockpit = '#ffffff';
    const thruster = isOverdrive ? '#ff0055' : '#00ffff';

    // Corpo principal (Fuselagem afiada)
    ctx.fillStyle = hullDark;
    ctx.fillRect(14, 2, 4, 30);
    ctx.fillRect(12, 8, 8, 20);
    ctx.fillRect(10, 14, 12, 14);

    // Asas
    ctx.fillStyle = wingColor;
    ctx.fillRect(4, 18, 6, 12);
    ctx.fillRect(22, 18, 6, 12);
    ctx.fillRect(2, 24, 2, 8);
    ctx.fillRect(28, 24, 2, 8);

    // Canhões nas pontas das asas
    ctx.fillStyle = hullLight;
    ctx.fillRect(2, 20, 2, 6);
    ctx.fillRect(28, 20, 2, 6);

    // Detalhes e destaques da blindagem
    ctx.fillStyle = hullMid;
    ctx.fillRect(13, 10, 6, 16);

    // Cabine do Piloto (Cockpit de plasma)
    ctx.fillStyle = cockpit;
    ctx.fillRect(15, 8, 2, 8);
    ctx.fillStyle = hullLight;
    ctx.fillRect(14, 10, 4, 6);

    // Bocal dos propulsores traseiros
    ctx.fillStyle = thruster;
    ctx.fillRect(13, 31, 2, 3);
    ctx.fillRect(17, 31, 2, 3);

    return canvas;
  }

  createEnemyBasicSprite() {
    const { canvas, ctx } = this.createCanvas(24, 24);
    
    // Inimigo Básico (Alien Scout Escarlate/Roxo)
    ctx.fillStyle = '#4a0e4e';
    ctx.fillRect(8, 2, 8, 18);
    ctx.fillRect(4, 6, 16, 10);

    ctx.fillStyle = '#9c27b0';
    ctx.fillRect(6, 4, 12, 12);

    ctx.fillStyle = '#e91e63';
    ctx.fillRect(2, 8, 4, 10);
    ctx.fillRect(18, 8, 4, 10);
    ctx.fillRect(0, 14, 2, 6);
    ctx.fillRect(22, 14, 2, 6);

    // Olho/Sensor Central
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(11, 10, 2, 4);

    return canvas;
  }

  createEnemyFastSprite() {
    const { canvas, ctx } = this.createCanvas(20, 24);
    
    // Inimigo Rápido (Interceptor Dardo Laranja/Âmbar)
    ctx.fillStyle = '#b7410e';
    ctx.fillRect(8, 0, 4, 22);

    ctx.fillStyle = '#ff7b00';
    ctx.fillRect(6, 4, 8, 16);
    ctx.fillRect(4, 10, 12, 8);

    ctx.fillStyle = '#ffea00';
    ctx.fillRect(2, 14, 4, 8);
    ctx.fillRect(14, 14, 4, 8);
    ctx.fillRect(9, 2, 2, 8);

    // Propulsor
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(9, 22, 2, 2);

    return canvas;
  }

  createEnemyShooterSprite() {
    const { canvas, ctx } = this.createCanvas(28, 26);
    
    // Inimigo Atirador (Cruzador Pesado Esmeralda/Turquesa)
    ctx.fillStyle = '#0a3d36';
    ctx.fillRect(8, 2, 12, 20);
    ctx.fillRect(4, 6, 20, 14);

    ctx.fillStyle = '#00b894';
    ctx.fillRect(6, 8, 16, 10);

    // Pods de Canhão Laterais
    ctx.fillStyle = '#55efc4';
    ctx.fillRect(2, 10, 4, 12);
    ctx.fillRect(22, 10, 4, 12);
    ctx.fillStyle = '#ff7675';
    ctx.fillRect(3, 22, 2, 4);
    ctx.fillRect(23, 22, 2, 4);

    // Núcleo de Energia
    ctx.fillStyle = '#ffeaa7';
    ctx.fillRect(12, 10, 4, 6);

    return canvas;
  }

  createEnemyKamikazeSprite() {
    const { canvas, ctx } = this.createCanvas(22, 22);
    
    // Inimigo Kamikaze (Drone de Espinhos Vermelho Sangue)
    ctx.fillStyle = '#5c0000';
    ctx.fillRect(6, 6, 10, 10);

    ctx.fillStyle = '#d63031';
    ctx.fillRect(4, 4, 14, 14);

    // Lâminas pontiagudas
    ctx.fillStyle = '#ff7675';
    ctx.fillRect(10, 0, 2, 5);
    ctx.fillRect(10, 17, 2, 5);
    ctx.fillRect(0, 10, 5, 2);
    ctx.fillRect(17, 10, 5, 2);

    // Núcleo pulsante de antimatéria
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(9, 9, 4, 4);
    ctx.fillStyle = '#fab1a0';
    ctx.fillRect(8, 8, 6, 6);

    return canvas;
  }

  createBossIronWolfSprite() {
    const { canvas, ctx } = this.createCanvas(72, 64);
    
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

  createBossSparrowGuardianSprite() {
    const { canvas, ctx } = this.createCanvas(74, 60);
    // Mini-Boss 'Sparrow Guardian' (Ave de rapina militar / Asas anguladas e canhões de penas)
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

  createBossMountainFangSprite() {
    const { canvas, ctx } = this.createCanvas(78, 68);
    // Mini-Boss 'Mountain Fang' (Nave pesada encouraçada de montanha, blindagem de granito e magma)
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

  createBossAquaViperSprite() {
    const { canvas, ctx } = this.createCanvas(76, 70);
    // Mini-Boss 'Aqua Viper' (Serpente aquática cyber, curvas sinuosas e escamas de plasma)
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

  createBossUrbanReaperSprite() {
    const { canvas, ctx } = this.createCanvas(76, 66);
    // Mini-Boss 'Urban Reaper' (Nave tática urbana stealth, preto fosco e lâminas carmesim)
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

  createBossRavenStrikerSprite() {
    const { canvas, ctx } = this.createCanvas(80, 66);
    // Mini-Boss 'Raven Striker' (Corvo Predador Noturno, roxo obsidiana e bicos de plasma)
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

  createBossWarHammerSprite() {
    const { canvas, ctx } = this.createCanvas(86, 74);
    // Mini-Boss 'War Hammer' (Fortaleza voadora blindada militar, placas reforçadas e 4 canhões)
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

  createBossXenoHunterSprite() {
    const { canvas, ctx } = this.createCanvas(82, 72);
    // Mini-Boss 'Xeno Hunter' (Caçador biomecânico alien, carapaça púrpura e cristais bio-energéticos)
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

  createBossDreadTalonSprite() {
    const { canvas, ctx } = this.createCanvas(88, 76);
    // Mini-Boss 'Dread Talon' (Cruzador de elite alienígena, carapaça esmeralda escura e garras de energia)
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

  createBossTerraBreakerSprite() {
    const { canvas, ctx } = this.createCanvas(108, 92);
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

  createPlayerBulletSprite() {
    const { canvas, ctx } = this.createCanvas(6, 14);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(1, 0, 4, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 2, 2, 10);
    return canvas;
  }

  createEnemyBulletSprite() {
    const { canvas, ctx } = this.createCanvas(8, 8);
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(1, 1, 6, 6);
    ctx.fillStyle = '#ff77aa';
    ctx.fillRect(2, 2, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 2, 2);
    return canvas;
  }

  createMissileSprite() {
    const { canvas, ctx } = this.createCanvas(8, 16);
    ctx.fillStyle = '#d2dae2';
    ctx.fillRect(2, 2, 4, 12);
    ctx.fillStyle = '#ff3838';
    ctx.fillRect(3, 0, 2, 3);
    ctx.fillRect(1, 10, 6, 4);
    ctx.fillStyle = '#ff9f1a';
    ctx.fillRect(3, 14, 2, 2);
    return canvas;
  }

  createPowerupSprite() {
    const { canvas, ctx } = this.createCanvas(18, 18);
    // Cápsula 'P' em losango/cubo com brilho
    ctx.fillStyle = '#ffb703';
    ctx.fillRect(4, 1, 10, 16);
    ctx.fillRect(1, 4, 16, 10);

    ctx.fillStyle = '#fb8500';
    ctx.fillRect(3, 3, 12, 12);

    // Letra 'P' em Pixel Art
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 5, 2, 8);
    ctx.fillRect(8, 5, 4, 2);
    ctx.fillRect(11, 7, 2, 3);
    ctx.fillRect(8, 9, 4, 2);

    return canvas;
  }

  createEnemyHeavySprite() {
    const { canvas, ctx } = this.createCanvas(34, 30);
    // Cruzador Pesado Alienígena (Cinza escuro, carapaça blindada e reator vermelho)
    ctx.fillStyle = '#1e272e';
    ctx.fillRect(8, 2, 18, 26);
    ctx.fillRect(2, 8, 30, 16);

    ctx.fillStyle = '#485460';
    ctx.fillRect(10, 4, 14, 22);
    ctx.fillRect(4, 10, 26, 12);

    // Canhões frontais pesados duplos
    ctx.fillStyle = '#d63031';
    ctx.fillRect(6, 22, 4, 8);
    ctx.fillRect(24, 22, 4, 8);
    ctx.fillStyle = '#ff7675';
    ctx.fillRect(7, 28, 2, 2);
    ctx.fillRect(25, 28, 2, 2);

    // Núcleo de fusão central
    ctx.fillStyle = '#ff3838';
    ctx.fillRect(14, 12, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 14, 2, 2);

    return canvas;
  }

  createEnemyPowerupCarrierSprite() {
    const { canvas, ctx } = this.createCanvas(28, 28);
    // Nave Especial Dourada Carregadora de Power-Up (Destaque dourado/âmbar brilhante)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(8, 2, 12, 24);
    ctx.fillRect(2, 8, 24, 12);

    // Carcaça Dourada Brilhante
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6, 4, 16, 20);
    ctx.fillRect(4, 8, 20, 12);

    // Detalhes em ouro claro e cromo
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10, 6, 8, 16);
    ctx.fillRect(2, 12, 4, 8);
    ctx.fillRect(22, 12, 4, 8);

    // Símbolo 'P' no núcleo da nave
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 10, 2, 8);
    ctx.fillRect(14, 10, 3, 2);
    ctx.fillRect(16, 12, 2, 2);
    ctx.fillRect(14, 14, 3, 2);

    // Efeito de propulsores de plasma ciano
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(10, 26, 2, 2);
    ctx.fillRect(16, 26, 2, 2);

    return canvas;
  }

  createEnemyHeavyBulletSprite() {
    const { canvas, ctx } = this.createCanvas(12, 12);
    // Projétil pesado de plasma flamejante (laranja/vermelho/branco)
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(2, 2, 8, 8);
    ctx.fillRect(4, 0, 4, 12);
    ctx.fillRect(0, 4, 12, 4);

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(3, 3, 6, 6);

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(4, 4, 4, 4);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5, 5, 2, 2);

    return canvas;
  }

  createShieldSprite() {
    const { canvas, ctx } = this.createCanvas(44, 44);
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(22, 22, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
    ctx.fill();

    return canvas;
  }
}
