import { WORLD_1_STAGES } from './world1.js';

/**
 * Gerenciador Central de Mundos e Fases (WorldManager)
 * 
 * Desacopla o Game de arquivos de mundo específicos.
 * Suporta múltiplos mundos (Mundo 1: Terra, Mundo 2: Futuro...),
 * consultas por getStage(worldId, stageNumber) e persistência
 * retrocompatível com o progresso anterior do jogador.
 */

export class WorldManager {
  constructor(playerProfile) {
    this.worlds = new Map();
    this.playerProfile = playerProfile;

    // Registra o Mundo 1 padrão
    this.registerWorld(1, 'MUNDO 1: TERRA', WORLD_1_STAGES);

    // Espelho retrocompatível para consumidores que ainda consultam progress.
    this.progress = this.loadProgress();
  }

  /**
   * Registra um novo mundo no sistema.
   * @param {number} worldId Número do mundo (1, 2, 3...)
   * @param {string} name Nome do mundo (ex: 'MUNDO 1: TERRA')
   * @param {Array} stages Array de configurações das fases
   */
  registerWorld(worldId, name, stages) {
    this.worlds.set(worldId, {
      id: worldId,
      name,
      stages
    });
  }

  /**
   * Retorna os dados de um mundo registrado.
   * @param {number} worldId 
   * @returns {Object|null}
   */
  getWorld(worldId = 1) {
    return this.worlds.get(worldId) || this.worlds.get(1);
  }

  /**
   * Retorna a lista de fases de um mundo.
   * @param {number} worldId 
   * @returns {Array}
   */
  getWorldStages(worldId = 1) {
    const world = this.getWorld(worldId);
    return world ? world.stages : WORLD_1_STAGES;
  }

  /**
   * Retorna a configuração de uma fase específica.
   * @param {number} worldId Identificador do mundo (padrão 1)
   * @param {number} stageNumber Número da fase (1 a 10)
   * @returns {Object}
   */
  getStage(worldId = 1, stageNumber = 1) {
    const stages = this.getWorldStages(worldId);
    const stage = stages.find(s => s.stage === stageNumber);
    return stage || stages[0];
  }

  /**
   * Retorna a estrutura inicial padrão de progresso (Fase 1).
   */
  loadProgress() {
    const profile = this.playerProfile ? this.playerProfile.getData() : null;
    if (profile) {
      const unlockedStages = {};
      for (const [worldId, worldProgress] of Object.entries(profile.campaign)) {
        unlockedStages[worldId] = worldProgress.sideAUnlockedStage;
      }
      return {
        currentWorld: profile.lastSelection.worldId,
        currentStage: profile.lastSelection.stage,
        unlockedStages
      };
    }
    return {
      currentWorld: 1,
      currentStage: 1,
      unlockedStages: { 1: 1 }
    };
  }

  saveProgress(data = null) {
    if (data) {
      this.progress = data;
    }
  }

  /**
   * Retorna o número da fase mais avançada desbloqueada em um mundo.
   * @param {number} worldId 
   * @returns {number}
   */
  getUnlockedStage(worldId = 1) {
    if (this.playerProfile) {
      const maxStage = this.getWorldStages(worldId).length || 1;
      return Math.min(maxStage, this.playerProfile.getUnlockedStage(worldId));
    }
    if (!this.progress.unlockedStages) {
      this.progress.unlockedStages = { 1: 1 };
    }
    return this.progress.unlockedStages[worldId] || 1;
  }

  /**
   * Desbloqueia uma fase para um mundo e persiste.
   * @param {number} worldId 
   * @param {number} stageNumber 
   */
  unlockStage(worldId = 1, stageNumber = 1) {
    const maxStage = this.getWorldStages(worldId).length || 1;
    const safeStage = Math.min(maxStage, Math.max(1, Math.floor(Number(stageNumber) || 1)));
    if (this.playerProfile) {
      const changed = this.playerProfile.unlockStage(worldId, safeStage);
      if (changed) {
        this.progress.currentWorld = worldId;
        this.progress.currentStage = safeStage;
        this.progress.unlockedStages[worldId] = safeStage;
      }
      return changed;
    }
    if (!this.progress.unlockedStages) {
      this.progress.unlockedStages = {};
    }
    const current = this.progress.unlockedStages[worldId] || 1;
    if (safeStage > current) {
      this.progress.unlockedStages[worldId] = safeStage;
      this.saveProgress();
      return true;
    }
    return false;
  }

  /**
   * Verifica se uma fase está desbloqueada.
   * @param {number} worldId 
   * @param {number} stageNumber 
   * @returns {boolean}
   */
  isStageUnlocked(worldId = 1, stageNumber = 1) {
    return stageNumber <= this.getUnlockedStage(worldId);
  }
}
