import { getBossAttackHandler } from './bosses/attackRegistry.js';
import { drawIronWolfVisuals, drawIronWolfPlates } from './bosses/ironWolfVisuals.js';
import { drawIronWolfDeath } from './bosses/ironWolfDeath.js';

/**
 * Módulo de Chefes (Boss) — Suporte a todos os Mini-Bosses, Elites e Bosses Finais
 * 
 * Arquitetura desacoplada:
 * - Instanciação dinâmica baseada na configuração da fase
 * - Entrada suave com desaceleração no topo da arena
 * - Suporte a múltiplas fases de combate (especialmente chefes finais multi-fase)
 * - Padrões de ataque delegados dinamicamente ao AttackRegistry (Strategy Pattern)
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

      // Execução de padrões de ataque via AttackRegistry
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.executeAttackPattern(dt, player, bullets, particleSystem);
      }
    }
  }

  executeAttackPattern(dt, player, bullets, particleSystem) {
    const handler = getBossAttackHandler(this.key);
    if (handler) {
      handler(this, player, bullets, particleSystem, dt);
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
      ctx.imageSmoothingEnabled = false;
      if (!drawIronWolfDeath(ctx, this, sprite)) {
        ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      }
    } else {
      ctx.fillStyle = this.isFinalBoss ? '#ff0055' : (this.isElite ? '#f59e0b' : '#485460');
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    if (sprite?.width === 112 && sprite?.height === 96) drawIronWolfPlates(ctx, this);
    drawIronWolfVisuals(ctx, this);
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
