import { WORLD_1_BOSS_ATTACKS } from './world1Attacks.js';

/**
 * Registro Global de Estratégias de Ataque dos Chefes (AttackRegistry)
 * 
 * Desacopla a classe Boss das centenas de linhas de disparo específicas de cada chefe.
 * Permite registrar ataques do Mundo 1, Mundo 2, Mundo 3 etc. sem inflar o arquivo boss.js.
 */

const attackRegistry = new Map();

// Registra os ataques iniciais do Mundo 1
export function initDefaultAttackRegistry() {
  for (const [key, handler] of Object.entries(WORLD_1_BOSS_ATTACKS)) {
    attackRegistry.set(key, handler);
  }
}

// Inicializa o registro padrão
initDefaultAttackRegistry();

/**
 * Retorna a função de ataque de um chefe pelo seu identificador (key).
 * @param {string} key Identificador do chefe (ex: 'iron_wolf', 'sparrow_guardian')
 * @returns {Function|null}
 */
export function getBossAttackHandler(key) {
  return attackRegistry.get(key) || attackRegistry.get('iron_wolf') || null;
}

/**
 * Registra ou substitui um padrão de ataque para um chefe.
 * @param {string} key Identificador do chefe
 * @param {Function} handler Função com assinatura (boss, player, bullets, particleSystem, dt)
 */
export function registerBossAttack(key, handler) {
  attackRegistry.set(key, handler);
}

/**
 * Registra um lote de padrões de ataque (ex: novo mundo).
 * @param {Object.<string, Function>} attackMap Mapa de chave -> função de ataque
 */
export function registerBossAttacks(attackMap) {
  for (const [key, handler] of Object.entries(attackMap)) {
    attackRegistry.set(key, handler);
  }
}
