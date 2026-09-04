const FOREST_ASSET_KEY = 'background_forest_25d';

/**
 * Renderer dinâmico com Parallax 2.5D da Fase 1 (Floresta).
 * Camada 1: Cenário e Rio em rolagem contínua infinita (Seamless).
 * Camada 2: Microclima da floresta (partículas/esporos bioluminescentes à meia altitude).
 * Camada 3: Neblinas volumétricas e nuvens translúcidas em alta velocidade (próximas à nave).
 */
export class ForestRenderer {
  constructor(width, height) {
    this.width = width;
    this.height = height;

    // Camada 3: Bancos de névoa atmosférica (alta altitude, mais próximos da nave)
    this.mistBanks = [
      { baseRelX: 0.22, baseRelY: 0.08, rx: 160, ry: 75, alpha: 0.13, speedFactor: 1.08, driftOffset: 0 },
      { baseRelX: 0.78, baseRelY: 0.38, rx: 180, ry: 85, alpha: 0.15, speedFactor: 0.96, driftOffset: 2.1 },
      { baseRelX: 0.32, baseRelY: 0.68, rx: 200, ry: 95, alpha: 0.14, speedFactor: 1.15, driftOffset: 4.2 },
      { baseRelX: 0.82, baseRelY: 0.92, rx: 170, ry: 80, alpha: 0.12, speedFactor: 1.02, driftOffset: 1.4 }
    ];

    // Camada 2: Esporos e partículas ambientais da copa da floresta
    this.spores = Array.from({ length: 16 }, (_, i) => ({
      relX: (i * 0.063 + 0.03) % 1,
      relY: (i * 0.0625) % 1,
      size: 1.2 + (i % 3) * 0.7,
      baseAlpha: 0.22 + (i % 4) * 0.08,
      speedRate: 0.85 + (i % 3) * 0.25,
      phase: i * 0.78
    }));
  }

  reset() {
    // Mantém estado pronto para reiniciar o estágio
  }

  render(ctx, { assetLoader, phase, offsets = [0, 0, 0], time = 0, speedMultiplier = 1 }) {
    const concept = assetLoader?.get(FOREST_ASSET_KEY);

    // 1. CAMADA 1: Cenário Base (Floresta, Cânion e Rio) com rolagem vertical infinita
    if (concept) {
      this.drawScrollingConcept(ctx, concept, offsets[1] || (time * 62));
    } else {
      this.drawStableFallback(ctx, offsets[1] || (time * 62));
    }

    // 2. CAMADA 2: Microclima e partículas de copa (Meia Altitude)
    this.drawForestSpores(ctx, offsets[1] || (time * 62), time);

    // 3. CAMADA 3: Neblina e Nuvens Translúcidas (Alta Altitude - Próximas à Nave)
    this.drawHighAltitudeMist(ctx, offsets[2] || (time * 122), time);

    // Máscaras de legibilidade e foco no chefe
    this.drawGameplayReadability(ctx);
    if (phase === 'boss') this.drawIronWolfFocus(ctx);
  }

  drawScrollingConcept(ctx, image, scrollOffset) {
    const w = this.width;
    const imgW = image.naturalWidth || image.width || w;
    const imgH = image.naturalHeight || image.height || this.height;
    const scaledH = Math.round(w * (imgH / imgW));

    // Rolagem contínua para baixo calculada pelo período real da imagem proporcional
    const y = ((scrollOffset % scaledH) + scaledH) % scaledH;

    ctx.save();
    ctx.imageSmoothingEnabled = true;

    // Renderiza ladrilhos contínuos para cobrir 100% da altura da tela sem frestas
    ctx.drawImage(image, 0, y - scaledH, w, scaledH);
    ctx.drawImage(image, 0, y, w, scaledH);
    if (y < this.height) {
      ctx.drawImage(image, 0, y + scaledH, w, scaledH);
    }
    ctx.restore();
  }

  drawForestSpores(ctx, scrollOffset, time) {
    ctx.save();
    const w = this.width;
    const h = this.height;

    for (const s of this.spores) {
      const x = (s.relX * w + Math.sin(time * 1.5 + s.phase) * 14 + w) % w;
      const y = ((s.relY * h + scrollOffset * s.speedRate) % h + h) % h;
      const alpha = s.baseAlpha * (0.7 + Math.sin(time * 3 + s.phase) * 0.3);

      ctx.fillStyle = '#6ee7a8';
      ctx.globalAlpha = alpha;
      ctx.fillRect(x, y, s.size, s.size);
    }
    ctx.restore();
  }

  drawHighAltitudeMist(ctx, highSpeedOffset, time) {
    ctx.save();
    const w = this.width;
    const h = this.height;

    for (const bank of this.mistBanks) {
      const driftX = Math.sin(time * 0.6 + bank.driftOffset) * 22;
      const x = (bank.baseRelX * w + driftX + w) % w;
      // Camada de neblina desce mais rápido, transmitindo grande altitude
      const y = ((bank.baseRelY * h + highSpeedOffset * bank.speedFactor) % h + h) % h;

      const grad = ctx.createRadialGradient(x, y, 10, x, y, bank.rx);
      grad.addColorStop(0, `rgba(215, 245, 238, ${bank.alpha * 1.4})`);
      grad.addColorStop(0.45, `rgba(180, 230, 220, ${bank.alpha * 0.85})`);
      grad.addColorStop(1, 'rgba(160, 220, 210, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, bank.rx, bank.ry, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawStableFallback(ctx, scrollOffset) {
    const w = this.width;
    const h = this.height;
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#244e4d');
    gradient.addColorStop(0.42, '#1a4638');
    gradient.addColorStop(1, '#08251a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Rio fluindo em loop
    const riverY = scrollOffset % h;
    ctx.fillStyle = '#1a716f';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 20, 0);
    ctx.bezierCurveTo(w * 0.6, h * 0.3, w * 0.38, h * 0.7, w * 0.5, h);
    ctx.lineTo(w * 0.5 + 40, h);
    ctx.bezierCurveTo(w * 0.45, h * 0.7, w * 0.68, h * 0.3, w * 0.5 + 20, 0);
    ctx.closePath();
    ctx.fill();
  }

  drawGameplayReadability(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 14, 12, 0.12)';
    ctx.fillRect(0, 0, this.width, this.height);

    const corridor = ctx.createLinearGradient(0, 0, this.width, 0);
    corridor.addColorStop(0, 'rgba(0, 8, 7, 0.14)');
    corridor.addColorStop(0.22, 'rgba(0, 8, 7, 0.02)');
    corridor.addColorStop(0.5, 'rgba(5, 22, 18, 0.06)');
    corridor.addColorStop(0.78, 'rgba(0, 8, 7, 0.02)');
    corridor.addColorStop(1, 'rgba(0, 8, 7, 0.14)');
    ctx.fillStyle = corridor;
    ctx.fillRect(0, 0, this.width, this.height);

    const hudShade = ctx.createLinearGradient(0, 0, 0, 105);
    hudShade.addColorStop(0, 'rgba(1, 8, 8, 0.52)');
    hudShade.addColorStop(1, 'rgba(1, 8, 8, 0)');
    ctx.fillStyle = hudShade;
    ctx.fillRect(0, 0, this.width, 110);
    ctx.restore();
  }

  drawIronWolfFocus(ctx) {
    ctx.save();
    const focus = ctx.createRadialGradient(
      this.width / 2, 112, 36,
      this.width / 2, 130, 245
    );
    focus.addColorStop(0, 'rgba(255, 190, 70, 0.03)');
    focus.addColorStop(0.58, 'rgba(2, 9, 8, 0.08)');
    focus.addColorStop(1, 'rgba(0, 4, 4, 0.38)');
    ctx.fillStyle = focus;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.strokeStyle = 'rgba(255, 184, 58, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(this.width / 2, 112, 116, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
