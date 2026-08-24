/**
 * Sistema de Cenário com Parallax Scrolling Vertical (Background)
 * 
 * Suporta 10 biomas temáticos dinâmicos para o Mundo 1:
 * - forest (Fase 1)
 * - road (Fase 2)
 * - mountain (Fase 3)
 * - dam (Fase 4)
 * - city (Fase 5)
 * - ruins (Fase 6)
 * - military (Fase 7)
 * - alien_complex (Fase 8)
 * - alien_base (Fase 9)
 * - alien_fortress (Fase 10)
 */

export class Background {
  constructor(canvasWidth, canvasHeight) {
    this.width = canvasWidth;
    this.height = canvasHeight;
    this.biome = 'forest';

    // Offsets de scroll vertical
    this.layer1Y = 0;
    this.layer2Y = 0;
    this.layer3Y = 0;

    // Velocidades de cada camada (pixels por segundo)
    this.speed1 = 25;  // Céu / Estrelas / Estrutura de fundo
    this.speed2 = 70;  // Terreno e estruturas intermediárias
    this.speed3 = 130; // Atmosfera rápida / Linhas de velocidade

    // Estrelas / Pontos cintilantes
    this.stars = [];
    for (let i = 0; i < 45; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() > 0.8 ? 2 : 1,
        alpha: 0.3 + Math.random() * 0.7,
        blinkSpeed: 1 + Math.random() * 3
      });
    }

    // Partículas ambientais (brasas, neve, água, esporos)
    this.ambientParticles = [];
    for (let i = 0; i < 30; i++) {
      this.ambientParticles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: 20 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 15,
        size: 1 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.6
      });
    }

    // Blocos de terreno procedural
    this.terrainChunks = this.generateTerrainTiles(this.biome);
  }

  setBiome(biomeName) {
    if (this.biome !== biomeName) {
      this.biome = biomeName;
      this.terrainChunks = this.generateTerrainTiles(biomeName);
    }
  }

  generateTerrainTiles(biome) {
    const tiles = [];
    const rows = 16;
    const cols = 9;
    const tileW = 40;
    const tileH = 40;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const rand = Math.random();
        let color = '#09151c';
        let accent = false;
        let type = 'standard';

        switch (biome) {
          case 'road':
            // Estrada central com acostamento de floresta
            if (c >= 3 && c <= 5) {
              color = rand > 0.3 ? '#1e272e' : '#2f3542'; // Asfalto
              type = (c === 4) ? 'road_center' : 'road_lane';
              accent = (c === 4 && r % 3 === 0); // Faixa amarela/branca
            } else {
              color = rand > 0.5 ? '#122c1e' : '#091811'; // Mata na lateral
            }
            break;

          case 'mountain':
            // Montanhas com granito e picos nevados
            if (rand > 0.75) { color = '#dfe4ea'; accent = true; } // Neve
            else if (rand > 0.45) color = '#2f3542'; // Granito escuro
            else color = '#1e272e'; // Rocha basáltica
            break;

          case 'dam':
            // Represa: rio profundo no centro, concreto industrial nas bordas
            if (c >= 2 && c <= 6) {
              color = rand > 0.4 ? '#0c2461' : '#006266'; // Água
              accent = rand > 0.7; // Reflexos de espuma
            } else {
              color = rand > 0.5 ? '#2d3436' : '#636e72'; // Paredão de concreto
            }
            break;

          case 'city':
            // Cidade: blocos de edifícios, ruas e janelas
            if (r % 4 === 0 || c % 3 === 0) {
              color = '#130f40'; // Ruas e asfalto escuro
            } else {
              color = rand > 0.5 ? '#1e272e' : '#2c3e50'; // Telhados de prédios
              accent = rand > 0.6; // Janelas iluminadas / antenas
            }
            break;

          case 'ruins':
            // Cidade destruída: cinzas, crateras e pontos de fogo
            if (rand > 0.8) { color = '#b33939'; accent = true; } // Brasas ardentes
            else if (rand > 0.5) color = '#2c0a0a'; // Concreto queimado
            else color = '#120505'; // Crateras escuras
            break;

          case 'military':
            // Base militar: pistas de pouso, hangares e listras de aviso
            if (c >= 3 && c <= 5) {
              color = '#2f3640'; // Pista de pouso
              accent = (c === 4 && r % 2 === 0); // Linha central de pouso
            } else {
              color = rand > 0.6 ? '#1e272e' : '#353b48'; // Hangares e depósitos
              if (rand > 0.85) accent = true; // Faixas de perigo
            }
            break;

          case 'alien_complex':
            // Complexo alienígena: ligas biomecânicas roxas e dutos ciano
            if (rand > 0.7) { color = '#301934'; accent = true; } // Dutos de energia
            else if (rand > 0.4) color = '#1a0029'; // Carapaça metálica
            else color = '#0f0019';
            break;

          case 'alien_base':
            // Base alienígena: megastruturas verdes e portais
            if (rand > 0.75) { color = '#004d40'; accent = true; } // Dutos esmeralda
            else if (rand > 0.45) color = '#051d18'; // Ligas escuras
            else color = '#020e0c';
            break;

          case 'alien_fortress':
            // Fortaleza alienígena final: cidadela com núcleo em overdrive
            if (rand > 0.7) { color = '#4a0072'; accent = true; } // Matriz de energia
            else if (rand > 0.4) color = '#26003b'; // Blindagem de fortaleza
            else color = '#12001c';
            break;

          case 'forest':
          default:
            // Floresta (Fase 1 original)
            if (rand > 0.75) color = '#122c1e'; // Vegetação
            else if (rand > 0.6) color = '#1a2238'; // Estrutura metálica
            else if (rand > 0.45) color = '#0e1d28'; // Rocha
            else color = '#09151c';
            accent = rand > 0.7;
            break;
        }

        tiles.push({
          x: c * tileW,
          y: r * tileH,
          width: tileW,
          height: tileH,
          color,
          accent,
          type
        });
      }
    }
    return tiles;
  }

  update(dt) {
    this.layer1Y = (this.layer1Y + this.speed1 * dt) % this.height;
    this.layer2Y = (this.layer2Y + this.speed2 * dt) % this.height;
    this.layer3Y = (this.layer3Y + this.speed3 * dt) % this.height;

    // Atualiza partículas ambientais (ex: cinzas em ruins, neve em montanha)
    for (const p of this.ambientParticles) {
      if (this.biome === 'ruins') {
        // Brasas sobem suavemente
        p.y -= p.vy * 0.7 * dt;
        p.x += p.vx * dt;
        if (p.y < 0) { p.y = this.height; p.x = Math.random() * this.width; }
      } else {
        // Neve / esporos / chuva caem
        p.y += p.vy * dt;
        p.x += p.vx * dt;
        if (p.y > this.height) { p.y = 0; p.x = Math.random() * this.width; }
      }
    }
  }

  render(ctx, assetLoader) {
    // 1. Fundo Gradiente Atmosférico customizado por Bioma
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    switch (this.biome) {
      case 'mountain':
        grad.addColorStop(0, '#090d16');
        grad.addColorStop(0.5, '#141c2c');
        grad.addColorStop(1, '#0b0f1a');
        break;
      case 'dam':
        grad.addColorStop(0, '#041122');
        grad.addColorStop(0.5, '#07253d');
        grad.addColorStop(1, '#020d1c');
        break;
      case 'city':
        grad.addColorStop(0, '#050711');
        grad.addColorStop(0.5, '#0b1026');
        grad.addColorStop(1, '#03050c');
        break;
      case 'ruins':
        grad.addColorStop(0, '#150303');
        grad.addColorStop(0.5, '#240707');
        grad.addColorStop(1, '#0d0202');
        break;
      case 'military':
        grad.addColorStop(0, '#0a0d13');
        grad.addColorStop(0.5, '#161c24');
        grad.addColorStop(1, '#06080d');
        break;
      case 'alien_complex':
        grad.addColorStop(0, '#12001c');
        grad.addColorStop(0.5, '#220038');
        grad.addColorStop(1, '#0b0012');
        break;
      case 'alien_base':
        grad.addColorStop(0, '#001410');
        grad.addColorStop(0.5, '#002922');
        grad.addColorStop(1, '#000d0a');
        break;
      case 'alien_fortress':
        grad.addColorStop(0, '#1a001a');
        grad.addColorStop(0.5, '#330033');
        grad.addColorStop(1, '#0f000f');
        break;
      case 'road':
      case 'forest':
      default:
        grad.addColorStop(0, '#040714');
        grad.addColorStop(0.5, '#081226');
        grad.addColorStop(1, '#02050f');
        break;
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Camada 1: Estrelas / Pontos cintilantes
    ctx.save();
    for (const star of this.stars) {
      const currentY = (star.y + this.layer1Y) % this.height;
      const blink = (Math.sin(Date.now() * 0.003 * star.blinkSpeed) + 1) * 0.5;
      ctx.fillStyle = (this.biome === 'ruins') ? '#ff7675' : '#ffffff';
      ctx.globalAlpha = star.alpha * (0.6 + blink * 0.4);
      ctx.fillRect(star.x, currentY, star.size, star.size);
    }
    ctx.restore();

    // 3. Camada 2: Terreno e Bioma com Parallax
    ctx.save();
    ctx.globalAlpha = 0.6;
    for (let offset = -this.height; offset <= this.height; offset += this.height) {
      const drawY = this.layer2Y + offset;
      for (const t of this.terrainChunks) {
        ctx.fillStyle = t.color;
        ctx.fillRect(t.x, t.y + drawY, t.width, t.height);

        if (t.accent) {
          let accentColor = 'rgba(0, 240, 255, 0.08)';
          if (this.biome === 'road') accentColor = '#f1c40f';
          else if (this.biome === 'mountain') accentColor = 'rgba(255, 255, 255, 0.3)';
          else if (this.biome === 'dam') accentColor = 'rgba(0, 210, 211, 0.25)';
          else if (this.biome === 'city') accentColor = '#f39c12';
          else if (this.biome === 'ruins') accentColor = '#e74c3c';
          else if (this.biome === 'military') accentColor = '#f1c40f';
          else if (this.biome === 'alien_complex') accentColor = 'rgba(224, 64, 251, 0.2)';
          else if (this.biome === 'alien_base') accentColor = 'rgba(0, 230, 118, 0.2)';
          else if (this.biome === 'alien_fortress') accentColor = 'rgba(255, 0, 85, 0.25)';

          ctx.fillStyle = accentColor;
          if (t.type === 'road_center') {
            ctx.fillRect(t.x + 18, t.y + drawY + 8, 4, 16);
          } else {
            ctx.fillRect(t.x + 4, t.y + drawY + 4, t.width - 8, 3);
          }
        }
      }
    }
    ctx.restore();

    // 4. Partículas Ambientais Especiais (Neve, Brasas ou Esporos)
    ctx.save();
    for (const p of this.ambientParticles) {
      if (this.biome === 'ruins') {
        ctx.fillStyle = '#ff793f';
      } else if (this.biome === 'mountain') {
        ctx.fillStyle = '#ffffff';
      } else if (this.biome === 'dam') {
        ctx.fillStyle = '#70a1ff';
      } else if (this.biome.startsWith('alien')) {
        ctx.fillStyle = '#ea80fc';
      } else {
        ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.restore();

    // 5. Camada 3: Linhas de Velocidade / Atmosfera
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const lineX = (i * 65 + 30) % this.width;
      const lineY = (this.layer3Y * 1.5 + i * 110) % this.height;
      ctx.beginPath();
      ctx.moveTo(lineX, lineY);
      ctx.lineTo(lineX, lineY + 50);
      ctx.stroke();
    }
    ctx.restore();
  }
}
