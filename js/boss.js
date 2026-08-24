import { Bullet } from './bullet.js';

/**
 * Módulo de Chefes (Boss) — Suporte a todos os 9 Mini-Bosses e ao Boss Final TERRA BREAKER
 * 
 * Funcionalidades:
 * - Instanciação dinâmica baseada na configuração da fase (world1.js)
 * - Entrada suave com desaceleração no topo da arena
 * - Suporte a múltiplas fases de combate (especialmente TERRA BREAKER com 3 fases)
 * - Padrões de ataque personalizados e balanceados para cada chefe
 * - Sequência dramática de destruição em cadeia com partículas e screen shake
 */

export class Boss {
  constructor(canvasWidth, config = null) {
    this.canvasWidth = canvasWidth;

    // Configurações padrão (Iron Wolf para compatibilidade) ou personalizadas
    const defaultCfg = {
      key: 'iron_wolf',
      name: 'IRON WOLF',
      title: '[MINI-BOSS]',
      isFinalBoss: false,
      maxHp: 140,
      scoreValue: 5000,
      spriteKey: 'boss_iron_wolf',
      width: 72,
      height: 64
    };

    const cfg = Object.assign({}, defaultCfg, config);

    this.key = cfg.key || 'iron_wolf';
    this.name = cfg.name || 'IRON WOLF';
    this.isFinalBoss = !!cfg.isFinalBoss;
    this.isElite = !!cfg.isElite;
    this.title = this.isElite ? '[ELITE]' : (cfg.title || (this.isFinalBoss ? '[WORLD 1 BOSS]' : '[MINI-BOSS]'));
    this.spriteKey = cfg.spriteKey || `boss_${this.key}`;
    this.width = cfg.width || 72;
    this.height = cfg.height || 64;

    this.x = canvasWidth / 2;
    this.y = -100;
    this.targetY = this.isElite ? 90 : (this.isFinalBoss ? 115 : 100);

    this.maxHp = cfg.maxHp || (this.isElite ? 50 : 140);
    this.hp = this.maxHp;
    this.scoreValue = cfg.scoreValue || (this.isElite ? 2000 : 5000);
    this.guaranteedReward = cfg.guaranteedReward || (this.isElite ? 'powerup' : null);
    this.active = true;
    this.state = 'entering'; // 'entering', 'fighting', 'dying', 'dead'

    // Fases de combate (Terra Breaker possui 3 fases distintas)
    this.phases = cfg.phases || (this.isFinalBoss ? 3 : 1);
    this.currentPhase = 1;
    this.phaseNotified = false;

    // Timers e Máquina de Estado de Ataques
    this.attackTimer = this.isElite ? 1.4 : 1.2;
    this.currentPattern = 0;
    this.patternStepTimer = 0;
    this.patternStepCount = 0;

    this.hoverDir = 1;
    this.hoverSpeed = this.isElite ? 62 : (this.isFinalBoss ? 45 : 55);
    this.hitFlashTimer = 0;
    this.time = 0;

    // Sequência de Morte
    this.deathTimer = 0;
    this.deathDuration = this.isElite ? 1.6 : (this.isFinalBoss ? 4.2 : 2.4);
    this.explosionInterval = 0;
  }

  update(dt, player, bullets, particleSystem) {
    this.time += dt;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
    }

    if (this.state === 'entering') {
      // Movimento de entrada suave
      this.y += (this.targetY - this.y) * 2.2 * dt;
      if (Math.abs(this.y - this.targetY) < 2) {
        this.y = this.targetY;
        this.state = 'fighting';
      }
      return;
    }

    if (this.state === 'dying') {
      this.deathTimer += dt;
      this.explosionInterval += dt;

      const intervalRate = this.isFinalBoss ? 0.08 : 0.12;
      if (this.explosionInterval >= intervalRate) {
        this.explosionInterval = 0;
        const offsetX = (Math.random() - 0.5) * this.width * 1.1;
        const offsetY = (Math.random() - 0.5) * this.height * 1.1;
        const colors = ['#ff3838', '#ff9f1a', '#ffea00', '#ffffff', '#ff0077'];
        const explodeColor = colors[Math.floor(Math.random() * colors.length)];
        particleSystem.spawnExplosion(this.x + offsetX, this.y + offsetY, explodeColor, 18, 180);
      }

      if (this.deathTimer >= this.deathDuration) {
        this.state = 'dead';
        this.active = false;
        // Grande explosão final
        const finalRingSize = this.isFinalBoss ? 800 : 500;
        particleSystem.spawnPulseRing(this.x, this.y, finalRingSize, '#ffea00');
        particleSystem.spawnExplosion(this.x, this.y, '#ffffff', this.isFinalBoss ? 60 : 40, 300);
        particleSystem.spawnFloatingText(
          this.x,
          this.y,
          this.isFinalBoss ? 'WORLD 1 DEFEATED!' : `${this.name} DEFEATED!`,
          '#00ff88',
          '12px'
        );
      }
      return;
    }

    if (this.state === 'fighting') {
      // Atualização de Fase para Chefes Multi-Fase (ex: Terra Breaker)
      if (this.isFinalBoss) {
        const hpPercent = this.hp / this.maxHp;
        if (hpPercent <= 0.25 && this.currentPhase < 3) {
          this.currentPhase = 3;
          particleSystem.spawnFloatingText(this.x, this.y - 30, 'PHASE 3: CORE OVERDRIVE!', '#ff0077', '11px');
          particleSystem.spawnPulseRing(this.x, this.y, 350, '#ff0077');
          this.hoverSpeed = 70;
        } else if (hpPercent <= 0.60 && this.currentPhase < 2) {
          this.currentPhase = 2;
          particleSystem.spawnFloatingText(this.x, this.y - 30, 'PHASE 2: FULL BARRAGE!', '#ffea00', '11px');
          particleSystem.spawnPulseRing(this.x, this.y, 300, '#ffea00');
          this.hoverSpeed = 58;
        }
      }

      // Movimentação horizontal em patrulha suave
      const minX = this.width / 2 + 10;
      const maxX = this.canvasWidth - this.width / 2 - 10;
      this.x += this.hoverDir * this.hoverSpeed * dt;

      if (this.x < minX) {
        this.x = minX;
        this.hoverDir = 1;
      }
      if (this.x > maxX) {
        this.x = maxX;
        this.hoverDir = -1;
      }

      // Leve flutuação vertical senoidal para realismo dinâmico
      const hoverOffset = Math.sin(this.time * 2.0) * (this.isFinalBoss ? 8 : 5);
      this.y = this.targetY + hoverOffset;

      // Execução de padrões de ataque
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.executeAttackPattern(dt, player, bullets, particleSystem);
      }
    }
  }

  executeAttackPattern(dt, player, bullets, particleSystem) {
    switch (this.key) {
      case 'sparrow_guardian':
        this.attackSparrowGuardian(player, bullets, particleSystem);
        break;
      case 'mountain_fang':
        this.attackMountainFang(player, bullets, particleSystem);
        break;
      case 'aqua_viper':
        this.attackAquaViper(player, bullets, particleSystem);
        break;
      case 'urban_reaper':
        this.attackUrbanReaper(player, bullets, particleSystem);
        break;
      case 'raven_striker':
        this.attackRavenStriker(player, bullets, particleSystem);
        break;
      case 'war_hammer':
        this.attackWarHammer(player, bullets, particleSystem);
        break;
      case 'xeno_hunter':
        this.attackXenoHunter(player, bullets, particleSystem);
        break;
      case 'dread_talon':
        this.attackDreadTalon(player, bullets, particleSystem);
        break;
      case 'terra_breaker':
        this.attackTerraBreaker(player, bullets, particleSystem);
        break;
      case 'iron_wolf':
      default:
        this.attackIronWolf(player, bullets, particleSystem);
        break;
    }
  }

  // --- 1. IRON WOLF (Fase 1) ---
  attackIronWolf(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Disparo Circular Radial (10 tiros em anel)
      const count = 10;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (this.time * 0.5);
        const speed = 150;
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      particleSystem.spawnHitSparks(this.x, this.y + 16, '#ff0055', 6);
      this.currentPattern = 1;
      this.attackTimer = 1.8;
    } else if (this.currentPattern === 1) {
      // Padrão 2: Rajada de Canhões Gêmeos (2 tiros concentrados)
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      const speed = 210;
      bullets.push(new Bullet({
        x: this.x - 18,
        y: this.y + 24,
        vx: Math.cos(targetAngle) * speed,
        vy: Math.sin(targetAngle) * speed,
        width: 8,
        height: 10,
        damage: 1,
        isPlayer: false,
        type: 'boss_heavy'
      }));
      bullets.push(new Bullet({
        x: this.x + 18,
        y: this.y + 24,
        vx: Math.cos(targetAngle) * speed,
        vy: Math.sin(targetAngle) * speed,
        width: 8,
        height: 10,
        damage: 1,
        isPlayer: false,
        type: 'boss_heavy'
      }));
      this.currentPattern = 2;
      this.attackTimer = 1.4;
    } else {
      // Padrão 3: Varredura em leque (5 projéteis angulados)
      const baseAngle = Math.PI / 2;
      for (let offset of [-0.45, -0.22, 0, 0.22, 0.45]) {
        const angle = baseAngle + offset;
        const speed = 175;
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.7;
    }
  }

  // --- 2. SPARROW GUARDIAN (Fase 2) ---
  attackSparrowGuardian(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Leque de Penas de Plasma (7 dardos em V)
      for (let offset of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
        const angle = Math.PI / 2 + offset;
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 18,
          vx: Math.cos(angle) * 185,
          vy: Math.sin(angle) * 185,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.5;
    } else {
      // Padrão 2: Rajada Rápida de Canhões de Asa (4 tiros rápidos alternados)
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let i = -1; i <= 1; i += 2) {
        bullets.push(new Bullet({
          x: this.x + i * 22,
          y: this.y + 20,
          vx: Math.cos(targetAngle + i * 0.12) * 210,
          vy: Math.sin(targetAngle + i * 0.12) * 210,
          width: 7,
          height: 10,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.3;
    }
  }

  // --- 3. MOUNTAIN FANG (Fase 3) ---
  attackMountainFang(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Esferas Pesadas de Rocha/Magma duplas
      for (let i of [-18, 18]) {
        bullets.push(new Bullet({
          x: this.x + i,
          y: this.y + 24,
          vx: 0,
          vy: 160,
          width: 14,
          height: 14,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.6;
    } else {
      // Padrão 2: Disparo Triplo Direcionado ao Jogador
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let offset of [-0.25, 0, 0.25]) {
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 22,
          vx: Math.cos(targetAngle + offset) * 190,
          vy: Math.sin(targetAngle + offset) * 190,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.5;
    }
  }

  // --- 4. AQUA VIPER (Fase 4) ---
  attackAquaViper(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Leque de Ondas Aquáticas (8 projéteis em arco sinuoso)
      const count = 8;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI / 6) + (i / (count - 1)) * (Math.PI * 2 / 3);
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 20,
          vx: Math.cos(angle) * 170,
          vy: Math.sin(angle) * 170,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.5;
    } else {
      // Padrão 2: Tiros Diagonais Cruzados de Veneno
      for (let i of [-1, 1]) {
        const angle = Math.PI / 2 + i * 0.45;
        bullets.push(new Bullet({
          x: this.x + i * 16,
          y: this.y + 22,
          vx: Math.cos(angle) * 200,
          vy: Math.sin(angle) * 200,
          width: 8,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.2;
    }
  }

  // --- 5. URBAN REAPER (Fase 5) ---
  attackUrbanReaper(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Varredura Urbana com Disparos Cruzados Diagonais
      for (let offset of [-0.5, -0.2, 0.2, 0.5]) {
        const angle = Math.PI / 2 + offset;
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 20,
          vx: Math.cos(angle) * 195,
          vy: Math.sin(angle) * 195,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.3;
    } else {
      // Padrão 2: Salva de Pulsos Táticos Focados
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let i = -14; i <= 14; i += 28) {
        bullets.push(new Bullet({
          x: this.x + i,
          y: this.y + 24,
          vx: Math.cos(targetAngle) * 220,
          vy: Math.sin(targetAngle) * 220,
          width: 8,
          height: 10,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.4;
    }
  }

  // --- 6. RAVEN STRIKER (Fase 6) ---
  attackRavenStriker(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Espiral Predatória de Penas Negras (10 projéteis giratórios)
      const count = 10;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (this.time * 1.2);
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 18,
          vx: Math.cos(angle) * 165,
          vy: Math.sin(angle) * 165,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.6;
    } else {
      // Padrão 2: Salva Dupla Agressiva em V
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let offset of [-0.3, 0.3]) {
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 20,
          vx: Math.cos(targetAngle + offset) * 210,
          vy: Math.sin(targetAngle + offset) * 210,
          width: 8,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.3;
    }
  }

  // --- 7. WAR HAMMER (Fase 7) ---
  attackWarHammer(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Bateria Quádrupla de Canhões Pesados
      for (let i of [-30, -10, 10, 30]) {
        bullets.push(new Bullet({
          x: this.x + i,
          y: this.y + 26,
          vx: 0,
          vy: 180,
          width: 10,
          height: 14,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.5;
    } else if (this.currentPattern === 1) {
      // Padrão 2: Morteiro Pesado Central com Dispersão Flak
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let offset of [-0.35, -0.15, 0.15, 0.35]) {
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 28,
          vx: Math.cos(targetAngle + offset) * 190,
          vy: Math.sin(targetAngle + offset) * 190,
          width: 9,
          height: 9,
          damage: 1,
          isPlayer: false,
          type: 'enemy_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.4;
    }
  }

  // --- 8. XENO HUNTER (Fase 8) ---
  attackXenoHunter(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Disparo em Arco Cristalino Biomecânico
      for (let offset of [-0.6, -0.3, 0, 0.3, 0.6]) {
        const angle = Math.PI / 2 + offset + Math.sin(this.time * 3) * 0.15;
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 20,
          vx: Math.cos(angle) * 185,
          vy: Math.sin(angle) * 185,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.3;
    } else {
      // Padrão 2: Agulhas de Energia Teleguiadas
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let i of [-18, 18]) {
        bullets.push(new Bullet({
          x: this.x + i,
          y: this.y + 22,
          vx: Math.cos(targetAngle) * 215,
          vy: Math.sin(targetAngle) * 215,
          width: 7,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.2;
    }
  }

  // --- 9. DREAD TALON (Fase 9) ---
  attackDreadTalon(player, bullets, particleSystem) {
    if (this.currentPattern === 0) {
      // Padrão 1: Garras de Vórtice de Energia Quântica (Anel de 12 esferas)
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (this.time * 0.8);
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 22,
          vx: Math.cos(angle) * 160,
          vy: Math.sin(angle) * 160,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      this.currentPattern = 1;
      this.attackTimer = 1.5;
    } else {
      // Padrão 2: Lança de Plasma Tripla Direcionada
      const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
      for (let offset of [-0.25, 0, 0.25]) {
        bullets.push(new Bullet({
          x: this.x,
          y: this.y + 26,
          vx: Math.cos(targetAngle + offset) * 210,
          vy: Math.sin(targetAngle + offset) * 210,
          width: 9,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      this.currentPattern = 0;
      this.attackTimer = 1.3;
    }
  }

  // --- 10. TERRA BREAKER (Fase 10 - Boss Final do Mundo 1) ---
  attackTerraBreaker(player, bullets, particleSystem) {
    const targetAngle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;

    if (this.currentPhase === 1) {
      // FASE 1 (100% - 60% HP): Ataques frontais, canhões gêmeos pesados e leques controlados
      if (this.currentPattern === 0) {
        // Canhões Orbitais Pesados Gêmeos
        for (let i of [-24, 24]) {
          bullets.push(new Bullet({
            x: this.x + i,
            y: this.y + 32,
            vx: Math.cos(targetAngle) * 200,
            vy: Math.sin(targetAngle) * 200,
            width: 12,
            height: 14,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        this.currentPattern = 1;
        this.attackTimer = 1.4;
      } else {
        // Varredura em leque de 7 projéteis
        for (let offset of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
          const angle = Math.PI / 2 + offset;
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 34,
            vx: Math.cos(angle) * 175,
            vy: Math.sin(angle) * 175,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'enemy_orb'
          }));
        }
        this.currentPattern = 0;
        this.attackTimer = 1.5;
      }
    } else if (this.currentPhase === 2) {
      // FASE 2 (60% - 25% HP): Padrões alternados, anéis radiais e rajadas duplas laterais
      if (this.currentPattern === 0) {
        // Anel de 12 projéteis em expansão
        const count = 12;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (this.time * 0.9);
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 30,
            vx: Math.cos(angle) * 165,
            vy: Math.sin(angle) * 165,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'boss_radial'
          }));
        }
        this.currentPattern = 1;
        this.attackTimer = 1.4;
      } else if (this.currentPattern === 1) {
        // Rajada quádrupla frontal concentrada
        for (let i of [-32, -12, 12, 32]) {
          bullets.push(new Bullet({
            x: this.x + i,
            y: this.y + 34,
            vx: 0,
            vy: 200,
            width: 9,
            height: 12,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        this.currentPattern = 2;
        this.attackTimer = 1.2;
      } else {
        // Disparo duplo direcionado com abertura para esquiva
        for (let offset of [-0.3, 0.3]) {
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 32,
            vx: Math.cos(targetAngle + offset) * 210,
            vy: Math.sin(targetAngle + offset) * 210,
            width: 10,
            height: 12,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        this.currentPattern = 0;
        this.attackTimer = 1.3;
      }
    } else {
      // FASE 3 (<25% HP - CORE OVERDRIVE): Padrões dinâmicos em espiral, alta agressão com janelas de reação
      if (this.currentPattern === 0) {
        // Espiral Quântica em Flor (14 projéteis rotativos)
        const count = 14;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (this.time * 1.5);
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 30,
            vx: Math.cos(angle) * 175,
            vy: Math.sin(angle) * 175,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'boss_radial'
          }));
        }
        this.currentPattern = 1;
        this.attackTimer = 1.2;
      } else if (this.currentPattern === 1) {
        // Salva concentrada do Núcleo em Overdrive (Três disparos pesados)
        for (let offset of [-0.2, 0, 0.2]) {
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 34,
            vx: Math.cos(targetAngle + offset) * 220,
            vy: Math.sin(targetAngle + offset) * 220,
            width: 12,
            height: 14,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        this.currentPattern = 2;
        this.attackTimer = 1.1;
      } else {
        // Varredura Total das Asas
        for (let offset of [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7]) {
          const angle = Math.PI / 2 + offset;
          bullets.push(new Bullet({
            x: this.x,
            y: this.y + 32,
            vx: Math.cos(angle) * 190,
            vy: Math.sin(angle) * 190,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'enemy_orb'
          }));
        }
        this.currentPattern = 0;
        this.attackTimer = 1.2;
      }
    }
  }

  takeDamage(amount, particleSystem) {
    if (this.state === 'dying' || this.state === 'dead' || this.state === 'entering') {
      return false;
    }

    this.hp -= amount;
    this.hitFlashTimer = 0.08;
    particleSystem.spawnHitSparks(this.x, this.y, '#ffea00', 4);

    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dying';
      this.deathTimer = 0;
      return true;
    }
    return false;
  }

  render(ctx, assetLoader) {
    ctx.save();

    const sprite = assetLoader.get(this.spriteKey);

    if (this.hitFlashTimer > 0) {
      ctx.filter = 'brightness(2.2)';
    }

    // Se estiver em Phase 3 do Terra Breaker, adiciona aura de Overdrive pulsante
    if (this.isFinalBoss && this.currentPhase === 3) {
      const pulse = (Math.sin(this.time * 8) + 1) * 0.5;
      ctx.shadowColor = '#ff0055';
      ctx.shadowBlur = 12 + pulse * 10;
    } else if (this.isElite) {
      // Aura dourada distinta para Elite Enemies
      const pulse = (Math.sin(this.time * 5) + 1) * 0.5;
      ctx.shadowColor = '#ffb703';
      ctx.shadowBlur = 8 + pulse * 6;
    }

    if (sprite) {
      ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    } else {
      ctx.fillStyle = this.isFinalBoss ? '#ff0055' : (this.isElite ? '#f59e0b' : '#485460');
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - (this.width - 14) / 2,
      y: this.y - (this.height - 14) / 2,
      width: this.width - 14,
      height: this.height - 14
    };
  }
}
