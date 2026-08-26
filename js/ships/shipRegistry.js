/**
 * Catálogo e Registro Central de Naves Jogáveis (ShipRegistry)
 * 
 * Fonte única de verdade para as naves do jogo Earth Vanguard.
 * Contém dados, atributos reais de gameplay (Ataque, Velocidade, Cadência, Especial),
 * chaves de sprites e estrutura preparada para economia futura.
 */

export const SHIPS = [
  {
    id: 'vanguard_blue',
    name: 'VANGUARD',
    displayName: 'Vanguard Blue',
    title: 'Vanguarda Estelar',
    color: '#00f0ff',
    thrusterColor: '#00f0ff',
    icon: '🚀',
    available: true,
    stats: {
      attack: 4,
      speed: 4,
      fireRate: 4,
      special: 3
    },
    speed: 18, // Lerp speed
    baseShootInterval: 0.16,
    spriteKey: 'player',
    overdriveSpriteKey: 'player_overdrive',
    bulletSpriteKey: 'bullet_player',
    description: 'Caça de interceptação balanceado equipado com canhões de plasma ciano e dispersão em leque.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'crimson_fangs',
    name: 'CRIMSON FANGS',
    displayName: 'Crimson Fangs',
    title: 'Interceptor Predador',
    color: '#ff0055',
    thrusterColor: '#ff2a2a',
    icon: '⚔️',
    available: true,
    stats: {
      attack: 3,
      speed: 5,
      fireRate: 6,
      special: 3
    },
    speed: 22,
    baseShootInterval: 0.11,
    spriteKey: 'ship_crimson_fangs',
    overdriveSpriteKey: 'ship_crimson_fangs_overdrive',
    bulletSpriteKey: 'bullet_crimson_fang',
    description: 'Caça de assalto hiperveloz. Elevadíssima cadência e agressividade com rajadas de presas escarlates.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'cherry_blossom',
    name: 'CHERRY BLOSSOM',
    displayName: 'Cherry Blossom',
    title: 'Guardiã de Pétalas',
    color: '#ff77aa',
    thrusterColor: '#ff99bb',
    icon: '🌸',
    available: true,
    stats: {
      attack: 4,
      speed: 4,
      fireRate: 4,
      special: 4
    },
    speed: 17,
    baseShootInterval: 0.15,
    spriteKey: 'ship_cherry_blossom',
    overdriveSpriteKey: 'ship_cherry_blossom_overdrive',
    bulletSpriteKey: 'bullet_cherry_petal',
    description: 'Nave de combate tático. Dispara pétalas de plasma que flutuam em padrões oscilantes harmônicos.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'sunflower',
    name: 'SUNFLOWER',
    displayName: 'Sunflower',
    title: 'Destruidor Solar',
    color: '#ffcc00',
    thrusterColor: '#ff8800',
    icon: '🌻',
    available: true,
    stats: {
      attack: 5,
      speed: 3,
      fireRate: 3,
      special: 5
    },
    speed: 15,
    baseShootInterval: 0.22,
    spriteKey: 'ship_sunflower',
    overdriveSpriteKey: 'ship_sunflower_overdrive',
    bulletSpriteKey: 'bullet_sunflower_orb',
    description: 'Canhoneiro de energia solar. Lança esferas densas que explodem a meia distância em fragmentos radiais.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'green_thorn',
    name: 'GREEN THORN',
    displayName: 'Green Thorn',
    title: 'Atirador Bio-cinético',
    color: '#00ff66',
    thrusterColor: '#00ff88',
    icon: '🌿',
    available: true,
    stats: {
      attack: 5,
      speed: 4,
      fireRate: 3,
      special: 3
    },
    speed: 17,
    baseShootInterval: 0.17,
    spriteKey: 'ship_green_thorn',
    overdriveSpriteKey: 'ship_green_thorn_overdrive',
    bulletSpriteKey: 'bullet_green_thorn_spike',
    description: 'Armamento bio-cinético de alta penetração. Combina arpão reto central com saraivadas de espinhos.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'blue_lotus',
    name: 'BLUE LOTUS',
    displayName: 'Blue Lotus',
    title: 'Caça Harmônico Safira',
    color: '#0088ff',
    thrusterColor: '#00bfff',
    icon: '🪷',
    available: true,
    stats: {
      attack: 5,
      speed: 4,
      fireRate: 4,
      special: 4
    },
    speed: 18,
    baseShootInterval: 0.14,
    spriteKey: 'ship_blue_lotus',
    overdriveSpriteKey: 'ship_blue_lotus_overdrive',
    bulletSpriteKey: 'bullet_blue_lotus_crystal',
    description: 'Caça de pulso cristalino. Dispara feixes concentrados de plasma safira com cadência e foco cirúrgico.',
    unlock: { type: 'free', cost: 0 }
  },
  {
    id: 'night_orchid',
    name: 'NIGHT ORCHID',
    displayName: 'Night Orchid',
    title: 'Cruzador Espectral',
    color: '#aa00ff',
    thrusterColor: '#cc00ff',
    icon: '🌌',
    available: true,
    stats: {
      attack: 5,
      speed: 4,
      fireRate: 4,
      special: 5
    },
    speed: 18,
    baseShootInterval: 0.15,
    spriteKey: 'ship_night_orchid',
    overdriveSpriteKey: 'ship_night_orchid_overdrive',
    bulletSpriteKey: 'bullet_night_orchid_orb',
    description: 'Caça furtivo com tecnologia de antimatéria. Dispara orbes gravitacionais violetas em espiral.',
    unlock: { type: 'free', cost: 0 }
  }
];

export const AVAILABLE_SHIPS = SHIPS.filter(s => s.available);

export function getAllShips() {
  return SHIPS;
}

export function getAvailableShips() {
  return SHIPS.filter(s => s.available);
}

export function getDefaultShip() {
  return SHIPS.find(s => s.available) || SHIPS[0];
}

export function getShipById(shipId) {
  return SHIPS.find(s => s.id === shipId) || getDefaultShip();
}


