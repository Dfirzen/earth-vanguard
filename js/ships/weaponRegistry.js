import { Bullet } from '../bullet.js';

/**
 * Registro Central de Padrões de Disparo das Naves (WeaponRegistry)
 * 
 * Desacopla a classe Player das centenas de linhas de lógica de armas.
 * Cada nave possui uma assinatura de tiro única e balanceada para os níveis P1, P2, P3, P4 e Overdrive.
 * Velocidades e danos foram balanceados cirurgicamente para proporcionar combate tático e legibilidade visual.
 */

const weaponHandlers = new Map();

/**
 * 1. VANGUARD (Dispersão Progressiva em Leque, Equilibrada)
 * Velocidade base: -480 px/s
 */
function fireVanguard(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#00f0ff';
  const baseVy = -480 * mult;

  switch (power) {
    case 1:
      bullets.push(new Bullet({ x: player.x, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.9, isPlayer: true, color, width: 6, height: 16, spriteKey: 'bullet_player' }));
      break;

    case 2:
      bullets.push(new Bullet({ x: player.x - 7, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.8, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 7, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.8, isPlayer: true, color, spriteKey: 'bullet_player' }));
      break;

    case 3:
      bullets.push(new Bullet({ x: player.x, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.9, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 9, y: player.y - 10, vx: -50 * mult, vy: baseVy * 0.98, damage: 0.75, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 9, y: player.y - 10, vx: 50 * mult, vy: baseVy * 0.98, damage: 0.75, isPlayer: true, color, spriteKey: 'bullet_player' }));
      break;

    case 4:
      bullets.push(new Bullet({ x: player.x, y: player.y - 16, vx: 0, vy: baseVy, damage: 1.1, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 8, y: player.y - 12, vx: -40 * mult, vy: baseVy * 0.98, damage: 0.85, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 8, y: player.y - 12, vx: 40 * mult, vy: baseVy * 0.98, damage: 0.85, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 16, y: player.y - 6, vx: -95 * mult, vy: baseVy * 0.95, damage: 0.7, isPlayer: true, color, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 16, y: player.y - 6, vx: 95 * mult, vy: baseVy * 0.95, damage: 0.7, isPlayer: true, color, spriteKey: 'bullet_player' }));
      break;

    case 5:
    default:
      bullets.push(new Bullet({ x: player.x - 5, y: player.y - 16, vx: 0, vy: baseVy, damage: 1.4, isPlayer: true, color: '#ffffff', width: 8, height: 18, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 5, y: player.y - 16, vx: 0, vy: baseVy, damage: 1.4, isPlayer: true, color: '#ffffff', width: 8, height: 18, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 12, y: player.y - 10, vx: -55 * mult, vy: baseVy * 0.97, damage: 1.0, isPlayer: true, color: '#ffea00', spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 12, y: player.y - 10, vx: 55 * mult, vy: baseVy * 0.97, damage: 1.0, isPlayer: true, color: '#ffea00', spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 20, y: player.y - 4, vx: -110 * mult, vy: baseVy * 0.94, damage: 0.8, isPlayer: true, color: '#ff0077', spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x + 20, y: player.y - 4, vx: 110 * mult, vy: baseVy * 0.94, damage: 0.8, isPlayer: true, color: '#ff0077', spriteKey: 'bullet_player' }));
      break;
  }
}

/**
 * 2. CRIMSON FANGS (Alta Cadência, Alta Velocidade, Presas Escarlates Paralelas e Convergentes)
 * Velocidade base: -540 px/s
 */
function fireCrimsonFangs(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#ff0055';
  const baseVy = -540 * mult;
  const spriteKey = 'bullet_crimson_fang';

  switch (power) {
    case 1:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      break;

    case 2:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 11, y: player.y - 10, vx: 22 * mult, vy: baseVy * 1.02, damage: 0.35, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 11, y: player.y - 10, vx: -22 * mult, vy: baseVy * 1.02, damage: 0.35, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      break;

    case 3:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 16, vx: 0, vy: baseVy, damage: 0.5, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 16, vx: 0, vy: baseVy, damage: 0.5, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 9, y: player.y - 12, vx: -12 * mult, vy: baseVy, damage: 0.4, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 9, y: player.y - 12, vx: 12 * mult, vy: baseVy, damage: 0.4, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 15, y: player.y - 8, vx: 32 * mult, vy: baseVy * 1.02, damage: 0.35, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 15, y: player.y - 8, vx: -32 * mult, vy: baseVy * 1.02, damage: 0.35, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      break;

    case 4:
      bullets.push(new Bullet({ x: player.x - 3, y: player.y - 16, vx: 0, vy: baseVy, damage: 0.55, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 3, y: player.y - 16, vx: 0, vy: baseVy, damage: 0.55, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 8, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 8, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.45, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 15, y: player.y - 8, vx: 45 * mult, vy: baseVy * 1.03, damage: 0.4, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 15, y: player.y - 8, vx: -45 * mult, vy: baseVy * 1.03, damage: 0.4, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      break;

    case 5:
    default:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 18, vx: 0, vy: baseVy * 1.05, damage: 0.7, isPlayer: true, color: '#ffffff', width: 7, height: 18, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 18, vx: 0, vy: baseVy * 1.05, damage: 0.7, isPlayer: true, color: '#ffffff', width: 7, height: 18, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 9, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.55, isPlayer: true, color: '#ffea00', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 9, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.55, isPlayer: true, color: '#ffea00', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 14, y: player.y - 10, vx: -18 * mult, vy: baseVy, damage: 0.5, isPlayer: true, color: '#ff0055', width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 14, y: player.y - 10, vx: 18 * mult, vy: baseVy, damage: 0.5, isPlayer: true, color: '#ff0055', width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 20, y: player.y - 6, vx: 50 * mult, vy: baseVy * 1.04, damage: 0.45, isPlayer: true, color: '#ff0055', width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 20, y: player.y - 6, vx: -50 * mult, vy: baseVy * 1.04, damage: 0.45, isPlayer: true, color: '#ff0055', width: 5, height: 14, spriteKey }));
      break;
  }
}

/**
 * 3. CHERRY BLOSSOM (Controle Harmônico, Ondas Senoidais Suaves de Pétalas)
 * Velocidade base: -440 px/s
 */
function fireCherryBlossom(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#ff77aa';
  const baseVy = -440 * mult;
  const spriteKey = 'bullet_cherry_petal';

  switch (power) {
    case 1:
      bullets.push(new Bullet({
        x: player.x, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.95, isPlayer: true, color,
        spriteKey, wave: { freq: 10, amp: 28, phase: 0 }
      }));
      break;

    case 2:
      bullets.push(new Bullet({
        x: player.x - 4, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        spriteKey, wave: { freq: 11, amp: 38, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 4, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        spriteKey, wave: { freq: 11, amp: 38, phase: Math.PI }
      }));
      break;

    case 3:
      bullets.push(new Bullet({
        x: player.x, y: player.y - 16, vx: 0, vy: baseVy * 1.05, damage: 1.0, isPlayer: true, color: '#ffffff',
        spriteKey, width: 8, height: 14
      }));
      bullets.push(new Bullet({
        x: player.x - 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        spriteKey, wave: { freq: 11, amp: 55, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        spriteKey, wave: { freq: 11, amp: 55, phase: Math.PI }
      }));
      break;

    case 4:
      bullets.push(new Bullet({
        x: player.x - 5, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.9, isPlayer: true, color: '#ffffff',
        spriteKey, width: 8, height: 14
      }));
      bullets.push(new Bullet({
        x: player.x + 5, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.9, isPlayer: true, color: '#ffffff',
        spriteKey, width: 8, height: 14
      }));
      bullets.push(new Bullet({
        x: player.x - 10, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.7, isPlayer: true, color,
        spriteKey, wave: { freq: 12, amp: 45, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 10, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.7, isPlayer: true, color,
        spriteKey, wave: { freq: 12, amp: 45, phase: Math.PI }
      }));
      bullets.push(new Bullet({
        x: player.x - 16, y: player.y - 6, vx: 0, vy: baseVy * 0.96, damage: 0.6, isPlayer: true, color,
        spriteKey, wave: { freq: 9, amp: 70, phase: Math.PI / 2 }
      }));
      bullets.push(new Bullet({
        x: player.x + 16, y: player.y - 6, vx: 0, vy: baseVy * 0.96, damage: 0.6, isPlayer: true, color,
        spriteKey, wave: { freq: 9, amp: 70, phase: -Math.PI / 2 }
      }));
      break;

    case 5:
    default:
      // Overdrive: Tempestade de Pétalas
      bullets.push(new Bullet({
        x: player.x - 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.2, isPlayer: true, color: '#ffea00',
        spriteKey, width: 9, height: 16
      }));
      bullets.push(new Bullet({
        x: player.x + 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.2, isPlayer: true, color: '#ffea00',
        spriteKey, width: 9, height: 16
      }));
      bullets.push(new Bullet({
        x: player.x - 8, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.85, isPlayer: true, color: '#ff77aa',
        spriteKey, wave: { freq: 13, amp: 48, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 8, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.85, isPlayer: true, color: '#ff77aa',
        spriteKey, wave: { freq: 13, amp: 48, phase: Math.PI }
      }));
      bullets.push(new Bullet({
        x: player.x - 14, y: player.y - 8, vx: 0, vy: baseVy * 0.98, damage: 0.7, isPlayer: true, color: '#ff77aa',
        spriteKey, wave: { freq: 10, amp: 75, phase: Math.PI / 3 }
      }));
      bullets.push(new Bullet({
        x: player.x + 14, y: player.y - 8, vx: 0, vy: baseVy * 0.98, damage: 0.7, isPlayer: true, color: '#ff77aa',
        spriteKey, wave: { freq: 10, amp: 75, phase: -Math.PI / 3 }
      }));
      break;
  }
}

/**
 * 4. SUNFLOWER (Controle de Área, Esfera Solar que Explode a Meia Distância em Fragmentos Radiais)
 * Velocidade base: -400 px/s | Velocidade fragmentos: 300 px/s | Distância detonação: ~120px
 */
function createSunflowerExplodingOrb({ x, y, vy, damage, shardCount = 4, shardDamage = 0.35, explodeDistance = 120 }) {
  return new Bullet({
    x,
    y,
    vx: 0,
    vy,
    damage,
    width: 12,
    height: 12,
    isPlayer: true,
    color: '#ffea00',
    spriteKey: 'bullet_sunflower_orb',
    onUpdate: (b, dt, allBullets, particleSystem) => {
      // Detona ao percorrer a distância de detonação ou após 0.28s
      if (b.y <= b.startY - explodeDistance || b.lifetime >= 0.28) {
        b.active = false;
        if (particleSystem) {
          particleSystem.spawnHitSparks(b.x, b.y, '#ffea00', 6);
          particleSystem.spawnPulseRing(b.x, b.y, 60, '#ff8800');
        }
        if (allBullets) {
          const angleStep = Math.PI / (shardCount + 1);
          for (let i = 1; i <= shardCount; i++) {
            const angle = -Math.PI + i * angleStep; // Dispersão em leque superior
            const speed = 300;
            allBullets.push(new Bullet({
              x: b.x,
              y: b.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              damage: shardDamage * (b.primaryDamageMultiplier ?? 1),
              width: 6,
              height: 6,
              isPlayer: true,
              color: '#ffea00',
              spriteKey: 'bullet_sunflower_shard'
            }));
          }
        }
      }
    }
  });
}

function fireSunflower(player, bullets, mult, power, isOverdrive) {
  const baseVy = -400 * mult;

  switch (power) {
    case 1:
      bullets.push(createSunflowerExplodingOrb({
        x: player.x, y: player.y - 14, vy: baseVy, damage: 0.9, shardCount: 3, shardDamage: 0.35, explodeDistance: 115
      }));
      break;

    case 2:
      bullets.push(createSunflowerExplodingOrb({
        x: player.x, y: player.y - 14, vy: baseVy, damage: 1.1, shardCount: 4, shardDamage: 0.4, explodeDistance: 120
      }));
      break;

    case 3:
      bullets.push(createSunflowerExplodingOrb({
        x: player.x, y: player.y - 16, vy: baseVy, damage: 1.3, shardCount: 5, shardDamage: 0.45, explodeDistance: 120
      }));
      bullets.push(new Bullet({ x: player.x - 10, y: player.y - 10, vx: -15 * mult, vy: baseVy * 1.1, damage: 0.5, isPlayer: true, color: '#ffea00', width: 5, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      bullets.push(new Bullet({ x: player.x + 10, y: player.y - 10, vx: 15 * mult, vy: baseVy * 1.1, damage: 0.5, isPlayer: true, color: '#ffea00', width: 5, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      break;

    case 4:
      bullets.push(createSunflowerExplodingOrb({
        x: player.x - 7, y: player.y - 16, vy: baseVy, damage: 1.1, shardCount: 4, shardDamage: 0.4, explodeDistance: 120
      }));
      bullets.push(createSunflowerExplodingOrb({
        x: player.x + 7, y: player.y - 16, vy: baseVy, damage: 1.1, shardCount: 4, shardDamage: 0.4, explodeDistance: 120
      }));
      bullets.push(new Bullet({ x: player.x - 14, y: player.y - 8, vx: -30 * mult, vy: baseVy * 1.1, damage: 0.55, isPlayer: true, color: '#ff8800', width: 5, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      bullets.push(new Bullet({ x: player.x + 14, y: player.y - 8, vx: 30 * mult, vy: baseVy * 1.1, damage: 0.55, isPlayer: true, color: '#ff8800', width: 5, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      break;

    case 5:
    default:
      // Overdrive: Supernova
      bullets.push(createSunflowerExplodingOrb({
        x: player.x - 8, y: player.y - 18, vy: baseVy * 1.05, damage: 1.6, shardCount: 6, shardDamage: 0.5, explodeDistance: 115
      }));
      bullets.push(createSunflowerExplodingOrb({
        x: player.x + 8, y: player.y - 18, vy: baseVy * 1.05, damage: 1.6, shardCount: 6, shardDamage: 0.5, explodeDistance: 115
      }));
      bullets.push(new Bullet({ x: player.x, y: player.y - 20, vx: 0, vy: baseVy * 1.2, damage: 1.2, isPlayer: true, color: '#ffffff', width: 8, height: 20, spriteKey: 'bullet_player' }));
      bullets.push(new Bullet({ x: player.x - 18, y: player.y - 6, vx: -45 * mult, vy: baseVy * 1.1, damage: 0.6, isPlayer: true, color: '#ffea00', width: 6, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      bullets.push(new Bullet({ x: player.x + 18, y: player.y - 6, vx: 45 * mult, vy: baseVy * 1.1, damage: 0.6, isPlayer: true, color: '#ffea00', width: 6, height: 12, spriteKey: 'bullet_sunflower_shard' }));
      break;
  }
}

/**
 * 5. GREEN THORN (Precisão Bio-cinética, Arpão Reto Perfurante + Espinhos Secundários)
 * Velocidade base: -510 px/s
 */
function fireGreenThorn(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#10b981';
  const baseVy = -510 * mult;
  const spikeSprite = 'bullet_green_thorn_spike';
  const needleSprite = 'bullet_green_needle';

  switch (power) {
    case 1:
      bullets.push(new Bullet({ x: player.x, y: player.y - 16, vx: 0, vy: baseVy, damage: 1.1, isPlayer: true, color, width: 6, height: 18, spriteKey: spikeSprite }));
      break;

    case 2:
      bullets.push(new Bullet({ x: player.x, y: player.y - 16, vx: 0, vy: baseVy, damage: 1.1, isPlayer: true, color, width: 6, height: 18, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x - 8, y: player.y - 10, vx: -20 * mult, vy: baseVy * 1.04, damage: 0.5, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 8, y: player.y - 10, vx: 20 * mult, vy: baseVy * 1.04, damage: 0.5, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      break;

    case 3:
      bullets.push(new Bullet({ x: player.x, y: player.y - 18, vx: 0, vy: baseVy * 1.05, damage: 1.3, isPlayer: true, color: '#ffffff', width: 7, height: 20, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x - 6, y: player.y - 12, vx: -18 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 6, y: player.y - 12, vx: 18 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x - 12, y: player.y - 8, vx: -48 * mult, vy: baseVy * 0.98, damage: 0.45, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 12, y: player.y - 8, vx: 48 * mult, vy: baseVy * 0.98, damage: 0.45, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      break;

    case 4:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 18, vx: 0, vy: baseVy * 1.04, damage: 1.1, isPlayer: true, color, width: 6, height: 18, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 18, vx: 0, vy: baseVy * 1.04, damage: 1.1, isPlayer: true, color, width: 6, height: 18, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x - 9, y: player.y - 12, vx: -25 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 9, y: player.y - 12, vx: 25 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x - 15, y: player.y - 6, vx: -65 * mult, vy: baseVy * 0.96, damage: 0.5, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 15, y: player.y - 6, vx: 65 * mult, vy: baseVy * 0.96, damage: 0.5, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      break;

    case 5:
    default:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 20, vx: 0, vy: baseVy * 1.1, damage: 1.5, isPlayer: true, color: '#ffffff', width: 7, height: 22, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 20, vx: 0, vy: baseVy * 1.1, damage: 1.5, isPlayer: true, color: '#ffffff', width: 7, height: 22, spriteKey: spikeSprite }));
      bullets.push(new Bullet({ x: player.x - 9, y: player.y - 14, vx: -22 * mult, vy: baseVy * 1.05, damage: 0.65, isPlayer: true, color: '#ffea00', width: 5, height: 14, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 9, y: player.y - 14, vx: 22 * mult, vy: baseVy * 1.05, damage: 0.65, isPlayer: true, color: '#ffea00', width: 5, height: 14, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x - 14, y: player.y - 10, vx: -50 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 14, y: player.y - 10, vx: 50 * mult, vy: baseVy * 1.02, damage: 0.55, isPlayer: true, color: '#34d399', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x - 19, y: player.y - 6, vx: -88 * mult, vy: baseVy * 0.96, damage: 0.45, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      bullets.push(new Bullet({ x: player.x + 19, y: player.y - 6, vx: 88 * mult, vy: baseVy * 0.96, damage: 0.45, isPlayer: true, color: '#10b981', width: 4, height: 12, spriteKey: needleSprite }));
      break;
  }
}

/**
 * 6. BLUE LOTUS (Foco Cirúrgico Concentrado, Cristais de Safira em Feixe Estreito)
 * Velocidade base: -490 px/s
 */
function fireBlueLotus(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#38bdf8';
  const baseVy = -490 * mult;
  const spriteKey = 'bullet_blue_lotus_crystal';

  switch (power) {
    case 1:
      bullets.push(new Bullet({ x: player.x, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.95, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      break;

    case 2:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      break;

    case 3:
      bullets.push(new Bullet({ x: player.x - 3, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.85, isPlayer: true, color: '#ffffff', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 3, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.85, isPlayer: true, color: '#ffffff', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 10, y: player.y - 10, vx: 25 * mult, vy: baseVy, damage: 0.6, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 10, y: player.y - 10, vx: -25 * mult, vy: baseVy, damage: 0.6, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      break;

    case 4:
      bullets.push(new Bullet({ x: player.x - 3, y: player.y - 16, vx: 0, vy: baseVy * 1.05, damage: 0.8, isPlayer: true, color: '#ffffff', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 3, y: player.y - 16, vx: 0, vy: baseVy * 1.05, damage: 0.8, isPlayer: true, color: '#ffffff', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 7, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.7, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 7, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.7, isPlayer: true, color, width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 12, y: player.y - 8, vx: 32 * mult, vy: baseVy * 1.02, damage: 0.6, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 12, y: player.y - 8, vx: -32 * mult, vy: baseVy * 1.02, damage: 0.6, isPlayer: true, color, width: 5, height: 14, spriteKey }));
      break;

    case 5:
    default:
      bullets.push(new Bullet({ x: player.x - 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.1, isPlayer: true, color: '#ffffff', width: 7, height: 18, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.1, isPlayer: true, color: '#ffffff', width: 7, height: 18, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 8, y: player.y - 14, vx: 0, vy: baseVy * 1.02, damage: 0.9, isPlayer: true, color: '#ffea00', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 8, y: player.y - 14, vx: 0, vy: baseVy * 1.02, damage: 0.9, isPlayer: true, color: '#ffea00', width: 6, height: 16, spriteKey }));
      bullets.push(new Bullet({ x: player.x - 13, y: player.y - 10, vx: 36 * mult, vy: baseVy * 1.04, damage: 0.75, isPlayer: true, color: '#38bdf8', width: 5, height: 14, spriteKey }));
      bullets.push(new Bullet({ x: player.x + 13, y: player.y - 10, vx: -36 * mult, vy: baseVy * 1.04, damage: 0.75, isPlayer: true, color: '#38bdf8', width: 5, height: 14, spriteKey }));
      break;
  }
}

/**
 * 7. NIGHT ORCHID (Controle Espectral, Orbes de Antimatéria em Espiral Gravitacional)
 * Velocidade base: -450 px/s
 */
function fireNightOrchid(player, bullets, mult, power, isOverdrive) {
  const color = isOverdrive ? '#ffea00' : '#c084fc';
  const baseVy = -450 * mult;
  const orbSprite = 'bullet_night_orchid_orb';

  switch (power) {
    case 1:
      bullets.push(new Bullet({
        x: player.x, y: player.y - 14, vx: 0, vy: baseVy, damage: 0.95, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 8, amp: 22, phase: 0 }
      }));
      break;

    case 2:
      bullets.push(new Bullet({
        x: player.x - 6, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 10, amp: 30, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 6, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.75, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 10, amp: 30, phase: Math.PI }
      }));
      break;

    case 3:
      bullets.push(new Bullet({
        x: player.x, y: player.y - 16, vx: 0, vy: baseVy * 1.05, damage: 1.0, isPlayer: true, color: '#ffffff',
        width: 6, height: 16, spriteKey: 'bullet_player'
      }));
      bullets.push(new Bullet({
        x: player.x - 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.65, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 10, amp: 38, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.65, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 10, amp: 38, phase: Math.PI }
      }));
      break;

    case 4:
      bullets.push(new Bullet({
        x: player.x - 4, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.85, isPlayer: true, color: '#ffffff',
        width: 6, height: 16, spriteKey: 'bullet_player'
      }));
      bullets.push(new Bullet({
        x: player.x + 4, y: player.y - 16, vx: 0, vy: baseVy * 1.04, damage: 0.85, isPlayer: true, color: '#ffffff',
        width: 6, height: 16, spriteKey: 'bullet_player'
      }));
      bullets.push(new Bullet({
        x: player.x - 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.65, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 11, amp: 34, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 8, y: player.y - 10, vx: 0, vy: baseVy, damage: 0.65, isPlayer: true, color,
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 11, amp: 34, phase: Math.PI }
      }));
      bullets.push(new Bullet({
        x: player.x - 15, y: player.y - 6, vx: -25 * mult, vy: baseVy * 0.98, damage: 0.5, isPlayer: true, color: '#9333ea',
        width: 8, height: 8, spriteKey: orbSprite
      }));
      bullets.push(new Bullet({
        x: player.x + 15, y: player.y - 6, vx: 25 * mult, vy: baseVy * 0.98, damage: 0.5, isPlayer: true, color: '#9333ea',
        width: 8, height: 8, spriteKey: orbSprite
      }));
      break;

    case 5:
    default:
      // Overdrive: Eclipse de Orquídea
      bullets.push(new Bullet({
        x: player.x - 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.2, isPlayer: true, color: '#ffffff',
        width: 7, height: 18, spriteKey: 'bullet_player'
      }));
      bullets.push(new Bullet({
        x: player.x + 4, y: player.y - 18, vx: 0, vy: baseVy * 1.08, damage: 1.2, isPlayer: true, color: '#ffffff',
        width: 7, height: 18, spriteKey: 'bullet_player'
      }));
      bullets.push(new Bullet({
        x: player.x - 8, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.8, isPlayer: true, color: '#ffea00',
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 12, amp: 38, phase: 0 }
      }));
      bullets.push(new Bullet({
        x: player.x + 8, y: player.y - 12, vx: 0, vy: baseVy, damage: 0.8, isPlayer: true, color: '#ffea00',
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 12, amp: 38, phase: Math.PI }
      }));
      bullets.push(new Bullet({
        x: player.x - 14, y: player.y - 8, vx: 0, vy: baseVy * 0.98, damage: 0.65, isPlayer: true, color: '#c084fc',
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 9, amp: 65, phase: Math.PI / 2 }
      }));
      bullets.push(new Bullet({
        x: player.x + 14, y: player.y - 8, vx: 0, vy: baseVy * 0.98, damage: 0.65, isPlayer: true, color: '#c084fc',
        width: 10, height: 10, spriteKey: orbSprite, wave: { freq: 9, amp: 65, phase: -Math.PI / 2 }
      }));
      break;
  }
}

// Inicializa o mapa de handlers
weaponHandlers.set('vanguard_blue', fireVanguard);
weaponHandlers.set('crimson_fangs', fireCrimsonFangs);
weaponHandlers.set('cherry_blossom', fireCherryBlossom);
weaponHandlers.set('sunflower', fireSunflower);
weaponHandlers.set('green_thorn', fireGreenThorn);
weaponHandlers.set('blue_lotus', fireBlueLotus);
weaponHandlers.set('night_orchid', fireNightOrchid);

/**
 * Retorna o handler de disparo de uma nave
 */
export function getShipWeaponHandler(shipId) {
  return weaponHandlers.get(shipId) || fireVanguard;
}
