import { generateCommonSprites } from './sprites/commonSprites.js';
import { generatePlayableShipSprites } from './sprites/playableShipSprites.js';
import { generateWorld1BossSprites } from './sprites/world1BossSprites.js';
import { prepareIronWolf } from './sprites/prepareIronWolf.js';

/**
 * Gerenciador de Recursos e Sprites (AssetLoader)
 * 
 * Responsabilidade:
 * - Carregamento assíncrono de imagens externas (assets/)
 * - Armazenamento em cache e recuperação instantânea
 * - Registro e fornecimento de fallbacks procedurais gerados pelas fábricas de sprites
 */

export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.proceduralSprites = new Map();
    this.loaded = false;
    this.initProceduralPixelArt();
  }

  /**
   * Tenta carregar um conjunto de imagens externas de assets/.
   * Caso o arquivo falhe (404/não exista ainda), usará o sprite procedural correspondente.
   */
  async loadAll(assetMap) {
    const promises = [];
    for (const [key, path] of Object.entries(assetMap)) {
      promises.push(this.loadImage(key, path));
    }
    await Promise.allSettled(promises);
    this.loaded = true;
  }

  loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const sprite = key === 'boss_iron_wolf' ? prepareIronWolf(img) : img;
          this.images.set(key, sprite);
          resolve(sprite);
        } catch {
          // Invalid/tainted source retains the existing procedural fallback.
          resolve(null);
        }
      };
      img.onerror = () => {
        // Usa o sprite procedural como fallback sem travar a execução
        resolve(null);
      };
      img.src = src;
    });
  }

  /**
   * Retorna o sprite para renderização (imagem externa carregada ou fallback procedural)
   */
  get(key) {
    if (this.images.has(key)) {
      return this.images.get(key);
    }
    return this.proceduralSprites.get(key) || null;
  }

  /**
   * Inicializa sprites em Pixel Art procedural a partir dos módulos de sprites.
   */
  initProceduralPixelArt() {
    // 1. Sprites Comuns (Jogador, Inimigos Comuns, Balas, PowerUps, Escudo)
    const common = generateCommonSprites();
    for (const [key, canvas] of Object.entries(common)) {
      this.proceduralSprites.set(key, canvas);
    }

    // 2. Sprites das Naves Jogáveis e Projéteis Personalizados
    const playableShips = generatePlayableShipSprites();
    for (const [key, canvas] of Object.entries(playableShips)) {
      this.proceduralSprites.set(key, canvas);
    }

    // 3. Sprites dos Chefes do Mundo 1
    const world1Bosses = generateWorld1BossSprites();
    for (const [key, canvas] of Object.entries(world1Bosses)) {
      this.proceduralSprites.set(key, canvas);
    }
  }

  /**
   * Registra um novo sprite procedural no loader em tempo de execução.
   */
  registerProceduralSprite(key, canvas) {
    this.proceduralSprites.set(key, canvas);
  }
}
