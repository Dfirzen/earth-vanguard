/**
 * Sistema de Power-Ups (PowerUp)
 * 
 * Itens que caem pela tela com leve ondulação horizontal.
 * Ao serem coletados pelo jogador, incrementam o nível de POWER
 * ou recarregam habilidades.
 */

export class PowerUp {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.width = 18;
    this.height = 18;
    this.vy = 85;
    this.time = Math.random() * Math.PI;
    this.active = true;
  }

  update(dt) {
    this.time += dt * 3;
    this.y += this.vy * dt;
    this.x = this.startX + Math.sin(this.time) * 18;

    if (this.y > 670) {
      this.active = false;
    }
  }

  render(ctx, assetLoader) {
    ctx.save();
    const sprite = assetLoader.get('powerup');
    
    // Efeito de brilho pulsante em volta do item
    const pulse = (Math.sin(this.time * 2) + 1) * 0.5;
    ctx.shadowColor = '#ffb703';
    ctx.shadowBlur = 6 + pulse * 6;

    if (sprite) {
      const hasPickupSheet = sprite.width >= 144 && sprite.height >= 24;
      if (hasPickupSheet) {
        const frameIndex = this.getAnimationFrameIndex();
        const renderSize = 20;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          sprite,
          frameIndex * 24,
          0,
          24,
          24,
          this.x - renderSize / 2,
          this.y - renderSize / 2,
          renderSize,
          renderSize
        );
      } else {
        ctx.drawImage(sprite, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
      }
    } else {
      ctx.fillStyle = '#ffb703';
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    }

    ctx.restore();
  }

  getAnimationFrameIndex() {
    // `time` advances at 3x in update; this conversion keeps the visual at 10 fps.
    return Math.floor((this.time / 3) * 10) % 6;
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
