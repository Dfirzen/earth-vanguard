import { drawShipPreview } from '../ships/drawShipPreview.js';
import { upgradePrice } from '../progression/economy.js';
import { primaryDamageMultiplier, missileDamage, shieldDuration, empDamage } from '../progression/upgradeEffects.js';

// Read-only profile display. Prices remain illustrative; no purchase/damage integration.
const modules = [
  { name: 'Tiro principal', icon: '↑', level: 3, current: '10 de dano', next: '11 de dano', price: 180, desc: 'Reforce os canhões da nave. Cada melhoria aumenta um pouco o dano.' },
  { name: 'Especial · EMP', icon: '◎', level: 1, current: '30 de dano', next: '33 de dano', price: 150, desc: 'Aumente a potência do pulso especial sem mudar sua forma de ativação.' },
  { name: 'Mísseis', icon: '↟', level: 6, current: '18 de dano', next: '20 de dano', price: 240, desc: 'Melhore o impacto de cada míssil da salva secundária.' },
  { name: 'Escudo', icon: '◇', level: 0, current: '3,0 segundos', next: '3,2 segundos', price: 120, desc: 'Mantenha a proteção ativa por mais tempo a cada melhoria.' },
];

export function arsenalLevels(profile) {
  return ['primary', 'emp', 'missiles', 'shield'].map(key => profile.getGlobalUpgrades()[key]);
}

export function openArsenalPreview(ship, loader, profile, selectedIndex = 0) {
  const levels = arsenalLevels(profile);
  const displayModules = modules.map((module, i) => ({ ...module, level: levels[i] }));
  document.getElementById('arsenal-balance').textContent = `◆ ${profile.getData().currency.toLocaleString('pt-BR')}`;
  document.getElementById('arsenal-ship-name').textContent = ship.name;
  const canvas = document.getElementById('arsenal-ship');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const sprite = loader.get(ship.spriteKey || 'player');
  if (sprite) drawShipPreview(ctx, sprite, ship.spriteKey || 'player', 0, 36, 12, 48, 60);
  const container = document.getElementById('arsenal-modules');
  container.replaceChildren();
  const select = index => {
    const m = displayModules[index];
    const key = ['primary', 'emp', 'missiles', 'shield'][index];
    const price = upgradePrice(key, m.level);
    const benefit = level => key === 'primary' ? `${Math.round(primaryDamageMultiplier(level) * 100)}% dano base`
      : key === 'missiles' ? `${missileDamage(level).toLocaleString('pt-BR')} / míssil`
      : key === 'shield' ? `${shieldDuration(level).toLocaleString('pt-BR', {minimumFractionDigits:1})} segundos`
      : `${empDamage(level).toLocaleString('pt-BR')} / ${empDamage(level, true).toLocaleString('pt-BR')}`;
    const currentBenefit = benefit(m.level);
    const nextBenefit = price === null ? 'Máximo' : benefit(m.level + 1);
    const buy = document.querySelector('.arsenal-buy');
    buy.disabled = price === null || profile.getData().currency < price;
    buy.querySelector('small').textContent = price === null ? 'LIMITE DO MUNDO 1' : buy.disabled ? 'MOEDAS INSUFICIENTES' : 'COMPRAR 1 NÍVEL GLOBAL';
    buy.onclick = () => {
      buy.disabled = true;
      const result = profile.purchaseGlobalUpgrade(key, m.level);
      openArsenalPreview(ship, loader, profile, index);
      document.getElementById('arsenal-purchase-status').textContent = result.ok
        ? `Nível ${result.level} salvo para todas as naves.`
        : result.reason === 'storage' ? 'Não foi possível salvar. Nenhuma moeda foi gasta.' : 'Compra não realizada. Confira o saldo e o nível.';
    };
    [...container.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    for (const [id, value] of Object.entries({ title: m.name, level: `NV ${m.level} GLOBAL`, desc: key === 'primary' ? 'Dano aplicado na próxima missão, preservando o padrão de cada nave. Base = dano anterior aos upgrades.' : key === 'missiles' ? 'Dano por míssil aplicado na próxima missão. Salva de 4 mísseis e recarga de 8 segundos preservadas.' : key === 'shield' ? 'Proteção mais longa na próxima missão. Recarga de 15 segundos contados desde a ativação.' : 'Dano: inimigos / chefes e elites. Remove tiros inimigos. Recarga de 10 segundos; melhoria aplicada na próxima missão.', current: currentBenefit, next: nextBenefit, price: price ?? '—',
      progress: m.level >= 15 ? '3 barras completas nesta prévia' : `${m.level % 5} de 5 melhorias na barra ${Math.floor(m.level / 5) + 1}` })) {
      document.getElementById(`arsenal-${id}`).textContent = value;
    }
    const bars = document.getElementById('arsenal-bars');
    bars.replaceChildren();
    for (let bar = 0; bar < 3; bar++) {
      const group = document.createElement('div');
      group.setAttribute('aria-label', `Barra ${bar + 1}: ${Math.max(0, Math.min(5, m.level - bar * 5))} de 5`);
      for (let part = 0; part < 5; part++) {
        const cell = document.createElement('i');
        cell.className = bar * 5 + part < m.level ? 'filled' : bar * 5 + part === m.level ? 'up-next' : '';
        group.append(cell);
      }
      bars.append(group);
    }
  };
  displayModules.forEach((m, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span>${m.icon}</span><strong>${m.name}</strong><small>NV ${m.level}</small>`;
    button.onclick = () => select(i);
    container.append(button);
  });
  select(selectedIndex);
}
