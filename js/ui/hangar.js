import { drawShipPreview } from '../ships/drawShipPreview.js';

/**
 * Controlador do Hangar de Comando.
 * Renderiza seleção de mundo/lado/fase e a nave equipada sem conhecer
 * regras de progresso ou iniciar gameplay diretamente.
 */
export class HangarUI {
  constructor({ assetLoader, onSelectStage, onSelectSide, onOpenShip, onOpenShop, onOpenHelp, onLaunch }) {
    this.assetLoader = assetLoader;
    this.callbacks = { onSelectStage, onSelectSide, onOpenShip, onOpenShop, onOpenHelp, onLaunch };
    this.selectedShip = null;
    this.selectedMission = null;
    this.selectedSide = 'A';
    this.animTime = 0;
    this.animationFrameId = null;

    this.worldCodeEl = document.getElementById('hangar-world-code');
    this.worldNameEl = document.getElementById('hangar-world-name');
    this.sideAEl = document.getElementById('hangar-side-a');
    this.sideBEl = document.getElementById('hangar-side-b');
    this.stageGridEl = document.getElementById('hangar-stage-grid');
    this.progressEl = document.getElementById('hangar-progress-label');
    this.stageCodeEl = document.getElementById('hangar-stage-code');
    this.stageNameEl = document.getElementById('hangar-stage-name');
    this.stageBossEl = document.getElementById('hangar-stage-boss');
    this.starsEl = document.getElementById('hangar-stars');
    this.highScoreEl = document.getElementById('hangar-highscore');
    this.currencyEl = document.getElementById('hangar-vp');
    this.totalStarsEl = document.getElementById('hangar-total-stars');
    this.launchStageEl = document.getElementById('hangar-launch-stage');
    this.shipNameEl = document.getElementById('hangar-ship-name');
    this.shipTitleEl = document.getElementById('hangar-ship-title');
    this.shipCanvas = document.getElementById('hangar-diorama-canvas');
    this.shipCtx = this.shipCanvas ? this.shipCanvas.getContext('2d') : null;
    this.screenEl = document.getElementById('screen-menu');
    this.cabinetEl = document.getElementById('arcade-cabinet');

    this.bindEvents();
    this.initResponsiveScale();
  }

  initResponsiveScale() {
    const updateScale = () => {
      if (!this.screenEl || !this.cabinetEl) return;
      const scale = Math.min(
        this.cabinetEl.clientWidth / 360,
        this.cabinetEl.clientHeight / 640
      );
      this.screenEl.style.setProperty('--hangar-scale', String(Math.max(0.1, scale)));
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined' && this.cabinetEl) {
      this.resizeObserver = new ResizeObserver(updateScale);
      this.resizeObserver.observe(this.cabinetEl);
    } else {
      window.addEventListener('resize', updateScale);
    }
  }

  bindEvents() {
    document.getElementById('hangar-btn-ship')?.addEventListener('click', () => this.callbacks.onOpenShip?.());
    document.getElementById('hangar-diorama-ship')?.addEventListener('click', () => this.callbacks.onOpenShip?.());
    document.getElementById('hangar-btn-shop')?.addEventListener('click', () => this.callbacks.onOpenShop?.());
    document.getElementById('hangar-diorama-shop')?.addEventListener('click', () => this.callbacks.onOpenShop?.());
    document.getElementById('btn-how-to-play')?.addEventListener('click', () => this.callbacks.onOpenHelp?.());
    document.getElementById('hangar-btn-help')?.addEventListener('click', () => this.callbacks.onOpenHelp?.());
    document.getElementById('hangar-btn-launch')?.addEventListener('click', () => this.callbacks.onLaunch?.());
    this.sideAEl?.addEventListener('click', () => this.callbacks.onSelectSide?.('A'));
    this.sideBEl?.addEventListener('click', () => this.callbacks.onSelectSide?.('B'));
  }

  render({ world, stages, unlockedStage, selectedStage, side = 'A', ship, profile }) {
    const worldId = world?.id || 1;
    const worldLabel = world?.name || `MUNDO ${worldId}`;
    const worldName = worldLabel.includes(':') ? worldLabel.split(':').slice(1).join(':').trim() : worldLabel;
    const worldProgress = profile?.campaign?.[worldId] || profile?.campaign?.[String(worldId)] || {};
    const sideUnlocked = side === 'A' || worldProgress.sideBUnlocked === true;
    const activeSide = sideUnlocked ? side : 'A';

    if (this.worldCodeEl) this.worldCodeEl.textContent = `WORLD ${String(worldId).padStart(2, '0')}`;
    if (this.worldNameEl) this.worldNameEl.textContent = worldName.toUpperCase();
    if (this.currencyEl) this.currencyEl.textContent = String(profile?.currency || 0).padStart(4, '0');
    if (this.totalStarsEl) {
      let totalStars = 0;
      let maximumStars = 0;
      for (const campaignWorld of Object.values(profile?.campaign || {})) {
        for (const ratingSet of Object.values(campaignWorld?.ratings || {})) {
          totalStars += Object.values(ratingSet || {}).reduce((sum, stars) => sum + (Number(stars) || 0), 0);
          maximumStars += stages.length * 5;
        }
      }
      this.totalStarsEl.textContent = `${String(totalStars).padStart(3, '0')}/${String(Math.max(100, maximumStars)).padStart(3, '0')}`;
    }

    this.sideAEl?.classList.toggle('active', activeSide === 'A');
    this.sideBEl?.classList.toggle('active', activeSide === 'B');
    this.sideBEl?.classList.toggle('locked', worldProgress.sideBUnlocked !== true);
    this.sideBEl?.setAttribute('aria-disabled', worldProgress.sideBUnlocked === true ? 'false' : 'true');
    if (this.sideBEl) {
      this.sideBEl.innerHTML = worldProgress.sideBUnlocked === true
        ? 'LADO B'
        : '<span>◆</span> LADO B';
      this.sideBEl.title = worldProgress.sideBUnlocked === true
        ? 'Abrir variante Ruptura'
        : 'Conclua a Fase 10 do Lado A para desbloquear';
    }

    const safeSelectedStage = Math.min(Math.max(1, selectedStage || 1), Math.max(1, unlockedStage));
    this.renderStages(stages, unlockedStage, safeSelectedStage);
    this.updateMission(stages.find(stage => stage.stage === safeSelectedStage) || stages[0], activeSide, worldProgress);
    if (this.progressEl) this.progressEl.textContent = `${Math.min(unlockedStage, stages.length)}/${stages.length} LIBERADAS`;

    this.setShip(ship);
  }

  renderStages(stages, unlockedStage, selectedStage) {
    if (!this.stageGridEl) return;
    this.stageGridEl.innerHTML = '';

    for (const stage of stages) {
      const node = document.createElement('div');
      const miniStars = document.createElement('span');
      const button = document.createElement('button');
      const locked = stage.stage > unlockedStage;
      const boss = stage.bossConfig?.isFinalBoss === true;
      button.type = 'button';
      node.className = `hangar-route-node node-${stage.stage}`;
      miniStars.className = 'hangar-node-stars';
      miniStars.textContent = locked ? '···' : '☆☆☆';
      button.className = `hangar-stage-btn ${locked ? 'locked' : ''} ${stage.stage === selectedStage ? 'selected' : ''} ${boss ? 'boss' : ''}`;
      button.textContent = locked ? '◆' : String(stage.stage).padStart(2, '0');
      button.disabled = locked;
      button.setAttribute('aria-label', locked ? `Missão ${stage.stage} bloqueada` : `Selecionar missão ${stage.stage}: ${stage.name}`);
      if (!locked) button.addEventListener('click', () => this.callbacks.onSelectStage?.(stage.stage));
      node.append(miniStars, button);
      this.stageGridEl.appendChild(node);
    }
  }

  updateMission(stage, side, worldProgress) {
    if (!stage) return;
    this.selectedMission = stage;
    this.selectedSide = side;
    const sideRatings = worldProgress?.ratings?.[side] || {};
    const sideHighScores = worldProgress?.highScores?.[side] || {};
    const stars = Math.max(0, Math.min(5, Number(sideRatings[stage.stage]) || 0));
    const highScore = Math.max(0, Number(sideHighScores[stage.stage]) || 0);
    const bossName = stage.bossConfig?.name || 'HOSTIL DESCONHECIDO';

    if (this.stageCodeEl) this.stageCodeEl.textContent = `MISSÃO ${String(stage.stage).padStart(2, '0')} // LADO ${side}`;
    if (this.launchStageEl) this.launchStageEl.textContent = `MISSÃO ${String(stage.stage).padStart(2, '0')}`;
    if (this.stageNameEl) this.stageNameEl.textContent = stage.name.toUpperCase();
    if (this.stageBossEl) this.stageBossEl.textContent = `ALVO: ${bossName}`;
    if (this.starsEl) this.starsEl.textContent = `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`;
    if (this.highScoreEl) this.highScoreEl.textContent = highScore > 0 ? `REC ${String(highScore).padStart(8, '0')}` : 'REC --------';
  }

  setShip(ship) {
    if (!ship) return;
    this.selectedShip = ship;
    if (this.shipNameEl) {
      this.shipNameEl.textContent = ship.name;
      this.shipNameEl.style.color = ship.color || '#ffffff';
      this.shipNameEl.style.textShadow = `0 0 12px ${ship.color || '#00f0ff'}88`;
    }
    if (this.shipTitleEl) this.shipTitleEl.textContent = ship.title || ship.displayName;
    this.startPreviewAnimation();
  }

  startPreviewAnimation() {
    if (this.animationFrameId) return;
    const loop = (time) => {
      this.animTime = time / 1000;
      this.drawShipFrame();
      this.animationFrameId = requestAnimationFrame(loop);
    };
    this.animationFrameId = requestAnimationFrame(loop);
  }

  drawShipFrame() {
    if (!this.shipCtx || !this.shipCanvas || !this.selectedShip || !this.selectedMission) return;
    const ctx = this.shipCtx;
    const { width, height } = this.shipCanvas;
    const ship = this.selectedShip;
    const centerX = width / 2;
    const centerY = height * 0.63 + Math.sin(this.animTime * 2.8) * 3;
    const color = ship.color || '#00f0ff';
    const thruster = ship.thrusterColor || color;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    this.drawEnvironment(ctx, width, height, this.selectedMission.biome || 'forest', this.selectedSide);

    const padPulse = 0.2 + (Math.sin(this.animTime * 3) + 1) * 0.08;
    ctx.globalAlpha = padPulse;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(centerX, height * 0.79, 62, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const glow = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, 52);
    glow.addColorStop(0, `${color}55`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(centerX - 55, centerY - 55, 110, 110);

    const flame = 10 + Math.sin(this.animTime * 22) * 3;
    ctx.fillStyle = thruster;
    ctx.shadowColor = thruster;
    ctx.shadowBlur = 9;
    ctx.fillRect(centerX - 8, centerY + 28, 4, flame);
    ctx.fillRect(centerX + 4, centerY + 28, 4, flame);
    ctx.shadowBlur = 0;

    const sprite = this.assetLoader.get(ship.spriteKey || 'player');
    if (sprite) {
      drawShipPreview(ctx, sprite, ship.spriteKey || 'player', this.animTime, centerX - 30, centerY - 34, 60, 68);
    }
    ctx.restore();
  }

  drawEnvironment(ctx, width, height, biome, side) {
    const rupture = side === 'B';
    const palettes = {
      forest: ['#087a91', '#15a0a0', '#123e3a', '#1e6551'],
      road: ['#087f9b', '#18a5ad', '#334c4b', '#1e7655'],
      mountain: ['#183a68', '#5f83a3', '#273d52', '#7791a0'],
      dam: ['#075d8c', '#13a3bb', '#263f4a', '#557985'],
      city: ['#292b68', '#ee6d75', '#20263b', '#526078'],
      ruins: ['#591f45', '#d34c55', '#261e2b', '#59404a'],
      military: ['#173d51', '#4d7180', '#263638', '#526e58'],
      alien_complex: ['#2e0d58', '#ae28a8', '#241534', '#61345f'],
      alien_base: ['#053d3e', '#00a680', '#112e2e', '#275e50'],
      alien_fortress: ['#260733', '#9d195c', '#1d1026', '#5d2448']
    };
    const palette = palettes[biome] || palettes.forest;
    const skyTop = rupture ? '#19062d' : palette[0];
    const skyBottom = rupture ? '#b11978' : palette[1];
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, skyTop);
    gradient.addColorStop(1, skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    this.drawSkyDetails(ctx, width, height, rupture);
    this.drawDistantTerrain(ctx, width, height, biome, palette, rupture);
    this.drawGroundFeature(ctx, width, height, biome, palette, rupture);

    const particleColor = rupture ? '#ff63dc' : '#d8ffff';
    ctx.fillStyle = particleColor;
    for (let i = 0; i < 12; i++) {
      const x = (i * 47 + this.animTime * (5 + i % 3) * 3) % (width + 20) - 10;
      const y = 34 + ((i * 37 + this.animTime * 9) % 150);
      const size = i % 3 === 0 ? 2 : 1;
      ctx.globalAlpha = 0.25 + (i % 4) * 0.12;
      ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
    }
    ctx.globalAlpha = 1;
  }

  drawSkyDetails(ctx, width, height, rupture) {
    if (rupture) {
      ctx.strokeStyle = 'rgba(255,110,230,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.72, 0);
      ctx.lineTo(width * 0.68, 28);
      ctx.lineTo(width * 0.75, 44);
      ctx.lineTo(width * 0.7, 75);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = 'rgba(221,255,255,0.22)';
    for (let i = 0; i < 4; i++) {
      const x = ((i * 94) + this.animTime * 5) % (width + 70) - 50;
      const y = 22 + i * 17;
      ctx.fillRect(Math.floor(x), y, 42, 5);
      ctx.fillRect(Math.floor(x + 9), y - 4, 22, 4);
    }
  }

  drawDistantTerrain(ctx, width, height, biome, palette, rupture) {
    const horizon = height * 0.43;
    ctx.fillStyle = rupture ? '#391342' : palette[2];
    ctx.beginPath();
    ctx.moveTo(0, horizon + 26);
    for (let x = 0; x <= width; x += 28) {
      const peak = biome === 'mountain' ? 34 + (x % 84) : 12 + (x % 56) * 0.2;
      ctx.lineTo(x, horizon - peak);
      ctx.lineTo(x + 18, horizon + 10);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    if (['city', 'ruins', 'military', 'alien_base', 'alien_fortress'].includes(biome)) {
      ctx.fillStyle = rupture ? '#5d165e' : palette[3];
      for (let x = 8; x < width; x += 25) {
        const buildingH = 18 + ((x * 7) % 42);
        ctx.fillRect(x, horizon - buildingH, 18, buildingH + 25);
        ctx.fillStyle = rupture ? '#ff55cc' : 'rgba(129,240,255,0.45)';
        ctx.fillRect(x + 4, horizon - buildingH + 6, 3, 3);
        ctx.fillStyle = rupture ? '#5d165e' : palette[3];
      }
    }
  }

  drawGroundFeature(ctx, width, height, biome, palette, rupture) {
    const groundTop = height * 0.5;
    ctx.fillStyle = rupture ? '#23102d' : palette[2];
    ctx.beginPath();
    ctx.moveTo(width * 0.09, height);
    ctx.lineTo(width * 0.22, groundTop + 18);
    ctx.lineTo(width * 0.5, groundTop - 18);
    ctx.lineTo(width * 0.78, groundTop + 18);
    ctx.lineTo(width * 0.93, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rupture ? '#542048' : palette[3];
    for (let y = groundTop + 8; y < height; y += 18) {
      const inset = Math.abs(height * 0.72 - y) * 0.22;
      ctx.fillRect(54 + inset, y, width - 108 - inset * 2, 7);
    }

    if (['forest', 'road'].includes(biome)) {
      ctx.fillStyle = rupture ? '#74165f' : '#145c43';
      for (let i = 0; i < 12; i++) {
        const x = 22 + i * 27;
        const y = groundTop + 28 + (i % 3) * 23;
        ctx.fillRect(x - 5, y, 10, 22);
        ctx.fillRect(x - 11, y - 8, 22, 14);
      }
    } else if (biome === 'dam') {
      ctx.fillStyle = '#79a5ad';
      ctx.fillRect(24, groundTop + 25, width - 48, 20);
      ctx.fillStyle = '#2c6571';
      for (let x = 36; x < width - 36; x += 32) ctx.fillRect(x, groundTop + 45, 15, 55);
    } else if (biome.includes('alien')) {
      ctx.strokeStyle = rupture ? '#ff57d8' : '#42ffbe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(width / 2, groundTop + 62, 42, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(width / 2 - 4, groundTop + 13, 8, 22);
    } else if (biome === 'military') {
      ctx.fillStyle = '#6e7e69';
      ctx.fillRect(width * 0.34, groundTop + 26, width * 0.32, 86);
      ctx.fillStyle = '#f6d44a';
      for (let y = groundTop + 30; y < groundTop + 108; y += 18) ctx.fillRect(width / 2 - 2, y, 4, 10);
    }
  }
}
