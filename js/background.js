import { getBackgroundPreset } from './backgrounds/backgroundRegistry.js';
import { ForestRenderer } from './backgrounds/forestRenderer.js';

/** Background 2D orientado a presets. Preserva setBiome/update/render. */
export class Background {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.biome = 'forest';
    this.preset = getBackgroundPreset(this.biome);
    this.offsets = [0, 0, 0];
    this.time = 0;
    this.transition = 0;
    this.phase = 'travel';
    this.speedMultiplier = 1;
    this.forestRenderer = new ForestRenderer(width, height);
    this.stars = this.makeItems(34, () => ({ size: Math.random() > .82 ? 2 : 1, alpha: .2 + Math.random() * .55, phase: Math.random() * 6.28 }));
    this.particles = this.makeItems(24, () => ({ vx: (Math.random() - .5) * 14, vy: 18 + Math.random() * 35, size: 1 + Math.random() * 1.5, alpha: .15 + Math.random() * .45 }));
    this.rebuild();
  }

  makeItems(count, extra) {
    return Array.from({ length: count }, () => ({ x: Math.random() * this.width, y: Math.random() * this.height, ...extra() }));
  }

  setBiome(name) {
    if (name === this.biome) return;
    this.biome = name;
    this.preset = getBackgroundPreset(name);
    this.offsets = [0, 0, 0];
    this.transition = 1;
    this.rebuild();
  }

  startCourse(name) {
    if (name !== this.biome) {
      this.biome = name;
      this.preset = getBackgroundPreset(name);
      this.rebuild();
    }
    this.offsets = [0, 0, 0];
    this.phase = 'travel';
    this.speedMultiplier = 1;
    this.transition = 1;
    if (name === 'forest') this.forestRenderer.reset();
  }

  setPhase(phase) {
    if (phase === this.phase) return;
    this.phase = phase;
    this.transition = 1;
  }

  rebuild() {
    this.tiles = [];
    for (let row = 0; row < 18; row++) {
      for (let col = 0; col < 9; col++) {
        const road = this.biome === 'road' && col >= 3 && col <= 5;
        const water = this.biome === 'dam' && col >= 2 && col <= 6;
        let color = this.preset.terrain[Math.floor(Math.random() * this.preset.terrain.length)];
        if (road) color = col === 4 ? '#242b32' : '#1c242a';
        if (water) color = Math.random() > .5 ? '#0b3b66' : '#07556a';
        this.tiles.push({ x: col * 40, y: row * 40, row, col, color, road, accent: Math.random() > .82 });
      }
    }
    const types = this.preset.landmarks;
    const landmarkCount = this.biome === 'road' ? 3 : 8;
    const landmarkSpacing = this.biome === 'road' ? 260 : 110;
    this.landmarks = Array.from({ length: landmarkCount }, (_, i) => ({
      type: types[i % types.length], x: 28 + Math.random() * (this.width - 56),
      y: i * landmarkSpacing + Math.random() * 50, scale: .75 + Math.random() * .5
    }));
    this.natureClusters = Array.from({ length: 30 }, (_, i) => ({
      x: 12 + Math.random() * (this.width - 24), y: i * 27 + Math.random() * 20,
      radius: 9 + Math.random() * 15, tone: i % 3, edge: Math.random() > .48
    }));
    this.roadsideObjects = Array.from({ length: 12 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1, y: i * 67 + Math.random() * 24,
      type: i % 4 === 0 ? 'sign' : i % 3 === 0 ? 'lamp' : 'shrub'
    }));
  }

  update(dt) {
    this.time += dt;
    const targetMultiplier = this.phase === 'boss' ? .32 : 1;
    this.speedMultiplier += (targetMultiplier - this.speedMultiplier) * Math.min(1, dt * 1.8);
    // Distância acumulada: nenhuma camada volta globalmente para zero.
    this.offsets = this.offsets.map((value, i) => value + this.preset.speed[i] * this.speedMultiplier * dt);
    this.transition = Math.max(0, this.transition - dt * .75);
    for (const p of this.particles) {
      p.y += p.vy * this.preset.direction * dt;
      p.x += p.vx * dt;
      if (p.y > this.height + 4) p.y = -4;
      if (p.y < -4) p.y = this.height + 4;
      if (p.x < -4) p.x = this.width + 4;
      if (p.x > this.width + 4) p.x = -4;
    }
  }

  render(ctx, assetLoader = null) {
    if (this.biome === 'forest') {
      this.forestRenderer.render(ctx, {
        assetLoader,
        phase: this.phase,
        offsets: this.offsets,
        time: this.time,
        speedMultiplier: this.speedMultiplier
      });
      if (this.transition > 0) {
        ctx.fillStyle = `rgba(208,255,236,${this.transition * .08})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      return;
    }
    this.drawAtmosphere(ctx);
    this.drawDistance(ctx);
    this.drawTerrain(ctx);
    this.drawLandmarks(ctx);
    this.drawParticles(ctx);
    this.drawForeground(ctx);
    this.drawSpeed(ctx);
    this.drawBossArena(ctx);
    if (this.transition > 0) {
      ctx.fillStyle = `rgba(255,255,255,${this.transition * .06})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  drawAtmosphere(ctx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    this.preset.palette.forEach((color, i, all) => gradient.addColorStop(i / (all.length - 1), color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);
    for (const star of this.stars) {
      ctx.globalAlpha = star.alpha * (.7 + Math.sin(this.time * 2 + star.phase) * .3);
      ctx.fillStyle = this.preset.accent;
      ctx.fillRect(star.x, (star.y + this.offsets[0]) % this.height, star.size, star.size);
    }
    ctx.globalAlpha = 1;
  }

  drawDistance(ctx) {
    ctx.save();
    ctx.globalAlpha = .18;
    ctx.fillStyle = this.preset.terrain[2];
    for (let repeat = -1; repeat <= 1; repeat++) {
      const baseY = (this.offsets[0] % this.height) + repeat * this.height;
      for (let i = 0; i < 7; i++) {
        const x = i * 62 - 22;
        if (this.preset.distant === 'peaks') {
          ctx.beginPath(); ctx.moveTo(x, baseY + 170); ctx.lineTo(x + 34, baseY + 85); ctx.lineTo(x + 72, baseY + 170); ctx.fill();
        } else if (['skyline', 'ruins', 'hangars', 'fortress'].includes(this.preset.distant)) {
          const h = 40 + (i * 31) % 70; ctx.fillRect(x, baseY + 120 - h, 48, h);
        } else if (this.preset.distant === 'alien') {
          ctx.beginPath(); ctx.moveTo(x + 30, baseY + 60); ctx.lineTo(x + 58, baseY + 110); ctx.lineTo(x + 30, baseY + 160); ctx.lineTo(x + 2, baseY + 110); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(x + 30, baseY + 120, 42, 0, 6.28); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  drawTerrain(ctx) {
    if (this.biome === 'forest') return this.drawForestTerrain(ctx);
    if (this.biome === 'road') return this.drawRoadTerrain(ctx);
    ctx.save();
    ctx.globalAlpha = .62;
    const period = 720;
    for (let repeat = -1; repeat <= 1; repeat++) {
      const baseY = (this.offsets[1] % period) + repeat * period;
      for (const tile of this.tiles) {
        const y = tile.y + baseY;
        ctx.fillStyle = tile.color;
        ctx.fillRect(tile.x, y, 40, 40);
        if (tile.road && tile.col === 4 && tile.row % 2 === 0) {
          ctx.fillStyle = '#f6d365'; ctx.fillRect(tile.x + 18, y + 6, 4, 20);
        } else if (tile.accent) {
          ctx.globalAlpha = .28; ctx.fillStyle = this.preset.accent; ctx.fillRect(tile.x + 5, y + 6, 30, 3); ctx.globalAlpha = .62;
        }
      }
    }
    ctx.restore();
  }

  drawForestTerrain(ctx) {
    ctx.save();
    ctx.fillStyle = '#06140e';
    ctx.fillRect(0, 0, this.width, this.height);
    const period = this.height + 80;
    for (let repeat = -1; repeat <= 1; repeat++) {
      const baseY = (this.offsets[1] % period) + repeat * period;
      for (const cluster of this.natureClusters) {
        const y = cluster.y + baseY;
        const colors = ['#0a2116', '#10331f', '#17452a'];
        ctx.fillStyle = colors[cluster.tone];
        ctx.globalAlpha = .78;
        ctx.beginPath();
        ctx.arc(cluster.x, y, cluster.radius, 0, 6.28);
        ctx.arc(cluster.x + cluster.radius * .65, y + 5, cluster.radius * .72, 0, 6.28);
        ctx.arc(cluster.x - cluster.radius * .55, y + 7, cluster.radius * .64, 0, 6.28);
        ctx.fill();
        if (cluster.tone === 2) {
          ctx.fillStyle = '#45a85f'; ctx.globalAlpha = .24;
          ctx.fillRect(cluster.x - 2, y - cluster.radius * .65, 4, 5);
        }
      }
      // Riacho estreito e orgânico: marco contínuo sem interferir no gameplay.
      ctx.strokeStyle = '#0d5260';
      ctx.globalAlpha = .42;
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let y = -40; y <= this.height + 80; y += 24) {
        const x = 92 + Math.sin((y + baseY) * .018) * 24;
        if (y === -40) ctx.moveTo(x, y + baseY); else ctx.lineTo(x, y + baseY);
      }
      ctx.stroke();
      ctx.strokeStyle = '#43a5aa'; ctx.globalAlpha = .18; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }

  drawRoadTerrain(ctx) {
    ctx.save();
    ctx.fillStyle = '#0a2014';
    ctx.fillRect(0, 0, this.width, this.height);
    // Mata lateral contínua.
    const period = this.height + 80;
    for (let repeat = -1; repeat <= 1; repeat++) {
      const baseY = (this.offsets[1] % period) + repeat * period;
      for (const cluster of this.natureClusters) {
        const y = cluster.y + baseY;
        if (cluster.x > 98 && cluster.x < 262) continue;
        ctx.fillStyle = cluster.tone === 2 ? '#17452a' : '#0e301d';
        ctx.globalAlpha = .72;
        ctx.beginPath(); ctx.arc(cluster.x, y, cluster.radius, 0, 6.28); ctx.fill();
      }
    }
    // Acostamento, asfalto e bordas criam um corredor legível.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#73766e'; ctx.fillRect(104, 0, 152, this.height);
    ctx.fillStyle = '#343a3d'; ctx.fillRect(110, 0, 140, this.height);
    ctx.fillStyle = '#202629'; ctx.fillRect(116, 0, 128, this.height);
    ctx.fillStyle = '#e9dfbd'; ctx.fillRect(112, 0, 2, this.height); ctx.fillRect(246, 0, 2, this.height);
    const dashOffset = this.offsets[1] % 64;
    for (let y = dashOffset - 64; y < this.height + 64; y += 64) {
      ctx.fillStyle = '#f5d76e'; ctx.fillRect(178, y, 4, 30);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(132, y + 18, 18, 2); ctx.fillRect(210, y - 8, 14, 2);
    }
    ctx.restore();
  }

  drawLandmarks(ctx) {
    ctx.save();
    for (const mark of this.landmarks) {
      const y = (mark.y + this.offsets[1]) % (this.height + 120) - 60;
      const s = mark.scale;
      ctx.globalAlpha = .34;
      ctx.fillStyle = this.preset.accent;
      if (mark.type === 'watchtower') {
        ctx.fillRect(mark.x - 2 * s, y, 4 * s, 30 * s); ctx.fillRect(mark.x - 10 * s, y, 20 * s, 6 * s);
      } else if (mark.type === 'river') {
        ctx.fillStyle = '#83d8c9'; ctx.fillRect(mark.x - 18 * s, y, 36 * s, 2 * s);
      } else if (mark.type === 'bridge') {
        ctx.globalAlpha = .72; ctx.fillStyle = '#697078'; ctx.fillRect(92, y, 176, 12 * s);
        ctx.fillStyle = '#22292f'; ctx.fillRect(98, y + 3 * s, 164, 6 * s);
        ctx.fillStyle = '#f6d365'; ctx.fillRect(98, y + 5 * s, 164, 2 * s);
      } else if (['portals', 'core'].includes(mark.type)) {
        ctx.strokeStyle = this.preset.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mark.x, y, 12 * s, 0, 6.28); ctx.stroke();
      } else if (mark.type === 'crater') {
        ctx.fillStyle = '#050202'; ctx.beginPath(); ctx.ellipse(mark.x, y, 18 * s, 9 * s, 0, 0, 6.28); ctx.fill();
      } else {
        ctx.fillRect(mark.x - 12 * s, y, 24 * s, 5 * s);
      }
    }
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    ctx.fillStyle = this.preset.particle;
    for (const p of this.particles) { ctx.globalAlpha = p.alpha; ctx.fillRect(p.x, p.y, p.size, p.size); }
    ctx.restore();
  }

  drawForeground(ctx) {
    if (this.biome !== 'forest' && this.biome !== 'road') return;
    ctx.save();
    const scroll = (this.offsets[2] * 1.15) % 96;
    for (let y = scroll - 110; y < this.height + 100; y += 96) {
      ctx.globalAlpha = .42;
      ctx.fillStyle = '#07150e';
      ctx.beginPath(); ctx.arc(-4, y, 25, 0, 6.28); ctx.arc(8, y + 18, 20, 0, 6.28); ctx.fill();
      ctx.beginPath(); ctx.arc(this.width + 4, y + 44, 26, 0, 6.28); ctx.arc(this.width - 8, y + 63, 18, 0, 6.28); ctx.fill();
      ctx.globalAlpha = .16; ctx.fillStyle = '#4dc76d';
      ctx.fillRect(8, y - 8, 3, 9); ctx.fillRect(this.width - 11, y + 35, 3, 8);
    }
    if (this.biome === 'road') {
      for (const object of this.roadsideObjects) {
        const y = (object.y + this.offsets[2]) % (this.height + 80) - 40;
        const x = object.side < 0 ? 92 : 268;
        ctx.globalAlpha = .58;
        if (object.type === 'sign') {
          ctx.fillStyle = '#b9c2c8'; ctx.fillRect(x - 1, y, 2, 16);
          ctx.fillStyle = '#1f7a54'; ctx.fillRect(x - 9, y - 2, 18, 9);
          ctx.fillStyle = '#d7f7e8'; ctx.fillRect(x - 5, y + 1, 10, 1);
        } else if (object.type === 'lamp') {
          ctx.fillStyle = '#88939a'; ctx.fillRect(x, y, 2, 20);
          ctx.fillStyle = '#ffeaa7'; ctx.fillRect(x - 3, y - 1, 8, 3);
        }
      }
    }
    ctx.restore();
  }

  drawSpeed(ctx) {
    ctx.save();
    ctx.strokeStyle = this.preset.accent;
    ctx.globalAlpha = .1;
    for (let i = 0; i < 7; i++) {
      const x = (i * 57 + 18) % this.width;
      const y = (this.offsets[2] * 1.4 + i * 97) % this.height;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34 + (i % 3) * 12); ctx.stroke();
    }
    ctx.restore();
  }

  drawBossArena(ctx) {
    if (this.phase !== 'boss') return;
    ctx.save();
    const alpha = Math.min(.34, (1 - this.transition) * .34);
    const shade = ctx.createLinearGradient(0, 0, this.width, 0);
    shade.addColorStop(0, `rgba(0,0,0,${alpha})`);
    shade.addColorStop(.3, 'rgba(0,0,0,0)');
    shade.addColorStop(.7, 'rgba(0,0,0,0)');
    shade.addColorStop(1, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.globalAlpha = .18 + Math.sin(this.time * 4) * .05;
    ctx.strokeStyle = this.preset.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 82, this.width - 36, this.height - 150);
    for (let y = 110; y < this.height - 80; y += 96) {
      ctx.fillStyle = this.preset.accent;
      ctx.fillRect(16, y, 5, 2);
      ctx.fillRect(this.width - 21, y, 5, 2);
    }
    ctx.restore();
  }
}
