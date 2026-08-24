import { Bullet } from './bullet.js';

/**
 * Entidade do Jogador (Player)
 * 
 * Controla:
 * - Movimento suave (interpolação lerp com o mouse)
 * - Disparo AUTOMÁTICO e contínuo (sem necessidade de cliques)
 * - Progressão de POWER (1 a 4 e OVERDRIVE)
 * - Sistema de 3 Vidas com invulnerabilidade temporária (iframes)
 * - Especiais com cooldown: Q (EMP), W (Escudo), E (Mísseis Teleguiados)
 */

export class Player {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.width = 32;
    this.height = 36;

    // Posição inicial
    this.x = canvasWidth / 2;
    this.y = canvasHeight - 90;
    this.targetX = this.x;
    this.targetY = this.y;

    // Vidas e Invulnerabilidade
    this.maxLives = 3;
    this.lives = 3;
    this.invulnerableTimer = 0;
    this.invulnerableDuration = 1.5;

    // Sistema de POWER (1 a 5, onde 5 é OVERDRIVE)
    this.power = 1;
    this.maxPower = 5;

    // Disparo Automático Contínuo
    this.shootTimer = 0;
    this.baseShootInterval = 0.16; // Disparos velozes e fluidos

    // Habilidades Especiais (Q, W, E)
    this.skills = {
      q: {
        name: 'EMP Wave',
        maxCooldown: 10.0,
        cooldown: 0,
        ready: true
      },
      w: {
        name: 'Energy Shield',
        maxCooldown: 15.0,
        cooldown: 0,
        activeDuration: 4.0,
        activeTimer: 0,
        ready: true
      },
      e: {
        name: 'Missile Salvo',
        maxCooldown: 8.0,
        cooldown: 0,
        ready: true
      }
    };

    this.thrusterTimer = 0;
  }

  update(dt, input, bullets, particleSystem, enemies, boss, audioManager = null) {
    // 1. Interpolação suave de movimento seguindo o mouse (Lerp)
    this.targetX = input.targetX;
    this.targetY = input.targetY;

    const lerpSpeed = 18;
    this.x += (this.targetX - this.x) * Math.min(1, lerpSpeed * dt);
    this.y += (this.targetY - this.y) * Math.min(1, lerpSpeed * dt);

    // Garante limites dentro da tela
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    this.x = Math.max(halfW, Math.min(this.canvasWidth - halfW, this.x));
    this.y = Math.max(halfH, Math.min(this.canvasHeight - halfH, this.y));

    // 2. Efeito visual de propulsor contínuo
    this.thrusterTimer += dt;
    if (this.thrusterTimer >= 0.04) {
      this.thrusterTimer = 0;
      const thrusterColor = this.isOverdrive() ? '#ff0077' : '#00f0ff';
      particleSystem.spawnThruster(this.x - 4, this.y + 16, thrusterColor);
      particleSystem.spawnThruster(this.x + 4, this.y + 16, thrusterColor);
    }

    // 3. Atualização de Invulnerabilidade (iframes)
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // 4. Atualização de Cooldowns e Efeitos de Habilidades
    this.updateSkills(dt, input, bullets, particleSystem, enemies, boss, audioManager);

    // 5. DISPARO AUTOMÁTICO CONTÍNUO COM CADÊNCIA ELEVADA (~10 disparos/s)
    this.shootTimer += dt;
    const currentInterval = this.getShootInterval();
    
    if (this.shootTimer >= currentInterval) {
      this.shootTimer = 0;
      this.fireAutoWeapon(bullets);
      if (audioManager) {
        audioManager.playPlayerShoot();
      }
    }
  }

  getShootInterval() {
    switch (this.power) {
      case 1:
        return 0.10; // Power 1: ~10 disparos por segundo (0.10s)
      case 2:
        return 0.09; // Power 2: ~11 disparos por segundo (0.09s)
      case 3:
        return 0.08; // Power 3: ~12.5 disparos por segundo (0.08s)
      case 4:
        return 0.07; // Power 4: ~14 disparos por segundo (0.07s)
      case 5:
      default:
        return 0.06; // OVERDRIVE: ~16.6 disparos por segundo (0.06s)
    }
  }

  isOverdrive() {
    return this.power >= 5;
  }

  getBulletSpeedMultiplier() {
    switch (this.power) {
      case 1:
        return 1.0;          // 100% (Base: 740 px/s)
      case 2:
        return 1.25;         // 125% (925 px/s)
      case 3:
        return 1.5625;       // 156.25% (~1156 px/s)
      case 4:
        return 1.953125;     // 195.31% (~1445 px/s)
      case 5:
      default:
        return 2.44140625;   // 244.14% (~1807 px/s)
    }
  }

  /**
   * Padrões de disparo progressivos baseados no nível de POWER
   * com velocidade escalonada (+25% por nível de POWER)
   */
  fireAutoWeapon(bullets) {
    const isOd = this.isOverdrive();
    const color = isOd ? '#ffea00' : '#00f0ff';
    const mult = this.getBulletSpeedMultiplier();
    const baseVy = -740 * mult;

    switch (this.power) {
      case 1:
        // Power 1: Disparo central firme e pontual (velocidade base 100% = 740)
        bullets.push(new Bullet({ x: this.x, y: this.y - 14, vx: 0, vy: baseVy, damage: 1, isPlayer: true, color, width: 6, height: 16 }));
        break;

      case 2:
        // Power 2: Disparo duplo paralelo (125% = 925)
        bullets.push(new Bullet({ x: this.x - 7, y: this.y - 12, vx: 0, vy: baseVy, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x + 7, y: this.y - 12, vx: 0, vy: baseVy, damage: 1, isPlayer: true, color }));
        break;

      case 3:
        // Power 3: Disparo triplo (156.25% = 1156)
        bullets.push(new Bullet({ x: this.x, y: this.y - 14, vx: 0, vy: baseVy, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x - 9, y: this.y - 10, vx: -70 * mult, vy: baseVy * 0.98, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x + 9, y: this.y - 10, vx: 70 * mult, vy: baseVy * 0.98, damage: 1, isPlayer: true, color }));
        break;

      case 4:
        // Power 4: Formação de 5 projéteis pesados em leque (195.31% = 1445)
        bullets.push(new Bullet({ x: this.x, y: this.y - 16, vx: 0, vy: baseVy, damage: 1.5, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x - 8, y: this.y - 12, vx: -55 * mult, vy: baseVy * 0.98, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x + 8, y: this.y - 12, vx: 55 * mult, vy: baseVy * 0.98, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x - 16, y: this.y - 6, vx: -130 * mult, vy: baseVy * 0.95, damage: 1, isPlayer: true, color }));
        bullets.push(new Bullet({ x: this.x + 16, y: this.y - 6, vx: 130 * mult, vy: baseVy * 0.95, damage: 1, isPlayer: true, color }));
        break;

      case 5:
      default:
        // OVERDRIVE: Hiper-disparo de alta cobertura e velocidade máxima (244.14% = 1807)
        bullets.push(new Bullet({ x: this.x - 5, y: this.y - 16, vx: 0, vy: baseVy, damage: 2, isPlayer: true, color: '#ffffff', width: 8, height: 18 }));
        bullets.push(new Bullet({ x: this.x + 5, y: this.y - 16, vx: 0, vy: baseVy, damage: 2, isPlayer: true, color: '#ffffff', width: 8, height: 18 }));
        bullets.push(new Bullet({ x: this.x - 12, y: this.y - 10, vx: -75 * mult, vy: baseVy * 0.97, damage: 1.5, isPlayer: true, color: '#ffea00' }));
        bullets.push(new Bullet({ x: this.x + 12, y: this.y - 10, vx: 75 * mult, vy: baseVy * 0.97, damage: 1.5, isPlayer: true, color: '#ffea00' }));
        bullets.push(new Bullet({ x: this.x - 20, y: this.y - 4, vx: -160 * mult, vy: baseVy * 0.94, damage: 1, isPlayer: true, color: '#ff0077' }));
        bullets.push(new Bullet({ x: this.x + 20, y: this.y - 4, vx: 160 * mult, vy: baseVy * 0.94, damage: 1, isPlayer: true, color: '#ff0077' }));
        break;
    }
  }

  updateSkills(dt, input, bullets, particleSystem, enemies, boss, audioManager = null) {
    // Reduz cooldowns
    for (const key of ['q', 'w', 'e']) {
      const skill = this.skills[key];
      if (skill.cooldown > 0) {
        skill.cooldown = Math.max(0, skill.cooldown - dt);
      }
      skill.ready = (skill.cooldown === 0);
    }

    // Duração do Escudo (W)
    if (this.skills.w.activeTimer > 0) {
      this.skills.w.activeTimer -= dt;
    }

    // Ativação de Habilidade Q: Pulso EMP
    if (input.consumeKey('q') && this.skills.q.ready) {
      this.skills.q.cooldown = this.skills.q.maxCooldown;
      this.triggerEMP(bullets, particleSystem, enemies, boss);
      if (audioManager) audioManager.playSkillEMP();
    }

    // Ativação de Habilidade W: Escudo de Energia
    if (input.consumeKey('w') && this.skills.w.ready) {
      this.skills.w.cooldown = this.skills.w.maxCooldown;
      this.skills.w.activeTimer = this.skills.w.activeDuration;
      particleSystem.spawnFloatingText(this.x, this.y - 20, 'SHIELD ON!', '#00f0ff');
      if (audioManager) audioManager.playSkillShield();
    }

    // Ativação de Habilidade E: Salva de Mísseis Teleguiados
    if (input.consumeKey('e') && this.skills.e.ready) {
      this.skills.e.cooldown = this.skills.e.maxCooldown;
      this.triggerMissileSalvo(bullets, particleSystem);
      if (audioManager) audioManager.playSkillMissiles();
    }
  }

  triggerEMP(bullets, particleSystem, enemies, boss) {
    particleSystem.spawnPulseRing(this.x, this.y, 400, '#00f0ff');
    particleSystem.spawnFloatingText(this.x, this.y - 25, 'EMP BLAST!', '#00f0ff');

    // Destrói todos os projéteis inimigos na tela
    for (let i = bullets.length - 1; i >= 0; i--) {
      if (!bullets[i].isPlayer) {
        particleSystem.spawnHitSparks(bullets[i].x, bullets[i].y, '#00f0ff', 4);
        bullets.splice(i, 1);
      }
    }

    // Causa dano em área a todos os inimigos visíveis
    for (const enemy of enemies) {
      if (enemy.active) {
        enemy.takeDamage(4, particleSystem);
      }
    }

    if (boss && boss.active) {
      boss.takeDamage(8, particleSystem);
    }
  }

  triggerMissileSalvo(bullets, particleSystem) {
    particleSystem.spawnFloatingText(this.x, this.y - 25, 'MISSILES!', '#ff3838');
    const angles = [-0.6, -0.2, 0.2, 0.6];
    for (const a of angles) {
      const vx = Math.sin(a) * 350;
      const vy = -Math.cos(a) * 350;
      bullets.push(new Bullet({
        x: this.x + (Math.sin(a) * 12),
        y: this.y - 10,
        vx,
        vy,
        width: 8,
        height: 16,
        damage: 5,
        isPlayer: true,
        type: 'missile',
        homing: true
      }));
    }
  }

  addPower(particleSystem, audioManager = null) {
    if (this.power < this.maxPower) {
      this.power++;
      if (this.power === this.maxPower) {
        particleSystem.spawnFloatingText(this.x, this.y - 30, 'OVERDRIVE!', '#ff0077', '12px');
        particleSystem.spawnPulseRing(this.x, this.y, 250, '#ff0077');
        if (audioManager) audioManager.playOverdrive();
      } else {
        particleSystem.spawnFloatingText(this.x, this.y - 25, `POWER ${this.power}!`, '#ffb703', '10px');
        if (audioManager) audioManager.playPowerUp();
      }
    } else {
      particleSystem.spawnFloatingText(this.x, this.y - 25, '+1000 PTS', '#ffea00', '10px');
      if (audioManager) audioManager.playPowerUp();
    }
  }

  takeDamage(particleSystem, audioManager = null) {
    // Se o escudo de energia estiver ativo, absorve o golpe completamente
    if (this.skills.w.activeTimer > 0) {
      particleSystem.spawnHitSparks(this.x, this.y, '#00f0ff', 8);
      return false;
    }

    // Se estiver invulnerável (pós-dano recente), ignora
    if (this.invulnerableTimer > 0) {
      return false;
    }

    this.lives--;
    this.invulnerableTimer = this.invulnerableDuration;
    particleSystem.spawnExplosion(this.x, this.y, '#ff3838', 14, 120);
    if (audioManager) audioManager.playPlayerHit();

    // Perda leve de power ao tomar dano (mantendo pelo menos power 1)
    if (this.power > 1) {
      this.power = Math.max(1, this.power - 1);
    }

    return true;
  }

  render(ctx, assetLoader) {
    ctx.save();

    // Efeito de piscar durante iframes
    if (this.invulnerableTimer > 0) {
      const flash = Math.floor(this.invulnerableTimer * 20) % 2 === 0;
      if (flash) {
        ctx.globalAlpha = 0.4;
      }
    }

    const spriteKey = this.isOverdrive() ? 'player_overdrive' : 'player';
    const sprite = assetLoader.get(spriteKey);

    if (sprite) {
      ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    } else {
      ctx.fillStyle = this.isOverdrive() ? '#ffb703' : '#00f0ff';
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    // Renderiza o Escudo de Energia se ativo
    if (this.skills.w.activeTimer > 0) {
      const shieldSprite = assetLoader.get('shield');
      const pulse = Math.sin(Date.now() * 0.01) * 2;
      const size = 44 + pulse;
      if (shieldSprite) {
        ctx.drawImage(shieldSprite, this.x - size / 2, this.y - size / 2, size, size);
      }
    }

    ctx.restore();
  }

  getBounds() {
    // Hitbox precisa ligeiramente menor que o visual para sensação arcade justa
    const hitW = 16;
    const hitH = 20;
    return {
      x: this.x - hitW / 2,
      y: this.y - hitH / 2,
      width: hitW,
      height: hitH
    };
  }

  reset() {
    this.x = this.canvasWidth / 2;
    this.y = this.canvasHeight - 90;
    this.targetX = this.x;
    this.targetY = this.y;
    this.lives = this.maxLives;
    this.power = 1;
    this.invulnerableTimer = 0;
    this.shootTimer = 0;
    this.skills.q.cooldown = 0;
    this.skills.w.cooldown = 0;
    this.skills.w.activeTimer = 0;
    this.skills.e.cooldown = 0;
  }
}
