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
  }

  render(ctx) {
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

    // Renderiza partículas normais
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, p.life / p.maxLife);
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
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

  spawnExplosion(x, y, color = '#ff7700', count = 18, maxSpeed = 160) {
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
  }
}
