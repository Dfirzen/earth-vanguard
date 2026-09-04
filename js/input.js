/**
 * Gerenciador de Entrada (InputManager)
 * 
 * Mapeia coordenadas de mouse e toques normalizados para a resolução lógica do Canvas (360x640),
 * além de capturar os disparos de habilidades especiais Q, W e E.
 */

export class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.targetX = canvas.width / 2;
    this.targetY = canvas.height - 80;
    this.keys = {
      q: false,
      w: false,
      e: false
    };
    this.keyPressTriggers = {
      q: false,
      w: false,
      e: false
    };
    this.activeMovePointerId = null;
    this.touchOffsetY = 64;

    this.initListeners();
  }

  initListeners() {
    // Pointer Events unificam mouse, caneta e touch. No touch a nave fica
    // ligeiramente acima do dedo para preservar leitura e precisão.
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') {
        this.handlePointerMove(e.clientX, e.clientY);
        return;
      }
      if (this.activeMovePointerId !== null) return;
      this.activeMovePointerId = e.pointerId;
      this.canvas.setPointerCapture?.(e.pointerId);
      this.handlePointerMove(e.clientX, e.clientY, this.touchOffsetY);
      e.preventDefault();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        this.handlePointerMove(e.clientX, e.clientY);
      } else if (e.pointerId === this.activeMovePointerId) {
        this.handlePointerMove(e.clientX, e.clientY, this.touchOffsetY);
        e.preventDefault();
      }
    });

    const releasePointer = (e) => {
      if (e.pointerId === this.activeMovePointerId) this.activeMovePointerId = null;
    };
    this.canvas.addEventListener('pointerup', releasePointer);
    this.canvas.addEventListener('pointercancel', releasePointer);

    document.querySelectorAll('[data-skill]').forEach((button) => {
      button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.triggerAction(button.dataset.skill);
        button.classList.add('pressed');
      });
      const release = () => button.classList.remove('pressed');
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('pointerleave', release);
    });

    // Teclado (Q, W, E)
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'q' || key === 'w' || key === 'e') {
        if (!this.keys[key]) {
          this.keyPressTriggers[key] = true;
        }
        this.keys[key] = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'q' || key === 'w' || key === 'e') {
        this.keys[key] = false;
      }
    });
  }

  handlePointerMove(clientX, clientY, offsetY = 0) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Normaliza para o espaço lógico do Canvas (360 x 640)
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY - offsetY;

    // Limita à área jogável com margem de segurança
    this.targetX = Math.max(16, Math.min(this.canvas.width - 16, mouseX));
    this.targetY = Math.max(24, Math.min(this.canvas.height - 24, mouseY));
  }

  /**
   * Consome o acionamento de tecla (evita múltiplos disparos num único pressionamento)
   */
  consumeKey(key) {
    const k = key.toLowerCase();
    if (this.keyPressTriggers[k]) {
      this.keyPressTriggers[k] = false;
      return true;
    }
    return false;
  }

  triggerAction(key) {
    const k = key?.toLowerCase();
    if (k === 'q' || k === 'w' || k === 'e') this.keyPressTriggers[k] = true;
  }

  setGameplayActive(active) {
    document.getElementById('arcade-cabinet')?.classList.toggle('gameplay-active', active);
  }

  updateSkillControls(skills) {
    document.querySelectorAll('[data-skill]').forEach((button) => {
      const skill = skills?.[button.dataset.skill];
      if (!skill) return;
      button.classList.toggle('cooldown', !skill.ready);
      button.setAttribute('aria-disabled', String(!skill.ready));
      const label = button.querySelector('span:last-child');
      if (label) label.textContent = skill.ready ? button.dataset.label : `${skill.cooldown.toFixed(1)}s`;
    });
  }

  reset(defaultX, defaultY) {
    this.targetX = defaultX;
    this.targetY = defaultY;
    this.keys.q = false;
    this.keys.w = false;
    this.keys.e = false;
    this.keyPressTriggers.q = false;
    this.keyPressTriggers.w = false;
    this.keyPressTriggers.e = false;
    this.activeMovePointerId = null;
  }
}
