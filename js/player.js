import { Bullet } from './bullet.js';
import { getDefaultShip } from './ships/shipRegistry.js';
import { getShipWeaponHandler } from './ships/weaponRegistry.js';
import { primaryDamageMultiplier, missileDamage, shieldDuration, empDamage } from './progression/upgradeEffects.js';

/**
 * Entidade do Jogador (Player)
 * 
 * Controla:
 * - Configuração modular da nave selecionada (ShipConfig)
 * - Movimento suave data-driven (lerp speed por nave)
 * - Disparo AUTOMÁTICO contínuo e cadência escalada por nave
 * - Delegação modular de padrões de disparo ao WeaponRegistry (P1-P5)
 * - Sistema de Vidas com invulnerabilidade temporária (iframes)
 * - Especiais com cooldown: Q (EMP), W (Escudo), E (Mísseis Teleguiados)
 */

export class Player {
  constructor(canvasWidth, canvasHeight, initialShip = null) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.width = 32;
    this.height = 36;

    // Configuração da Nave
    this.shipConfig = initialShip || getDefaultShip();
    this.lerpSpeed = this.shipConfig.speed || 18;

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
    this.primaryUpgradeLevel = 0;
    this.missileUpgradeLevel = 0;
    this.empUpgradeLevel = 0;

    // Disparo Automático Contínuo
    this.shootTimer = 0;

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
        activeDuration: shieldDuration(0),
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
    this.spriteAnimationTime = 0;
    this.horizontalMotion = 0;
    this.fireAnimationTimer = 0;
    this.hitAnimationTimer = 0;

    // Flags exclusivas do Dev Mode (Desativadas por padrão no gameplay normal)
    this.isInvincibleDev = false;
    this.infiniteOverdriveDev = false;
  }

  /**
   * Aplica a configuração da nave selecionada à entidade do jogador
   */
  setShip(shipConfig) {
    this.shipConfig = shipConfig || getDefaultShip();
    this.lerpSpeed = this.shipConfig.speed || 18;
  }

  update(dt, input, bullets, particleSystem, enemies, boss, audioManager = null) {
    // Override de Dev Mode: Overdrive Infinito
    if (this.infiniteOverdriveDev) {
      this.power = 5;
    }

    // 1. Interpolação suave de movimento seguindo o mouse (Lerp Data-Driven)
    this.targetX = input.targetX;
    this.targetY = input.targetY;

    const previousX = this.x;
    this.x += (this.targetX - this.x) * Math.min(1, this.lerpSpeed * dt);
    this.y += (this.targetY - this.y) * Math.min(1, this.lerpSpeed * dt);
    this.horizontalMotion = this.x - previousX;
    this.spriteAnimationTime += dt;
    this.fireAnimationTimer = Math.max(0, this.fireAnimationTimer - dt);
    this.hitAnimationTimer = Math.max(0, this.hitAnimationTimer - dt);

    // Garante limites dentro da tela
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    this.x = Math.max(halfW, Math.min(this.canvasWidth - halfW, this.x));
    this.y = Math.max(halfH, Math.min(this.canvasHeight - halfH, this.y));

    // 2. Efeito visual de propulsor contínuo com cor da nave
    this.thrusterTimer += dt;
    if (this.thrusterTimer >= 0.04) {
      this.thrusterTimer = 0;
      const thrusterColor = this.isOverdrive() ? '#ff0077' : (this.shipConfig?.thrusterColor || '#00f0ff');
      particleSystem.spawnThruster(this.x - 4, this.y + 16, thrusterColor);
      particleSystem.spawnThruster(this.x + 4, this.y + 16, thrusterColor);
    }

    // 3. Atualização de Invulnerabilidade (iframes)
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // 4. Atualização de Cooldowns e Efeitos de Habilidades
    this.updateSkills(dt, input, bullets, particleSystem, enemies, boss, audioManager);

    // 5. DISPARO AUTOMÁTICO CONTÍNUO COM CADÊNCIA ESCALONADA DA NAVE
    this.shootTimer += dt;
    const currentInterval = this.getShootInterval();
    
    if (this.shootTimer >= currentInterval) {
      this.shootTimer = 0;
      this.fireAnimationTimer = 0.055;
      this.fireAutoWeapon(bullets);
      if (audioManager) {
        audioManager.playPlayerShoot();
      }
    }
  }

  getShootInterval() {
    const base = this.shipConfig?.baseShootInterval || 0.16;
    switch (this.power) {
      case 1:
        return base * 0.625; // Power 1: 0.10s para base 0.16
      case 2:
        return base * 0.5625; // Power 2: 0.09s para base 0.16
      case 3:
        return base * 0.500; // Power 3: 0.08s para base 0.16
      case 4:
        return base * 0.4375; // Power 4: 0.07s para base 0.16
      case 5:
      default:
        return base * 0.375; // OVERDRIVE: 0.06s para base 0.16
    }
  }

  isOverdrive() {
    return this.power >= 5;
  }

  getBulletSpeedMultiplier() {
    switch (this.power) {
      case 1:
        return 1.00;         // 100% (Base: ~480 px/s)
      case 2:
        return 1.08;         // 108% (~518 px/s)
      case 3:
        return 1.16;         // 116% (~556 px/s)
      case 4:
        return 1.24;         // 124% (~595 px/s)
      case 5:
      default:
        return 1.32;         // 132% (~633 px/s no Overdrive)
    }
  }

  /**
   * Disparo de arma delegando a execução ao WeaponRegistry sem condicionais acopladas
   */
  fireAutoWeapon(bullets) {
    const firstNewBullet = bullets.length;
    const mult = this.getBulletSpeedMultiplier();
    const handler = getShipWeaponHandler(this.shipConfig?.id);
    handler(this, bullets, mult, this.power, this.isOverdrive());
    const damageMultiplier = primaryDamageMultiplier(this.primaryUpgradeLevel);
    for (let i = firstNewBullet; i < bullets.length; i++) {
      bullets[i].damage *= damageMultiplier;
      bullets[i].primaryDamageMultiplier = damageMultiplier;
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

    // Causa dano controlado em área a todos os inimigos visíveis
    // Reward callbacks may append a Carrier. Do not hit a newly spawned enemy in this pulse.
    for (const enemy of enemies.slice()) {
      if (enemy.active) {
        const destroyed = enemy.takeDamage(empDamage(this.empUpgradeLevel), particleSystem);
        if (destroyed) this.onEnemyDefeated?.(enemy);
      }
    }

    if (boss && boss.active) {
      const beforeHp = boss.hp;
      boss.takeDamage(empDamage(this.empUpgradeLevel, true), particleSystem);
      this.onBossDamage?.(boss, beforeHp);
    }
  }

  triggerMissileSalvo(bullets, particleSystem) {
    particleSystem.spawnFloatingText(this.x, this.y - 25, 'MISSILES!', '#ff3838');
    const angles = [-0.6, -0.2, 0.2, 0.6];
    for (const a of angles) {
      const vx = Math.sin(a) * 280;
      const vy = -Math.cos(a) * 280;
      bullets.push(new Bullet({
        x: this.x + (Math.sin(a) * 12),
        y: this.y - 10,
        vx,
        vy,
        width: 8,
        height: 16,
        damage: missileDamage(this.missileUpgradeLevel),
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
    // Override de Dev Mode: Invencibilidade total
    if (this.isInvincibleDev) {
      particleSystem.spawnHitSparks(this.x, this.y, '#ffea00', 4);
      return false;
    }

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
    this.hitAnimationTimer = 0.08;
    particleSystem.spawnExplosion(this.x, this.y, '#ff3838', 14, 120);
    if (audioManager) audioManager.playPlayerHit();

    // Perda leve de power ao tomar dano (mantendo pelo menos power 1)
    if (this.power > 1) {
      this.power = Math.max(1, this.power - 1);
    }

    return true;
  }

  getCombatFrameIndex() {
    if (this.hitAnimationTimer > 0) return 10;

    const twoFrameCycle = Math.floor(this.spriteAnimationTime * 10) % 2;
    if (this.horizontalMotion < -0.15) return 6 + twoFrameCycle;
    if (this.horizontalMotion > 0.15) return 8 + twoFrameCycle;
    if (this.fireAnimationTimer > 0) return 4 + (Math.floor(this.spriteAnimationTime * 20) % 2);

    return Math.floor(this.spriteAnimationTime * 12) % 4;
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

    const spriteKey = this.isOverdrive() 
      ? (this.shipConfig?.overdriveSpriteKey || 'player_overdrive') 
      : (this.shipConfig?.spriteKey || 'player');
    const sprite = assetLoader.get(spriteKey);

    if (sprite) {
      const isVanguardCombatSheet = spriteKey === 'player'
        && sprite.width >= 32 * 6
        && sprite.height >= 40 * 2;

      ctx.imageSmoothingEnabled = false;
      if (isVanguardCombatSheet) {
        const frameIndex = this.getCombatFrameIndex();
        const sourceX = (frameIndex % 6) * 32;
        const sourceY = Math.floor(frameIndex / 6) * 40;
        ctx.drawImage(
          sprite,
          sourceX,
          sourceY,
          32,
          40,
          this.x - this.width / 2,
          this.y - this.height / 2,
          this.width,
          this.height
        );
      } else {
        ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      }
    } else {
      ctx.fillStyle = this.isOverdrive() ? '#ffb703' : (this.shipConfig?.color || '#00f0ff');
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
    this.power = this.infiniteOverdriveDev ? 5 : 1;
    this.invulnerableTimer = 0;
    this.shootTimer = 0;
    this.spriteAnimationTime = 0;
    this.horizontalMotion = 0;
    this.fireAnimationTimer = 0;
    this.hitAnimationTimer = 0;
    this.skills.q.cooldown = 0;
    this.skills.w.cooldown = 0;
    this.skills.w.activeTimer = 0;
    this.skills.e.cooldown = 0;
  }
}
