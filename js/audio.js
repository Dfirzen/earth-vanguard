import { getMusicTrack } from './audio/musicRegistry.js';

/**
 * Gerenciador de Áudio Centralizado (AudioManager) — Web Audio API
 * 
 * Implementa síntese procedural pura de efeitos sonoros arcade (SFX) e música de fundo (BGM):
 * - Zero dependências externas / Zero arquivos pesados / Zero risco de 404
 * - Latência zero e resposta imediata aos comandos
 * - Gerenciamento de Master, Music e SFX Volume
 * - Desbloqueio e retomada automática do AudioContext no primeiro clique do usuário
 */

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.isMuted = localStorage.getItem('earth_vanguard_muted') === 'true';
    this.masterVolume = 0.7;
    this.musicVolume = 0.5;
    this.sfxVolume = 0.8;

    this.initialized = false;
    this.currentTrack = null;
    this.bgmTimer = null;
    this.bgmStep = 0;

    // Buffer de ruído branco para explosões
    this.noiseBuffer = null;

    // Inicializa os ouvintes globais para desbloquear o AudioContext no primeiro gesto do usuário
    this.setupUnlockListeners();
  }

  setupUnlockListeners() {
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.currentTrack && !this.isMuted && !this.bgmTimer) {
        this.startMusicLoop(this.currentTrack);
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('click', unlock);
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('click', unlock, { once: true });
  }

  init() {
    if (this.initialized) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Music Gain
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // SFX Gain
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      // Cria buffer de ruído procedural para explosões
      this.generateNoiseBuffer();

      this.initialized = true;
    } catch (err) {
      console.warn('Web Audio API não inicializada:', err);
    }
  }

  generateNoiseBuffer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2; // 2 segundos de ruído
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  ensureContext() {
    if (!this.initialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- CONTROLES DE VOLUME E MUDO ---

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('earth_vanguard_muted', String(this.isMuted));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
    }
    if (!this.isMuted && this.currentTrack && !this.bgmTimer) this.startMusicLoop(this.currentTrack);
    return this.isMuted;
  }

  setMasterVolume(val) {
    this.masterVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
    }
  }

  setMusicVolume(val) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
    }
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
    }
  }

  // --- EFEITOS SONOROS PROCEDURAIS (SFX) ---

  /**
   * Disparo do Jogador: chirp de laser arcade rápido e nítido
   */
  playPlayerShoot() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.045);

    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.05);
  }

  /**
   * Explosão de Inimigo: sintetizada com ruído branco filtrado
   */
  playEnemyExplosion(type = 'basic') {
    if (this.isMuted || !this.initialized || !this.noiseBuffer) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    let duration = 0.16;
    let freq = 1200;
    let volume = 0.22;

    if (type === 'heavy') {
      duration = 0.32;
      freq = 600;
      volume = 0.35;
    } else if (type === 'elite') {
      duration = 0.45;
      freq = 750;
      volume = 0.45;
    } else if (type === 'boss') {
      duration = 0.8;
      freq = 450;
      volume = 0.55;
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.frequency.exponentialRampToValueAtTime(80, t + duration);

    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
    noise.stop(t + duration);
  }

  /**
   * Coleta de Power-Up: arpeggio brilhante e cristalino
   */
  playPowerUp() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const t = this.ctx.currentTime + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /**
   * Ativação de Overdrive: onda de energia pulsante
   */
  playOverdrive() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.4);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.5);
  }

  /**
   * Dano recebido pelo jogador: impacto e ruído
   */
  playPlayerHit() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.22);
  }

  /**
   * Especial Q: Pulso EMP em área
   */
  playSkillEMP() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.4);

    gain.gain.setValueAtTime(0.45, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.45);
  }

  /**
   * Especial W: Escudo de Energia
   */
  playSkillShield() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.linearRampToValueAtTime(640, t + 0.25);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.3);
  }

  /**
   * Especial E: Salva de Mísseis Teleguiados
   */
  playSkillMissiles() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    for (let i = 0; i < 4; i++) {
      const t = this.ctx.currentTime + i * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(250, t);
      osc.frequency.exponentialRampToValueAtTime(750, t + 0.14);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  /**
   * Alerta de Chefe: Sirene ritmada de aviso
   */
  playBossWarning() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    for (let i = 0; i < 3; i++) {
      const t = this.ctx.currentTime + i * 0.35;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(750, t);
      osc.frequency.setValueAtTime(550, t + 0.15);

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.32);
    }
  }

  /**
   * Vitória do Mundo / Fase Concluída
   */
  playVictory() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const fanfare = [392, 523.25, 659.25, 783.99, 1046.5]; // G4, C5, E5, G5, C6
    fanfare.forEach((freq, idx) => {
      const t = this.ctx.currentTime + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const dur = idx === fanfare.length - 1 ? 0.6 : 0.2;
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + dur);
    });
  }

  /**
   * Game Over
   */
  playGameOver() {
    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    const notes = [330, 311.13, 293.66, 261.63]; // E4, Eb4, D4, C4
    notes.forEach((freq, idx) => {
      const t = this.ctx.currentTime + idx * 0.2;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // --- SINTETIZADOR DE MÚSICA DE FUNDO (BGM) ---

  playMusic(trackName) {
    if (this.currentTrack === trackName && this.bgmTimer) return;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = trackName;

    if (this.isMuted || !this.initialized) return;
    this.ensureContext();

    this.startMusicLoop(trackName);
  }

  startMusicLoop(trackName) {
    if (!this.ctx || this.isMuted || this.bgmTimer) return;

    this.bgmStep = 0;
    const track = getMusicTrack(trackName);
    const intervalMs = 60000 / track.bpm / 4;

    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.isMuted || this.ctx.state === 'suspended') return;
      this.playBgmStep(trackName);
    }, intervalMs);
  }

  playBgmStep(trackName) {
    const t = this.ctx.currentTime;
    const track = getMusicTrack(trackName);
    const step = this.bgmStep % track.bass.length;
    this.bgmStep = (this.bgmStep + 1) % track.bass.length;
    const stepDuration = 60 / track.bpm / 4;

    this.playMusicNote(track.bass[step], track.wave, t, stepDuration * .9, trackName === 'menu' ? .035 : .06);
    this.playMusicNote(track.lead[step % track.lead.length], track.leadWave, t, stepDuration * .72, trackName === 'menu' ? .018 : .026);

    if (track.octavePulse && step % 4 === 2 && track.bass[step] != null) {
      this.playMusicNote(track.bass[step] + 12, 'square', t, stepDuration * .38, .014);
    }
    if (track.drums !== false) this.playMusicDrum(step, t, stepDuration, track.halfTime);
  }

  playMusicNote(midi, wave, time, duration, volume) {
    if (midi == null) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave || 'square';
    osc.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), time);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(.001, time + duration);
    osc.connect(gain); gain.connect(this.musicGain);
    osc.start(time); osc.stop(time + duration + .01);
  }

  playMusicDrum(step, time, duration, halfTime = false) {
    const beat = halfTime ? step % 8 : step % 4;
    if (beat === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + duration * .8);
      gain.gain.setValueAtTime(.045, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + duration * .85);
      osc.connect(gain); gain.connect(this.musicGain);
      osc.start(time); osc.stop(time + duration);
    } else if (beat === 2 || (!halfTime && beat === 3)) {
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = this.noiseBuffer;
      gain.gain.setValueAtTime(beat === 2 ? .018 : .008, time);
      gain.gain.exponentialRampToValueAtTime(.001, time + duration * .35);
      source.connect(gain); gain.connect(this.musicGain);
      source.start(time, 0, duration * .4);
    }
  }

  stopMusic() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentTrack = null;
  }
}
