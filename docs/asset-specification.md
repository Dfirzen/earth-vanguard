# Earth Vanguard — Especificação técnica de assets

> Versão 1.0 — vertical slice da Fase 1: Floresta  
> Status: especificação de produção; nenhum asset planejado é considerado aprovado até inspeção no jogo.  
> Manifesto correspondente: `assets/manifest.json`.

## 1. Escopo

Esta primeira especificação cobre somente:

- Vanguard;
- inimigos Basic e Fast;
- carrier de power-up;
- projéteis aliado e hostil;
- pickup de power;
- impacto e explosão leve;
- Floresta em camadas/chunks;
- ícones mínimos do HUD;
- Iron Wolf como item opcional posterior.

Assets das fases 2–10, outras naves, outros inimigos e Lado B não entram neste lote.

## 2. Princípios técnicos

1. Gameplay permanece em coordenadas lógicas de 360 × 640.
2. Posição das entidades corresponde ao pivô, não ao canto do arquivo.
3. Hitbox/hurtbox são dados lógicos e nunca são derivados da transparência.
4. Folhas possuem grade exata, células uniformes e câmera estável.
5. Nenhum pixel visual pode invadir uma célula vizinha.
6. Fallback procedural permanece disponível durante toda a integração.
7. Assets raster usam PNG RGBA; não usar JPEG para sprites ou layers com transparência.
8. Entidades usam nearest-neighbor; cenário raster pode usar linear smoothing controlado.
9. O manifesto é a fonte de metadados; números não devem ser copiados em vários módulos.
10. Todo asset gerado precisa de registro posterior em `docs/asset-generation-log.md`.

## 3. Convenção de nomes e caminhos

```text
assets/
├── manifest.json
└── slice/
    └── forest/
        ├── ships/
        ├── enemies/
        ├── bosses/
        ├── projectiles/
        ├── pickups/
        ├── effects/
        ├── backgrounds/
        └── ui/
```

Formato:

```text
<categoria>-<entidade>-<estado>-v<versão>.png
```

Exemplos:

```text
ship-vanguard-combat-v1.png
enemy-basic-flight-v1.png
bg-forest-terrain-chunks-v1.png
fx-explosion-light-v1.png
```

IDs do manifesto mantêm compatibilidade com as chaves atuais quando o asset substitui diretamente um fallback: `player`, `enemy_basic`, `bullet_enemy`, etc.

## 4. Sistemas de medida

### 4.1 Frame

- `frame.width`/`height`: célula física no arquivo.
- `contentBounds`: envelope recomendado da arte dentro da célula.
- `renderSize`: tamanho lógico desenhado no Canvas.
- `anchor`: ponto normalizado do frame; `[0.5, 0.5]` significa centro.
- `pivotPx`: alternativa explícita em pixels de frame para inspeção.

### 4.2 Grid

- origem sempre no pixel 0,0;
- sem margem externa na versão 1;
- espaçamento zero, salvo revisão documentada;
- leitura: esquerda para direita, depois próxima linha;
- células vazias são declaradas `reserved`, nunca preenchidas arbitrariamente.

### 4.3 Colisão

Caixas são relativas ao pivô lógico:

```json
{ "offsetX": -7, "offsetY": -8, "width": 14, "height": 16 }
```

Valores positivos de Y apontam para baixo.

## 5. Filtros e transparência

| Família | Formato | Alpha | Filtro |
|---|---|---|---|
| Sprites | PNG RGBA | straight alpha | nearest |
| Projéteis | PNG RGBA | straight alpha | nearest |
| Efeitos | PNG RGBA | straight alpha | nearest ou linear por preset |
| Background | PNG RGBA/RGB | conforme layer | linear |
| Ícones | PNG RGBA | straight alpha | nearest |

Não usar premultiplied alpha na preparação manual. Verificar fringe claro/escuro sobre fundos de teste verde, preto e magenta.

## 6. Especificações por asset

### 6.1 Vanguard — `player`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/ships/ship-vanguard-combat-v1.png` |
| Frame | 32 × 40 px |
| Grid | 6 colunas × 2 linhas |
| Folha | 192 × 80 px |
| Conteúdo máximo | 32 × 36 px, centralizado |
| Render | 32 × 40 lógico |
| Pivô | 16, 20 |
| Hurtbox | offset -7,-8; 14 × 16 |
| Filtro | nearest |
| Fallback | `player` procedural atual |
| Orçamento RGBA | 61.440 bytes |

Ordem dos frames:

```text
linha 0: idle-0, idle-1, idle-2, idle-3, fire-0, fire-1
linha 1: bank-left-0, bank-left-1, bank-right-0, bank-right-1, hit-0, reserved
```

Clips:

- `idle`: frames 0–3, 12 FPS, loop;
- `fire`: frames 4–5, 20 FPS, loop enquanto dispara;
- `bankLeft`: frames 6–7, 10 FPS, loop/hold;
- `bankRight`: frames 8–9, 10 FPS, loop/hold;
- `hit`: frame 10 + flash de shader/Canvas, 70 ms, execução única.

O frame não deve alterar o centro da fuselagem. As pontas das asas podem ocupar a largura inteira; motor permanece na mesma coordenada.

### 6.2 Vanguard Overdrive — `player_overdrive`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/ships/ship-vanguard-overdrive-v1.png` |
| Frame | 32 × 40 px |
| Grid | 4 × 1 |
| Folha | 128 × 40 px |
| Render | 32 × 40 lógico |
| Pivô | 16, 20 |
| Hurtbox | igual a `player` |
| Filtro | nearest |
| Fallback | `player_overdrive` procedural |
| Orçamento RGBA | 20.480 bytes |

Clip único `overdrive`: frames 0–3, 14 FPS, loop. O halo fica em efeito separado; não ampliar hurtbox.

### 6.3 Basic — `enemy_basic`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/enemies/enemy-basic-flight-v1.png` |
| Frame | 28 × 28 px |
| Grid | 4 × 1 |
| Folha | 112 × 28 px |
| Render | 24 × 24 lógico |
| Pivô | 14, 14 |
| Hurtbox | offset -11,-10; 22 × 20 |
| Filtro | nearest |
| Fallback | `enemy_basic` procedural |
| Orçamento RGBA | 12.544 bytes |

Frames: `idle-0`, `idle-1`, `telegraph-0`, `telegraph-1`. Idle a 8 FPS; telegraph total de 240 ms. Núcleo frontal deve iluminar antes do disparo.

### 6.4 Fast — `enemy_fast`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/enemies/enemy-fast-flight-v1.png` |
| Frame | 24 × 28 px |
| Grid | 4 × 1 |
| Folha | 96 × 28 px |
| Render | 20 × 24 lógico |
| Pivô | 12, 14 |
| Hurtbox | offset -8,-10; 16 × 20 |
| Filtro | nearest |
| Fallback | `enemy_fast` procedural |
| Orçamento RGBA | 10.752 bytes |

Frames: `idle-0`, `idle-1`, `telegraph-0`, `telegraph-1`. Silhueta deve ser mais estreita e pontuda que Basic, mesmo em monocromia.

### 6.5 Carrier — `enemy_powerup`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/enemies/enemy-carrier-flight-v1.png` |
| Frame | 40 × 40 px |
| Grid | 6 × 1 |
| Folha | 240 × 40 px |
| Render | 32 × 32 lógico |
| Pivô | 20, 20 |
| Hurtbox | offset -14,-13; 28 × 26 |
| Filtro | nearest |
| Fallback | `enemy_powerup` procedural |
| Orçamento RGBA | 38.400 bytes |

Frames 0–3: idle a 8 FPS. Frames 4–5: hit/alert. Forma lateral/cápsula; sinal dourado e anel incompleto. Não usar silhueta circular igual a pickup ou bullet.

### 6.6 Projétil aliado — `bullet_player`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/projectiles/projectile-vanguard-primary-v1.png` |
| Frame | 8 × 20 px |
| Grid | 3 × 1 |
| Folha | 24 × 20 px |
| Render | 6 × 14 lógico, ajustável pela arma |
| Pivô | 4, 10 |
| Hitbox | offset -2,-7; 4 × 14 |
| Filtro | nearest |
| Fallback | `bullet_player` procedural |
| Orçamento RGBA | 1.920 bytes |

Frames formam pulso de energia, 18 FPS em loop. Núcleo branco de 2–3 px, corpo ciano, borda azul escura. Halo é efeito separado.

### 6.7 Projétil hostil — `bullet_enemy`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/projectiles/projectile-enemy-common-v1.png` |
| Frame | 12 × 12 px |
| Grid | 4 × 1 |
| Folha | 48 × 12 px |
| Render | 8 × 8 lógico |
| Pivô | 6, 6 |
| Hitbox | offset -3,-3; 6 × 6 |
| Filtro | nearest |
| Fallback | `bullet_enemy` procedural |
| Orçamento RGBA | 2.304 bytes |

Frames a 12 FPS. Núcleo marfim, corpo rosa/vermelho e borda vinho. O núcleo deve permanecer visível sobre água, copa e névoa.

### 6.8 Pickup de power — `powerup`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/pickups/pickup-power-v1.png` |
| Frame | 24 × 24 px |
| Grid | 6 × 1 |
| Folha | 144 × 24 px |
| Render | 20 × 20 lógico |
| Pivô | 12, 12 |
| Hitbox | offset -9,-9; 18 × 18 |
| Filtro | nearest |
| Fallback | `powerup` procedural |
| Orçamento RGBA | 13.824 bytes |

Clip `idle`: 6 frames, 10 FPS, loop ping-pong ou loop fechado. Silhueta de cápsula/insígnia, cor dourada-verde e anel incompleto. Não compartilhar núcleo magenta de inimigos.

### 6.9 Impacto — `fx_hit_light`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/effects/fx-hit-light-v1.png` |
| Frame | 24 × 24 px |
| Grid | 5 × 1 |
| Folha | 120 × 24 px |
| Render | 18–24 px lógico |
| Pivô | 12, 12 |
| Colisão | nenhuma |
| Filtro | nearest |
| Fallback | hit sparks procedurais |
| Orçamento RGBA | 11.520 bytes |

Frames 0–4, 24 FPS, execução única. Direção pode ser obtida por rotação do sprite, não por quatro folhas distintas.

### 6.10 Explosão leve — `fx_explosion_light`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/effects/fx-explosion-light-v1.png` |
| Frame | 48 × 48 px |
| Grid | 7 × 1 |
| Folha | 336 × 48 px |
| Render | 32–44 px lógico |
| Pivô | 24, 24 |
| Colisão | nenhuma |
| Filtro | nearest |
| Fallback | explosão procedural |
| Orçamento RGBA | 64.512 bytes |

Frames 0–6, 22 FPS, execução única. Núcleo branco curto; laranja/magenta apenas na expansão; últimos frames não devem se parecer com projéteis ativos.

## 7. Background da Floresta

### 7.1 Estratégia

O asset `forest-seamless-bg.png` atual é referência/protótipo e não é aceito como tile final. A captura de baseline provou seam horizontal e descontinuidade de rio/luz.

O cenário final será montado por camadas independentes.

### 7.2 Atmosfera — `bg_forest_atmosphere`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-atmosphere-v1.png` |
| Imagem | 720 × 1280 px |
| Render | 360 × 640 lógico |
| Loop | não; tela fixa |
| Filtro | linear |
| Alpha | opaco |
| Orçamento RGBA | 3.686.400 bytes |

Gradiente verde-azulado, luz superior suave e vinheta discreta. Sem árvores, rio ou detalhes que denunciem repetição.

### 7.3 Distância — `bg_forest_distant`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-distant-v1.png` |
| Imagem | 720 × 1280 px |
| Render | 360 × 640 lógico |
| Scroll | 0,2× |
| Loop | vertical compatível |
| Filtro | linear |
| Alpha | RGBA |
| Orçamento RGBA | 3.686.400 bytes |

Massas largas de copa/penhasco. Topo e base precisam coincidir em cor e geometria. Sem linhas horizontais completas.

### 7.4 Chunks de terreno — `bg_forest_terrain_chunks`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-terrain-chunks-v1.png` |
| Frame/chunk | 720 × 768 px |
| Grid | 3 × 1 |
| Folha | 2160 × 768 px |
| Render/chunk | 360 × 384 lógico |
| Scroll | 1× |
| Filtro | linear |
| Orçamento RGBA | 6.635.520 bytes |

Chunks:

```text
0 aproximação
1 zona principal
2 arena/pré-boss
```

Contrato de conexão:

- rio cruza borda superior e inferior em `x = 180 ± 12 px lógicos` nos chunks 0 e 1;
- largura do rio na conexão: 72 ± 8 px lógicos;
- luminância média das faixas de conexão varia no máximo 5%;
- chunk 2 desloca o rio gradualmente para a esquerda e termina sem exigir loop direto;
- uma faixa de inspeção de 16 px físicos deve ser comparada lado a lado durante validação;
- não incluir névoa de foreground na folha de terreno.

### 7.5 Foreground lateral — `bg_forest_foreground`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-foreground-v1.png` |
| Frame | 256 × 512 px |
| Grid | 4 × 1 |
| Folha | 1024 × 512 px |
| Render | 128 × 256 lógico por peça |
| Scroll | 1,55× |
| Filtro | linear |
| Alpha | RGBA |
| Orçamento RGBA | 2.097.152 bytes |

Duas peças esquerdas e duas direitas. Limite de invasão: 54 px lógicos a partir de cada borda. Opacidade máxima de 70%; desativável no modo reduzido.

### 7.6 Landmarks — `bg_forest_landmarks`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-landmarks-v1.png` |
| Frame | 160 × 160 px |
| Grid | 5 × 1 |
| Folha | 800 × 160 px |
| Render | até 80 × 80 lógico |
| Filtro | linear |
| Alpha | RGBA |
| Orçamento RGBA | 512.000 bytes |

Ordem: torre, ponte curta, posto destruído, clareira marcada, fragmento alienígena. A ponte pode exigir máscara/encaixe específico no terreno; não deve ser desenhada sobre rio incompatível.

### 7.7 Névoa — `bg_forest_mist`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/backgrounds/bg-forest-mist-v1.png` |
| Frame | 256 × 128 px |
| Grid | 3 × 1 |
| Folha | 768 × 128 px |
| Render | 128 × 64 a 192 × 96 lógico |
| Filtro | linear |
| Alpha | RGBA |
| Orçamento RGBA | 393.216 bytes |

Três bancos sem borda retangular perceptível. Opacidade em jogo de 6–14%. Não atravessar o centro durante warning/boss pattern denso.

## 8. HUD mínimo

### Ícones — `ui_hud_icons`

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/ui/ui-hud-icons-v1.png` |
| Frame | 24 × 24 px |
| Grid | 8 × 1 |
| Folha | 192 × 24 px |
| Filtro | nearest |
| Orçamento RGBA | 18.432 bytes |

Ordem:

```text
life, power, emp, shield, missile, audio-on, audio-off, pause
```

Ícones monocromáticos com acento funcional aplicado pelo código quando possível. Não usar emoji.

## 9. Iron Wolf opcional — `boss_iron_wolf`

Somente iniciar após aprovação dos elementos comuns.

| Campo | Valor |
|---|---|
| Arquivo | `assets/slice/forest/bosses/boss-iron-wolf-combat-v1.png` |
| Frame | 112 × 96 px |
| Grid | 6 × 2 |
| Folha | 672 × 192 px |
| Render | 84 × 72 lógico |
| Pivô | 56, 48 |
| Hurtbox | offset -35,-27; 70 × 54 |
| Filtro | nearest |
| Fallback | `boss_iron_wolf` procedural |
| Orçamento RGBA | 516.096 bytes |

Proposta de frames:

```text
linha 0: idle-0..3, telegraph-core-0..1
linha 1: side-modules-0..1, rage-0..2, hit-0
```

Partes móveis podem migrar para folhas separadas se o pivô único limitar a animação. Essa decisão deve ser tomada antes da arte final.

## 10. Metadados de animação

Cada clip do manifesto define:

- `frames`: índices exatos;
- `fps` ou `durationMs`;
- `loop`;
- `pingPong` quando aplicável;
- `holdLastFrame` para execução única;
- `eventFrame` opcional para tiro, som ou spawn de efeito.

O evento de gameplay não deve depender da conclusão visual da animação sem uma regra explícita.

## 11. Fallbacks e falhas

Estados do loader proposto:

```text
unrequested → loading → loaded
                     └→ fallback
                     └→ failed (sem fallback)
```

Regras:

- DEV registra uma mensagem por asset que caiu em fallback;
- produção não repete logs por frame;
- asset crítico sem fallback bloqueia decolagem com mensagem clara;
- background sem raster usa renderer procedural;
- sprite sem raster usa factory procedural atual;
- efeito sem raster usa preset de partículas;
- HUD sem ícone usa glifo Canvas próprio, não emoji silencioso.

## 12. Orçamento de memória

Estimativa usa largura × altura × 4 bytes, sem considerar compressão de disco ou overhead de GPU.

| Grupo | Aproximação RGBA |
|---|---:|
| Entidades e projéteis obrigatórios | ~226 KB |
| Efeitos obrigatórios | ~76 KB |
| Background completo | ~16,2 MB |
| HUD | ~18 KB |
| Iron Wolf opcional | ~504 KB |

Meta do slice carregado: abaixo de 20 MB de pixels descomprimidos exclusivos, além dos fallbacks procedurais. Caso o dispositivo mostre pressão de memória, reduzir resolução das camadas distantes antes de reduzir sprites interativos.

## 13. Validação de cada arquivo

Antes de integração:

1. confirmar dimensões exatas;
2. verificar alpha em três fundos;
3. desenhar grid e garantir zero invasão entre células;
4. sobrepor todos os frames e confirmar pivô estável;
5. renderizar em tamanho lógico real;
6. mostrar hitbox/hurtbox em debug;
7. executar clip em 30 e 60 FPS;
8. medir memória estimada;
9. testar fallback removendo/renomeando o arquivo em ambiente controlado;
10. registrar aprovação/rejeição no log de geração.

Para chunks:

1. concatenar todas as combinações permitidas;
2. testar borda sem névoa ou máscara;
3. verificar continuidade de rio, luz e textura;
4. observar em movimento por pelo menos 60 segundos;
5. capturar comparação com o baseline `cap-03`.

## 14. Critério de aceite do pacote técnico

- manifesto passa em parser JSON;
- todos os IDs são únicos;
- caminhos usam `/` e caixa exata;
- todas as animações referenciam frames existentes;
- budgets correspondem às dimensões declaradas;
- pivôs ficam dentro do frame;
- hitboxes não dependem de alpha;
- cada asset crítico possui fallback;
- a ordem de frames está documentada;
- nenhum asset protegido de referência é usado;
- assets planejados continuam marcados como `planned` até inspeção real.

## 15. Próximo passo

Criar uma prancha visual de referência da Fase 1 antes de gerar spritesheets finais. A prancha deve mostrar, no mesmo enquadramento: Vanguard, Basic, Fast, Carrier, tiros, pickup, impacto e três planos da Floresta.

