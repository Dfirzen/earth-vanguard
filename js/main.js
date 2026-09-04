import { Game } from './game.js';

/**
 * Ponto de Entrada Principal (Main)
 * 
 * Configura o loop de animação requestAnimationFrame,
 * calcula o deltaTime normalizado para independência de taxa de atualização (Hz),
 * e inicializa os recursos.
 */

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Canvas #game-canvas não foi encontrado!');
    return;
  }

  // Cria a instância principal do jogo
  const game = new Game(canvas);

  // Registro de imagens externas da pasta assets/
  // Se os arquivos existirem, o loader usará as imagens; caso contrário, os sprites procedurais garantem o visual
  const externalAssets = {
    player: 'assets/player/ship.png',
    player_overdrive: 'assets/player/ship_overdrive.png',
    enemy_basic: 'assets/enemies/enemy_basic.png',
    enemy_fast: 'assets/enemies/enemy_fast.png',
    enemy_shooter: 'assets/enemies/enemy_shooter.png',
    enemy_kamikaze: 'assets/enemies/enemy_kamikaze.png',
    enemy_heavy: 'assets/enemies/enemy_heavy.png',
    enemy_powerup: 'assets/enemies/enemy_powerup.png',
    boss_iron_wolf: 'assets/bosses/iron_wolf.png',
    boss_sparrow_guardian: 'assets/bosses/sparrow_guardian.png',
    boss_mountain_fang: 'assets/bosses/mountain_fang.png',
    boss_aqua_viper: 'assets/bosses/aqua_viper.png',
    boss_urban_reaper: 'assets/bosses/urban_reaper.png',
    boss_raven_striker: 'assets/bosses/raven_striker.png',
    boss_war_hammer: 'assets/bosses/war_hammer.png',
    boss_xeno_hunter: 'assets/bosses/xeno_hunter.png',
    boss_dread_talon: 'assets/bosses/dread_talon.png',
    boss_terra_breaker: 'assets/bosses/terra_breaker.png',
    bullet_player: 'assets/bullets/laser_blue.png',
    bullet_enemy: 'assets/bullets/plasma_red.png',
    bullet_enemy_heavy: 'assets/bullets/plasma_heavy.png',
    bullet_missile: 'assets/bullets/missile.png',
    powerup: 'assets/ui/powerup.png',
    background_forest_25d: 'assets/backgrounds/forest-seamless-bg.png'
  };

  // Carrega assets de forma assíncrona sem travar o início
  game.assetLoader.loadAll(externalAssets);

  // Loop de Renderização e Atualização com DeltaTime
  let lastTime = performance.now();

  function gameLoop(currentTime) {
    const rawDt = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    // Limita o dt para evitar saltos temporais gigantescos ao alternar abas
    const dt = Math.min(rawDt, 0.1);

    game.update(dt);
    game.render();

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
