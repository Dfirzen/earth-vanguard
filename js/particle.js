/**
 * Sistema de Efeitos e Partículas (ParticleSystem)
 * 
 * Responsável por explosões, rastros de propulsão, faíscas de impacto,
 * anéis de choque do EMP e textos flutuantes (+SCORE, POWER UP!).
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.floatingTexts = [];
    this.rings = [];
    this.hitEffects = [];
    this.explosionEffects = [];
  }

  update(dt) {
    // Atualiza partículas físicas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.size = Math.max(0, p.size - p.decay * dt);

      if (p.life <= 0 || p.size <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Atualiza textos flutuantes
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy * dt;
      t.life -= dt;
      t.alpha = Math.max(0, t.life / t.maxLife);

      if (t.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Atualiza anéis de pulso de choque
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += r.growth * dt;
      r.life -= dt;
      r.alpha = Math.max(0, r.life / r.maxLife);

      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.hitEffects.length - 1; i >= 0; i--) {
      const effect = this.hitEffects[i];
      effect.age += dt;
      if (effect.age >= effect.duration) {
        this.hitEffects.splice(i, 1);
      }
    }

    for (let i = this.explosionEffects.length - 1; i >= 0; i--) {
      const effect = this.explosionEffects[i];
      effect.age += dt;
      if (effect.age >= effect.duration) {
        this.explosionEffects.splice(i, 1);
      }
    }
  }

  render(ctx, assetLoader = null) {
    ctx.save();

    // Renderiza anéis de choque (ex: Pulso EMP ou Explosão de Boss)
    for (const r of this.rings) {
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = r.alpha;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    const explosionSprite = assetLoader?.get('fx_explosion_light');
    if (explosionSprite && explosionSprite.width >= 336 && explosionSprite.height >= 48) {
      ctx.imageSmoothingEnabled = false;
      for (const effect of this.explosionEffects) {
        const frameIndex = this.getExplosionEffectFrameIndex(effect);
        ctx.globalAlpha = 1;
        ctx.drawImage(explosionSprite, frameIndex * 48, 0, 48, 48, effect.x - 20, effect.y - 20, 40, 40);
      }
    }

    // Renderiza partículas normais
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life / p.maxLife);
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    const hitSprite = assetLoader?.get('fx_hit_light');
    if (hitSprite && hitSprite.width >= 120 && hitSprite.height >= 24) {
      ctx.imageSmoothingEnabled = false;
      for (const effect of this.hitEffects) {
        const frameIndex = this.getHitEffectFrameIndex(effect);
        ctx.globalAlpha = 1;
        ctx.drawImage(hitSprite, frameIndex * 24, 0, 24, 24, effect.x - 12, effect.y - 12, 24, 24);
      }
    }

    // Renderiza textos flutuantes
    for (const t of this.floatingTexts) {
      ctx.globalAlpha = t.alpha;
      ctx.fillStyle = t.color;
      ctx.font = t.font;
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
    }

    ctx.restore();
  }

  spawnExplosion(x, y, color = '#ff7700', count = 18, maxSpeed = 160, animated = false) {
    if (animated) {
      this.explosionEffects.push({ x, y, age: 0, duration: 7 / 22 });
    }
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * maxSpeed + 20;
      const life = 0.3 + Math.random() * 0.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 3,
        color: Math.random() > 0.4 ? color : '#ffffff',
        life,
        maxLife: life,
        decay: 3
      });
    }

    // Adiciona anel de onda de impacto suave
    this.rings.push({
      x,
      y,
      radius: 4,
      growth: 140,
      color,
      lineWidth: 2,
      life: 0.25,
      maxLife: 0.25,
      alpha: 1
    });
  }

  spawnThruster(x, y, color = '#00f0ff') {
    const life = 0.15 + Math.random() * 0.1;
    this.particles.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y,
      vx: (Math.random() - 0.5) * 15,
      vy: 120 + Math.random() * 80,
      size: 2.5 + Math.random() * 2,
      color,
      life,
      maxLife: life,
      decay: 8
    });
  }

  spawnHitSparks(x, y, color = '#ffea00', count = 4) {
    this.hitEffects.push({ x, y, age: 0, duration: 5 / 24 });
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 90;
      const life = 0.15 + Math.random() * 0.15;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2,
        color,
        life,
        maxLife: life,
        decay: 6
      });
    }
  }

  getHitEffectFrameIndex(effect) {
    return Math.min(4, Math.floor((effect.age / effect.duration) * 5));
  }

  getExplosionEffectFrameIndex(effect) {
    return Math.min(6, Math.floor((effect.age / effect.duration) * 7));
  }

  spawnPulseRing(x, y, maxRadius = 380, color = '#00f0ff') {
    this.rings.push({
      x,
      y,
      radius: 10,
      growth: maxRadius / 0.5,
      color,
      lineWidth: 4,
      life: 0.5,
      maxLife: 0.5,
      alpha: 1
    });
  }

  spawnFloatingText(x, y, text, color = '#ffb703', fontSize = '10px') {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      font: `bold ${fontSize} 'Press Start 2P', monospace`,
      vy: -50,
      life: 0.9,
      maxLife: 0.9,
      alpha: 1
    });
  }

  clear() {
    this.particles.length = 0;
    this.floatingTexts.length = 0;
    this.rings.length = 0;
    this.hitEffects.length = 0;
    this.explosionEffects.length = 0;
  }
}
