import { WorldManager } from './stages/worldManager.js';
import { getRandomEliteConfig } from './stages/bossRegistry.js';
import { getAvailableShips, getDefaultShip, getShipById } from './ships/shipRegistry.js';
import { ShipSelectionUI } from './ships/shipSelection.js';
import { AssetLoader } from './assetLoader.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { Boss } from './boss.js';
import { PowerUp } from './powerup.js';
import { openArsenalPreview } from './ui/arsenalPreview.js';
import { shieldDuration } from './progression/upgradeEffects.js';
import { Background } from './background.js';
import { ParticleSystem } from './particle.js';
import { UIManager } from './ui.js';
import { AudioManager } from './audio.js';
import { PlayerProfile } from './progression/playerProfile.js';
import { HangarUI } from './ui/hangar.js';

/**
 * Orquestrador Principal do Jogo (Game) — Versão 1.4 (ShipSelection + DevMode)
 * 
 * Funcionalidades:
 * - Ciclo de vida completo das 10 Fases do Mundo 1 via WorldManager
 * - Sistema de ELITE ENEMIES (mini-bosses antigos retornam a partir da Fase 4 com HP reduzido e Power-Up 100% garantido)
 * - Sistema centralizado de áudio com Web Audio API (SFX procedural e BGM contínua)
 * - Fluxo cirúrgico de Naves: MENU -> SELEÇÃO DE NAVE -> SELEÇÃO DE FASE -> JOGO
 * - Dev Mode condicional (Exclusivo para ambiente de desenvolvimento Vite)
 */

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.width = canvas.width;
    this.height = canvas.height;

    // Módulos
    this.playerProfile = new PlayerProfile();
    this.worldManager = new WorldManager(this.playerProfile);
    this.assetLoader = new AssetLoader();
    this.audio = new AudioManager();
    this.input = new InputManager(canvas);
    this.ui = new UIManager(canvas);
    this.background = new Background(this.width, this.height);
    this.particleSystem = new ParticleSystem();
    this.player = new Player(this.width, this.height);
    this.player.onBossDamage = (boss, beforeHp) => this.rewardBossDamage(boss, beforeHp);
    this.player.onEnemyDefeated = enemy => this.rewardEnemyDefeated(enemy);
    this.selectedShip = getShipById(this.playerProfile.getSelectedShip());
    this.isDevSession = false;
    this.pendingNavTarget = 'HANGAR';

    // Módulo de Seleção de Naves
    this.shipSelectionUI = new ShipSelectionUI({
      assetLoader: this.assetLoader,
      initialShipId: this.selectedShip.id,
      onConfirm: (ship) => {
        this.selectedShip = ship;
        this.playerProfile.setSelectedShip(ship.id);
        this.shipSelectionUI.close();
        if (this.pendingNavTarget === 'HANGAR') {
          this.openHangar();
        } else if (this.pendingNavTarget === 'STAGE_SELECT') {
          this.openStageSelect(this.currentWorldId);
        } else {
          this.startStage(1, this.currentWorldId, { devSession: false });
        }
      },
      onBack: () => {
        this.shipSelectionUI.close();
        this.openHangar();
      }
    });

    // Listas de Entidades
    this.bullets = [];
    this.enemies = [];
    this.powerups = [];
    this.boss = null;
    this.activeElite = null;

    // Estado Geral do Jogo (Inicia sempre zerado)
    this.state = 'MENU'; // 'MENU', 'SHIP_SELECT', 'STAGE_SELECT', 'PLAYING', 'GAMEOVER', 'STAGE_CLEAR', 'VICTORY'
    this.score = 0;
    this.highScore = this.playerProfile.getHighScore();
    const savedSelection = this.playerProfile.getData().lastSelection;
    this.currentWorldId = savedSelection.worldId;
    this.currentStageNumber = Math.min(
      savedSelection.stage,
      this.worldManager.getUnlockedStage(this.currentWorldId)
    );
    this.currentStageConfig = this.worldManager.getStage(this.currentWorldId, this.currentStageNumber);
    this.hangarSide = 'A';
    this.hangarUI = new HangarUI({
      assetLoader: this.assetLoader,
      onSelectStage: (stageNumber) => {
        this.currentStageNumber = stageNumber;
        this.currentStageConfig = this.worldManager.getStage(this.currentWorldId, stageNumber);
        this.playerProfile.setLastSelection(this.currentWorldId, stageNumber, this.hangarSide);
        this.refreshHangar();
      },
      onSelectSide: (side) => this.selectHangarSide(side),
      onOpenShip: () => {
        this.pendingNavTarget = 'HANGAR';
        this.openShipSelect();
      },
      onOpenShop: () => this.openShop(),
      onOpenHelp: () => {
        this.state = 'INSTRUCTIONS';
        this.ui.showScreen('instructions');
      },
      onLaunch: () => this.startStage(this.currentStageNumber, this.currentWorldId, { devSession: false })
    });

    // Inicialização do Dev Mode (Apenas no ambiente local de desenvolvimento)
    if (import.meta.env.DEV) {
      import('./dev/devMenu.js').then(({ DevMenu }) => {
        this.devMenu = new DevMenu(this);
      }).catch(() => {});
    }

    // Sistema de Contador de Power-Up (10 abates comuns = 1 Power-Up Carrier)
    this.powerupKills = 0;
    this.powerupTargetKills = 10;
    this.powerupCarrierSpawned = false;

    // Sistema de Ondas / Spawner
    this.wave = 1;
    this.maxWaves = 3;
    this.waveTimer = 0;
    this.spawnTimer = 0;
    this.enemiesSpawnedInWave = 0;
    this.enemiesTargetPerWave = 14;

    // Sistema de Elite Enemies
    this.elitesToSpawn = 0;
    this.elitesSpawned = 0;
    this.elitePauseTimer = 0;
    this.isEliteSpawning = false;

    // Sistema de Boss e Warning
    this.bossSpawned = false;
    this.bossWarningData = {
      active: false,
      bossName: '',
      isFinalBoss: false,
      timer: 0
    };

    // Screen Shake
    this.shakeTimer = 0;
    this.shakeIntensity = 0;

    this.initUIEvents();
    this.openHangar();
  }

  initUIEvents() {
    // Alternância de Som (Mudo/Ativo)
    const btnAudio = document.getElementById('btn-audio-toggle');
    const audioIcon = document.getElementById('audio-icon');
    if (btnAudio) {
      if (this.audio.isMuted && audioIcon) {
        audioIcon.textContent = '🔇';
      }
      btnAudio.addEventListener('click', () => {
        const muted = this.audio.toggleMute();
        if (audioIcon) {
          audioIcon.textContent = muted ? '🔇' : '🔊';
        }
      });
    }

    document.getElementById('btn-back-menu').addEventListener('click', () => {
      this.openHangar();
    });

    document.getElementById('btn-shop-back')?.addEventListener('click', () => this.openHangar());

    // Tela de Seleção de Fases -> Volta para Seleção de Nave
    document.getElementById('btn-stageselect-back').addEventListener('click', () => {
      this.openHangar();
    });

    // Tela de Game Over
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.startStage(this.currentStageNumber, this.currentWorldId);
    });

    document.getElementById('btn-gameover-stageselect').addEventListener('click', () => {
      this.openHangar();
    });

    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      this.openHangar();
    });

    // Tela de Fase Concluída (Stage Clear)
    document.getElementById('btn-next-stage').addEventListener('click', () => {
      const stages = this.worldManager.getWorldStages(this.currentWorldId);
      if (this.currentStageNumber < stages.length) {
        this.startStage(this.currentStageNumber + 1, this.currentWorldId);
      } else {
        this.openHangar();
      }
    });

    document.getElementById('btn-stageclear-select').addEventListener('click', () => {
      this.openHangar();
    });

    document.getElementById('btn-stageclear-menu').addEventListener('click', () => {
      this.openHangar();
    });

    // Tela de Vitória do Mundo 1
    document.getElementById('btn-next-world').addEventListener('click', () => {
      this.openHangar();
    });

    document.getElementById('btn-victory-stageselect').addEventListener('click', () => {
      this.openHangar();
    });

    document.getElementById('btn-victory-restart').addEventListener('click', () => {
      this.startStage(1, this.currentWorldId);
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      this.openHangar();
    });

    // Teclado Global para Navegação entre Telas de Menu
    window.addEventListener('keydown', (e) => {
      if (this.state === 'SHIP_SELECT') {
        this.shipSelectionUI.handleKeyDown(e.key);
      } else if (this.state === 'STAGE_SELECT') {
        if (e.key === 'Escape') {
          this.openHangar();
        }
      } else if (this.state === 'HANGAR') {
        const unlocked = this.worldManager.getUnlockedStage(this.currentWorldId);
        if (e.key === 'ArrowLeft' && this.currentStageNumber > 1) {
          this.currentStageNumber -= 1;
          this.refreshHangar();
        } else if (e.key === 'ArrowRight' && this.currentStageNumber < unlocked) {
          this.currentStageNumber += 1;
          this.refreshHangar();
        } else if (e.key === 'Enter') {
          this.startStage(this.currentStageNumber, this.currentWorldId, { devSession: false });
        }
      }
    });
  }

  openHangar() {
    this.shipSelectionUI.close();
    this.state = 'HANGAR';
    this.audio.playMusic('menu');
    this.ui.showScreen('menu');
    this.refreshHangar();
  }

  refreshHangar() {
    const world = this.worldManager.getWorld(this.currentWorldId);
    const stages = this.worldManager.getWorldStages(this.currentWorldId);
    const unlockedStage = this.worldManager.getUnlockedStage(this.currentWorldId);
    this.currentStageNumber = Math.min(Math.max(1, this.currentStageNumber), unlockedStage);
    this.currentStageConfig = this.worldManager.getStage(this.currentWorldId, this.currentStageNumber);
    this.hangarUI.render({
      world,
      stages,
      unlockedStage,
      selectedStage: this.currentStageNumber,
      side: this.hangarSide,
      ship: this.selectedShip,
      profile: this.playerProfile.getData()
    });
  }

  selectHangarSide(side) {
    if (side === 'B') {
      const worldProgress = this.playerProfile.getWorldProgress(this.currentWorldId);
      if (!worldProgress.sideBUnlocked) return;
    }
    this.hangarSide = side === 'B' ? 'B' : 'A';
    this.refreshHangar();
  }

  openShop() {
    this.state = 'SHOP';
    openArsenalPreview(this.selectedShip, this.assetLoader, this.playerProfile);
    this.ui.showScreen('shop');
  }

  openShipSelect() {
    this.state = 'SHIP_SELECT';
    this.audio.playMusic('menu');
    this.ui.showScreen('ship_select');
    this.shipSelectionUI.open();
  }

  openStageSelect(worldId = 1) {
    this.shipSelectionUI.close();
    this.currentWorldId = worldId;
    this.state = 'STAGE_SELECT';
    this.audio.playMusic('menu');
    this.ui.showScreen('stage_select');
    const world = this.worldManager.getWorld(worldId);
    const stages = this.worldManager.getWorldStages(worldId);
    const unlocked = this.worldManager.getUnlockedStage(worldId);
    this.ui.populateStageSelect(
      stages,
      unlocked,
      this.currentStageNumber,
      (selectedStageNum) => {
        this.startStage(selectedStageNum, this.currentWorldId, { devSession: false });
      },
      world ? world.name : null
    );
  }

  /**
   * Inicializa uma sessão de teste do Dev Mode sem persistir ou alterar o progresso normal.
   */
  startDevSession({ worldId = 1, stageNumber = 1, shipId = 'vanguard_blue', powerLevel = 1, invincibility = false, infiniteOverdrive = false }) {
    this.shipSelectionUI.close();
    this.selectedShip = getShipById(shipId);
    this.player.setShip(this.selectedShip);
    this.player.reset();
    this.player.primaryUpgradeLevel = this.playerProfile.getGlobalUpgrades().primary;
    this.player.missileUpgradeLevel = this.playerProfile.getGlobalUpgrades().missiles;
    this.player.skills.w.activeDuration = shieldDuration(this.playerProfile.getGlobalUpgrades().shield);
    this.player.empUpgradeLevel = this.playerProfile.getGlobalUpgrades().emp;
    this.player.isInvincibleDev = !!invincibility;
    this.player.infiniteOverdriveDev = !!infiniteOverdrive;
    this.player.power = infiniteOverdrive ? 5 : Math.max(1, Math.min(5, powerLevel));

    // Inicia diretamente a fase especificada
    this.startStage(stageNumber, worldId, { devSession: true });
  }

  startStage(stageNumber, worldId = this.currentWorldId || 1, { devSession = this.isDevSession } = {}) {
    const wasDevSession = this.isDevSession;
    this.isDevSession = !!devSession;

    if (wasDevSession && !this.isDevSession) {
      this.score = 0;
      this.highScore = this.playerProfile.getHighScore();
    }

    this.currentWorldId = worldId;
    this.currentStageNumber = stageNumber;
    this.currentStageConfig = this.worldManager.getStage(worldId, stageNumber);
    this.currencyAttempt = { id: globalThis.crypto.randomUUID(), startScore: this.score, result: null };

    if (!this.isDevSession) {
      this.player.isInvincibleDev = false;
      this.player.infiniteOverdriveDev = false;
      this.playerProfile.setSelectedShip(this.selectedShip.id);
      this.playerProfile.setLastSelection(worldId, stageNumber, 'A');
    }

    // Inicia música da fase
    this.audio.playMusic(this.currentStageConfig.music || this.currentStageConfig.biome || 'forest');

    // Ajusta o bioma no Parallax
    this.background.startCourse(this.currentStageConfig.biome);

    this.state = 'PLAYING';
    this.wave = 1;
    this.maxWaves = this.currentStageConfig.wavesCount || 3;
    this.enemiesTargetPerWave = this.currentStageConfig.enemiesPerWave || 14;
    this.enemiesSpawnedInWave = 0;
    this.waveTimer = 0;
    this.spawnTimer = 0;

    // Configura quantidade de Elite Enemies na fase
    // Fases 1 a 3: 0 elites
    // Fase 4: 1 elite
    // Fases 5 a 7: 1 ou 2 elites
    // Fases 8 e 9: 2 elites
    // Fase 10: 1 elite pré-boss
    if (stageNumber >= 4) {
      if (stageNumber === 4) this.elitesToSpawn = 1;
      else if (stageNumber <= 7) this.elitesToSpawn = Math.random() < 0.5 ? 1 : 2;
      else if (stageNumber <= 9) this.elitesToSpawn = 2;
      else this.elitesToSpawn = 1;
    } else {
      this.elitesToSpawn = 0;
    }
    this.elitesSpawned = 0;
    this.activeElite = null;
    this.elitePauseTimer = 0;
    this.isEliteSpawning = false;

    this.bossSpawned = false;
    this.boss = null;
    this.bossWarningData = {
      active: false,
      bossName: this.currentStageConfig.bossConfig ? this.currentStageConfig.bossConfig.name : '',
      isFinalBoss: this.currentStageConfig.bossConfig ? !!this.currentStageConfig.bossConfig.isFinalBoss : false,
      timer: 0
    };

    // Reseta listas de combate mantendo o Power atual
    this.bullets.length = 0;
    this.enemies.length = 0;
    this.powerups.length = 0;
    this.particleSystem.clear();

    // Mantém o jogador pronto com a nave configurada
    this.player.setShip(this.selectedShip);
    this.player.reset();
    this.input.reset(this.width / 2, this.height - 90);
    this.player.primaryUpgradeLevel = this.playerProfile.getGlobalUpgrades().primary;
    this.player.missileUpgradeLevel = this.playerProfile.getGlobalUpgrades().missiles;
    this.player.skills.w.activeDuration = shieldDuration(this.playerProfile.getGlobalUpgrades().shield);
    this.player.empUpgradeLevel = this.playerProfile.getGlobalUpgrades().emp;

    // Mostra tela e texto flutuante de abertura da fase
    this.ui.showScreen('playing');
    this.particleSystem.spawnFloatingText(
      this.width / 2,
      this.height / 2 - 20,
      `STAGE ${String(stageNumber).padStart(2, '0')}: ${this.currentStageConfig.name}`,
      '#00f0ff',
      '11px'
    );
    this.particleSystem.spawnFloatingText(
      this.width / 2,
      this.height / 2 + 10,
      this.currentStageConfig.subtitle || 'INVASION PROTOCOL',
      '#8fa3c7',
      '8px'
    );
  }

  update(dt) {
    this.input.setGameplayActive(this.state === 'PLAYING');
    this.background.update(dt);
    this.particleSystem.update(dt);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
    }

    if (this.state !== 'PLAYING') {
      return;
    }

    // Atualização do Timer de Alerta de Boss
    if (this.bossWarningData.active) {
      this.bossWarningData.timer -= dt;
      if (this.bossWarningData.timer <= 0) {
        this.bossWarningData.active = false;
        this.boss = new Boss(this.width, this.currentStageConfig.bossConfig);
        const musicTrack = this.currentStageConfig.bossConfig.isFinalBoss ? 'terra_breaker' : 'boss';
        this.audio.playMusic(musicTrack);
      }
    }

    // 1. Atualização do Jogador
    this.player.update(dt, this.input, this.bullets, this.particleSystem, this.enemies, this.boss || this.activeElite, this.audio);
    this.input.updateSkillControls(this.player.skills);

    // 2. Atualização dos Projéteis
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(dt, this.enemies, this.boss || this.activeElite, this.bullets, this.particleSystem);
      if (!b.active) {
        this.bullets.splice(i, 1);
      }
    }

    // 3. Atualização dos Inimigos Comuns
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt, this.player, this.bullets, this.particleSystem);
      if (!enemy.active) {
        if (enemy.isPowerupCarrier && enemy.hp > 0) {
          this.powerupCarrierSpawned = false;
        }
        this.enemies.splice(i, 1);
      }
    }

    // 4. Atualização do Elite Enemy (se presente)
    if (this.activeElite) {
      this.activeElite.update(dt, this.player, this.bullets, this.particleSystem);
      if (this.activeElite.state === 'dead' && !this.activeElite.active) {
        this.handleEliteDefeated();
      }
    }

    // 5. Atualização do Boss (se presente)
    if (this.boss) {
      this.boss.update(dt, this.player, this.bullets, this.particleSystem);
      if (this.boss.state === 'dead' && !this.boss.active) {
        this.handleBossDefeated();
      }
    }

    // 6. Atualização dos Power-Ups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.update(dt);
      if (!p.active) {
        this.powerups.splice(i, 1);
      }
    }

    // 7. Gerenciamento de Spawn de Ondas e Elite Enemies
    this.updateWaveSpawner(dt);

    // 8. Resolução de Colisões
    this.checkCollisions();

    // 9. Verificação de Derrota
    if (this.player.lives <= 0) {
      this.triggerGameOver();
    }
  }

  updateWaveSpawner(dt) {
    if (this.bossSpawned) return;

    // Se estiver em combate com Elite Enemy, pausa o spawn de inimigos comuns
    if (this.activeElite) return;

    // Pausa dramática suave para entrada do Elite Enemy (sem anúncio de Boss)
    if (this.isEliteSpawning) {
      this.elitePauseTimer += dt;
      if (this.elitePauseTimer >= 1.0) {
        this.isEliteSpawning = false;
        this.elitePauseTimer = 0;
        const eliteCfg = getRandomEliteConfig(1, this.currentStageNumber);
        if (eliteCfg) {
          this.activeElite = new Boss(this.width, eliteCfg);
          this.elitesSpawned++;
          this.particleSystem.spawnFloatingText(this.width / 2, 70, `${eliteCfg.name} INCOMING`, '#ffb703', '9px');
        }
      }
      return;
    }

    this.spawnTimer += dt;
    const baseInterval = this.currentStageConfig.spawnInterval || 1.1;
    const interval = Math.max(0.6, baseInterval - this.wave * 0.15);

    if (this.spawnTimer >= interval && this.enemiesSpawnedInWave < this.enemiesTargetPerWave) {
      this.spawnTimer = 0;
      this.enemiesSpawnedInWave++;
      this.spawnEnemyForCurrentWave();
    }

    // Verificação de conclusão de onda
    if (this.enemiesSpawnedInWave >= this.enemiesTargetPerWave && this.enemies.length === 0) {
      // Verifica se deve acionar um encontro com Elite Enemy entre ondas
      if (this.elitesSpawned < this.elitesToSpawn && !this.activeElite && !this.isEliteSpawning) {
        this.isEliteSpawning = true;
        this.elitePauseTimer = 0;
        return;
      }

      this.waveTimer += dt;
      if (this.waveTimer >= 1.4) {
        this.waveTimer = 0;
        this.wave++;
        this.enemiesSpawnedInWave = 0;

        if (this.wave <= this.maxWaves) {
          this.particleSystem.spawnFloatingText(this.width / 2, this.height / 2, `WAVE ${this.wave}`, '#00f0ff', '12px');
        } else {
          // Inicia o encontro com o Mini-Boss ou Boss Final
          this.triggerBossWarning();
        }
      }
    }
  }

  triggerBossWarning() {
    this.bossSpawned = true;
    const bossCfg = this.currentStageConfig.bossConfig;
    const isFinal = bossCfg && bossCfg.isFinalBoss;

    this.bossWarningData = {
      active: true,
      bossName: bossCfg ? bossCfg.name : 'MINI-BOSS',
      isFinalBoss: isFinal,
      timer: isFinal ? 2.5 : 1.8
    };

    this.audio.playBossWarning();
    this.background.setPhase('boss');
    this.triggerScreenShake(isFinal ? 2.0 : 1.4, isFinal ? 6 : 4);
    this.particleSystem.spawnFloatingText(this.width / 2, this.height / 2 - 20, 'WARNING!', '#ff3838', '14px');
    this.particleSystem.spawnFloatingText(this.width / 2, this.height / 2 + 10, `${this.bossWarningData.bossName} APPROACHING`, '#ffea00', '10px');
  }

  spawnEnemyForCurrentWave() {
    const margin = 35;
    const spawnX = margin + Math.random() * (this.width - margin * 2);
    let type = 'basic';

    const pool = this.currentStageConfig.enemyPool;
    if (pool && pool.length > 0) {
      const rand = Math.random();
      let cumulative = 0;
      for (const item of pool) {
        cumulative += item.weight;
        if (rand <= cumulative) {
          type = item.type;
          break;
        }
      }
    } else {
      type = 'basic';
    }

    let hp = 4;
    let scoreVal = 100;

    if (type === 'fast') { hp = 2; scoreVal = 150; }
    else if (type === 'shooter') { hp = 7; scoreVal = 300; }
    else if (type === 'heavy') { hp = 12; scoreVal = 400; }
    else if (type === 'kamikaze') { hp = 2; scoreVal = 250; }

    this.enemies.push(new Enemy({
      x: spawnX,
      y: -30,
      type,
      hp,
      scoreValue: scoreVal
    }));
  }

  spawnPowerupCarrier() {
    this.powerupCarrierSpawned = true;
    const spawnX = this.width / 2 + (Math.random() - 0.5) * 120;
    
    this.particleSystem.spawnFloatingText(this.width / 2, 80, 'CARRIER INCOMING!', '#ffb703', '10px');
    this.particleSystem.spawnPulseRing(this.width / 2, 80, 200, '#ffb703');

    this.enemies.push(new Enemy({
      x: spawnX,
      y: -40,
      type: 'powerup_carrier',
      hp: 10,
      scoreValue: 500
    }));
  }

  checkCollisions() {
    const playerBounds = this.player.getBounds();

    // 1. Projéteis do Jogador vs Inimigos Comuns
    for (const bullet of this.bullets) {
      if (!bullet.isPlayer || !bullet.active) continue;
      const bBounds = bullet.getBounds();

      for (const enemy of this.enemies) {
        if (!enemy.active) continue;
        if (this.checkAABB(bBounds, enemy.getBounds())) {
          bullet.active = false;
          const destroyed = enemy.takeDamage(bullet.damage, this.particleSystem);
          
          if (destroyed) this.rewardEnemyDefeated(enemy);
          break;
        }
      }

      // Projéteis do Jogador vs Elite Enemy
      if (this.activeElite && this.activeElite.active && bullet.active && this.activeElite.state === 'fighting') {
        if (this.checkAABB(bBounds, this.activeElite.getBounds())) {
          bullet.active = false;
          const beforeHp = this.activeElite.hp;
          this.activeElite.takeDamage(bullet.damage, this.particleSystem);
          this.rewardBossDamage(this.activeElite, beforeHp);
        }
      }

      // Projéteis do Jogador vs Boss
      if (this.boss && this.boss.active && bullet.active && this.boss.state === 'fighting') {
        if (this.checkAABB(bBounds, this.boss.getBounds())) {
          bullet.active = false;
          const beforeHp = this.boss.hp;
          this.boss.takeDamage(bullet.damage, this.particleSystem);
          this.rewardBossDamage(this.boss, beforeHp);
        }
      }
    }

    // 2. Projéteis Inimigos vs Jogador
    for (const bullet of this.bullets) {
      if (bullet.isPlayer || !bullet.active) continue;
      if (this.checkAABB(bullet.getBounds(), playerBounds)) {
        bullet.active = false;
        const tookHit = this.player.takeDamage(this.particleSystem, this.audio);
        if (tookHit) {
          this.triggerScreenShake(0.4, 5);
        }
      }
    }

    // 3. Inimigos vs Jogador (Colisão de Corpos)
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;
      if (this.checkAABB(enemy.getBounds(), playerBounds)) {
        const destroyed = enemy.takeDamage(999, this.particleSystem);
        if (destroyed && enemy.isPowerupCarrier) {
          this.powerups.push(new PowerUp(enemy.x, enemy.y));
          this.powerupKills = 0;
          this.powerupCarrierSpawned = false;
        }
        const tookHit = this.player.takeDamage(this.particleSystem, this.audio);
        if (tookHit) {
          this.triggerScreenShake(0.5, 6);
        }
      }
    }

    // 4. Jogador vs Power-Ups
    for (const powerup of this.powerups) {
      if (!powerup.active) continue;
      if (this.checkAABB(powerup.getBounds(), playerBounds)) {
        powerup.active = false;
        this.player.addPower(this.particleSystem, this.audio);
        this.addScore(250, powerup.x, powerup.y, false);
      }
    }
  }

  rewardEnemyDefeated(enemy) {
    if (enemy.active || enemy.hp > 0 || enemy.defeatRewarded) return;
    enemy.defeatRewarded = true;
    this.addScore(enemy.scoreValue, enemy.x, enemy.y);
    this.audio.playEnemyExplosion(enemy.type === 'heavy' ? 'heavy' : 'basic');
    if (enemy.isPowerupCarrier) {
      this.powerups.push(new PowerUp(enemy.x, enemy.y));
      this.powerupKills = 0;
      this.powerupCarrierSpawned = false;
    } else if (this.powerupKills < this.powerupTargetKills) {
      this.powerupKills++;
      if (this.powerupKills >= this.powerupTargetKills && !this.powerupCarrierSpawned) this.spawnPowerupCarrier();
    }
  }

  rewardBossDamage(boss, beforeHp) {
    const damage = Math.max(0, beforeHp - Math.max(0, boss.hp));
    if (!Number.isFinite(damage) || damage <= 0) return;
    const rate = boss.isElite ? 40 : 50;
    // Round cumulative damage, not each hit: fractions cannot change total reward.
    boss.rewardedDamage = Math.min(boss.maxHp, (boss.rewardedDamage || 0) + damage);
    const total = Math.round(boss.rewardedDamage * rate);
    const delta = total - (boss.damagePointsAwarded || 0);
    boss.damagePointsAwarded = total;
    if (delta > 0) this.addScore(delta, boss.x, boss.y, false);
    if (boss.hp <= 0 && !boss.defeatPointsAwarded) {
      boss.defeatPointsAwarded = true;
      this.addScore(boss.scoreValue || (boss.isElite ? 2000 : 5000), boss.x, boss.y, true);
      this.triggerScreenShake(boss.isElite ? 1.6 : 2.5, boss.isElite ? 6 : 8);
      this.audio.playEnemyExplosion(boss.isElite ? 'elite' : 'boss');
    }
  }

  handleEliteDefeated() {
    // DROP 100% GARANTIDO DE POWER-UP AO DESTRUIR ELITE ENEMY
    if (this.activeElite) {
      this.powerups.push(new PowerUp(this.activeElite.x, this.activeElite.y));
      this.particleSystem.spawnFloatingText(this.activeElite.x, this.activeElite.y - 20, 'ELITE DEFEATED! +POWER-UP', '#ffb703', '10px');
      this.activeElite = null;
    }
  }

  checkAABB(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  addScore(points, x, y, showFloating = true) {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    if (showFloating) {
      this.particleSystem.spawnFloatingText(x, y, `+${points}`, '#ffea00', '8px');
    }
  }

  triggerScreenShake(duration = 0.3, intensity = 4) {
    this.shakeTimer = duration;
    this.shakeIntensity = intensity;
  }

  handleBossDefeated() {
    this.bullets.length = 0;
    this.enemies.length = 0;
    this.activeElite = null;

    const stages = this.worldManager.getWorldStages(this.currentWorldId);
    if (this.currentStageNumber < stages.length) {
      const nextStage = this.currentStageNumber + 1;
      if (!this.isDevSession) {
        this.worldManager.unlockStage(this.currentWorldId, nextStage);
      }
      this.triggerStageClear();
    } else {
      this.triggerVictory();
    }
  }

  triggerStageClear() {
    this.settleAttemptCoins('screen-stage-clear');
    this.persistRunHighScore();
    this.state = 'STAGE_CLEAR';
    this.audio.playVictory();
    this.ui.updateStageClearStats(this.currentStageConfig, this.score, this.highScore);
    setTimeout(() => {
      this.ui.showScreen('stage_clear');
    }, 1600);
  }

  triggerVictory() {
    this.settleAttemptCoins('screen-victory');
    this.persistRunHighScore();
    this.state = 'VICTORY';
    this.audio.playVictory();
    this.ui.updateVictoryStats(this.score, this.highScore);
    setTimeout(() => {
      this.ui.showScreen('victory');
    }, 2000);
  }

  triggerGameOver() {
    this.settleAttemptCoins('screen-gameover');
    this.persistRunHighScore();
    this.state = 'GAMEOVER';
    this.audio.playGameOver();
    this.triggerScreenShake(0.8, 8);
    this.particleSystem.spawnExplosion(this.player.x, this.player.y, '#ff0055', 30, 200);
    this.ui.updateGameOverStats(this.score, this.highScore, this.currentStageNumber);
    setTimeout(() => {
      this.ui.showScreen('gameover');
    }, 1000);
  }

  settleAttemptCoins(screenId) {
    const attempt = this.currencyAttempt;
    if (!attempt) return;
    if (!attempt.result) {
      attempt.result = this.isDevSession ? { coins: 0, saved: true }
        : this.playerProfile.creditAttempt(attempt.id, Math.max(0, this.score - attempt.startScore));
    }
    const screen = document.getElementById(screenId);
    if (!screen) return;
    let message = screen.querySelector('.attempt-coins');
    if (!message) {
      message = document.createElement('p');
      message.className = 'attempt-coins';
      screen.querySelector('.game-stats').after(message);
    }
    message.textContent = this.isDevSession ? 'SESSÃO DEV · SEM MOEDAS'
      : `+${attempt.result.coins} MOEDAS · ${attempt.result.saved ? 'SALDO SALVO' : 'SÓ NESTA SESSÃO — FALHA AO SALVAR'}`;
  }

  persistRunHighScore() {
    if (!this.isDevSession) {
      this.playerProfile.updateHighScore(this.highScore);
    }
  }

  render() {
    this.ctx.save();

    // Aplica Screen Shake
    if (this.shakeTimer > 0) {
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity * 2;
      this.ctx.translate(offsetX, offsetY);
    }

    // 1. Cenário de Fundo (Parallax) com o Bioma Atual
    this.background.render(this.ctx, this.assetLoader);

    // 2. Power-Ups
    for (const p of this.powerups) {
      p.render(this.ctx, this.assetLoader);
    }

    // 3. Projéteis
    for (const b of this.bullets) {
      b.render(this.ctx, this.assetLoader);
    }

    // 4. Inimigos
    for (const e of this.enemies) {
      e.render(this.ctx, this.assetLoader);
    }

    // 5. Elite Enemy (se ativo)
    if (this.activeElite && this.activeElite.active) {
      this.activeElite.render(this.ctx, this.assetLoader);
    }

    // 6. Mini-Boss ou Boss Final (se ativo)
    if (this.boss && this.boss.active) {
      this.boss.render(this.ctx, this.assetLoader);
    }

    // 7. Jogador (se estiver vivo)
    if (this.player.lives > 0) {
      this.player.render(this.ctx, this.assetLoader);
    }

    // 8. Partículas e Efeitos Visuais
    this.particleSystem.render(this.ctx, this.assetLoader);

    // 9. HUD de Informações
    if (this.state === 'PLAYING') {
      this.ui.renderHUD(
        this.ctx,
        this.player,
        this.score,
        this.highScore,
        this.boss || this.activeElite,
        this.powerupKills,
        this.powerupTargetKills,
        this.powerupCarrierSpawned,
        this.currentStageNumber,
        this.bossWarningData
      );
    }

    this.ctx.restore();
  }
}
