import { getAllShips } from './shipRegistry.js';
import { drawShipPreview } from './drawShipPreview.js';

/**
 * Controlador de Interface da Tela de Seleção de Naves (ShipSelectionUI)
 * 
 * Gerencia:
 * - Renderização da lista de slots de naves (disponíveis e bloqueadas)
 * - Exibição de estatísticas HUD (Ataque, Defesa, Velocidade, Especial)
 * - Renderização do sprite da Vanguard ou silhueta de naves futuras ("REFORÇOS EM BREVE")
 * - Navegação via Mouse, Teclado (Setas, Enter, Esc) e confirmação de nave para a sessão
 */

export class ShipSelectionUI {
  constructor({ assetLoader, onConfirm, onBack, initialShipId = null }) {
    this.assetLoader = assetLoader;
    this.onConfirm = onConfirm;
    this.onBack = onBack;

    this.ships = getAllShips();
    const initialIndex = this.ships.findIndex(ship => ship.id === initialShipId && ship.available);
    this.selectedIndex = initialIndex >= 0 ? initialIndex : 0;
    this.selectedShip = this.ships[this.selectedIndex];

    // Elementos DOM
    this.containerEl = document.getElementById('screen-ship-select');
    this.slotGridEl = document.getElementById('ship-slot-grid');
    this.previewCanvas = document.getElementById('ship-preview-canvas');
    this.previewCtx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;
    this.nameEl = document.getElementById('ship-detail-name');
    this.titleEl = document.getElementById('ship-detail-title');
    this.badgeEl = document.getElementById('ship-detail-badge');
    this.statsContainerEl = document.getElementById('ship-stats-container');
    this.descEl = document.getElementById('ship-detail-desc');
    this.btnConfirm = document.getElementById('btn-shipselect-confirm');
    this.btnBack = document.getElementById('btn-shipselect-back');

    this.animationFrameId = null;
    this.animTime = 0;

    this.initEventListeners();
  }

  initEventListeners() {
    if (this.btnConfirm) {
      this.btnConfirm.addEventListener('click', () => this.confirmCurrentSelection());
    }

    if (this.btnBack) {
      this.btnBack.addEventListener('click', () => {
        if (this.onBack) this.onBack();
      });
    }
  }

  /**
   * Abre e atualiza a tela com a nave padrão selecionada
   */
  open() {
    const selectedIndex = this.ships.findIndex(ship => ship.id === this.selectedShip?.id && ship.available);
    this.selectedIndex = selectedIndex >= 0 ? selectedIndex : 0;
    this.selectedShip = this.ships[this.selectedIndex];
    this.renderSlots();
    this.renderActiveShip();
    this.startPreviewAnimation();
  }

  /**
   * Fecha a tela e pausa animações
   */
  close() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  renderSlots() {
    if (!this.slotGridEl) return;
    this.slotGridEl.innerHTML = '';

    this.ships.forEach((ship, index) => {
      const slotBtn = document.createElement('button');
      const isSelected = index === this.selectedIndex;
      const isLocked = !ship.available;

      slotBtn.className = `ship-slot-btn ${isSelected ? 'active' : ''} ${isLocked ? 'locked' : 'available'}`;
      slotBtn.type = 'button';
      slotBtn.style.setProperty('--ship-theme-color', ship.color || '#00f0ff');

      if (isLocked) {
        slotBtn.innerHTML = `
          <div class="slot-icon-box">
            <span class="slot-lock-icon">🔒</span>
          </div>
          <span class="slot-name">${ship.name}</span>
          <span class="slot-tag">EM BREVE</span>
        `;
      } else {
        slotBtn.innerHTML = `
          <div class="slot-icon-box">
            <span class="slot-ship-icon">${ship.icon || '🚀'}</span>
          </div>
          <span class="slot-name">${ship.name}</span>
          <span class="slot-tag tag-ready" style="color: ${ship.color || '#00f0ff'}">DISPONÍVEL</span>
        `;
      }

      slotBtn.addEventListener('click', () => {
        this.selectIndex(index);
      });

      this.slotGridEl.appendChild(slotBtn);
    });
  }

  selectIndex(index) {
    if (index < 0 || index >= this.ships.length) return;
    this.selectedIndex = index;

    const ship = this.ships[index];
    if (ship.available) {
      this.selectedShip = ship;
    }

    this.renderSlots();
    this.renderActiveShip();
  }

  navigateLeft() {
    let nextIndex = this.selectedIndex - 1;
    if (nextIndex < 0) nextIndex = this.ships.length - 1;
    this.selectIndex(nextIndex);
  }

  navigateRight() {
    let nextIndex = this.selectedIndex + 1;
    if (nextIndex >= this.ships.length) nextIndex = 0;
    this.selectIndex(nextIndex);
  }

  confirmCurrentSelection() {
    const currentShip = this.ships[this.selectedIndex];
    if (!currentShip.available) {
      // Feedback visual de bloqueio
      if (this.containerEl) {
        this.containerEl.classList.add('shake-locked');
        setTimeout(() => this.containerEl.classList.remove('shake-locked'), 300);
      }
      return;
    }

    this.selectedShip = currentShip;
    if (this.onConfirm) {
      this.onConfirm(this.selectedShip);
    }
  }

  renderActiveShip() {
    const ship = this.ships[this.selectedIndex];
    if (!ship) return;

    // Atualiza Textos
    if (this.nameEl) {
      this.nameEl.textContent = ship.name;
      this.nameEl.style.color = '#ffffff';
      this.nameEl.style.textShadow = `0 0 10px ${ship.color || '#00f0ff'}`;
    }
    if (this.titleEl) this.titleEl.textContent = ship.title || 'Caça Espacial';

    // Badge de Status
    if (this.badgeEl) {
      if (ship.available) {
        this.badgeEl.className = 'ship-badge badge-selected';
        this.badgeEl.style.borderColor = ship.color || '#00f0ff';
        this.badgeEl.style.color = ship.color || '#00f0ff';
        this.badgeEl.innerHTML = `● DISPONÍVEL`;
      } else {
        this.badgeEl.className = 'ship-badge badge-locked';
        this.badgeEl.style.borderColor = '';
        this.badgeEl.style.color = '';
        this.badgeEl.innerHTML = '🔒 REFORÇOS EM BREVE';
      }
    }

    // Descrição
    if (this.descEl) {
      this.descEl.textContent = ship.description || 'Unidade de combate estelar da frota terrestre.';
    }

    // Barras de Estatísticas
    this.renderStats(ship);

    // Botão de Confirmação
    if (this.btnConfirm) {
      if (ship.available) {
        this.btnConfirm.disabled = false;
        this.btnConfirm.classList.remove('disabled');
        this.btnConfirm.innerHTML = '<span>▶</span> CONFIRMAR <span class="key-hint">[ENTER]</span>';
      } else {
        this.btnConfirm.disabled = true;
        this.btnConfirm.classList.add('disabled');
        this.btnConfirm.innerHTML = '<span>🔒</span> REFORÇOS EM BREVE';
      }
    }

    // Desenha frame estático da nave ou silhueta
    this.drawShipFrame(ship);
  }

  renderStats(ship) {
    if (!this.statsContainerEl) return;
    this.statsContainerEl.innerHTML = '';

    const statsConfig = [
      { label: 'ATAQUE', key: 'attack', color: '#ff3838' },
      { label: 'VELOCIDADE', key: 'speed', color: '#00f0ff' },
      { label: 'CADÊNCIA', key: 'fireRate', color: '#ffea00' },
      { label: 'ESPECIAL', key: 'special', color: '#a855f7' }
    ];

    const stats = ship.stats || { attack: 4, speed: 4, fireRate: 4, special: 3 };

    statsConfig.forEach((cfg) => {
      const val = stats[cfg.key] || 3;
      const maxVal = 6;

      const row = document.createElement('div');
      row.className = 'stat-row-item';

      let barsHtml = '';
      for (let i = 1; i <= maxVal; i++) {
        const filled = i <= val;
        barsHtml += `<span class="stat-segment ${filled ? 'filled' : 'empty'}" style="${filled ? `background-color: ${cfg.color}; box-shadow: 0 0 6px ${cfg.color};` : ''}"></span>`;
      }

      row.innerHTML = `
        <span class="stat-label">${cfg.label}</span>
        <div class="stat-segments-wrapper">
          ${barsHtml}
        </div>
      `;

      this.statsContainerEl.appendChild(row);
    });
  }

  startPreviewAnimation() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    const loop = (time) => {
      this.animTime = time / 1000;
      const ship = this.ships[this.selectedIndex];
      if (ship) {
        this.drawShipFrame(ship);
      }
      this.animationFrameId = requestAnimationFrame(loop);
    };

    this.animationFrameId = requestAnimationFrame(loop);
  }

  drawShipFrame(ship) {
    if (!this.previewCanvas || !this.previewCtx) return;
    const ctx = this.previewCtx;
    const width = this.previewCanvas.width;
    const height = this.previewCanvas.height;

    ctx.clearRect(0, 0, width, height);

    // Efeito de grade sci-fi no fundo do preview
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Leve flutuação suave
    const floatY = Math.sin(this.animTime * 3) * 3;
    const centerX = width / 2;
    const centerY = height / 2 + floatY;

    if (ship.available) {
      const spriteKey = ship.spriteKey || 'player';
      const sprite = this.assetLoader.get(spriteKey);
      const themeColor = ship.color || '#00f0ff';
      const thrusterColor = ship.thrusterColor || '#00f0ff';

      // Glow suave com a cor tema da nave
      const glowGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 38);
      glowGrad.addColorStop(0, `${themeColor}55`);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(centerX - 45, centerY - 45, 90, 90);

      // Efeito de propulsor animado
      const thrusterFlash = Math.sin(this.animTime * 20) * 2;
      ctx.fillStyle = thrusterColor;
      ctx.shadowColor = thrusterColor;
      ctx.shadowBlur = 8;
      ctx.fillRect(centerX - 5, centerY + 20, 3, 6 + thrusterFlash);
      ctx.fillRect(centerX + 2, centerY + 20, 3, 6 + thrusterFlash);
      ctx.shadowBlur = 0;

      // Desenha o sprite original escalado
      const drawW = 48;
      const drawH = 54;
      if (sprite) {
        drawShipPreview(ctx, sprite, spriteKey, this.animTime, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
      } else {
        ctx.fillStyle = themeColor;
        ctx.fillRect(centerX - 16, centerY - 18, 32, 36);
      }
    } else {
      const silhouetteType = ship.silhouetteType || 'falcon';
      this.drawSilhouette(ctx, centerX, centerY, silhouetteType);
    }

    ctx.restore();
  }

  drawSilhouette(ctx, x, y, type) {
    ctx.save();
    
    // Sombra/Glow sombrio
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    if (type === 'titan') {
      // Silhueta de Cruzador Pesado
      ctx.moveTo(x, y - 24);
      ctx.lineTo(x + 16, y - 10);
      ctx.lineTo(x + 28, y + 10);
      ctx.lineTo(x + 24, y + 24);
      ctx.lineTo(x + 8, y + 20);
      ctx.lineTo(x + 4, y + 26);
      ctx.lineTo(x - 4, y + 26);
      ctx.lineTo(x - 8, y + 20);
      ctx.lineTo(x - 24, y + 24);
      ctx.lineTo(x - 28, y + 10);
      ctx.lineTo(x - 16, y - 10);
    } else if (type === 'phantom') {
      // Silhueta de Interceptor Asas em V
      ctx.moveTo(x, y - 26);
      ctx.lineTo(x + 8, y - 4);
      ctx.lineTo(x + 26, y + 18);
      ctx.lineTo(x + 18, y + 22);
      ctx.lineTo(x + 4, y + 12);
      ctx.lineTo(x, y + 18);
      ctx.lineTo(x - 4, y + 12);
      ctx.lineTo(x - 18, y + 22);
      ctx.lineTo(x - 26, y + 18);
      ctx.lineTo(x - 8, y - 4);
    } else {
      // Silhueta de Caça Ágil (Falcon)
      ctx.moveTo(x, y - 28);
      ctx.lineTo(x + 6, y - 12);
      ctx.lineTo(x + 24, y + 14);
      ctx.lineTo(x + 14, y + 20);
      ctx.lineTo(x + 6, y + 14);
      ctx.lineTo(x + 2, y + 22);
      ctx.lineTo(x - 2, y + 22);
      ctx.lineTo(x - 6, y + 14);
      ctx.lineTo(x - 14, y + 20);
      ctx.lineTo(x - 24, y + 14);
      ctx.lineTo(x - 6, y - 12);
    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ícone de Cadeado ou holograma de bloqueio sobre a silhueta
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔒', x, y + 2);

    ctx.restore();
  }

  handleKeyDown(key) {
    if (key === 'ArrowLeft') {
      this.navigateLeft();
      return true;
    }
    if (key === 'ArrowRight') {
      this.navigateRight();
      return true;
    }
    if (key === 'Enter') {
      this.confirmCurrentSelection();
      return true;
    }
    if (key === 'Escape') {
      if (this.onBack) this.onBack();
      return true;
    }
    return false;
  }
}
