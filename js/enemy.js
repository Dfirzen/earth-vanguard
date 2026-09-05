import { Bullet } from './bullet.js';

/**
 * Módulo de Inimigos (Enemy) — Versão 0.2
 * 
 * Implementa 5 arquétipos de combate ativo e 1 Inimigo Especial de Power-Up:
 * 1. Básico: Descida vertical, dispara projétil frontal/direcionado.
 * 2. Rápido: Movimento veloz senoidal, dispara com menor cadência.
 * 3. Pesado: Blindado (alto HP), descida lenta, dispara esferas pesadas de plasma.
 * 4. Atirador: Entra, desacelera e dispara rajadas direcionadas ao jogador.
 * 5. Kamikaze: Trava mira e mergulha em alta aceleração.
 * 6. Power-Up Carrier: Nave especial dourada surgida a cada 10 abates, resistente e com drop garantido de Power-Up.
 */

export class Enemy {
  constructor({
    x,
    y,
    type = 'basic',
    hp = null,
    scoreValue = 100,
    speed = 110
  }) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.type = type;
    this.hp = hp || 4;
    this.maxHp = this.hp;
    this.scoreValue = scoreValue;
    this.speed = speed;
    this.active = true;
    this.time = Math.random() * Math.PI * 2;
    this.hitFlashTimer = 0;
    this.isPowerupCarrier = (type === 'powerup_carrier');

    // Configuração de dimensões, velocidades e ataques por tipo (balanceamento de velocidade e HP V4)
    switch (type) {
      case 'fast':
        this.width = 20;
        this.height = 24;
        this.hp = hp || 2;
        this.maxHp = this.hp;
        this.vy = 72; // Reduzido de 190 para 72 (permanece ~9s em tela com ziguezague)
        this.vx = 0;
        this.shootTimer = 1.2 + Math.random() * 0.8;
        this.shootInterval = 2.4;
        this.spriteKey = 'enemy_fast';
        break;

      case 'heavy':
        this.width = 34;
        this.height = 30;
        this.hp = hp || 12;
        this.maxHp = this.hp;
        this.vy = 30; // Reduzido de 65 para 30 (cruzador lento e imponente, ~21s em tela)
        this.vx = 0;
        this.shootTimer = 1.0 + Math.random() * 0.6;
        this.shootInterval = 2.2;
        this.spriteKey = 'enemy_heavy';
        break;

      case 'shooter':
        this.width = 28;
        this.height = 26;
        this.hp = hp || 7;
        this.maxHp = this.hp;
        this.vy = 42; // Reduzido de 90 para 42 durante entrada
        this.targetY = 80 + Math.random() * 110;
        this.shootTimer = 0.9 + Math.random() * 0.6;
        this.shootInterval = 1.8;
        this.hoverDir = Math.random() > 0.5 ? 1 : -1;
        this.spriteKey = 'enemy_shooter';
        break;

      case 'kamikaze':
        this.width = 22;
        this.height = 22;
        this.hp = hp || 2;
        this.maxHp = this.hp;
        this.vy = 45; // Reduzido de 95 para 45 antes de travar mira
        this.vx = 0;
        this.targeted = false;
        this.targetAngle = 0;
        this.lockTimer = 0.8; // Mais tempo para o jogador notar o alerta
        this.spriteKey = 'enemy_kamikaze';
        break;

      case 'powerup_carrier':
        this.width = 28;
        this.height = 28;
        this.hp = hp || 10;
        this.maxHp = this.hp;
        this.vy = 34; // Reduzido de 75 para 34 (permanece ~19s em tela, fácil de focar)
        this.shootTimer = 1.2;
        this.shootInterval = 2.2;
        this.spriteKey = 'enemy_powerup';
        break;

      case 'basic':
      default:
        this.width = 24;
        this.height = 24;
        this.hp = hp || 4;
        this.maxHp = this.hp;
        this.vy = speed ? Math.min(speed, 48) : 48; // Reduzido de 110 para 48 (~13s em tela)
        this.vx = 0;
        this.shootTimer = 1.0 + Math.random() * 0.8;
        this.shootInterval = 2.2;
        this.spriteKey = 'enemy_basic';
        break;
    }
  }

  update(dt, player, bullets, particleSystem) {
    this.time += dt;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
    }

    switch (this.type) {
      case 'basic':
        this.y += this.vy * dt;
        // Inimigo básico atira projétil frontal enquanto desce
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && this.y > 30 && this.y < 540) {
          this.shootTimer = this.shootInterval;
          this.fireStraightBullet(bullets);
        }
        break;

      case 'fast':
        this.y += this.vy * dt;
        this.x = this.startX + Math.sin(this.time * 3.5) * 45;
        // Inimigo rápido atira com menor frequência
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && this.y > 30 && this.y < 520) {
          this.shootTimer = this.shootInterval;
          this.fireAtPlayer(player, bullets, 180);
        }
        break;

      case 'heavy':
        this.y += this.vy * dt;
        // Inimigo pesado dispara esferas pesadas de plasma
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && this.y > 20 && this.y < 540) {
          this.shootTimer = this.shootInterval;
          this.fireHeavyBullet(player, bullets);
        }
        break;

      case 'shooter':
        if (this.y < this.targetY) {
          this.y += this.vy * dt;
        } else {
          // Movimento horizontal de patrulha suave
          this.x += this.hoverDir * 32 * dt;
          if (this.x < 35) this.hoverDir = 1;
          if (this.x > 325) this.hoverDir = -1;

          // Disparo periódico direcionado contra o jogador
          this.shootTimer -= dt;
          if (this.shootTimer <= 0) {
            this.shootTimer = this.shootInterval;
            this.fireAtPlayer(player, bullets, 180);
          }
        }
        break;

      case 'kamikaze':
        if (!this.targeted) {
          this.y += this.vy * dt;
          this.lockTimer -= dt;
          if (this.lockTimer <= 0 && player) {
            this.targeted = true;
            this.targetAngle = Math.atan2(player.y - this.y, player.x - this.x);
            this.vx = Math.cos(this.targetAngle) * 190; // Reduzido de 310 para 190 (desvio possível)
            this.vy = Math.sin(this.targetAngle) * 190;
          }
        } else {
          this.x += this.vx * dt;
          this.y += this.vy * dt;
          particleSystem.spawnThruster(this.x, this.y - 8, '#ff3838');
        }
        break;

      case 'powerup_carrier':
        this.y += this.vy * dt;
        this.x = this.startX + Math.sin(this.time * 2.5) * 60;
        
        // Efeito constante de rastro de brilho dourado
        if (Math.random() < 0.4) {
          particleSystem.spawnThruster(this.x, this.y + 12, '#ffb703');
        }

        // Disparos defensivos em ângulo leve
        this.shootTimer -= dt;
        if (this.shootTimer <= 0 && this.y > 40 && this.y < 500) {
          this.shootTimer = this.shootInterval;
          this.fireDefensiveSpread(bullets);
        }
        break;
    }

    // Saiu dos limites da tela
    if (this.y > 680 || this.y < -90 || this.x < -70 || this.x > 430) {
      this.active = false;
    }
  }

  fireStraightBullet(bullets) {
    bullets.push(new Bullet({
      x: this.x,
      y: this.y + 12,
      vx: 0,
      vy: 180,
      width: 7,
      height: 7,
      damage: 1,
      isPlayer: false,
      type: 'enemy_orb'
    }));
  }

  fireAtPlayer(player, bullets, speed = 190) {
    if (!player) return;
    const angle = Math.atan2(player.y - this.y, player.x - this.x);
    bullets.push(new Bullet({
      x: this.x,
      y: this.y + 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: 8,
      height: 8,
      damage: 1,
      isPlayer: false,
      type: 'enemy_orb'
    }));
  }

  fireHeavyBullet(player, bullets) {
    const angle = player ? Math.atan2(player.y - this.y, player.x - this.x) : Math.PI / 2;
    const speed = 150;
    // Disparo duplo pesado
    bullets.push(new Bullet({
      x: this.x - 9,
      y: this.y + 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: 12,
      height: 12,
      damage: 1,
      isPlayer: false,
      type: 'enemy_heavy'
    }));

    bullets.push(new Bullet({
      x: this.x + 9,
      y: this.y + 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: 12,
      height: 12,
      damage: 1,
      isPlayer: false,
      type: 'enemy_heavy'
    }));
  }

  fireDefensiveSpread(bullets) {
    for (const offset of [-0.3, 0.3]) {
      const angle = Math.PI / 2 + offset;
      bullets.push(new Bullet({
        x: this.x,
        y: this.y + 12,
        vx: Math.cos(angle) * 160,
        vy: Math.sin(angle) * 160,
        width: 8,
        height: 8,
        damage: 1,
        isPlayer: false,
        type: 'enemy_orb'
      }));
    }
  }

  takeDamage(amount, particleSystem) {
    this.hp -= amount;
    this.hitFlashTimer = 0.08;
    particleSystem.spawnHitSparks(this.x, this.y, '#ffea00', 3);

    if (this.hp <= 0) {
      this.active = false;
      let explodeColor = '#ff7700';
      if (this.type === 'kamikaze') explodeColor = '#ff3838';
      else if (this.type === 'shooter') explodeColor = '#00b894';
      else if (this.type === 'heavy') explodeColor = '#ea580c';
      else if (this.type === 'powerup_carrier') explodeColor = '#ffb703';

      const particleCount = (this.type === 'heavy' || this.type === 'powerup_carrier') ? 24 : 16;
      particleSystem.spawnExplosion(this.x, this.y, explodeColor, particleCount, 150, true);

      if (this.type === 'powerup_carrier') {
        particleSystem.spawnPulseRing(this.x, this.y, 180, '#ffb703');
        particleSystem.spawnFloatingText(this.x, this.y, 'POWER-UP!', '#ffb703', '10px');
      }

      return true; // Destruído
    }
    return false;
  }

  render(ctx, assetLoader) {
    ctx.save();

    const sprite = assetLoader.get(this.spriteKey);
    const hasCarrierSheet = this.isPowerupCarrier && sprite
      && sprite.width >= 240 && sprite.height >= 40;

    // Os frames de impacto do Carrier já contêm o flash branco-dourado.
    if (this.hitFlashTimer > 0 && !hasCarrierSheet) {
      ctx.filter = 'brightness(2.2)';
    }

    // Se for o inimigo especial de Power-Up, adiciona aura de brilho dourado
    if (this.isPowerupCarrier) {
      const pulse = (Math.sin(this.time * 5) + 1) * 0.5;
      ctx.shadowColor = '#ffb703';
      ctx.shadowBlur = 8 + pulse * 6;
    }

    if (sprite) {
      const frameIndex = this.getFlightFrameIndex();
      const frameWidth = this.type === 'powerup_carrier' ? 40 : this.type === 'fast' ? 24 : 28;
      const frameHeight = this.type === 'powerup_carrier' ? 40 : 28;
      const frameCount = this.type === 'powerup_carrier' ? 6 : 4;
      const hasFlightSheet = frameIndex !== null && sprite.width >= frameWidth * frameCount && sprite.height >= frameHeight;

      if (hasFlightSheet) {
        const renderWidth = this.type === 'powerup_carrier' ? 32 : this.width;
        const renderHeight = this.type === 'powerup_carrier' ? 32 : this.height;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          sprite,
          frameIndex * frameWidth,
          0,
          frameWidth,
          frameHeight,
          this.x - renderWidth / 2,
          this.y - renderHeight / 2,
          renderWidth,
          renderHeight
        );
      } else {
        ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      }
    } else {
      ctx.fillStyle = this.isPowerupCarrier ? '#ffb703' : '#e91e63';
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    ctx.restore();
  }

  getFlightFrameIndex() {
    if (this.type === 'powerup_carrier') {
      if (this.hitFlashTimer > 0) return this.hitFlashTimer > 0.04 ? 4 : 5;
      return Math.floor(this.time * 8) % 4;
    }

    if (this.type !== 'basic' && this.type !== 'fast') return null;

    const telegraphDuration = this.type === 'fast' ? 0.18 : 0.24;
    if (this.shootTimer > 0 && this.shootTimer <= telegraphDuration) {
      const progress = 1 - (this.shootTimer / telegraphDuration);
      return progress < 0.5 ? 2 : 3;
    }

    return Math.floor(this.time * 8) % 2;
  }

  getBounds() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height / 2,
      width: this.width,
      height: this.height
    };
  }
}
