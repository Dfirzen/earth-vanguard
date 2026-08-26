import { createCanvas } from './spriteUtils.js';

/**
 * Fábrica de Sprites Procedurais das Naves Jogáveis e Projéteis Personalizados
 * 
 * Gera os sprites em Pixel Art de:
 * 1. Crimson Fangs (Normal e Overdrive) + bullet_crimson_fang
 * 2. Cherry Blossom (Normal e Overdrive) + bullet_cherry_petal
 * 3. Sunflower (Normal e Overdrive) + bullet_sunflower_orb + bullet_sunflower_shard
 * 4. Green Thorn (Normal e Overdrive) + bullet_green_thorn_spike + bullet_green_needle
 * 5. Blue Lotus (Normal e Overdrive) + bullet_blue_lotus_crystal
 * 6. Night Orchid (Normal e Overdrive) + bullet_night_orchid_orb
 */

export function generatePlayableShipSprites() {
  const sprites = {};

  // 1. Crimson Fangs
  sprites.ship_crimson_fangs = createCrimsonFangsSprite(false);
  sprites.ship_crimson_fangs_overdrive = createCrimsonFangsSprite(true);
  sprites.bullet_crimson_fang = createCrimsonFangBulletSprite();

  // 2. Cherry Blossom
  sprites.ship_cherry_blossom = createCherryBlossomSprite(false);
  sprites.ship_cherry_blossom_overdrive = createCherryBlossomSprite(true);
  sprites.bullet_cherry_petal = createCherryPetalBulletSprite();

  // 3. Sunflower
  sprites.ship_sunflower = createSunflowerSprite(false);
  sprites.ship_sunflower_overdrive = createSunflowerSprite(true);
  sprites.bullet_sunflower_orb = createSunflowerOrbBulletSprite();
  sprites.bullet_sunflower_shard = createSunflowerShardBulletSprite();

  // 4. Green Thorn
  sprites.ship_green_thorn = createGreenThornSprite(false);
  sprites.ship_green_thorn_overdrive = createGreenThornSprite(true);
  sprites.bullet_green_thorn_spike = createGreenThornSpikeBulletSprite();
  sprites.bullet_green_needle = createGreenNeedleBulletSprite();

  // 5. Blue Lotus
  sprites.ship_blue_lotus = createBlueLotusSprite(false);
  sprites.ship_blue_lotus_overdrive = createBlueLotusSprite(true);
  sprites.bullet_blue_lotus_crystal = createBlueLotusCrystalBulletSprite();

  // 6. Night Orchid
  sprites.ship_night_orchid = createNightOrchidSprite(false);
  sprites.ship_night_orchid_overdrive = createNightOrchidSprite(true);
  sprites.bullet_night_orchid_orb = createNightOrchidOrbBulletSprite();

  return sprites;
}

/* ==========================================================================
   1. CRIMSON FANGS
   ========================================================================== */
function createCrimsonFangsSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const hullDark = '#1a050c';
  const hullMid = isOverdrive ? '#d90429' : '#800f2f';
  const hullLight = isOverdrive ? '#ffea00' : '#ff0055';
  const fangColor = isOverdrive ? '#ffffff' : '#ff3366';
  const cockpit = isOverdrive ? '#ffffff' : '#ffccd5';

  // Fuselagem Central
  ctx.fillStyle = hullDark;
  ctx.fillRect(13, 6, 6, 26);
  ctx.fillRect(11, 12, 10, 18);

  // Presas Dianteiras Agressivas
  ctx.fillStyle = fangColor;
  ctx.fillRect(9, 2, 3, 16);
  ctx.fillRect(20, 2, 3, 16);
  ctx.fillRect(10, 0, 1, 4);
  ctx.fillRect(21, 0, 1, 4);

  // Asas Angulares de Ataque
  ctx.fillStyle = hullMid;
  ctx.fillRect(5, 16, 5, 14);
  ctx.fillRect(22, 16, 5, 14);
  ctx.fillRect(2, 22, 4, 8);
  ctx.fillRect(26, 22, 4, 8);

  // Detalhes Carmesins
  ctx.fillStyle = hullLight;
  ctx.fillRect(14, 10, 4, 12);
  ctx.fillRect(3, 20, 2, 8);
  ctx.fillRect(27, 20, 2, 8);

  // Cockpit
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 12, 2, 6);

  return canvas;
}

function createCrimsonFangBulletSprite() {
  const { canvas, ctx } = createCanvas(6, 16);
  ctx.fillStyle = '#ff0055';
  ctx.fillRect(2, 0, 2, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 6);
  ctx.fillStyle = '#ff758f';
  ctx.fillRect(1, 4, 4, 8);
  return canvas;
}

/* ==========================================================================
   2. CHERRY BLOSSOM
   ========================================================================== */
function createCherryBlossomSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const hullBase = isOverdrive ? '#fff0f5' : '#ffffff';
  const petalPink = isOverdrive ? '#ffea00' : '#ff77aa';
  const petalDeep = isOverdrive ? '#ff0077' : '#d63384';
  const cockpit = '#ffffff';

  // Fuselagem Central Suave
  ctx.fillStyle = hullBase;
  ctx.fillRect(14, 4, 4, 28);
  ctx.fillRect(12, 10, 8, 20);

  // Asas em formato de pétalas curvas
  ctx.fillStyle = petalPink;
  ctx.fillRect(6, 12, 6, 12);
  ctx.fillRect(20, 12, 6, 12);
  ctx.fillRect(4, 18, 4, 10);
  ctx.fillRect(24, 18, 4, 10);
  ctx.fillRect(2, 24, 3, 6);
  ctx.fillRect(27, 24, 3, 6);

  // Detalhes internos da pétala
  ctx.fillStyle = petalDeep;
  ctx.fillRect(8, 14, 3, 8);
  ctx.fillRect(21, 14, 3, 8);
  ctx.fillRect(13, 8, 6, 14);

  // Cabine Perolada
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 8, 2, 8);

  return canvas;
}

function createCherryPetalBulletSprite() {
  const { canvas, ctx } = createCanvas(8, 12);
  ctx.fillStyle = '#ff77aa';
  ctx.beginPath();
  ctx.ellipse(4, 6, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(3, 3, 2, 4);
  return canvas;
}

/* ==========================================================================
   3. SUNFLOWER
   ========================================================================== */
function createSunflowerSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const coreDark = '#2b1b04';
  const petalGold = isOverdrive ? '#ffffff' : '#ffcc00';
  const petalOrange = isOverdrive ? '#ffea00' : '#ff8800';
  const cockpit = '#ffea00';

  // Núcleo Robusto Central
  ctx.fillStyle = coreDark;
  ctx.fillRect(12, 6, 8, 26);
  ctx.fillRect(10, 12, 12, 18);

  // Corola Solar (Pétalas Douradas)
  ctx.fillStyle = petalGold;
  ctx.fillRect(13, 2, 6, 6);   // Ponta frontal
  ctx.fillRect(4, 10, 6, 8);   // Pétalas laterais superiores
  ctx.fillRect(22, 10, 6, 8);
  ctx.fillRect(2, 18, 6, 10);  // Asas solares
  ctx.fillRect(24, 18, 6, 10);
  ctx.fillRect(4, 26, 4, 6);
  ctx.fillRect(24, 26, 4, 6);

  // Camada Âmbar
  ctx.fillStyle = petalOrange;
  ctx.fillRect(12, 10, 8, 14);
  ctx.fillRect(5, 14, 4, 8);
  ctx.fillRect(23, 14, 4, 8);

  // Cockpit Solar
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 8, 2, 8);

  return canvas;
}

function createSunflowerOrbBulletSprite() {
  const { canvas, ctx } = createCanvas(12, 12);
  ctx.fillStyle = '#ff8800';
  ctx.beginPath();
  ctx.arc(6, 6, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffea00';
  ctx.beginPath();
  ctx.arc(6, 6, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(5, 4, 2, 2);
  return canvas;
}

function createSunflowerShardBulletSprite() {
  const { canvas, ctx } = createCanvas(6, 6);
  ctx.fillStyle = '#ffea00';
  ctx.fillRect(1, 1, 4, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 2);
  return canvas;
}

/* ==========================================================================
   4. GREEN THORN
   ========================================================================== */
function createGreenThornSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const hullDark = '#061a0b';
  const hullGreen = isOverdrive ? '#a7f3d0' : '#059669';
  const spineLight = isOverdrive ? '#ffea00' : '#10b981';
  const cockpit = '#d1fae5';

  // Fuselagem Agulha Central
  ctx.fillStyle = hullDark;
  ctx.fillRect(14, 0, 4, 32);
  ctx.fillRect(12, 8, 8, 22);

  // Ponta Perfurante Longa
  ctx.fillStyle = spineLight;
  ctx.fillRect(15, 0, 2, 10);

  // Espinhos e Asas Laterais em V
  ctx.fillStyle = hullGreen;
  ctx.fillRect(8, 12, 4, 14);
  ctx.fillRect(20, 12, 4, 14);
  ctx.fillRect(4, 18, 4, 12);
  ctx.fillRect(24, 18, 4, 12);
  ctx.fillRect(1, 24, 4, 6);
  ctx.fillRect(27, 24, 4, 6);

  // Detalhes dos Espinhos
  ctx.fillStyle = spineLight;
  ctx.fillRect(7, 10, 2, 8);
  ctx.fillRect(23, 10, 2, 8);
  ctx.fillRect(3, 16, 2, 8);
  ctx.fillRect(27, 16, 2, 8);

  // Cabine
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 10, 2, 6);

  return canvas;
}

function createGreenThornSpikeBulletSprite() {
  const { canvas, ctx } = createCanvas(6, 18);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(2, 0, 2, 18);
  ctx.fillStyle = '#6ee7b7';
  ctx.fillRect(1, 4, 4, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 4);
  return canvas;
}

function createGreenNeedleBulletSprite() {
  const { canvas, ctx } = createCanvas(4, 12);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(1, 0, 2, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, 2, 2, 3);
  return canvas;
}

/* ==========================================================================
   5. BLUE LOTUS
   ========================================================================== */
function createBlueLotusSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const hullDark = '#030e26';
  const hullSapphire = isOverdrive ? '#38bdf8' : '#0284c7';
  const crystalLight = isOverdrive ? '#ffffff' : '#38bdf8';
  const cockpit = '#e0f2fe';

  // Fuselagem Cristalina
  ctx.fillStyle = hullDark;
  ctx.fillRect(13, 4, 6, 28);
  ctx.fillRect(11, 10, 10, 20);

  // Asas em Cristais Angulares
  ctx.fillStyle = hullSapphire;
  ctx.fillRect(7, 12, 5, 14);
  ctx.fillRect(20, 12, 5, 14);
  ctx.fillRect(3, 18, 4, 12);
  ctx.fillRect(25, 18, 4, 12);

  // Facetas de Cristal Luminosas
  ctx.fillStyle = crystalLight;
  ctx.fillRect(14, 2, 4, 8);
  ctx.fillRect(8, 10, 2, 8);
  ctx.fillRect(22, 10, 2, 8);
  ctx.fillRect(4, 16, 2, 8);
  ctx.fillRect(26, 16, 2, 8);

  // Cockpit
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 8, 2, 8);

  return canvas;
}

function createBlueLotusCrystalBulletSprite() {
  const { canvas, ctx } = createCanvas(6, 16);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(2, 0, 2, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(1, 3, 4, 10);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, 2, 2, 6);
  return canvas;
}

/* ==========================================================================
   6. NIGHT ORCHID
   ========================================================================== */
function createNightOrchidSprite(isOverdrive = false) {
  const { canvas, ctx } = createCanvas(32, 36);
  const hullVoid = '#10041f';
  const petalViolet = isOverdrive ? '#f0abfc' : '#9333ea';
  const coreGlow = isOverdrive ? '#ffea00' : '#c084fc';
  const cockpit = '#fae8ff';

  // Fuselagem Central Espectral
  ctx.fillStyle = hullVoid;
  ctx.fillRect(13, 6, 6, 26);
  ctx.fillRect(11, 12, 10, 18);

  // Asas de Orquídea Noturna
  ctx.fillStyle = petalViolet;
  ctx.fillRect(5, 12, 6, 16);
  ctx.fillRect(21, 12, 6, 16);
  ctx.fillRect(2, 18, 4, 12);
  ctx.fillRect(26, 18, 4, 12);

  // Vórtice e Linhas Cósmicas
  ctx.fillStyle = coreGlow;
  ctx.fillRect(14, 2, 4, 8);
  ctx.fillRect(6, 10, 2, 10);
  ctx.fillRect(24, 10, 2, 10);
  ctx.fillRect(12, 14, 8, 10);

  // Cockpit
  ctx.fillStyle = cockpit;
  ctx.fillRect(15, 10, 2, 6);

  return canvas;
}

function createNightOrchidOrbBulletSprite() {
  const { canvas, ctx } = createCanvas(10, 10);
  ctx.fillStyle = '#7e22ce';
  ctx.beginPath();
  ctx.arc(5, 5, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.arc(5, 5, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(4, 4, 2, 2);
  return canvas;
}
