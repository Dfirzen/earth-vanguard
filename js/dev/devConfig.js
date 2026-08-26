/**
 * Configuração Global de Estado do Dev Mode (DevConfig)
 * 
 * Mantém flags de depuração ativas exclusivamente durante sessões de teste locais.
 * Em produção, todas as flags permanecem false.
 */

export const devConfig = {
  active: false,
  invincibility: false,
  infiniteOverdrive: false,
  initialPower: 1,
  selectedWorld: 1,
  selectedStage: 1,
  selectedShip: 'vanguard_blue'
};

export function setDevConfig(options = {}) {
  Object.assign(devConfig, options);
}

export function resetDevConfig() {
  devConfig.active = false;
  devConfig.invincibility = false;
  devConfig.infiniteOverdrive = false;
  devConfig.initialPower = 1;
  devConfig.selectedWorld = 1;
  devConfig.selectedStage = 1;
  devConfig.selectedShip = 'vanguard_blue';
}
