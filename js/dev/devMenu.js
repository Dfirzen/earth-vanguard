import { devConfig, setDevConfig } from './devConfig.js';
import { getAvailableShips } from '../ships/shipRegistry.js';

/**
 * Interface e Controlador do Dev Menu (DevMenu)
 * 
 * Funcionalidades:
 * - Apenas instanciado e visível em ambiente de desenvolvimento (Vite import.meta.env.DEV)
 * - Seleção direta de Mundo, Fase, Nave e Nível de Poder
 * - Toggles de Invencibilidade e Overdrive Infinito para testes rápidos de balanceamento
 * - Dispara a sessão sem alterar o localStorage ou o progresso real do jogador
 */

export class DevMenu {
  constructor(game) {
    this.game = game;
    this.isOpen = false;
    this.containerEl = null;

    // Proteção absoluta: só inicializa em ambiente de desenvolvimento local
    if (import.meta.env.DEV) {
      this.initUI();
    }
  }

  initUI() {
    // 1. Injeta os estilos CSS do Dev Menu no documento
    this.injectStyles();

    // 2. Cria o botão flutuante de abertura do Dev Mode
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'dev-mode-toggle-btn';
    toggleBtn.className = 'dev-toggle-btn';
    toggleBtn.innerHTML = '<span>🛠️</span> DEV';
    toggleBtn.title = 'Abrir Dev Mode (Exclusivo Local)';
    toggleBtn.addEventListener('click', () => this.toggle());
    document.body.appendChild(toggleBtn);

    // 3. Cria o Modal do Dev Menu
    const modal = document.createElement('div');
    modal.id = 'dev-mode-modal';
    modal.className = 'dev-modal-overlay hidden';
    modal.innerHTML = `
      <div class="dev-modal-card">
        <div class="dev-modal-header">
          <span class="dev-title">🛠️ DEV MODE</span>
          <button id="dev-btn-close" class="dev-close-btn">&times;</button>
        </div>

        <div class="dev-form-group">
          <label for="dev-select-world">Mundo:</label>
          <select id="dev-select-world" class="dev-select">
            <option value="1">1: Terra (10 Fases)</option>
          </select>
        </div>

        <div class="dev-form-group">
          <label for="dev-select-stage">Fase:</label>
          <select id="dev-select-stage" class="dev-select">
            <!-- Fases geradas dinamicamente -->
          </select>
        </div>

        <div class="dev-form-group">
          <label for="dev-select-ship">Nave:</label>
          <select id="dev-select-ship" class="dev-select">
            <!-- Naves geradas dinamicamente -->
          </select>
        </div>

        <div class="dev-form-group">
          <label for="dev-select-power">Power Level:</label>
          <select id="dev-select-power" class="dev-select">
            <option value="1">1 (Tiro Básico)</option>
            <option value="2">2 (Tiro Duplo)</option>
            <option value="3">3 (Tiro Triplo)</option>
            <option value="4">4 (Tiro Quádruplo)</option>
            <option value="5">5 (MAX / Overdrive)</option>
          </select>
        </div>

        <div class="dev-checkbox-group">
          <label class="dev-checkbox-label">
            <input type="checkbox" id="dev-check-invincible" />
            <span>Invencibilidade (Sem dano/morte)</span>
          </label>
        </div>

        <div class="dev-checkbox-group">
          <label class="dev-checkbox-label">
            <input type="checkbox" id="dev-check-overdrive" />
            <span>Overdrive Infinito</span>
          </label>
        </div>

        <div class="dev-actions">
          <button id="dev-btn-launch" class="dev-btn-launch">
            ▶ INICIAR DIRETO
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.containerEl = modal;

    // Listeners de Eventos
    document.getElementById('dev-btn-close').addEventListener('click', () => this.close());
    document.getElementById('dev-btn-launch').addEventListener('click', () => this.launch());

    // Tecla de atalho F2 para alternar Dev Mode
    window.addEventListener('keydown', (e) => {
      if (e.key === 'F2') {
        this.toggle();
      }
    });

    this.populateOptions();
  }

  populateOptions() {
    const stageSelect = document.getElementById('dev-select-stage');
    const shipSelect = document.getElementById('dev-select-ship');

    if (!stageSelect || !shipSelect) return;

    // Preenche Fases do Mundo 1
    const stages = this.game.worldManager.getWorldStages(1);
    stageSelect.innerHTML = '';
    stages.forEach((stg) => {
      const opt = document.createElement('option');
      opt.value = stg.stage;
      const bossTag = stg.bossConfig ? (stg.bossConfig.isFinalBoss ? '[BOSS FINAL]' : `[${stg.bossConfig.name}]`) : '';
      opt.textContent = `Fase ${String(stg.stage).padStart(2, '0')}: ${stg.name} ${bossTag}`;
      stageSelect.appendChild(opt);
    });

    // Preenche Naves
    const ships = getAvailableShips();
    shipSelect.innerHTML = '';
    ships.forEach((ship) => {
      const opt = document.createElement('option');
      opt.value = ship.id;
      opt.textContent = `${ship.name} (${ship.title})`;
      shipSelect.appendChild(opt);
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (!this.containerEl) return;
    this.populateOptions();
    this.containerEl.classList.remove('hidden');
    this.isOpen = true;
  }

  close() {
    if (!this.containerEl) return;
    this.containerEl.classList.add('hidden');
    this.isOpen = false;
  }

  launch() {
    const worldId = parseInt(document.getElementById('dev-select-world').value, 10) || 1;
    const stageNumber = parseInt(document.getElementById('dev-select-stage').value, 10) || 1;
    const shipId = document.getElementById('dev-select-ship').value || 'vanguard_blue';
    const powerLevel = parseInt(document.getElementById('dev-select-power').value, 10) || 1;
    const invincibility = document.getElementById('dev-check-invincible').checked;
    const infiniteOverdrive = document.getElementById('dev-check-overdrive').checked;

    setDevConfig({
      active: true,
      invincibility,
      infiniteOverdrive,
      initialPower: powerLevel,
      selectedWorld: worldId,
      selectedStage: stageNumber,
      selectedShip: shipId
    });

    this.close();

    // Inicia sessão de teste diretamente
    this.game.startDevSession({
      worldId,
      stageNumber,
      shipId,
      powerLevel,
      invincibility,
      infiniteOverdrive
    });
  }

  injectStyles() {
    const style = document.createElement('style');
    style.id = 'dev-mode-styles';
    style.textContent = `
      .dev-toggle-btn {
        position: fixed;
        bottom: 12px;
        left: 12px;
        background: #1e272e;
        color: #ff9f1a;
        border: 1px solid #ff9f1a;
        border-radius: 6px;
        padding: 6px 12px;
        font-family: monospace;
        font-size: 12px;
        font-weight: bold;
        cursor: pointer;
        z-index: 99999;
        box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        transition: all 0.2s ease;
      }
      .dev-toggle-btn:hover {
        background: #ff9f1a;
        color: #101c38;
      }
      .dev-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0.75);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100000;
        backdrop-filter: blur(4px);
      }
      .dev-modal-overlay.hidden {
        display: none !important;
      }
      .dev-modal-card {
        background: #0f1423;
        border: 2px solid #ff9f1a;
        border-radius: 8px;
        width: 320px;
        max-width: 90vw;
        padding: 16px;
        color: #f1f2f6;
        font-family: monospace;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.8), 0 0 15px rgba(255, 159, 26, 0.3);
      }
      .dev-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 14px;
        border-bottom: 1px solid #2f3542;
        padding-bottom: 8px;
      }
      .dev-title {
        font-size: 14px;
        font-weight: bold;
        color: #ff9f1a;
        letter-spacing: 1px;
      }
      .dev-close-btn {
        background: transparent;
        border: none;
        color: #a4b0be;
        font-size: 20px;
        cursor: pointer;
      }
      .dev-close-btn:hover {
        color: #ff4757;
      }
      .dev-form-group {
        margin-bottom: 10px;
      }
      .dev-form-group label {
        display: block;
        font-size: 11px;
        color: #70a1ff;
        margin-bottom: 4px;
      }
      .dev-select {
        width: 100%;
        background: #1e272e;
        border: 1px solid #57606f;
        color: #ffffff;
        padding: 6px 8px;
        font-family: monospace;
        font-size: 12px;
        border-radius: 4px;
        outline: none;
      }
      .dev-select:focus {
        border-color: #ff9f1a;
      }
      .dev-checkbox-group {
        margin-bottom: 8px;
      }
      .dev-checkbox-label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: #dfe4ea;
        cursor: pointer;
      }
      .dev-checkbox-label input {
        cursor: pointer;
      }
      .dev-actions {
        margin-top: 14px;
      }
      .dev-btn-launch {
        width: 100%;
        background: #ff9f1a;
        color: #0f1423;
        border: none;
        padding: 10px;
        font-family: monospace;
        font-weight: bold;
        font-size: 13px;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .dev-btn-launch:hover {
        background: #ffa801;
        box-shadow: 0 0 10px rgba(255, 159, 26, 0.6);
      }
    `;
    document.head.appendChild(style);
  }
}
