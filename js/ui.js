/**
 * Módulo de Interface do Usuário (UIManager) — Versão 1.0 (Mundo 1 Completo)
 * 
 * Responsável pela renderização do HUD no Canvas e controle de telas DOM:
 * - Telas: Menu, Seleção de Fases, Instruções, GameOver, Fase Concluída e Vitória do Mundo 1
 * - Grade de 10 Fases com persistência de desbloqueio
 * - HUD dinâmico com indicador de fase atual (ex: W1-ST01)
 * - Barra de vida customizada para todos os 9 Mini-Bosses e o Boss Final TERRA BREAKER (com indicador de Fase 1/2/3)
 * - Banner animado de BOSS WARNING
 */

export class UIManager {
  constructor(canvas) {
    this.canvas = canvas;

    // Elementos DOM de Telas
    this.screenMenu = document.getElementById('screen-menu');
    this.screenShipSelect = document.getElementById('screen-ship-select');
    this.screenStageSelect = document.getElementById('screen-stage-select');
    this.screenInstructions = document.getElementById('screen-instructions');
    this.screenShop = document.getElementById('screen-shop');
    this.screenGameOver = document.getElementById('screen-gameover');
    this.screenStageClear = document.getElementById('screen-stage-clear');
    this.screenVictory = document.getElementById('screen-victory');

    // Elementos de Estatísticas
    this.gameOverScoreEl = document.getElementById('gameover-score');
    this.gameOverHighScoreEl = document.getElementById('gameover-highscore');
    this.stageClearScoreEl = document.getElementById('stageclear-score');
    this.stageClearHighScoreEl = document.getElementById('stageclear-highscore');
    this.stageClearSubtitleEl = document.getElementById('stageclear-subtitle');
    this.victoryScoreEl = document.getElementById('victory-score');
    this.victoryHighScoreEl = document.getElementById('victory-highscore');

    // Elementos de Prévia na Seleção de Fases
    this.stageGridEl = document.getElementById('stage-select-grid');
    this.previewTitleEl = document.getElementById('preview-stage-title');
    this.previewBossEl = document.getElementById('preview-stage-boss');
    this.stageSelectWorldTitleEl = this.screenStageSelect ? this.screenStageSelect.querySelector('h2.menu-title') : null;
  }

  showScreen(screenName) {
    this.screenMenu.classList.add('hidden');
    if (this.screenShipSelect) this.screenShipSelect.classList.add('hidden');
    if (this.screenStageSelect) this.screenStageSelect.classList.add('hidden');
    this.screenInstructions.classList.add('hidden');
    if (this.screenShop) this.screenShop.classList.add('hidden');
    this.screenGameOver.classList.add('hidden');
    if (this.screenStageClear) this.screenStageClear.classList.add('hidden');
    this.screenVictory.classList.add('hidden');

    if (screenName === 'menu') this.screenMenu.classList.remove('hidden');
    if (screenName === 'ship_select' && this.screenShipSelect) this.screenShipSelect.classList.remove('hidden');
    if (screenName === 'stage_select' && this.screenStageSelect) this.screenStageSelect.classList.remove('hidden');
    if (screenName === 'instructions') this.screenInstructions.classList.remove('hidden');
    if (screenName === 'shop' && this.screenShop) this.screenShop.classList.remove('hidden');
    if (screenName === 'gameover') this.screenGameOver.classList.remove('hidden');
    if (screenName === 'stage_clear' && this.screenStageClear) this.screenStageClear.classList.remove('hidden');
    if (screenName === 'victory') this.screenVictory.classList.remove('hidden');
  }

  populateStageSelect(stages, unlockedStage, selectedStage, onSelectCallback, worldName = null) {
    if (this.stageSelectWorldTitleEl && worldName) {
      this.stageSelectWorldTitleEl.textContent = worldName;
    }
    if (!this.stageGridEl) return;
    this.stageGridEl.innerHTML = '';

    stages.forEach((stage) => {
      const btn = document.createElement('button');
      const isLocked = stage.stage > unlockedStage;
      const isSelected = stage.stage === selectedStage;
      const isBoss = stage.bossConfig && stage.bossConfig.isFinalBoss;

      btn.className = `stage-btn ${isLocked ? 'locked' : ''} ${isSelected ? 'selected' : ''} ${isBoss ? 'boss-stage' : ''}`;
      
      const numStr = String(stage.stage).padStart(2, '0');
      btn.innerHTML = isLocked ? `<span>🔒</span><span>${numStr}</span>` : `<span>${numStr}</span>`;

      if (!isLocked) {
        btn.addEventListener('mouseenter', () => {
          this.updateStagePreview(stage);
        });

        btn.addEventListener('click', () => {
          onSelectCallback(stage.stage);
        });
      }

      this.stageGridEl.appendChild(btn);
    });

    const activeStageObj = stages.find(s => s.stage === selectedStage) || stages[0];
    this.updateStagePreview(activeStageObj);
  }

  updateStagePreview(stage) {
    if (this.previewTitleEl) {
      this.previewTitleEl.textContent = `FASE ${String(stage.stage).padStart(2, '0')}: ${stage.name}`;
    }
    if (this.previewBossEl) {
      const bossName = stage.bossConfig ? stage.bossConfig.name : 'MINI-BOSS';
      const bossType = stage.bossConfig && stage.bossConfig.isFinalBoss ? 'BOSS DO MUNDO' : 'MINI-BOSS';
      this.previewBossEl.textContent = `${bossType}: ${bossName}`;
    }
  }

  updateGameOverStats(score, highScore, stageNumber = 1) {
    this.gameOverScoreEl.textContent = String(score).padStart(6, '0');
    this.gameOverHighScoreEl.textContent = String(highScore).padStart(6, '0');
    const subEl = document.getElementById('gameover-stage-subtitle');
    if (subEl) {
      subEl.textContent = `Abatido na Fase ${stageNumber}. A Terra clama por defesa!`;
    }
  }

  updateStageClearStats(stage, score, highScore) {
    if (this.stageClearScoreEl) this.stageClearScoreEl.textContent = String(score).padStart(6, '0');
    if (this.stageClearHighScoreEl) this.stageClearHighScoreEl.textContent = String(highScore).padStart(6, '0');
    if (this.stageClearSubtitleEl && stage && stage.bossConfig) {
      this.stageClearSubtitleEl.textContent = `${stage.bossConfig.name} destruído com sucesso!`;
    }
  }

  updateVictoryStats(score, highScore) {
    this.victoryScoreEl.textContent = String(score).padStart(6, '0');
    this.victoryHighScoreEl.textContent = String(highScore).padStart(6, '0');
  }

  /**
   * Renderiza o HUD completo no topo e na base do Canvas
   */
  renderHUD(ctx, player, score, highScore, boss, powerupKills = 0, powerupTargetKills = 10, powerupCarrierSpawned = false, stageNumber = 1, warningData = null) {
    ctx.save();

    // 1. TOP HUD: Score e Indicador de Fase
    ctx.font = "bold 9px 'Press Start 2P', monospace";
    ctx.fillStyle = '#8fa3c7';
    ctx.fillText('SCORE', 14, 20);

    ctx.font = "bold 11px 'Press Start 2P', monospace";
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(score).padStart(8, '0'), 14, 34);

    // Indicador da Fase Atual (ex: W1 - ST01)
    ctx.font = "bold 7px 'Press Start 2P', monospace";
    ctx.fillStyle = '#00f0ff';
    ctx.fillText(`W1-ST${String(stageNumber).padStart(2, '0')}`, 14, 46);

    // 2. TOP HUD: Vidas (Corações cibernéticos em Pixel Art)
    this.renderHearts(ctx, player.lives, player.maxLives);

    // 3. TOP HUD DIREITO: Medidor de POWER & Progresso para Próximo Power-Up (0/10)
    this.renderPowerMeter(ctx, player);
    this.renderPowerupProgress(ctx, powerupKills, powerupTargetKills, powerupCarrierSpawned);

    // 4. BOSS WARNING BANNER (se alerta estiver ativo)
    if (warningData && warningData.active) {
      this.renderBossWarning(ctx, warningData);
    }

    // 5. BOSS HP BAR (se o boss estiver ativo)
    if (boss && boss.active && boss.state !== 'dead') {
      this.renderBossHealthBar(ctx, boss);
    }

    // 6. BOTTOM HUD: Indicadores de Habilidades Q, W, E
    this.renderSkillCards(ctx, player);

    ctx.restore();
  }

  renderHearts(ctx, lives, maxLives) {
    const startX = 14;
    const startY = 56;
    for (let i = 0; i < maxLives; i++) {
      const x = startX + i * 16;
      const isFilled = i < lives;
      this.drawHeart(ctx, x, startY, isFilled);
    }
  }

  drawHeart(ctx, x, y, filled) {
    ctx.save();
    ctx.fillStyle = filled ? '#ff0055' : 'rgba(255, 0, 85, 0.2)';
    
    // Formato de coração em pixel art (10x9)
    ctx.fillRect(x + 1, y, 3, 2);
    ctx.fillRect(x + 6, y, 3, 2);
    ctx.fillRect(x, y + 2, 10, 3);
    ctx.fillRect(x + 1, y + 5, 8, 2);
    ctx.fillRect(x + 2, y + 7, 6, 1);
    ctx.fillRect(x + 4, y + 8, 2, 1);

    ctx.restore();
  }

  renderBossWarning(ctx, warningData) {
    ctx.save();
    const flash = Math.floor(Date.now() / 150) % 2 === 0;
    
    // Faixa de Alerta
    ctx.fillStyle = flash ? 'rgba(255, 0, 85, 0.85)' : 'rgba(20, 0, 10, 0.9)';
    ctx.fillRect(0, this.canvas.height / 2 - 45, this.canvas.width, 90);
    
    ctx.strokeStyle = '#ffea00';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, this.canvas.height / 2 - 45, this.canvas.width, 90);

    ctx.font = "bold 13px 'Press Start 2P', monospace";
    ctx.fillStyle = flash ? '#ffffff' : '#ffea00';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ WARNING ⚠', this.canvas.width / 2, this.canvas.height / 2 - 15);

    ctx.font = "bold 10px 'Press Start 2P', monospace";
    ctx.fillStyle = '#ffffff';
    ctx.fillText(warningData.isFinalBoss ? 'WORLD 1 BOSS APPROACHING' : 'MINI-BOSS APPROACHING', this.canvas.width / 2, this.canvas.height / 2 + 8);

    ctx.font = "bold 8px 'Press Start 2P', monospace";
    ctx.fillStyle = '#00f0ff';
    ctx.fillText(warningData.bossName || 'HOSTILE FLAGSHIP', this.canvas.width / 2, this.canvas.height / 2 + 26);

    ctx.restore();
  }

  renderBossHealthBar(ctx, boss) {
    const isFinal = boss.isFinalBoss;
    const isElite = boss.isElite;

    const barW = isFinal ? 240 : (isElite ? 170 : 200);
    const barH = isFinal ? 10 : (isElite ? 6 : 8);
    const barX = (this.canvas.width - barW) / 2;
    const barY = 66;

    // Título e Subtítulo do Chefe
    ctx.font = "bold 8px 'Press Start 2P', monospace";
    ctx.fillStyle = isFinal ? '#ff0055' : (isElite ? '#ffb703' : '#ff3838');
    ctx.textAlign = 'center';

    let phaseText = '';
    if (isFinal) {
      phaseText = ` [PHASE ${boss.currentPhase}/3]`;
    }

    const titleSuffix = isElite ? ' [ELITE ENEMY]' : (boss.title || '');
    ctx.fillText(`${boss.name}${titleSuffix}${phaseText}`, this.canvas.width / 2, barY - 5);
    ctx.textAlign = 'left';

    // Fundo da Barra
    ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeStyle = isFinal ? '#ff0055' : (isElite ? '#ffb703' : '#ff3838');
    ctx.lineWidth = isFinal ? 1.5 : 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Preenchimento de Vida
    const healthPercent = Math.max(0, boss.hp / boss.maxHp);
    const fillW = (barW - 2) * healthPercent;
    
    const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    if (isFinal) {
      grad.addColorStop(0, '#ff0055');
      grad.addColorStop(0.5, '#ffb703');
      grad.addColorStop(1, '#ffea00');
    } else if (isElite) {
      grad.addColorStop(0, '#ffb703');
      grad.addColorStop(1, '#fb8500');
    } else {
      grad.addColorStop(0, '#ff3838');
      grad.addColorStop(1, '#ff9f1a');
    }
    
    ctx.fillStyle = grad;
    ctx.fillRect(barX + 1, barY + 1, fillW, barH - 2);
  }

  renderPowerMeter(ctx, player) {
    const startX = this.canvas.width - 120;
    const startY = 18;
    const width = 106;
    const height = 7;

    ctx.font = "bold 7px 'Press Start 2P', monospace";
    ctx.fillStyle = player.isOverdrive() ? '#ff0077' : '#ffb703';
    ctx.fillText(player.isOverdrive() ? 'OVERDRIVE' : `POWER LV.${player.power}`, startX, startY);

    // Barra de segmentos do Power atual
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(startX, startY + 3, width, height);

    const segments = 5;
    const segW = (width - 4) / segments;

    for (let i = 0; i < segments; i++) {
      const active = i < player.power;
      const segX = startX + 2 + i * segW;
      if (active) {
        if (player.isOverdrive()) {
          ctx.fillStyle = i % 2 === 0 ? '#ff0077' : '#ffea00';
        } else {
          ctx.fillStyle = '#ffb703';
        }
        ctx.fillRect(segX + 1, startY + 4, segW - 2, height - 2);
      }
    }
  }

  renderPowerupProgress(ctx, kills, target, carrierSpawned) {
    const startX = this.canvas.width - 120;
    const startY = 38;
    const width = 106;
    const height = 6;

    if (carrierSpawned || kills >= target) {
      // Destaque de nave especial ativa
      const blink = Math.floor(Date.now() / 250) % 2 === 0;
      ctx.font = "bold 6px 'Press Start 2P', monospace";
      ctx.fillStyle = blink ? '#ffea00' : '#ff0055';
      ctx.fillText('[ CARRIER ACTIVE ]', startX - 8, startY + 6);
      return;
    }

    // Texto de contagem (ex: NEXT POWER 07/10)
    ctx.font = "bold 6px 'Press Start 2P', monospace";
    ctx.fillStyle = '#8fa3c7';
    ctx.fillText(`NEXT P: ${String(kills).padStart(2, '0')}/${target}`, startX, startY);

    // Barra de progresso dos 10 abates
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(startX, startY + 3, width, height);

    const fillPercent = Math.min(1, kills / target);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(startX + 1, startY + 4, (width - 2) * fillPercent, height - 2);
  }

  renderSkillCards(ctx, player) {
    if (window.matchMedia('(hover: none), (pointer: coarse), (max-width: 600px)').matches) return;
    const cardW = 44;
    const cardH = 34;
    const startY = this.canvas.height - 44;
    const totalW = cardW * 3 + 16;
    const startX = (this.canvas.width - totalW) / 2;

    const skills = [
      { key: 'Q', name: 'EMP', data: player.skills.q, color: '#00f0ff' },
      { key: 'W', name: 'SHIELD', data: player.skills.w, color: '#00ff88' },
      { key: 'E', name: 'MISSILE', data: player.skills.e, color: '#ff3838' }
    ];

    skills.forEach((s, idx) => {
      const x = startX + idx * (cardW + 8);
      const isReady = s.data.ready;
      const cooldownPercent = s.data.cooldown / s.data.maxCooldown;

      // Fundo do Card
      ctx.fillStyle = 'rgba(8, 14, 32, 0.85)';
      ctx.fillRect(x, startY, cardW, cardH);

      // Borda com brilho se pronto
      ctx.strokeStyle = isReady ? s.color : 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = isReady ? 1.5 : 1;
      ctx.strokeRect(x, startY, cardW, cardH);

      // Overlay de Cooldown
      if (!isReady) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(x, startY, cardW, cardH * cooldownPercent);

        ctx.font = "bold 8px 'Press Start 2P', monospace";
        ctx.fillStyle = '#ffea00';
        ctx.textAlign = 'center';
        ctx.fillText(s.data.cooldown.toFixed(1) + 's', x + cardW / 2, startY + cardH / 2 + 3);
        ctx.textAlign = 'left';
      } else {
        // Tecla
        ctx.font = "bold 9px 'Press Start 2P', monospace";
        ctx.fillStyle = s.color;
        ctx.textAlign = 'center';
        ctx.fillText(`[${s.key}]`, x + cardW / 2, startY + 14);

        // Nome
        ctx.font = "bold 6px 'Press Start 2P', monospace";
        ctx.fillStyle = '#ffffff';
        ctx.fillText(s.name, x + cardW / 2, startY + 26);
        ctx.textAlign = 'left';
      }
    });
  }
}
