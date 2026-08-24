import { Bullet } from '../bullet.js';

/**
 * Padrões de Ataque dos Chefes do Mundo 1 (Terra)
 * 
 * Cada função preserva exatamente os mesmos cálculos trigonométricos, velocidades,
 * cadências, contagens de projéteis e fases dos 10 chefes de Earth Vanguard.
 */

export const WORLD_1_BOSS_ATTACKS = {
  // --- 1. IRON WOLF (Fase 1) ---
  iron_wolf: (boss, player, bullets, particleSystem) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Disparo Circular Radial (10 tiros em anel)
      const count = 10;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (boss.time * 0.5);
        const speed = 150;
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      particleSystem.spawnHitSparks(boss.x, boss.y + 16, '#ff0055', 6);
      boss.currentPattern = 1;
      boss.attackTimer = 1.8;
    } else if (boss.currentPattern === 1) {
      // Padrão 2: Rajada de Canhões Gêmeos (2 tiros concentrados)
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      const speed = 210;
      bullets.push(new Bullet({
        x: boss.x - 18,
        y: boss.y + 24,
        vx: Math.cos(targetAngle) * speed,
        vy: Math.sin(targetAngle) * speed,
        width: 8,
        height: 10,
        damage: 1,
        isPlayer: false,
        type: 'boss_heavy'
      }));
      bullets.push(new Bullet({
        x: boss.x + 18,
        y: boss.y + 24,
        vx: Math.cos(targetAngle) * speed,
        vy: Math.sin(targetAngle) * speed,
        width: 8,
        height: 10,
        damage: 1,
        isPlayer: false,
        type: 'boss_heavy'
      }));
      boss.currentPattern = 2;
      boss.attackTimer = 1.4;
    } else {
      // Padrão 3: Varredura em leque (5 projéteis angulados)
      const baseAngle = Math.PI / 2;
      for (let offset of [-0.45, -0.22, 0, 0.22, 0.45]) {
        const angle = baseAngle + offset;
        const speed = 175;
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.7;
    }
  },

  // --- 2. SPARROW GUARDIAN (Fase 2) ---
  sparrow_guardian: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Leque de Penas de Plasma (7 dardos em V)
      for (let offset of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
        const angle = Math.PI / 2 + offset;
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 18,
          vx: Math.cos(angle) * 185,
          vy: Math.sin(angle) * 185,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.5;
    } else {
      // Padrão 2: Rajada Rápida de Canhões de Asa (4 tiros rápidos alternados)
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let i = -1; i <= 1; i += 2) {
        bullets.push(new Bullet({
          x: boss.x + i * 22,
          y: boss.y + 20,
          vx: Math.cos(targetAngle + i * 0.12) * 210,
          vy: Math.sin(targetAngle + i * 0.12) * 210,
          width: 7,
          height: 10,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.3;
    }
  },

  // --- 3. MOUNTAIN FANG (Fase 3) ---
  mountain_fang: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Esferas Pesadas de Rocha/Magma duplas
      for (let i of [-18, 18]) {
        bullets.push(new Bullet({
          x: boss.x + i,
          y: boss.y + 24,
          vx: 0,
          vy: 160,
          width: 14,
          height: 14,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.6;
    } else {
      // Padrão 2: Disparo Triplo Direcionado ao Jogador
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let offset of [-0.25, 0, 0.25]) {
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 22,
          vx: Math.cos(targetAngle + offset) * 190,
          vy: Math.sin(targetAngle + offset) * 190,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.5;
    }
  },

  // --- 4. AQUA VIPER (Fase 4) ---
  aqua_viper: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Leque de Ondas Aquáticas (8 projéteis em arco sinuoso)
      const count = 8;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI / 6) + (i / (count - 1)) * (Math.PI * 2 / 3);
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(angle) * 170,
          vy: Math.sin(angle) * 170,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.5;
    } else {
      // Padrão 2: Tiros Diagonais Cruzados de Veneno
      for (let i of [-1, 1]) {
        const angle = Math.PI / 2 + i * 0.45;
        bullets.push(new Bullet({
          x: boss.x + i * 16,
          y: boss.y + 22,
          vx: Math.cos(angle) * 200,
          vy: Math.sin(angle) * 200,
          width: 8,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.2;
    }
  },

  // --- 5. URBAN REAPER (Fase 5) ---
  urban_reaper: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Varredura Urbana com Disparos Cruzados Diagonais
      for (let offset of [-0.5, -0.2, 0.2, 0.5]) {
        const angle = Math.PI / 2 + offset;
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(angle) * 195,
          vy: Math.sin(angle) * 195,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.3;
    } else {
      // Padrão 2: Salva de Pulsos Táticos Focados
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let i = -14; i <= 14; i += 28) {
        bullets.push(new Bullet({
          x: boss.x + i,
          y: boss.y + 24,
          vx: Math.cos(targetAngle) * 220,
          vy: Math.sin(targetAngle) * 220,
          width: 8,
          height: 10,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.4;
    }
  },

  // --- 6. RAVEN STRIKER (Fase 6) ---
  raven_striker: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Espiral Predatória de Penas Negras (10 projéteis giratórios)
      const count = 10;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (boss.time * 1.2);
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 18,
          vx: Math.cos(angle) * 165,
          vy: Math.sin(angle) * 165,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.6;
    } else {
      // Padrão 2: Salva Dupla Agressiva em V
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let offset of [-0.3, 0.3]) {
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(targetAngle + offset) * 210,
          vy: Math.sin(targetAngle + offset) * 210,
          width: 8,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.3;
    }
  },

  // --- 7. WAR HAMMER (Fase 7) ---
  war_hammer: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Bateria Quádrupla de Canhões Pesados
      for (let i of [-30, -10, 10, 30]) {
        bullets.push(new Bullet({
          x: boss.x + i,
          y: boss.y + 26,
          vx: 0,
          vy: 180,
          width: 10,
          height: 14,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.5;
    } else if (boss.currentPattern === 1) {
      // Padrão 2: Morteiro Pesado Central com Dispersão Flak
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let offset of [-0.35, -0.15, 0.15, 0.35]) {
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 28,
          vx: Math.cos(targetAngle + offset) * 190,
          vy: Math.sin(targetAngle + offset) * 190,
          width: 9,
          height: 9,
          damage: 1,
          isPlayer: false,
          type: 'enemy_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.4;
    }
  },

  // --- 8. XENO HUNTER (Fase 8) ---
  xeno_hunter: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Disparo em Arco Cristalino Biomecânico
      for (let offset of [-0.6, -0.3, 0, 0.3, 0.6]) {
        const angle = Math.PI / 2 + offset + Math.sin(boss.time * 3) * 0.15;
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 20,
          vx: Math.cos(angle) * 185,
          vy: Math.sin(angle) * 185,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'enemy_orb'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.3;
    } else {
      // Padrão 2: Agulhas de Energia Teleguiadas
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let i of [-18, 18]) {
        bullets.push(new Bullet({
          x: boss.x + i,
          y: boss.y + 22,
          vx: Math.cos(targetAngle) * 215,
          vy: Math.sin(targetAngle) * 215,
          width: 7,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.2;
    }
  },

  // --- 9. DREAD TALON (Fase 9) ---
  dread_talon: (boss, player, bullets) => {
    if (boss.currentPattern === 0) {
      // Padrão 1: Garras de Vórtice de Energia Quântica (Anel de 12 esferas)
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (boss.time * 0.8);
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 22,
          vx: Math.cos(angle) * 160,
          vy: Math.sin(angle) * 160,
          width: 8,
          height: 8,
          damage: 1,
          isPlayer: false,
          type: 'boss_radial'
        }));
      }
      boss.currentPattern = 1;
      boss.attackTimer = 1.5;
    } else {
      // Padrão 2: Lança de Plasma Tripla Direcionada
      const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;
      for (let offset of [-0.25, 0, 0.25]) {
        bullets.push(new Bullet({
          x: boss.x,
          y: boss.y + 26,
          vx: Math.cos(targetAngle + offset) * 210,
          vy: Math.sin(targetAngle + offset) * 210,
          width: 9,
          height: 12,
          damage: 1,
          isPlayer: false,
          type: 'boss_heavy'
        }));
      }
      boss.currentPattern = 0;
      boss.attackTimer = 1.3;
    }
  },

  // --- 10. TERRA BREAKER (Fase 10 - Boss Final do Mundo 1) ---
  terra_breaker: (boss, player, bullets) => {
    const targetAngle = player ? Math.atan2(player.y - boss.y, player.x - boss.x) : Math.PI / 2;

    if (boss.currentPhase === 1) {
      // FASE 1 (100% - 60% HP): Ataques frontais, canhões gêmeos pesados e leques controlados
      if (boss.currentPattern === 0) {
        // Canhões Orbitais Pesados Gêmeos
        for (let i of [-24, 24]) {
          bullets.push(new Bullet({
            x: boss.x + i,
            y: boss.y + 32,
            vx: Math.cos(targetAngle) * 200,
            vy: Math.sin(targetAngle) * 200,
            width: 12,
            height: 14,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        boss.currentPattern = 1;
        boss.attackTimer = 1.4;
      } else {
        // Varredura em leque de 7 projéteis
        for (let offset of [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
          const angle = Math.PI / 2 + offset;
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 34,
            vx: Math.cos(angle) * 175,
            vy: Math.sin(angle) * 175,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'enemy_orb'
          }));
        }
        boss.currentPattern = 0;
        boss.attackTimer = 1.5;
      }
    } else if (boss.currentPhase === 2) {
      // FASE 2 (60% - 25% HP): Padrões alternados, anéis radiais e rajadas duplas laterais
      if (boss.currentPattern === 0) {
        // Anel de 12 projéteis em expansão
        const count = 12;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (boss.time * 0.9);
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 30,
            vx: Math.cos(angle) * 165,
            vy: Math.sin(angle) * 165,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'boss_radial'
          }));
        }
        boss.currentPattern = 1;
        boss.attackTimer = 1.4;
      } else if (boss.currentPattern === 1) {
        // Rajada quádrupla frontal concentrada
        for (let i of [-32, -12, 12, 32]) {
          bullets.push(new Bullet({
            x: boss.x + i,
            y: boss.y + 34,
            vx: 0,
            vy: 200,
            width: 9,
            height: 12,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        boss.currentPattern = 2;
        boss.attackTimer = 1.2;
      } else {
        // Disparo duplo direcionado com abertura para esquiva
        for (let offset of [-0.3, 0.3]) {
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 32,
            vx: Math.cos(targetAngle + offset) * 210,
            vy: Math.sin(targetAngle + offset) * 210,
            width: 10,
            height: 12,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        boss.currentPattern = 0;
        boss.attackTimer = 1.3;
      }
    } else {
      // FASE 3 (<25% HP - CORE OVERDRIVE): Padrões dinâmicos em espiral, alta agressão com janelas de reação
      if (boss.currentPattern === 0) {
        // Espiral Quântica em Flor (14 projéteis rotativos)
        const count = 14;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + (boss.time * 1.5);
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 30,
            vx: Math.cos(angle) * 175,
            vy: Math.sin(angle) * 175,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'boss_radial'
          }));
        }
        boss.currentPattern = 1;
        boss.attackTimer = 1.2;
      } else if (boss.currentPattern === 1) {
        // Salva concentrada do Núcleo em Overdrive (Três disparos pesados)
        for (let offset of [-0.2, 0, 0.2]) {
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 34,
            vx: Math.cos(targetAngle + offset) * 220,
            vy: Math.sin(targetAngle + offset) * 220,
            width: 12,
            height: 14,
            damage: 1,
            isPlayer: false,
            type: 'boss_heavy'
          }));
        }
        boss.currentPattern = 2;
        boss.attackTimer = 1.1;
      } else {
        // Varredura Total das Asas
        for (let offset of [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7]) {
          const angle = Math.PI / 2 + offset;
          bullets.push(new Bullet({
            x: boss.x,
            y: boss.y + 32,
            vx: Math.cos(angle) * 190,
            vy: Math.sin(angle) * 190,
            width: 8,
            height: 8,
            damage: 1,
            isPlayer: false,
            type: 'enemy_orb'
          }));
        }
        boss.currentPattern = 0;
        boss.attackTimer = 1.2;
      }
    }
  }
};
