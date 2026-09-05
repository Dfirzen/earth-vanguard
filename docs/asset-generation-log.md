# Earth Vanguard — Log de geração e avaliação de assets

> Este documento registra prompts, versões, arquivos, avaliações e decisões. Uma imagem gerada não se torna asset de produção automaticamente.

## Convenção de status

- `reference-approved`: aprovada como direção e pronta para orientar produção.
- `reference-approved-with-revisions`: útil como direção, mas com correções obrigatórias.
- `technical-approved`: passou em dimensões, grid, alpha, pivô e teste dentro do jogo.
- `rejected`: não deve orientar nem ser integrada.
- `superseded`: substituída por versão posterior.

## GEN-001 — Prancha do vertical slice da Floresta

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex |
| Modo | Geração, sem imagem de entrada |
| Taxonomia | `stylized-concept` |
| Arquivo do projeto | `assets/concepts/forest-vertical-slice-board-v1.png` |
| Dimensões | 1536 × 1024 px |
| Tamanho | 2.453.169 bytes |
| SHA-256 | `DC5DE6E04CCC57143ED2F4933CF124F8B4C3554148FD7F7DBFDEEACBB6E13E7E` |
| Status | `reference-approved-with-revisions` |
| Uso permitido | Referência visual e composição; não integrar diretamente no gameplay |

### Objetivo

Consolidar numa única prancha a linguagem visual do primeiro vertical slice:

- Vanguard;
- Basic e Fast;
- carrier;
- tiros aliado e hostil;
- pickup;
- impacto e explosão;
- atmosfera, terreno e foreground da Floresta;
- visão 9:16 aproximada do conjunto em gameplay.

### Prompt integral

```text
Use case: stylized-concept
Asset type: original game visual reference board for Earth Vanguard, Phase 1 Forest vertical slice
Primary request: create a polished landscape reference board that establishes one cohesive visual language for a vertical 2D shoot-em-up. Show a large central 9:16 gameplay composition of a futuristic blue Vanguard fighter flying over a tropical forest canyon with a winding turquoise river, plus clearly separated supporting callouts around it showing the same player ship, two distinct common enemy silhouettes, one golden supply carrier, allied cyan projectile, hostile warm-magenta projectile, green-gold power pickup, a small impact burst, and a light explosion. Also show visual samples of the background split into distant misty canopy, midground river terrain, and dark lateral foreground foliage.
Scene/backdrop: Earth tropical reserve under first-contact alien invasion; human watchtower, small bridge, damaged outpost, and one subtle magenta geometric alien fragment; readable central flight corridor; no tile seam.
Subject: original compact player fighter with open balanced wings and twin cyan engines; Basic enemy is a squat armored diamond-wing craft with visible front emitter; Fast enemy is a narrow needle/fang craft; Carrier is a wide capsule silhouette with an incomplete golden ring.
Style/medium: stylized hybrid 2D game concept art, low-resolution-inspired crisp entity shapes over softly painted layered raster environment; arcade clarity with modern finish; not voxel and not photorealistic.
Composition/framing: landscape presentation board, central gameplay view dominant, supporting asset silhouettes and layer samples arranged cleanly around it; show every element at useful reference scale; no UI mockup and no text labels.
Lighting/mood: humid dawn light, heroic first contact, deep green shadows, turquoise water, restrained mist; interactive elements much brighter than the environment.
Color palette: forest shadows #06140F, canopy #0D2A1C and #185236, lit leaves #3B8F57, deep water #0D5864, bright water #4EB9B0, cyan ally #00E5FF, magenta invader #F20AAE, amber carrier #FFB703, green pickup #43E07D, warm hostile projectile #FF3B6B with ivory core.
Materials/textures: simplified painted foliage and rock masses; crisp ceramic-metal spacecraft panels; visible energy cores; restrained glow.
Constraints: entirely original designs; strong silhouette separation without relying only on color; top-down portrait gameplay perspective; player near lower portion, threats above; background contrast lower than entities; river does not sit directly beneath the full allied firing lane; foreground only at edges; no horizontal seams; no logos; no trademarks; no copied game assets; no readable text; no watermark.
Avoid: Sky Wings assets or voxel look, Sonic Wings aircraft replicas, generic modern military jets, photorealism, emoji, dense UI, excessive bloom, cluttered center, tiny illegible asset thumbnails, repeated full-scene tile, horizontal dividing lines.
```

Não houve seed ou parâmetro manual exposto pela ferramenta. A imagem original gerada permanece no diretório gerenciado pelo Codex; a cópia versionável está no projeto.

### Avaliação visual

| Critério | Resultado | Observação |
|---|---|---|
| Identidade eco-tecnológica | Aprovado | Natureza terrestre e tecnologia invasora convivem claramente. |
| Originalidade | Aprovado | Não foi identificada réplica direta de nave, cenário ou UI de referência. |
| Vanguard | Aprovado com revisão | Boa leitura e motores ciano; ainda detalhada demais para sprite 32 × 40. |
| Basic × Fast | Revisar | Existem formas largas e estreitas, mas a família intermediária repete demais núcleo e asas. |
| Carrier | Aprovado | Cápsula dourada e arcos laterais têm leitura própria. |
| Projéteis | Aprovado como direção | Ciano e magenta com núcleo claro; tamanho real ainda precisa ser testado. |
| Pickup | Aprovado | Forma de gema/insígnia difere dos projéteis. |
| Impacto/explosão | Aprovado como direção | Boa hierarquia de escala, mas não define frames. |
| Profundidade da Floresta | Aprovado | Distância, terreno e foreground são fáceis de separar. |
| Corredor central | Revisar | Rio ainda domina o eixo principal e coincide parcialmente com tiros aliados. |
| Contraste do cenário | Revisar | Detalhe e contraste são altos demais para 360 × 640 em cena densa. |
| Landmarks | Aprovado | Torre, ponte, posto e fragmento alienígena contam progressão ambiental. |
| Continuidade/seam | Não aplicável | A prancha não é tile nem folha técnica. |
| Grid e recorte | Não aprovado para produção | Elementos são callouts conceituais, sem células ou alpha técnico. |
| HUD | Fora do escopo desta saída | O prompt excluiu UI para priorizar linguagem do slice. |

### Decisão

A prancha está **aprovada com revisões como referência**, e **rejeitada como asset direto de runtime**.

Ela deve orientar:

- relação de escala entre jogador, inimigos e carrier;
- materiais cerâmico-metálicos;
- diferenciação ciano/magenta/âmbar/verde;
- profundidade por atmosfera, terreno e foreground;
- landmarks da Fase 1;
- atmosfera de primeiro contato.

Ela não deve ser recortada para fabricar sprites ou tiles. Isso produziria frames inconsistentes, perspectiva variável, transparência inadequada e detalhes ilegíveis.

### Revisões obrigatórias antes dos assets finais

1. Simplificar Vanguard para leitura em 32 × 40.
2. Redesenhar Basic como massa curta/losango e Fast como agulha muito mais estreita.
3. Mover o rio para fora da coluna dominante de tiro em parte do percurso.
4. Reduzir detalhe e contraste do terreno em 20–30%.
5. Preservar foreground apenas nas bordas.
6. Produzir folhas individuais, com grid e alpha, em vez de recortar esta prancha.
7. Gerar os chunks sem névoa incorporada e validar todas as conexões.

### Próxima geração recomendada

Criar uma folha de referência de silhuetas, sem textura final:

- Vanguard em tamanho ampliado e thumbnail de 32 × 40;
- Basic em thumbnail 24 × 24;
- Fast em thumbnail 20 × 24;
- Carrier em thumbnail 32 × 32;
- versões monocromáticas para confirmar leitura sem cor.

Depois dessa aprovação, produzir assets técnicos individualmente.

## GEN-002 — Folha de silhuetas do elenco básico

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex |
| Modo | Geração com referência, seguida de uma edição focada |
| Imagem de referência | `assets/concepts/forest-vertical-slice-board-v1.png` |
| Arquivo do projeto | `assets/concepts/forest-silhouette-sheet-v1.png` |
| Dimensões | 1536 × 1024 px |
| Tamanho | 1.327.641 bytes |
| SHA-256 | `05010667A62A066AB0B8FA1B85B8DA5B70FDED1962904031A5238299F4CC6088` |
| Status | `reference-approved-with-revisions` |
| Uso permitido | Aprovação de forma, proporção relativa e redução visual |
| Uso proibido | Recorte direto como spritesheet ou asset de runtime |

### Prompt de geração

```text
Use case: stylized-concept
Asset type: technical silhouette reference sheet for four original 2D vertical shoot-em-up units
Input images: Image 1 is a visual identity reference only; preserve the broad Earth Vanguard eco-technological material language, but simplify and redesign the silhouettes for small-scale readability. Do not edit or reproduce the board layout.
Primary request: create a clean technical silhouette sheet for exactly four top-down units: Vanguard player fighter, Basic enemy, Fast enemy, and golden Carrier. For each unit show exactly three aligned views in one row: a large full-color top-down design, a pure solid-black silhouette of the identical design, and a tiny nearest-neighbor-style preview representing its intended in-game logical size. Keep all units fully visible, separated, centered in fixed presentation cells, facing upward, with identical camera angle and no perspective drift.
Subject details: Vanguard has balanced open wings, compact central fuselage and two cyan engines; recognizable by a broad stable T/leaf shape, not a generic modern jet. Basic is a short squat armored diamond-wing invader with a visible central emitter and much wider than tall. Fast is a very narrow needle/fang invader, distinctly taller than wide, with minimal side fins. Carrier is a wide oval/capsule supply craft with two incomplete golden crescent arms, broadest silhouette of the four, clearly unlike a projectile or pickup.
Style/medium: crisp low-resolution-inspired 2D game sprite concept, simplified planar ceramic-metal panels, restrained highlights, hard clean outer contours, minimal internal detail, no painterly background, no photorealism, no voxel art.
Composition/framing: landscape sheet, four horizontal rows or four clearly separated bands; within every row the color design, identical black silhouette, and tiny preview are aligned. Use a neutral transparent background with a faint non-export grid only if needed for readability. No overlapping elements.
Color palette: Vanguard deep navy and cyan #00E5FF; enemies graphite/violet with magenta #F20AAE emitter; Carrier dark bronze and amber #FFB703. Tiny previews must preserve the same dominant color blocks.
Scale targets: Vanguard intended frame 32 by 40 logical pixels; Basic 28 by 28 frame rendered 24 by 24; Fast 24 by 28 frame rendered 20 by 24; Carrier 40 by 40 frame rendered 32 by 32. The large studies may be enlarged, but tiny previews must visibly demonstrate these relative size ratios.
Constraints: exactly four unit identities and no additional ships; entirely original designs; genuinely transparent background; no cast shadows; no glow extending into neighboring cells; no text, numbers, labels, logos, trademarks, watermark, weapons fire, projectiles, environment or UI; black silhouettes must exactly match their corresponding color designs; strong distinction must survive solid black and thumbnail scale.
Avoid: generic military aircraft, realistic jets, overly detailed greebles, wing shapes shared between Basic and Fast, round Carrier that resembles a pickup, diagonal camera, three-quarter view, sprite animation frames, inconsistent duplicates, contact sheet with arbitrary extra variations.
```

### Prompt de correção

```text
Use case: precise-object-edit
Asset type: technical silhouette reference sheet for Earth Vanguard
Input images: Image 1 is the edit target.
Primary request: change only the presentation background and lighting artifacts. Make the entire canvas background genuinely transparent. Remove every colored backdrop glow, vignette, cast shadow, horizontal divider and ambient light pool. Keep the exact four rows, exact vehicle designs, exact colored versions, exact matching black silhouettes, exact pixel-style thumbnails, positions, scale ratios, top-down angle and spacing unchanged.
Constraints: true transparent alpha everywhere outside the vehicles and pure black silhouettes; no new elements; no text; no labels; no grid; no logos; no watermark; no glow extending beyond colored vehicles; preserve all four identities exactly.
Avoid: redesigning any ship, changing wing proportions, moving rows, changing colors, adding border panels, checkerboard baked into the image, dark background, gradients, shadows.
```

### Avaliação

| Critério | Resultado | Observação |
|---|---|---|
| Quatro identidades exatas | Aprovado | Vanguard, Basic, Fast e Carrier estão presentes sem veículos extras. |
| Câmera top-down | Aprovado | Direção e ângulo são consistentes. |
| Vanguard | Aprovado com revisão | Silhueta larga e estável; motores ajudam leitura. Ainda há detalhe excessivo para 32 × 40. |
| Basic | Aprovado | Forma curta, larga e losangular é distinta do Fast. |
| Fast | Aprovado | Agulha alta e estreita permanece reconhecível em preto. |
| Carrier | Aprovado | Cápsula e arcos criam a maior largura e identidade própria. |
| Silhuetas negras | Aprovado | As quatro formas se distinguem sem depender de cor. |
| Thumbnails | Aprovado como simulação | Demonstram redução e hierarquia relativa; não garantem dimensão pixel-perfect. |
| Separação entre células | Aprovado para referência | Elementos não se sobrepõem. Não existe grid técnico de spritesheet. |
| Transparência real | Reprovado | O arquivo é `Format24bppRgb`; o checkerboard foi incorporado aos pixels. |
| Ausência de halo | Aprovado na versão final | A edição removeu os pools de luz da primeira saída. |
| Uso direto em runtime | Reprovado | Sem alpha, grid técnico, pivôs ou células recortáveis. |

### Decisão

A folha está **aprovada como referência de silhueta**. As quatro famílias possuem diferenças suficientes para avançar:

- Vanguard: larga, estável e humana;
- Basic: losango curto com emissor frontal;
- Fast: agulha/ferrão vertical;
- Carrier: cápsula ampla com arcos laterais.

Ela não será recortada. A falha de transparência confirma a estratégia definida na especificação: assets finais devem ser gerados individualmente e montados/validados de forma determinística.

### Próximo passo técnico

Produzir primeiro o sprite-base individual da Vanguard em fundo realmente transparente, validar alpha e reduzir para o frame 32 × 40. Depois repetir o processo para Basic, Fast e Carrier. Animações só começam após os quatro sprites-base passarem no teste de tamanho real.

## GEN-003 — Sprite-base individual da Vanguard

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex + redução determinística com nearest-neighbor |
| Referências | `assets/concepts/forest-silhouette-sheet-v1.png` e `assets/concepts/forest-vertical-slice-board-v1.png` |
| Fonte gerada | `assets/slice/forest/ships/ship-vanguard-source-v1.png` |
| Fonte | 1211 × 1299 px, `Format32bppArgb`, 761.003 bytes |
| SHA-256 da fonte | `F2ACEF697CA57EC561FFFBA7B872BBFF8FD76D848A0E9AF4E9B3CF2025D06974` |
| Base reduzida | `assets/slice/forest/ships/ship-vanguard-base-v1.png` |
| Base | 32 × 40 px, `Format32bppArgb`, 1.183 bytes |
| SHA-256 da base | `48C824426B2FDD1FDEA325975F32C103F3BA4030681B8AA45D1A9D360AC0FEA8` |
| Prancha de QA | `docs/asset-previews/vanguard-base-v1-preview.png` |
| Status | `prototype-approved-with-revision` |

### Prompt de geração

```text
Use case: background-extraction
Asset type: single production-source sprite cutout for a 2D vertical shoot-em-up
Input images: Image 1 is the approved silhouette reference; Image 2 is the broader material and color reference. Create a new isolated Vanguard sprite based on the first row identity, not a crop and not a contact sheet.
Primary request: produce exactly one original Vanguard player fighter, perfectly centered, strict top-down view, facing upward, on a genuinely transparent background. Simplify the approved broad-wing silhouette for excellent readability when reduced to a 32 by 40 logical-pixel frame.
Subject: compact human interceptor with balanced open leaf-like wings, stable broad T silhouette, short central fuselage, dark navy ceramic-metal armor, one bright cyan central energy strip, two compact cyan engine nozzles, restrained white panel accents. Keep left-right symmetry. Engines belong inside the silhouette; no long flame trails.
Style/medium: crisp low-resolution-inspired 2D game sprite source, clean hard outer contour, large simple color blocks, minimal internal panel lines, subtle top-down lighting, no photorealism and no voxel art.
Composition/framing: one ship only; vertical canvas; generous transparent padding; exact top-down orthographic camera; ship occupies roughly 70 percent of canvas height and 78 percent of width; center/pivot fixed at the visual center.
Color palette: deep navy, charcoal, cyan #00E5FF, small off-white highlights; no magenta or amber.
Constraints: true alpha transparency outside the ship; no checkerboard baked in; no background color; no floor; no shadow; no outer glow; no text; no label; no logo; no watermark; no projectiles; no UI; no alternate views; no animation frames; no perspective tilt; no asymmetry. Preserve a shape that survives solid-black conversion and 32 by 40 reduction.
Avoid: generic real-world military jet, thin swept wings, excessive greebles, realistic cockpit glass, long exhaust, detached particles, soft fuzzy edge, cropped wing tips, multiple ships.
```

### Processo determinístico

1. O alpha maior que 8 delimitou o conteúdo-fonte em 1175 × 913 px.
2. O conteúdo foi ajustado proporcionalmente ao limite de 30 × 36 px.
3. A redução final foi feita por nearest-neighbor, sem interpolação suave.
4. O resultado foi centralizado na célula 32 × 40 com bounds `x=1, y=8, w=30, h=23`.
5. A imagem foi carregada pelo `AssetLoader` e desenhada pelo mesmo `drawImage` usado no gameplay da Fase 1.

### Avaliação

| Critério | Resultado | Observação |
|---|---|---|
| Transparência real | Aprovado | Alpha dos cantos é zero; não há checkerboard, halo ou retângulo. |
| Dimensão técnica | Aprovado | Célula exata de 32 × 40. |
| Silhueta em tamanho real | Aprovado | Asa larga e faixa ciano continuam legíveis. |
| Contraste no cenário | Aprovado | Azul-marinho/ciano separam a Vanguard da floresta e dos inimigos magenta. |
| Identidade de jogador | Aprovado | O emissor ciano cria leitura imediata durante o tiro. |
| Ocupação vertical | Aprovado com revisão | Só 23 dos 40 px são usados; a nave perde presença heroica. |
| Detalhe após redução | Aprovado com revisão | Parte dos painéis vira ruído de um pixel e não deve orientar animações. |
| Uso no protótipo | Aprovado | Integrado como sprite `player` para avaliação contínua. |
| Matriz de animação | Adiado | Exige uma versão mais alta, com fuselagem e motores simplificados. |

### Decisão

A Vanguard v1 está aprovada como **sprite-base de protótipo** e passa a substituir o fallback procedural durante os testes. Ela não está aprovada como matriz final da spritesheet de combate.

Antes de animar, produzir uma revisão v2 que preserve aproximadamente 30 px de largura, aumente o corpo útil para 28–32 px de altura e reduza os painéis internos a três massas principais: casco, faixa de energia e motores. O próximo gate de elenco pode avançar para Basic, Fast e Carrier sem depender dessa revisão.

## GEN-004 — Sprite-base individual do Basic

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex + redução determinística com nearest-neighbor |
| Referências | `assets/concepts/forest-silhouette-sheet-v1.png` e `assets/concepts/forest-vertical-slice-board-v1.png` |
| Fonte gerada | `assets/slice/forest/enemies/enemy-basic-source-v1.png` |
| Fonte | 1254 × 1254 px, `Format32bppArgb`, 688.563 bytes |
| SHA-256 da fonte | `73120548D28D114D7440F71A39F8D22933A8662DF02389EAFD103E7E35F4BBAC` |
| Base reduzida | `assets/slice/forest/enemies/enemy-basic-base-v1.png` |
| Base | 28 × 28 px, `Format32bppArgb`, 1.008 bytes |
| SHA-256 da base | `456C93BDD120E3300AA69C4C36CC9E1912AD1BB7F26DC067ECB8DD53082CCE0D` |
| Prancha de QA | `docs/asset-previews/enemy-basic-base-v1-preview.png` |
| SHA-256 da prancha | `6EABC75A912EE4C468DAA7A49E73F4B0004465054808C5F2842445AF3E5A8646` |
| Status | `prototype-approved` |

### Prompt de geração

```text
Use case: background-extraction
Asset type: single production-source enemy sprite cutout for a 2D vertical shoot-em-up
Input images: Image 1 is the approved silhouette reference; use only the second-row Basic enemy identity. Image 2 is the material and color reference. Create a new isolated asset, not a crop and not a contact sheet.
Primary request: produce exactly one original Basic enemy fighter, perfectly centered, strict top-down view, facing downward toward the player, on a genuinely transparent background. Simplify it for excellent readability when reduced to a 28 by 28 logical-pixel frame and rendered at 24 by 24.
Subject: compact alien drone with a short squat armored diamond silhouette, distinctly wider than tall, clipped triangular side wings, one large circular magenta emitter in the lower/front half, a compact graphite-violet central body, and two tiny cyan-violet mechanical accents. The emitter must be part of the hull and must not resemble a detached projectile. Left-right symmetry is required.
Style/medium: crisp low-resolution-inspired 2D game sprite source, hard clean outer contour, large simple color blocks, only essential panel divisions, subtle top-down lighting, no photorealism and no voxel art.
Composition/framing: one enemy only; square canvas; generous transparent padding; exact top-down orthographic camera; craft occupies roughly 72 percent of canvas width and 58 percent of canvas height; visual center and pivot centered.
Color palette: graphite, deep violet, restrained lavender-gray, hostile magenta #F20AAE; no amber and no dominant cyan.
Constraints: true alpha transparency outside the craft; no checkerboard baked in; no background color; no floor; no shadow; no outer glow; no text; no label; no logo; no watermark; no projectiles; no UI; no alternate views; no animation frames; no perspective tilt; no asymmetry; no detached particles. Preserve a bold diamond silhouette that survives solid-black conversion and 28 by 28 reduction.
Avoid: generic modern aircraft, tall needle shape, long fuselage, swept jet wings, excessive greebles, realistic cockpit, long exhaust, soft fuzzy edges, cropped wing tips, multiple ships, resemblance to the Fast enemy or golden Carrier.
```

### Processo e avaliação

O alpha maior que 8 delimitou a fonte em 1088 × 809 px. O conteúdo foi reduzido proporcionalmente para 26 × 19 e centralizado em `x=1, y=4` dentro da célula 28 × 28.

| Critério | Resultado | Observação |
|---|---|---|
| Transparência real | Aprovado | Cantos com alpha zero, sem halo ou fundo incorporado. |
| Silhueta | Aprovado | Massa curta, losangular e mais larga que alta. |
| Distinção do Fast | Aprovado | Não possui corpo de agulha nem leitura vertical dominante. |
| Emissor magenta | Aprovado | Permanece como foco hostil mesmo no render 24 × 24. |
| Contraste na floresta | Aprovado | Cinza-violeta e magenta se destacam sem competir com os tiros. |
| Repetição em formação | Aprovado | Vários Basics continuam identificáveis sem formar manchas excessivas. |
| Uso no protótipo | Aprovado | Integrado como `enemy_basic` no Canvas da Fase 1. |
| Matriz de animação | Adiado | A folha técnica será montada somente após Fast e Carrier passarem pelo mesmo gate. |

### Decisão

O Basic v1 está aprovado como sprite-base do protótipo. A forma e o emissor sobreviveram melhor à redução que os painéis internos; nas futuras animações, somente emissor, leve inclinação de asas e flash de dano devem variar.

O próximo gate é o Fast: célula 24 × 28, render 20 × 24, silhueta vertical de agulha/ferrão e teste lado a lado com o Basic.

## GEN-005 — Sprite-base individual do Fast

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex + extração e redução determinísticas |
| Referências | `assets/concepts/forest-silhouette-sheet-v1.png` e `assets/concepts/forest-vertical-slice-board-v1.png` |
| Primeira saída | `assets/slice/forest/enemies/enemy-fast-source-v1.png` — rejeitada, sem alpha |
| Fonte corrigida | `assets/slice/forest/enemies/enemy-fast-source-v2.png` |
| Fonte corrigida | 1024 × 1536 px, `Format32bppArgb`, 1.320.195 bytes |
| SHA-256 da fonte | `E8F5CDC897C64A326878836D78C8466A7EC84785835FC0C9993047FEC11E2061` |
| Redução proporcional | `assets/slice/forest/enemies/enemy-fast-base-v1.png` — rejeitada por largura insuficiente |
| Base aprovada | `assets/slice/forest/enemies/enemy-fast-base-v2.png` |
| Base aprovada | 24 × 28 px, `Format32bppArgb`, 695 bytes |
| SHA-256 da base | `B953D921E8B5822D382258CF5255D6C4E768683652EA37FBAAC07684657587C1` |
| Prancha de QA | `docs/asset-previews/enemy-fast-base-v2-preview.png` |
| SHA-256 da prancha | `0869D49520D0ABCD1D5B9F281AE98A9A9F6DF45B773E24531C596CF9836D2831` |
| Status | `prototype-approved` |

### Prompt de geração

```text
Use case: background-extraction
Asset type: single production-source enemy sprite cutout for a 2D vertical shoot-em-up
Input images: Image 1 is the approved silhouette reference; use only the third-row Fast enemy identity. Image 2 is the material and color reference. Create a new isolated asset, not a crop and not a contact sheet.
Primary request: produce exactly one original Fast enemy interceptor, perfectly centered, strict top-down view, pointing downward toward the player, on a genuinely transparent background. Simplify it for excellent readability when reduced to a 24 by 28 logical-pixel frame and rendered at 20 by 24.
Subject: extremely narrow alien needle/fang drone, distinctly taller than wide, with a long sharp central spine, two small hooked side fins kept close to the body, one compact circular magenta emitter near the upper-middle, and a short bright magenta energy blade running toward the downward tip. The silhouette must communicate speed and fragility, with minimal lateral mass. Left-right symmetry is required.
Style/medium: crisp low-resolution-inspired 2D game sprite source, hard clean outer contour, three large simple material blocks, minimal internal panel divisions, subtle top-down lighting, no photorealism and no voxel art.
Composition/framing: one enemy only; vertical canvas; generous transparent padding; exact top-down orthographic camera; craft occupies roughly 42 percent of canvas width and 78 percent of canvas height; visual center and pivot centered.
Color palette: graphite, near-black violet, restrained lavender-gray, hostile magenta #F20AAE; no amber and no dominant cyan.
Constraints: true alpha transparency outside the craft; no checkerboard baked in; no background color; no floor; no shadow; no outer glow; no text; no label; no logo; no watermark; no projectiles; no UI; no alternate views; no animation frames; no perspective tilt; no asymmetry; no detached particles. Preserve a narrow vertical silhouette that survives solid-black conversion and 24 by 28 reduction.
Avoid: generic modern aircraft, broad diamond body, wide wings, squat proportions, circular carrier shape, excessive greebles, realistic cockpit, long exhaust flame, soft fuzzy edges, cropped tips, multiple ships, resemblance to the Basic enemy or golden Carrier.
```

### Tentativa de correção do alpha

```text
Use case: background-extraction
Asset type: corrected transparent production-source sprite cutout
Input images: Image 1 is the edit target.
Primary request: remove only the entire white-and-light-gray checkerboard backdrop and replace it with genuine transparent alpha. Preserve the exact Fast enemy craft, exact outline, silhouette, orientation, proportions, colors, emitter, energy strips, placement and scale unchanged.
Constraints: true transparent pixels everywhere outside the craft; keep every part of the craft opaque or naturally antialiased; no checkerboard baked in; no solid background; no shadow; no glow outside the outline; no new elements; no text; no logo; no watermark; do not crop any tip.
Avoid: redesign, recoloring, rotation, resizing, moving the craft, erasing fins, adding projectiles, replacing the background with black or white.
```

As duas saídas do ImageGen vieram em `Format24bppRgb`. A transparência final foi recuperada pelo script reprodutível `scripts/extract-light-background.py`, que remove apenas pixels claros e neutros conectados às bordas. Assim, o núcleo branco fechado pelo contorno do emissor foi preservado.

### Processo e avaliação

1. O conteúdo corrigido foi delimitado em `x=339, y=192, w=348, h=1102`.
2. A redução proporcional produziu somente 8 × 26 px e foi rejeitada por perder as barbatanas.
3. A base v2 foi normalizada para um retângulo de desenho 12 × 26; após o alpha threshold, os bounds visíveis são `x=6, y=2, w=12, h=24`.
4. O Canvas renderiza a célula 24 × 28 em 20 × 24.

| Critério | Resultado | Observação |
|---|---|---|
| Transparência real | Aprovado após extração | Cantos com alpha zero; sem fundo ou halo visível. |
| Silhueta vertical | Aprovado | Corpo de ferrão é imediatamente distinto do Basic. |
| Emissor magenta | Aprovado | Permanece visível em escala real e durante movimento. |
| Largura proporcional v1 | Reprovado | Oito pixels não sustentaram barbatanas e emissor. |
| Largura normalizada v2 | Aprovado | Doze pixels mantêm fragilidade sem sumir na floresta. |
| Comparação com Basic | Aprovado | Basic lê como losango pesado; Fast como ameaça fina e veloz. |
| Uso no protótipo | Aprovado | Integrado como `enemy_fast` na Fase 1. |
| Matriz de animação | Adiado | A folha será montada após o Carrier concluir o gate. |

### Decisão

O Fast v2 está aprovado como sprite-base do protótipo. A normalização horizontal é intencional e deve ser repetida em todos os seus frames para impedir oscilação de largura durante a animação.

O próximo gate é o Carrier: célula 40 × 40, render inicial compatível com o inimigo especial atual e leitura dourada ampla, sem confusão com power-up ou projétil.

## GEN-006 — Sprite-base individual do Carrier

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex + extração e redução determinísticas |
| Referências | `assets/concepts/forest-silhouette-sheet-v1.png` e `assets/concepts/forest-vertical-slice-board-v1.png` |
| Primeira saída | `assets/slice/forest/enemies/enemy-carrier-source-v1.png` — rejeitada, sem alpha |
| Fonte corrigida | `assets/slice/forest/enemies/enemy-carrier-source-v2.png` |
| Fonte corrigida | 1254 × 1254 px, `Format32bppArgb`, 1.619.332 bytes |
| SHA-256 da fonte | `F66B06130AA42A8AC88B26148AABD48A5B54157B52FF53D6EDD125F752470A17` |
| Base aprovada | `assets/slice/forest/enemies/enemy-carrier-base-v1.png` |
| Base aprovada | 40 × 40 px, `Format32bppArgb`, 2.483 bytes |
| SHA-256 da base | `8C3D4C40EA9B7C03A34EE20CF7F7A553B039F498C895690BA4F9C9D2374C757F` |
| Prancha de QA | `docs/asset-previews/enemy-carrier-base-v1-preview.png` |
| SHA-256 da prancha | `0E36C3F7C329CAB9F3DD4A27FFBE4193CE65E42DA59B4E8A0C39CB96C180E86A` |
| Status | `prototype-approved` |

### Prompt de geração

```text
Use case: background-extraction
Asset type: single production-source special-enemy sprite cutout for a 2D vertical shoot-em-up
Input images: Image 1 is the approved silhouette reference; use only the fourth-row golden Carrier identity. Image 2 is the material, palette and gameplay-role reference. Create a new isolated asset, not a crop and not a contact sheet.
Primary request: produce exactly one original golden Carrier supply craft, perfectly centered, strict top-down view, pointing downward toward the player, on a genuinely transparent background. Simplify it for excellent readability when reduced to a 40 by 40 logical-pixel frame and rendered around 32 by 32.
Subject: broad armored supply drone with a thick vertical oval/capsule central hull, a large amber energy window embedded in the center, two short mechanical connectors, and two incomplete golden crescent arms curving around the left and right sides without touching the hull. It must be the widest and most massive common unit, visibly valuable but still an enemy spacecraft. Add a small dark forward keel at the downward edge. Left-right symmetry is required.
Style/medium: crisp low-resolution-inspired 2D game sprite source, hard clean outer contour, large simple bronze-and-gold material blocks, minimal panel divisions, subtle top-down lighting, no photorealism and no voxel art.
Composition/framing: exactly one craft; square canvas; generous transparent padding; exact top-down orthographic camera; total craft including crescent arms occupies roughly 82 percent of canvas width and 68 percent of canvas height; visual center and pivot centered.
Color palette: dark bronze, graphite joints, golden yellow, amber #FFB703, tiny pale-yellow highlights; no magenta, no green crystal, no dominant cyan.
Constraints: true alpha transparency outside and between the crescent arms and central hull; no checkerboard baked in; no background color; no floor; no shadow; no outer glow; no drop item; no text; no label; no logo; no watermark; no projectiles; no UI; no alternate views; no animation frames; no perspective tilt; no asymmetry; no detached particles. Preserve the capsule-plus-two-crescents silhouette in solid black and at 40 by 40 reduction.
Avoid: collectible coin, gem, shield icon, power-up pickup, circular bullet, treasure chest, generic satellite, full closed ring, thin needle craft, broad triangular wings, excessive greebles, long exhaust, soft fuzzy edges, cropped crescents, multiple ships, resemblance to Basic or Fast.
```

### Processo e avaliação

A saída do ImageGen veio em `Format24bppRgb`. O fundo foi extraído com `scripts/extract-light-background.py`, preservando os vazios entre os crescentes e o casco. O conteúdo corrigido foi delimitado em `x=81, y=215, w=1092, h=808`, reduzido proporcionalmente para 38 × 28 e centralizado em `x=1, y=6` dentro da célula 40 × 40.

| Critério | Resultado | Observação |
|---|---|---|
| Transparência real | Aprovado após extração | Cantos e espaços internos dos crescentes possuem alpha zero. |
| Silhueta | Aprovado | Cápsula e dois arcos formam a maior largura do elenco-base. |
| Núcleo âmbar | Aprovado | Lê como carga embutida no casco, não como pickup solto. |
| Contraste na floresta | Aprovado | Dourado permanece visível sobre áreas claras e escuras. |
| Comparação com inimigos | Aprovado | É mais largo e valioso que Basic/Fast sem parecer chefe. |
| Comparação com recompensa | Aprovado | O power-up só aparece como objeto separado após a destruição. |
| Canvas atual | Aprovado | Render 28 × 28 preserva identidade sem mudar colisão nesta etapa. |
| Render final planejado | Pendente | A especificação reserva 32 × 32 para revisão conjunta com hitbox. |
| Regra de spawn | Preservada | O gancho temporário de QA foi removido; continuam necessários dez abates. |

### Decisão

O Carrier v1 está aprovado como sprite-base do protótipo. A animação deve enfatizar uma pulsação discreta do núcleo e abertura de poucos pixels nos crescentes, mantendo pivô, largura e espaços internos estáveis.

Com Vanguard, Basic, Fast e Carrier testados em tamanho real, o gate de silhuetas do elenco-base está concluído. A próxima etapa é revisar a Vanguard v2 e então montar as spritesheets técnicas de animação com frames determinísticos.

## GEN-007 — Revisão Vanguard v2

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Ferramenta | ImageGen integrado do Codex + extração e redução determinísticas |
| Referências | `assets/slice/forest/ships/ship-vanguard-source-v1.png` e `assets/concepts/forest-silhouette-sheet-v1.png` |
| Fonte corrigida | `assets/slice/forest/ships/ship-vanguard-source-v2.png` |
| Fonte corrigida | 1122 × 1402 px, `Format32bppArgb`, 1.262.576 bytes |
| SHA-256 da fonte | `BD7DBE498EDFD923178DF7964805E7EE994BD8A62F65E074C45D673C7E09018D` |
| Base aprovada | `assets/slice/forest/ships/ship-vanguard-base-v2.png` |
| Base aprovada | 32 × 40 px, `Format32bppArgb`, 1.558 bytes |
| SHA-256 da base | `64F7A3227409C5212BC18EB966486987D67DE041F71BA2550C901779D75B801B` |
| Comparação v1/v2 | `docs/asset-previews/vanguard-base-v2-comparison.png` |
| SHA-256 da comparação | `6790EFF830B42DB69DE103AFCF869AD38C1C28E5AAB2C26A6FD4E51D1480ECA0` |
| Status | `prototype-approved` |

### Prompt de geração

```text
Use case: background-extraction
Asset type: revised single production-source player sprite cutout for a 2D vertical shoot-em-up
Input images: Image 1 is the current Vanguard v1 whose identity, palette and top-down orientation must be preserved. Image 2 is the approved silhouette family reference. Generate a revised isolated Vanguard v2, not a crop, not a contact sheet and not an animation sheet.
Primary request: redesign the Vanguard v1 to have stronger hero presence inside a 32 by 40 logical frame. Keep approximately the same broad wing width but extend and simplify the central fuselage and compact engines so the final opaque content can occupy about 30 pixels wide by 30 to 32 pixels tall after reduction.
Subject: human Vanguard interceptor facing upward, strict top-down orthographic view; broad stable leaf/T silhouette; longer central navy nose and fuselage; balanced open wings attached to the body; two compact cyan engine blocks integrated at the lower edge; one bold cyan energy strip running down the center; restrained off-white armor wedge. Use only three dominant visual masses at thumbnail scale: dark navy hull, cyan energy-and-engines, small off-white armor accent. Keep exact left-right symmetry.
Style/medium: crisp low-resolution-inspired 2D game sprite source with clean hard contour, large simple planar blocks and drastically reduced greebles. The design must reduce cleanly to pixel art; no thin panel lines that become one-pixel noise.
Composition/framing: exactly one ship, vertical canvas, centered pivot, generous transparent padding, craft aspect ratio near 1:1 rather than extremely wide and flat; the ship should be visibly taller than v1 while retaining broad wings.
Color palette: deep navy, charcoal, cyan #00E5FF, small off-white highlight; no magenta or amber.
Constraints: genuinely transparent alpha outside the ship; no checkerboard baked in; no background; no floor; no cast shadow; no outer glow; no long flame trails; no text; no label; no logo; no watermark; no projectiles; no UI; no alternate views; no animation frames; no perspective tilt; no asymmetry; no detached particles; all wing tips and engine blocks fully visible.
Avoid: changing faction identity, generic real-world jet, swept thin wings, short flat fuselage, excessive greebles, realistic cockpit glass, long exhaust, fuzzy edges, multiple ships. The central body and engines must remain recognizable after a 32 by 40 nearest-neighbor reduction.
```

### Processo e comparação

A saída veio com checkerboard opaco e foi processada por `scripts/extract-light-background.py`. O conteúdo transparente resultante possui proporção 0,961, permitindo redução proporcional sem deformação. A fonte foi delimitada em `x=37, y=153, w=1044, h=1086` e reduzida para 30 × 31 em `x=1, y=4` dentro da célula 32 × 40.

| Critério | Vanguard v1 | Vanguard v2 | Resultado |
|---|---:|---:|---|
| Largura útil | 30 px | 30 px | Identidade larga preservada. |
| Altura útil | 23 px | 31 px | Presença heroica corrigida. |
| Ocupação vertical da célula | 57,5% | 77,5% | V2 aprovada. |
| Motores | Pequenos e delicados | Dois blocos ciano claros | V2 mais legível. |
| Massa central | Baixa e fragmentada | Longa e contínua | V2 mais estável. |
| Ruído interno | Alto após redução | Menor, com três grupos dominantes | V2 mais animável. |

### Avaliação no Canvas

| Critério | Resultado | Observação |
|---|---|---|
| Transparência real | Aprovado | Alpha zero nos cantos e sem halo. |
| Contraste na floresta | Aprovado | Contorno azul-marinho e faixa ciano funcionam em áreas claras e escuras. |
| Relação com inimigos | Aprovado | A nave do jogador tem mais altura e autoridade que Basic/Fast. |
| Linha de tiro | Aprovado | Fuselagem e disparos compartilham eixo sem ocultar a leitura do casco. |
| Presença heroica | Aprovado | V2 deixa de parecer achatada no terço inferior da tela. |
| Substituição da v1 | Aprovado | `player` agora carrega a base v2; regras e colisão não foram alteradas. |

### Decisão

A Vanguard v2 substitui a v1 como sprite-base oficial do protótipo. A v1 permanece apenas como referência histórica e comparação visual.

O elenco-base está pronto para animação. O próximo passo é montar a primeira spritesheet técnica da Vanguard usando a v2 como matriz: quatro frames de idle, dois de fire, dois de bank left, dois de bank right, um de hit e um frame reservado.

## GEN-008 — Spritesheet técnica de combate da Vanguard

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a base aprovada GEN-007 |
| Matriz | `assets/slice/forest/ships/ship-vanguard-base-v2.png` |
| Gerador | `scripts/build-vanguard-combat-sheet.py` |
| Spritesheet | `assets/slice/forest/ships/ship-vanguard-combat-v1.png` |
| Dimensões | 192 × 80 px — grid 6 × 2, células 32 × 40 |
| Tamanho | 6.666 bytes |
| SHA-256 | `982FB9442396EC43FE3B9DA6925866382C02A02005FBF086DD543092BEAE3996` |
| Preview | `docs/asset-previews/vanguard-combat-sheet-v1-preview.png` |
| SHA-256 do preview | `BE310EDFAB18DA31C811A0BE5F6F115F1C4CB1692690C3CE82F0D8B40135FE44` |
| Status | `prototype-approved` |

### Decisão de produção

Não foi feita uma nova geração no ImageGen nesta etapa. A arte-base continua sendo a saída aprovada do ImageGen em GEN-007; os frames foram derivados deterministicamente para garantir que contorno, pivô, célula e identidade não mudem entre quadros.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | idle 1 | Energia ciano em 78%. |
| 1 | idle 2 | Energia ciano em 94%. |
| 2 | idle 3 | Energia ciano em 110%. |
| 3 | idle 4 | Retorno da energia para 94%. |
| 4 | fire 1 | Energia intensificada e muzzle curto. |
| 5 | fire 2 | Pico de energia e muzzle avançado em um pixel. |
| 6 | bank left 1 | Casco estreitado e deslocado para a esquerda. |
| 7 | bank left 2 | Segundo pulso de luminosidade no bank esquerdo. |
| 8 | bank right 1 | Espelho funcional do deslocamento para a direita. |
| 9 | bank right 2 | Segundo pulso de luminosidade no bank direito. |
| 10 | hit | Flash coral/branco mantendo o mesmo alpha. |
| 11 | reservado | Célula totalmente transparente. |

### Integração no runtime

O `Player` agora mantém relógio de animação e timers breves de disparo/dano. A prioridade visual é `hit → bank → fire → idle`. O recorte usa origem de 32 × 40 e só é ativado quando `player` possui pelo menos 192 × 80; assets estáticos, fallbacks procedurais e outras naves continuam no caminho anterior.

| Verificação | Resultado |
|---|---|
| Uma única célula desenhada no Canvas | Aprovado |
| Idle durante voo estável | Aprovado |
| Fire sincronizado ao disparo automático | Aprovado |
| Bank acionado pelo deslocamento horizontal real | Aprovado |
| Hit com prioridade máxima | Aprovado por teste automatizado |
| Reset dos timers entre tentativas | Aprovado por teste automatizado |
| Fallback de sprite estático | Preservado |
| Colisão e dimensões do jogador | Inalteradas |

### Próximo passo

Montar a spritesheet do Basic com quatro células 28 × 28: dois frames idle e dois frames de telegraph. Depois integrar o mesmo recorte técnico ao render dos inimigos sem afetar os tipos que ainda usam sprite estático.

## GEN-009 — Spritesheet de voo e telegraph do Basic

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a base aprovada GEN-004 |
| Matriz | `assets/slice/forest/enemies/enemy-basic-base-v1.png` |
| Gerador | `scripts/build-basic-flight-sheet.py` |
| Spritesheet | `assets/slice/forest/enemies/enemy-basic-flight-v1.png` |
| Dimensões | 112 × 28 px — grid 4 × 1, células 28 × 28 |
| Tamanho | 1.568 bytes |
| SHA-256 | `7E283B7ADED2380DC56F328E3E790056B0523038AC2827F0B93BAF3AF0BD00C2` |
| Preview | `docs/asset-previews/enemy-basic-flight-v1-preview.png` |
| SHA-256 do preview | `C2B64DC94E499DD92E790F509F2836FBAD2FFAD7DBCE116161B3E84FE83339E1` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve nova geração no ImageGen. Os quatro frames derivam da arte-base aprovada do Basic, preservando contorno, alpha, pivô e massa visual. Apenas a energia magenta varia; assim, formações continuam estáveis e não apresentam o flicker de geometria observado no cenário antigo.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | idle 1 | Emissor magenta reduzido a 78%. |
| 1 | idle 2 | Emissor magenta em 104%. |
| 2 | telegraph 1 | Carga intensificada e núcleo curto no eixo de tiro. |
| 3 | telegraph 2 | Pico branco-magenta imediatamente antes do disparo. |

### Integração no runtime

O `Enemy` seleciona os dois frames idle a 8 fps. Quando o cronômetro de tiro entra nos últimos 240 ms, o Basic passa para os frames 2 e 3. O disparo, a velocidade, o HP, a caixa de colisão e o tamanho renderizado de 24 × 24 permanecem inalterados. O recorte só é ativado para `type === 'basic'` e para uma imagem com as dimensões esperadas; todos os demais inimigos e fallbacks continuam estáticos.

| Verificação | Resultado |
|---|---|
| Grid 4 × 1 e células 28 × 28 | Aprovado |
| Alpha e silhueta estáveis | Aprovado |
| Idle alternando em 8 fps | Aprovado por teste automatizado |
| Telegraph sincronizado aos 240 ms finais | Aprovado por teste automatizado |
| Uma única célula enviada ao Canvas | Aprovado |
| Cadência, colisão e regras de combate | Inalteradas |
| Caminho estático dos outros inimigos | Preservado por teste automatizado |

### Próximo passo

Montar a spritesheet técnica do Fast com dois frames idle e dois frames de impulso/ataque, preservando sua silhueta vertical aprovada e o caminho estático dos inimigos restantes.

## GEN-010 — Spritesheet de voo e ataque do Fast

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a base v2 aprovada |
| Matriz | `assets/slice/forest/enemies/enemy-fast-base-v2.png` |
| Gerador | `scripts/build-fast-flight-sheet.py` |
| Spritesheet | `assets/slice/forest/enemies/enemy-fast-flight-v1.png` |
| Dimensões | 96 × 28 px — grid 4 × 1, células 24 × 28 |
| Tamanho | 1.166 bytes |
| SHA-256 | `FECED116458583EBC7EC677F3AB25C9ED5F2F5702C3C40CAC0EC5C018602E0C4` |
| Preview | `docs/asset-previews/enemy-fast-flight-v1-preview.png` |
| SHA-256 do preview | `02E144004C43E8BF2ECE2E6B90A4CFBE9FB250CBB5B99961697566373BC1D5E8` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve nova geração no ImageGen. A folha deriva deterministicamente do Fast v2 aprovado, com variação apenas na energia magenta. O contorno, a largura útil, o pivô e a leitura vertical permanecem idênticos entre frames.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | idle 1 | Energia magenta em 82%. |
| 1 | idle 2 | Energia magenta em 108%. |
| 2 | ataque 1 | Núcleo e emissor entram em carga. |
| 3 | ataque 2 | Pico branco-magenta nos 90 ms finais. |

### Integração no runtime

O Fast usa o mesmo seletor técnico do Basic, mas com célula de 24 × 28 e janela de ataque de 180 ms. Os frames 2 e 3 precedem o disparo direcionado; deslocamento senoidal, velocidade, HP, cadência, colisão e tamanho renderizado de 20 × 24 não foram alterados.

| Verificação | Resultado |
|---|---|
| Grid 4 × 1 e células 24 × 28 | Aprovado |
| Alpha, silhueta e pivô estáveis | Aprovado |
| Idle alternando em 8 fps | Aprovado por teste automatizado |
| Ataque sincronizado aos 180 ms finais | Aprovado por teste automatizado |
| Recorte específico por tipo | Aprovado |
| Caminho estático dos demais inimigos | Preservado por teste automatizado |
| Regras e colisão | Inalteradas |

### Próximo passo

Montar a spritesheet do Carrier com quatro frames idle e dois de alerta/drop, preservando sua aura dourada e o tratamento estático dos arquétipos ainda não animados.

## GEN-011 — Spritesheet de voo e impacto do Carrier

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a base aprovada do Carrier |
| Matriz | `assets/slice/forest/enemies/enemy-carrier-base-v1.png` |
| Gerador | `scripts/build-carrier-flight-sheet.py` |
| Spritesheet | `assets/slice/forest/enemies/enemy-carrier-flight-v1.png` |
| Dimensões | 240 × 40 px — grid 6 × 1, células 40 × 40 |
| Tamanho | 8.432 bytes |
| SHA-256 | `0E0BBC6ABBB60B1C05310F05DA1DA8D751CE5F2660ED3F8ABDCBAE61A7CF540F` |
| Preview | `docs/asset-previews/enemy-carrier-flight-v1-preview.png` |
| SHA-256 do preview | `B765E21064232A1303E2421C3E4C31D874B741467FC749CD4B1916D5AAF7D5EF` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve uma nova chamada ao ImageGen. A folha foi derivada deterministicamente da base aprovada. O tratamento altera apenas a energia dourada e o feedback de impacto; alpha, contorno, pivô e massa visual permanecem estáveis.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | idle 1 | Energia dourada em 76%. |
| 1 | idle 2 | Energia dourada em 94%. |
| 2 | idle 3 | Pico dourado em 110%. |
| 3 | idle 4 | Retorno da energia para 94%. |
| 4 | hit 1 | Casco dourado aquecido e núcleo verde de drop. |
| 5 | hit 2 | Flash branco-dourado máximo com núcleo verde preservado. |

### Integração no runtime

O Carrier alterna os quatro frames idle a 8 fps. Ao receber dano, os frames 4 e 5 têm prioridade durante os 80 ms do `hitFlashTimer`. A aura procedural dourada continua ativa. A arte é exibida em 32 × 32 para reforçar a leitura especial, enquanto a caixa física original de 28 × 28, HP, velocidade, trajetória, tiros e drop garantido permanecem inalterados.

| Verificação | Resultado |
|---|---|
| Grid 6 × 1 e células 40 × 40 | Aprovado |
| Silhueta, alpha e pivô estáveis | Aprovado |
| Ciclo idle de quatro frames | Aprovado por teste automatizado |
| Dois estágios de hit com prioridade | Aprovado por teste automatizado |
| Aura dourada existente | Preservada |
| Caixa física e regras de drop | Inalteradas |
| Caminho estático dos demais inimigos | Preservado |

### Próximo passo

Produzir e integrar a spritesheet do projétil primário da Vanguard, fechando o primeiro conjunto animado jogador → tiro → inimigos da Fase 1.

## GEN-012 — Spritesheet do projétil primário da Vanguard

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística a partir da especificação técnica do fallback procedural |
| Referência | `createPlayerBulletSprite()` em `js/sprites/commonSprites.js` |
| Gerador | `scripts/build-vanguard-primary-projectile.py` |
| Spritesheet | `assets/slice/forest/projectiles/projectile-vanguard-primary-v1.png` |
| Dimensões | 24 × 20 px — grid 3 × 1, células 8 × 20 |
| Tamanho | 180 bytes |
| SHA-256 | `9284D2641F001FE20DC7B78F6CD4D1738C1C43B63ABE6B25629EE41E530D6177` |
| Preview | `docs/asset-previews/projectile-vanguard-primary-v1-preview.png` |
| SHA-256 do preview | `D8639EADE7766199559D1087A4196A4924815D1F4286136C328DA6226690E02B` |
| Status | `prototype-approved` |

### Decisão de produção

Não foi necessária uma nova geração no ImageGen. O asset foi construído deterministicamente a partir do projétil procedural existente: corpo ciano de quatro pixels, núcleo branco e render 6 × 14. A nova margem da célula permite pulsar a cauda sem modificar a geometria física do tiro.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | energia 1 | Ciano reduzido e cauda curta. |
| 1 | energia 2 | Núcleo mais claro e cauda média. |
| 2 | energia 3 | Pico branco-ciano e cauda longa. |

### Integração no runtime

`Bullet` usa `lifetime` para selecionar os três frames a 18 fps somente quando a chave resolvida é `bullet_player` e a imagem possui o grid esperado. Sprites específicos de outras armas, mísseis e tiros inimigos continuam no caminho estático. A renderização respeita as dimensões já fornecidas por cada nível de tiro; posição, trajetória, velocidade, dano e bounds não mudam.

| Verificação | Resultado |
|---|---|
| Grid 3 × 1 e células 8 × 20 | Aprovado |
| Alpha e eixo central | Aprovado |
| Ciclo de 18 fps | Aprovado por teste automatizado |
| Bounds após atualização | Inalterados por teste automatizado |
| Fallback procedural | Preservado |
| Regras da arma e dano | Inalteradas |

### Próximo passo

Produzir a spritesheet do projétil inimigo comum, criando uma linguagem complementar magenta para Basic e Fast sem reduzir a legibilidade do tiro ciano da Vanguard.

## GEN-013 — Spritesheet do projétil inimigo comum

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística a partir da linguagem hostil e do fallback procedural |
| Referência | `createEnemyBulletSprite()` em `js/sprites/commonSprites.js` |
| Gerador | `scripts/build-enemy-common-projectile.py` |
| Spritesheet | `assets/slice/forest/projectiles/projectile-enemy-common-v1.png` |
| Dimensões | 48 × 12 px — grid 4 × 1, células 12 × 12 |
| Tamanho | 187 bytes |
| SHA-256 | `6640EA1C8225ACBE85AC88ADC00AEF13F116D8A0B0F6B7410CE0920BDAC78E06` |
| Preview | `docs/asset-previews/projectile-enemy-common-v1-preview.png` |
| SHA-256 do preview | `D15D58DCB52C5C0FCD8D0B4C327A366511528971BDDCD1144A2C94F1431F3484` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve chamada ao ImageGen. O orbe foi construído deterministicamente com base no projétil procedural existente e na assinatura magenta já aprovada para Basic e Fast. A massa octogonal permanece fixa; somente um pixel de corona semitransparente percorre quatro posições cardeais.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | pulso norte | Corona acima do núcleo. |
| 1 | pulso leste | Corona à direita do núcleo. |
| 2 | pulso sul | Corona abaixo do núcleo. |
| 3 | pulso oeste | Corona à esquerda do núcleo. |

### Integração no runtime

Os projéteis inimigos comuns selecionam os quatro frames a 12 fps usando `lifetime`. O recorte só é ativado para `bullet_enemy` com grid válido. Projéteis pesados continuam carregando `bullet_enemy_heavy`; mísseis, tiros de jogador e sprites específicos permanecem isolados. Dimensões renderizadas, hitbox, dano e trajetória não foram alterados.

| Verificação | Resultado |
|---|---|
| Grid 4 × 1 e células 12 × 12 | Aprovado |
| Núcleo e massa principal estáveis | Aprovado |
| Ciclo cardinal em 12 fps | Aprovado por teste automatizado |
| Contraste com o laser ciano | Aprovado |
| Caminho do projétil pesado | Preservado |
| Regras de combate | Inalteradas |

### Próximo passo

Produzir a spritesheet do pickup de power-up com seis frames, completando a sequência visual Carrier → impacto → drop → coleta.

## GEN-014 — Spritesheet do pickup de POWER

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística a partir do fallback procedural e da assinatura do Carrier |
| Referência | `createPowerupSprite()` em `js/sprites/commonSprites.js` |
| Gerador | `scripts/build-powerup-pickup-sheet.py` |
| Spritesheet | `assets/slice/forest/pickups/pickup-power-v1.png` |
| Dimensões | 144 × 24 px — grid 6 × 1, células 24 × 24 |
| Tamanho | 460 bytes |
| SHA-256 | `EDA776AE1B55C2D1EFC67008A92498AB5EF5A915BD654E920B5F5739C6BB37EB` |
| Preview | `docs/asset-previews/pickup-power-v1-preview.png` |
| SHA-256 do preview | `C1629D4ECB7775EFC231883A441D6B24B1EF6A388F0F8C8224652C269C2D672A` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve chamada ao ImageGen. O pickup foi reconstruído deterministicamente a partir do fallback procedural: cápsula dourada, placa escura e letra `P`. A linguagem verde do núcleo conecta visualmente o item aos frames de impacto do Carrier.

### Mapa de frames

| Índice | Clip | Tratamento |
|---:|---|---|
| 0 | glint norte | Dourado médio, `P` verde e brilho superior. |
| 1 | glint nordeste | Dourado claro e brilho à direita superior. |
| 2 | glint sudeste | Pico dourado e brilho à direita inferior. |
| 3 | glint sul | Dourado médio e brilho inferior. |
| 4 | glint sudoeste | Dourado claro e brilho à esquerda inferior. |
| 5 | glint noroeste | Pico dourado e brilho à esquerda superior. |

### Integração no runtime

`PowerUp` seleciona os seis frames a 10 fps usando seu relógio já existente. A spritesheet é renderizada em 20 × 20 para melhorar presença, mas `width`, `height` e `getBounds()` continuam em 18 × 18. O deslocamento senoidal, a velocidade de queda, a expiração e o efeito concedido na coleta não mudaram. O sprite procedural continua como fallback.

| Verificação | Resultado |
|---|---|
| Grid 6 × 1 e células 24 × 24 | Aprovado |
| Corpo e letra estáveis | Aprovado |
| Glint em seis posições a 10 fps | Aprovado por teste automatizado |
| Bounds de coleta 18 × 18 | Preservados por teste automatizado |
| Aura procedural dourada | Preservada |
| Regras de queda e coleta | Inalteradas |

### Próximo passo

Produzir o primeiro efeito animado transversal da Fase 1: impacto leve de cinco frames para substituir os sparks genéricos quando tiros comuns acertam jogador e inimigos.

## GEN-015 — Spritesheet de impacto leve

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a linguagem ciano/magenta aprovada |
| Gerador | `scripts/build-hit-light-effect.py` |
| Spritesheet | `assets/slice/forest/effects/fx-hit-light-v1.png` |
| Dimensões | 120 × 24 px — grid 5 × 1, células 24 × 24 |
| Tamanho | 317 bytes |
| SHA-256 | `F15BD2090E75318505B56EC49FAB41224DBCF033D7425BE2231FE6BAA4C41CEC` |
| Preview | `docs/asset-previews/fx-hit-light-v1-preview.png` |
| SHA-256 do preview | `E5B663A1C33F7DFBFE5D2B81C59512A54DACCC6E2B6860DDF588D7DF0109BB31` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve chamada ao ImageGen. O efeito foi desenhado deterministicamente para manter timing preciso e leitura em 24 × 24. Os sparks físicos existentes permanecem como detalhes direcionais; a spritesheet acrescenta o núcleo visual consistente do impacto.

### Mapa de frames

| Índice | Momento | Tratamento |
|---:|---|---|
| 0 | contato | Núcleo branco-ciano compacto. |
| 1 | descarga | Cruz ciano/magenta com centro branco. |
| 2 | expansão | Anel quebrado ao redor do núcleo. |
| 3 | ruptura | Estilhaços cardeais e diagonais. |
| 4 | dissipação | Fragmentos magenta semitransparentes. |

### Integração no runtime

`ParticleSystem` agora mantém uma fila curta de `hitEffects`. Cada chamada a `spawnHitSparks()` também inicia a animação de cinco frames a 24 fps. `Game` fornece o `assetLoader` ao render de partículas; se o asset não estiver disponível, os sparks anteriores continuam funcionando como fallback. O efeito não possui colisão e não interfere em dano ou lógica de entidades.

| Verificação | Resultado |
|---|---|
| Grid 5 × 1 e células 24 × 24 | Aprovado |
| Duração total aproximada de 208 ms | Aprovado |
| Progressão e expiração | Aprovadas por teste automatizado |
| Limpeza entre tentativas | Aprovada por teste automatizado |
| Fallback de sparks | Preservado |
| Colisão e dano | Inalterados |

### Próximo passo

Produzir a explosão leve animada de sete frames para inimigos comuns, substituindo o núcleo genérico das explosões sem retirar partículas, anel de choque ou variação cromática por arquétipo.

## GEN-016 — Spritesheet de explosão leve

### Identificação

| Campo | Valor |
|---|---|
| Data | 4 de setembro de 2026 |
| Método | Construção determinística sobre a linguagem de energia da Fase 1 |
| Gerador | `scripts/build-explosion-light-effect.py` |
| Spritesheet | `assets/slice/forest/effects/fx-explosion-light-v1.png` |
| Dimensões | 336 × 48 px — grid 7 × 1, células 48 × 48 |
| Tamanho | 1.402 bytes |
| SHA-256 | `CA2F1764B619D2DBE840927F782A5CE7C43F5744B3E4A08FE937DDC22888E8A2` |
| Preview | `docs/asset-previews/fx-explosion-light-v1-preview.png` |
| SHA-256 do preview | `24845A91FEECC31EF4711CC02D35020073A31398A8806E0337AE1A0DBAE87B60` |
| Status | `prototype-approved` |

### Decisão de produção

Não houve chamada ao ImageGen. A explosão foi desenhada deterministicamente para controlar duração, centro e expansão. O asset fornece um núcleo branco/amarelo/laranja universal; as partículas existentes continuam carregando a cor própria de cada arquétipo inimigo.

### Mapa de frames

| Índice | Momento | Tratamento |
|---:|---|---|
| 0 | ignição | Centelha branca e amarela. |
| 1 | abertura | Núcleo coral compacto. |
| 2 | expansão | Bola de energia com cruz central. |
| 3 | pico | Massa máxima branca, amarela e coral. |
| 4 | onda | Anel duplo e fragmentos externos. |
| 5 | ruptura | Blocos laranja afastados do centro. |
| 6 | dissipação | Fragmentos coral semitransparentes. |

### Integração no runtime

`ParticleSystem` possui agora uma fila `explosionEffects`, com sete frames a 22 fps e duração aproximada de 318 ms. O novo núcleo é opt-in no último parâmetro de `spawnExplosion()`: somente a destruição de `Enemy` o ativa. Explosões de jogador e boss permanecem no caminho anterior. Partículas, anel de choque, contagem e variação cromática por inimigo foram preservados.

| Verificação | Resultado |
|---|---|
| Grid 7 × 1 e células 48 × 48 | Aprovado |
| Render final em 40 × 40 | Aprovado |
| Progressão e expiração | Aprovadas por teste automatizado |
| Ativação somente para inimigos | Aprovada por teste automatizado |
| Partículas e anel de choque | Preservados |
| Dano, score e drops | Inalterados |

### Próximo passo

Revisar o conjunto animado completo em uma captura de combate controlada e consolidar um gate visual da Fase 1 antes de iniciar assets adicionais ou o boss Iron Wolf.
