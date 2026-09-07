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
    // Spritesheet técnica 6 x 2 construída sobre a Vanguard v2 aprovada.
    player: 'assets/slice/forest/ships/ship-vanguard-combat-v1.png',
    player_overdrive: 'assets/player/ship_overdrive.png',
    // Spritesheet técnica 4 x 1 construída sobre o Basic aprovado.
    enemy_basic: 'assets/slice/forest/enemies/enemy-basic-flight-v1.png',
    // Spritesheet técnica 4 x 1 construída sobre o Fast v2 aprovado.
    enemy_fast: 'assets/slice/forest/enemies/enemy-fast-flight-v1.png',
    enemy_shooter: 'assets/enemies/enemy_shooter.png',
    enemy_kamikaze: 'assets/enemies/enemy_kamikaze.png',
    enemy_heavy: 'assets/enemies/enemy_heavy.png',
    // Spritesheet técnica 6 x 1 construída sobre o Carrier dourado aprovado.
    enemy_powerup: 'assets/slice/forest/enemies/enemy-carrier-flight-v1.png',
    boss_iron_wolf: 'assets/slice/forest/bosses/boss-iron-wolf-source-v1.png',
    boss_sparrow_guardian: 'assets/bosses/sparrow_guardian.png',
    boss_mountain_fang: 'assets/bosses/mountain_fang.png',
    boss_aqua_viper: 'assets/bosses/aqua_viper.png',
    boss_urban_reaper: 'assets/bosses/urban_reaper.png',
    boss_raven_striker: 'assets/bosses/raven_striker.png',
    boss_war_hammer: 'assets/bosses/war_hammer.png',
    boss_xeno_hunter: 'assets/bosses/xeno_hunter.png',
    boss_dread_talon: 'assets/bosses/dread_talon.png',
    boss_terra_breaker: 'assets/bosses/terra_breaker.png',
    // Projétil primário animado da Vanguard: 3 células de 8 x 20.
    bullet_player: 'assets/slice/forest/projectiles/projectile-vanguard-primary-v1.png',
    // Orbe hostil magenta animado: 4 células de 12 x 12.
    bullet_enemy: 'assets/slice/forest/projectiles/projectile-enemy-common-v1.png',
    bullet_enemy_heavy: 'assets/bullets/plasma_heavy.png',
    bullet_missile: 'assets/bullets/missile.png',
    // Pickup de POWER animado: 6 células de 24 x 24.
    powerup: 'assets/slice/forest/pickups/pickup-power-v1.png',
    // Impacto luminoso comum: 5 células de 24 x 24.
    fx_hit_light: 'assets/slice/forest/effects/fx-hit-light-v1.png',
    // Explosão luminosa comum: 7 células de 48 x 48.
    fx_explosion_light: 'assets/slice/forest/effects/fx-explosion-light-v1.png',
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
