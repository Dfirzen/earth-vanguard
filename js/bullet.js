/**
 * Sistema de Projéteis (Bullet)
 * 
 * Gerencia trajetórias, velocidades, danos, hitboxes e renderização
 * de projéteis de aliados, inimigos, mísseis teleguiados e ataques de chefes.
 */

export class Bullet {
  constructor({
    x,
    y,
    vx = 0,
    vy = -600,
    width = 6,
    height = 14,
    damage = 1,
    isPlayer = true,
    type = 'standard',
    homing = false,
    color = '#00f0ff',
    spriteKey = null,
    wave = null,
    onUpdate = null
  }) {
    this.x = x;
    this.y = y;
    this.startY = y;
    this.startX = x;
    this.vx = vx;
    this.vy = vy;
    this.width = width;
    this.height = height;
    this.damage = damage;
    this.isPlayer = isPlayer;
    this.type = type;
    this.homing = homing;
    this.color = color;
    this.spriteKey = spriteKey;
    this.wave = wave; // { freq, amp, phase } para trajetórias senoidais/espirais
    this.onUpdate = onUpdate; // hook opcional para mecânicas especiais (ex: detonação)
    this.active = true;
    this.lifetime = 0;
  }

  update(dt, enemies = [], boss = null, allBullets = null, particleSystem = null) {
    this.lifetime += dt;

    // Comportamento especial customizado (ex: explosão da Sunflower)
    if (this.onUpdate) {
      this.onUpdate(this, dt, allBullets, particleSystem, enemies, boss);
      if (!this.active) return;
    }

    // Trajetória ondulatória/senoidal (ex: Cherry Blossom / Night Orchid)
    if (this.wave) {
      const { freq = 12, amp = 40, phase = 0 } = this.wave;
      this.vx = Math.sin(this.lifetime * freq + phase) * amp;
    }

    // Comportamento para mísseis teleguiados (Habilidade E)
    if (this.homing) {
      let target = null;
      let minDistance = Infinity;

      // Busca inimigo mais próximo
      for (const enemy of enemies) {
        if (!enemy.active) continue;
        const dx = enemy.x - this.x;
        const dy = enemy.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDistance) {
          minDistance = dist;
          target = enemy;
        }
      }

      if (boss && boss.active) {
        const dx = boss.x - this.x;
        const dy = boss.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDistance) {
          target = boss;
        }
      }

      if (target) {
        const angle = Math.atan2(target.y - this.y, target.x - this.x);
        const speed = 480;
        this.vx += (Math.cos(angle) * speed - this.vx) * 8 * dt;
        this.vy += (Math.sin(angle) * speed - this.vy) * 8 * dt;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Desativa se sair dos limites da tela
    if (
      this.y < -60 ||
      this.y > 700 ||
      this.x < -60 ||
      this.x > 420
    ) {
      this.active = false;
    }
  }

  render(ctx, assetLoader) {
    ctx.save();

    if (this.type === 'missile') {
      const sprite = assetLoader.get('bullet_missile');
      const angle = Math.atan2(this.vy, this.vx) + Math.PI / 2;
      ctx.translate(this.x, this.y);
      ctx.rotate(angle);
      if (sprite) {
        ctx.drawImage(sprite, -this.width / 2, -this.height / 2, this.width, this.height);
      } else {
        ctx.fillStyle = '#ff3838';
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
      }
    } else if (this.isPlayer) {
      const resolvedSpriteKey = this.spriteKey || 'bullet_player';
      const sprite = assetLoader.get(resolvedSpriteKey);
      if (sprite) {
        const hasVanguardProjectileSheet = resolvedSpriteKey === 'bullet_player'
          && sprite.width >= 24
          && sprite.height >= 20;
        if (hasVanguardProjectileSheet) {
          const frameIndex = this.getPlayerProjectileFrameIndex();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            sprite,
            frameIndex * 8,
            0,
            8,
            20,
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
          );
        } else {
          ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
        }
      } else {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      }
    } else {
      // Projétil inimigo / Boss
      const spriteKey = (this.type === 'enemy_heavy' || this.type === 'boss_heavy') ? 'bullet_enemy_heavy' : 'bullet_enemy';
      const sprite = assetLoader.get(spriteKey);
      if (sprite) {
        const hasCommonEnemySheet = spriteKey === 'bullet_enemy'
          && sprite.width >= 48
          && sprite.height >= 12;
        if (hasCommonEnemySheet) {
          const frameIndex = this.getEnemyProjectileFrameIndex();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(
            sprite,
            frameIndex * 12,
            0,
            12,
            12,
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
          );
        } else {
          ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
        }
      } else {
        ctx.fillStyle = (this.type === 'enemy_heavy' || this.type === 'boss_heavy') ? '#ea580c' : '#ff0055';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  getPlayerProjectileFrameIndex() {
    return Math.floor(this.lifetime * 18) % 3;
  }

  getEnemyProjectileFrameIndex() {
    return Math.floor(this.lifetime * 12) % 4;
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

