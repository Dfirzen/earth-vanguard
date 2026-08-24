import { createCanvas } from './spriteUtils.js';

/**
 * Fábrica de Sprites Comuns Procedurais
 * 
 * Contém o desenho em Pixel Art de:
 * - Jogador (Normal e Overdrive)
 * - Inimigos Comuns (Basic, Fast, Shooter, Kamikaze, Heavy, PowerUp Carrier)
 * - Projéteis (Player Bullet, Enemy Bullet, Heavy Bullet, Missile)
 * - Power-Up e Escudo
 */

export function generateCommonSprites() {
  const sprites = {};

  // 1. Jogador (Normal)
  sprites.player = createPlayerSprite(false);

  // 2. Jogador (Overdrive)
  sprites.player_overdrive = createPlayerSprite(true);

  // 3. Inimigo Básico (Alien Scout Escarlate/Roxo)
  sprites.enemy_basic = createEnemyBasicSprite();

  // 4. Inimigo Rápido (Interceptor Dardo Laranja/Âmbar)
  sprites.enemy_fast = createEnemyFastSprite();

  // 5. Inimigo Atirador (Cruzador Pesado Esmeralda/Turquesa)
  sprites.enemy_shooter = createEnemyShooterSprite();

  // 6. Inimigo Kamikaze (Drone de Espinhos Vermelho Sangue)
  sprites.enemy_kamikaze = createEnemyKamikazeSprite();

  // 7. Inimigo Pesado (Cruzador Pesado Blindado)
  sprites.enemy_heavy = createEnemyHeavySprite();

  // 8. Inimigo Carregador de Power-Up (Nave Especial Dourada)
  sprites.enemy_powerup = createEnemyPowerupCarrierSprite();

  // 9. Projétil do Jogador (Laser Azul)
  sprites.bullet_player = createPlayerBulletSprite();

  // 10. Projétil Inimigo (Plasma Vermelho)
  sprites.bullet_enemy = createEnemyBulletSprite();

  // 11. Projétil Inimigo Pesado (Plasma Flamejante)
  sprites.bullet_enemy_heavy = createEnemyHeavyBulletSprite();

  // 12. Míssil Teleguiado
  sprites.bullet_missile = createMissileSprite();

  // 13. Cápsula de Power-Up
  sprites.powerup = createPowerupSprite();

  // 14. Escudo de Energia
  sprites.shield = createShieldSprite();

  return sprites;
}

function createPlayerSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  
  // Paleta de cores da nave do jogador
  const hullDark = '#101c38';
  const hullMid = '#1e3c72';
  const hullLight = isOverdrive ? '#ffb703' : '#00f0ff';
  const wingColor = isOverdrive ? '#ff0077' : '#00a8ff';
  const cockpit = '#ffffff';
  const thruster = isOverdrive ? '#ff0055' : '#00ffff';

  // Corpo principal (Fuselagem afiada)
  ctx.fillStyle = hullDark;
  ctx.fillRect(14, 2, 4, 30);
  ctx.fillRect(12, 8, 8, 20);
  ctx.fillRect(10, 14, 12, 14);

  // Asas
  ctx.fillStyle = wingColor;
  ctx.fillRect(4, 18, 6, 12);
  ctx.fillRect(22, 18, 6, 12);
  ctx.fillRect(2, 24, 2, 8);
  ctx.fillRect(28, 24, 2, 8);

  // Canhões nas pontas das asas
  ctx.fillStyle = hullLight;
  ctx.fillRect(2, 20, 2, 6);
  ctx.fillRect(28, 20, 2, 6);

  // Detalhes e destaques da blindagem
  ctx.fillStyle = hullMid;
  ctx.fillRect(13, 10, 6, 16);

  // Cabine do Piloto (Cockpit de plasma)
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 8, 2, 8);
  ctx.fillStyle = hullLight;
  ctx.fillRect(14, 10, 4, 6);

  // Bocal dos propulsores traseiros
  ctx.fillStyle = thruster;
  ctx.fillRect(13, 31, 2, 3);
  ctx.fillRect(17, 31, 2, 3);

  return canvas;
}

function createEnemyBasicSprite() {
  const { canvas, ctx } = createCanvas(24, 24);
  
  ctx.fillStyle = '#4a0e4e';
  ctx.fillRect(8, 2, 8, 18);
  ctx.fillRect(4, 6, 16, 10);

  ctx.fillStyle = '#9c27b0';
  ctx.fillRect(6, 4, 12, 12);

  ctx.fillStyle = '#e91e63';
  ctx.fillRect(2, 8, 4, 10);
  ctx.fillRect(18, 8, 4, 10);
  ctx.fillRect(0, 14, 2, 6);
  ctx.fillRect(22, 14, 2, 6);

  // Olho/Sensor Central
  ctx.fillStyle = '#00ffff';
  ctx.fillRect(11, 10, 2, 4);

  return canvas;
}

function createEnemyFastSprite() {
  const { canvas, ctx } = createCanvas(20, 24);
  
  ctx.fillStyle = '#b7410e';
  ctx.fillRect(8, 0, 4, 22);

  ctx.fillStyle = '#ff7b00';
  ctx.fillRect(6, 4, 8, 16);
  ctx.fillRect(4, 10, 12, 8);

  ctx.fillStyle = '#ffea00';
  ctx.fillRect(2, 14, 4, 8);
  ctx.fillRect(14, 14, 4, 8);
  ctx.fillRect(9, 2, 2, 8);

  // Propulsor
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(9, 22, 2, 2);

  return canvas;
}

function createEnemyShooterSprite() {
  const { canvas, ctx } = createCanvas(28, 26);
  
  ctx.fillStyle = '#0a3d36';
  ctx.fillRect(8, 2, 12, 20);
  ctx.fillRect(4, 6, 20, 14);

  ctx.fillStyle = '#00b894';
  ctx.fillRect(6, 8, 16, 10);

  // Pods de Canhão Laterais
  ctx.fillStyle = '#55efc4';
  ctx.fillRect(2, 10, 4, 12);
  ctx.fillRect(22, 10, 4, 12);
  ctx.fillStyle = '#ff7675';
  ctx.fillRect(3, 22, 2, 4);
  ctx.fillRect(23, 22, 2, 4);

  // Núcleo de Energia
  ctx.fillStyle = '#ffeaa7';
  ctx.fillRect(12, 10, 4, 6);

  return canvas;
}

function createEnemyKamikazeSprite() {
  const { canvas, ctx } = createCanvas(22, 22);
  
  ctx.fillStyle = '#5c0000';
  ctx.fillRect(6, 6, 10, 10);

  ctx.fillStyle = '#d63031';
  ctx.fillRect(4, 4, 14, 14);

  // Lâminas pontiagudas
  ctx.fillStyle = '#ff7675';
  ctx.fillRect(10, 0, 2, 5);
  ctx.fillRect(10, 17, 2, 5);
  ctx.fillRect(0, 10, 5, 2);
  ctx.fillRect(17, 10, 5, 2);

  // Núcleo pulsante de antimatéria
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(9, 9, 4, 4);
  ctx.fillStyle = '#fab1a0';
  ctx.fillRect(8, 8, 6, 6);

  return canvas;
}

function createEnemyHeavySprite() {
  const { canvas, ctx } = createCanvas(34, 30);
  
  ctx.fillStyle = '#1e272e';
  ctx.fillRect(8, 2, 18, 26);
  ctx.fillRect(2, 8, 30, 16);

  ctx.fillStyle = '#485460';
  ctx.fillRect(10, 4, 14, 22);
  ctx.fillRect(4, 10, 26, 12);

  // Canhões frontais pesados duplos
  ctx.fillStyle = '#d63031';
  ctx.fillRect(6, 22, 4, 8);
  ctx.fillRect(24, 22, 4, 8);
  ctx.fillStyle = '#ff7675';
  ctx.fillRect(7, 28, 2, 2);
  ctx.fillRect(25, 28, 2, 2);

  // Núcleo de fusão central
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(14, 12, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(16, 14, 2, 2);

  return canvas;
}

function createEnemyPowerupCarrierSprite() {
  const { canvas, ctx } = createCanvas(28, 28);
  
  ctx.fillStyle = '#78350f';
  ctx.fillRect(8, 2, 12, 24);
  ctx.fillRect(2, 8, 24, 12);

  // Carcaça Dourada Brilhante
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(6, 4, 16, 20);
  ctx.fillRect(4, 8, 20, 12);

  // Detalhes em ouro claro e cromo
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(10, 6, 8, 16);
  ctx.fillRect(2, 12, 4, 8);
  ctx.fillRect(22, 12, 4, 8);

  // Símbolo 'P' no núcleo da nave
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(12, 10, 2, 8);
  ctx.fillRect(14, 10, 3, 2);
  ctx.fillRect(16, 12, 2, 2);
  ctx.fillRect(14, 14, 3, 2);

  // Efeito de propulsores de plasma ciano
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(10, 26, 2, 2);
  ctx.fillRect(16, 26, 2, 2);

  return canvas;
}

function createPlayerBulletSprite() {
  const { canvas, ctx } = createCanvas(6, 14);
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(1, 0, 4, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 10);
  return canvas;
}

function createEnemyBulletSprite() {
  const { canvas, ctx } = createCanvas(8, 8);
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillStyle = '#ff77aa';
  ctx.fillRect(2, 2, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(3, 3, 2, 2);
  return canvas;
}

function createEnemyHeavyBulletSprite() {
  const { canvas, ctx } = createCanvas(12, 12);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(2, 2, 8, 8);
  ctx.fillRect(4, 0, 4, 12);
  ctx.fillRect(0, 4, 12, 4);

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(3, 3, 6, 6);

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(4, 4, 4, 4);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(5, 5, 2, 2);

  return canvas;
}

function createMissileSprite() {
  const { canvas, ctx } = createCanvas(8, 16);
  ctx.fillStyle = '#d2dae2';
  ctx.fillRect(2, 2, 4, 12);
  ctx.fillStyle = '#ff3838';
  ctx.fillRect(3, 0, 2, 3);
  ctx.fillRect(1, 10, 6, 4);
  ctx.fillStyle = '#ff9f1a';
  ctx.fillRect(3, 14, 2, 2);
  return canvas;
}

function createPowerupSprite() {
  const { canvas, ctx } = createCanvas(18, 18);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(4, 1, 10, 16);
  ctx.fillRect(1, 4, 16, 10);

  ctx.fillStyle = '#fb8500';
  ctx.fillRect(3, 3, 12, 12);

  // Letra 'P' em Pixel Art
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(6, 5, 2, 8);
  ctx.fillRect(8, 5, 4, 2);
  ctx.fillRect(11, 7, 2, 3);
  ctx.fillRect(8, 9, 4, 2);

  return canvas;
}

function createShieldSprite() {
  const { canvas, ctx } = createCanvas(44, 44);
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(22, 22, 20, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
  ctx.fill();

  return canvas;
}
