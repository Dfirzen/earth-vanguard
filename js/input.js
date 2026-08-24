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

    this.initListeners();
  }

  initListeners() {
    // Rastreamento do Mouse
    window.addEventListener('mousemove', (e) => this.handlePointerMove(e.clientX, e.clientY));
    
    // Toque básico para telas móveis
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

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

  handlePointerMove(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Normaliza para o espaço lógico do Canvas (360 x 640)
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const mouseX = (clientX - rect.left) * scaleX;
    const mouseY = (clientY - rect.top) * scaleY;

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

  reset(defaultX, defaultY) {
    this.targetX = defaultX;
    this.targetY = defaultY;
    this.keys.q = false;
    this.keys.w = false;
    this.keys.e = false;
    this.keyPressTriggers.q = false;
    this.keyPressTriggers.w = false;
    this.keyPressTriggers.e = false;
  }
}
