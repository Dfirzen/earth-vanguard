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
  constructor() {
    this.worlds = new Map();
    this.progressKey = 'earth_vanguard_progress_v2';
    this.legacyKey = 'earth_vanguard_unlocked_stage';

    // Registra o Mundo 1 padrão
    this.registerWorld(1, 'MUNDO 1: TERRA', WORLD_1_STAGES);

    // Carrega ou migra o progresso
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
   * Carrega o progresso do jogador com migração transparente para o formato anterior.
   */
  loadProgress() {
    try {
      const saved = localStorage.getItem(this.progressKey);
      if (saved) {
        return JSON.parse(saved);
      }

      // Migração de formato legado (earth_vanguard_unlocked_stage = '7')
      const legacyStage = parseInt(localStorage.getItem(this.legacyKey) || '1', 10);
      const migrated = {
        currentWorld: 1,
        currentStage: legacyStage || 1,
        unlockedStages: {
          1: legacyStage || 1
        }
      };

      this.saveProgress(migrated);
      return migrated;
    } catch {
      return {
        currentWorld: 1,
        currentStage: 1,
        unlockedStages: { 1: 1 }
      };
    }
  }

  /**
   * Salva o progresso no localStorage.
   */
  saveProgress(data = null) {
    try {
      const toSave = data || this.progress;
      localStorage.setItem(this.progressKey, JSON.stringify(toSave));
      // Mantém a chave legada sincronizada para compatibilidade externa
      if (toSave.unlockedStages && toSave.unlockedStages[1]) {
        localStorage.setItem(this.legacyKey, String(toSave.unlockedStages[1]));
      }
    } catch {
      // Ignora falhas em ambientes sem acesso a storage
    }
  }

  /**
   * Retorna o número da fase mais avançada desbloqueada em um mundo.
   * @param {number} worldId 
   * @returns {number}
   */
  getUnlockedStage(worldId = 1) {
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
    if (!this.progress.unlockedStages) {
      this.progress.unlockedStages = {};
    }
    const current = this.progress.unlockedStages[worldId] || 1;
    if (stageNumber > current) {
      this.progress.unlockedStages[worldId] = stageNumber;
      this.saveProgress();
    }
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
