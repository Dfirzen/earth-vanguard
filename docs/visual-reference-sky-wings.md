# Earth Vanguard — Visual Direction Research

> Pesquisa e direção de arte, sem implementação. Documento produzido a partir da inspeção do projeto em 30 de agosto de 2026 e de referências públicas de *Sky Wings: Pixel Fighter 3D*. As observações visuais são princípios de composição e UX, não especificações para copiar conteúdo protegido.

## 1. Objetivo

Definir como elevar profundidade, leitura, impacto e qualidade mobile de **Earth Vanguard** preservando gameplay 2D, Canvas 2D, pixel art, identidade arcade e a arquitetura baseada em registries/configurações.

O alvo não é “Sky Wings em HTML”. O alvo é um Earth Vanguard mais vivo, legível e memorável, usando decisões gerais de apresentação observáveis em shooters verticais comerciais.

## 2. Referência: Sky Wings

### Fontes públicas consultadas

- [Google Play — Sky Wings: Pixel Fighter 3D](https://play.google.com/store/apps/details?id=com.livezen.retroshooting.free): página oficial da versão Android, screenshots, trailer e descrição. A página caracteriza o jogo como shooter vertical, bulletstorm, estilizado e pixelizado e registra mais de 1 milhão de downloads.
- [App Store — Sky Wings: Pixel Fighter 3D](https://apps.apple.com/us/app/sky-wings-pixel-fighter-3d/id1146694349): página oficial iOS, screenshots, histórico e descrição de variedade de naves, bosses e dificuldades.
- [Gameplay — Gamerunss Android Gaming (YouTube)](https://www.youtube.com/watch?v=aARh4JmUiVQ): registro público de gameplay em aparelho Samsung.
- [Gameplay e apresentação — Green Bay Entertainment (YouTube)](https://www.youtube.com/watch?v=qg1SGM9CocY): vídeo público com trecho de gameplay a partir de 02:19.

### Limites da pesquisa

Não foram baixados, extraídos ou incorporados assets, sprites, áudio ou frames do jogo de referência. Conclusões detalhadas de timing e densidade devem ser validadas novamente lado a lado durante prototipagem, pois versões e modos de dificuldade alteram a apresentação.

## 3. Elementos que funcionam bem

### Tela de gameplay

- Composição vertical imediatamente compreensível: jogador ocupa a faixa inferior, ameaças entram e se organizam acima e o centro permanece como principal corredor de leitura.
- Nave do jogador pequena em relação ao campo, deixando espaço para antecipar formações e padrões.
- Inimigos e bosses variam bastante em massa visual; a escala comunica hierarquia antes mesmo do HP.
- Projéteis têm presença própria por cor, brilho, forma e cadência. O padrão é parte da identidade do veículo.
- O cenário mantém movimento contínuo e objetos reconhecíveis, criando velocidade sem exigir que inimigos atravessem a tela rápido demais.
- A densidade cresce por ondas e confrontos; momentos de leitura e momentos de espetáculo alternam.

### Backgrounds e profundidade

- A estética voxel/3D separa chão, objetos e unidades por escala, sombra e perspectiva.
- Estradas, água, montanhas, edifícios e estruturas formam “marcos” durante a fase, reduzindo sensação de repetição.
- Camadas rápidas próximas da câmera e elementos distantes mais lentos reforçam deslocamento.
- Paletas locais dão identidade a cada ambiente, enquanto projéteis permanecem mais saturados e luminosos que o cenário.

### Naves, inimigos e bosses

- Silhuetas distintas sobrevivem ao tamanho reduzido da tela mobile.
- Variedade não depende apenas de recolor: muda largura, eixo, apêndices, massa e assinatura de tiro.
- Bosses ocupam área significativa e possuem entradas que interrompem o ritmo comum.
- Formas incomuns e partes bem separadas tornam bosses reconhecíveis. Para Earth Vanguard, isso valida ir além de aeronaves tradicionais.

### Mobile

- Controle direto e tiro automático reduzem a quantidade de ações simultâneas.
- A interface mantém o centro da tela dedicado à esquiva.
- Reviews públicas são também um alerta: há relatos de controle preciso e responsivo, mas também de movimento instável em um Galaxy S23 Ultra. Isso reforça a necessidade de testar Pointer Events, escala, DPR e diferentes taxas de atualização em hardware real.
- Outra avaliação na Google Play aponta confusão entre projéteis azuis e coletáveis azuis. A lição é importante: categorias funcionais precisam de códigos visuais diferentes, não apenas mais brilho.

## 4. Elementos que NÃO devemos copiar

- Assets, sprites, modelos voxel, personagens, bosses, aeronaves, drones ou silhuetas específicas.
- Nomes, fases, layouts, progressão, economia, UI, ícones ou composição literal de menus.
- Músicas, melodias, instrumentação reconhecível ou efeitos sonoros reproduzidos por imitação direta.
- Paletas e padrões de tiro como combinações idênticas.
- O aspecto 3D/voxel. Earth Vanguard deve continuar 2D e usar técnicas próprias de profundidade.

Podemos aproveitar princípios gerais: hierarquia de escala, contraste funcional, alternância de ritmo, marcos ambientais, telegraphing, feedback em camadas e ergonomia mobile.

## 5. Direção visual Earth Vanguard

### Proposta central: “defesa orbital eco-tecnológica”

Unir três linguagens já existentes no projeto:

1. **Natureza militarizada:** naves com nomes botânicos e silhuetas inspiradas em pétalas, espinhos, folhas, raízes e sementes.
2. **Terra em transformação:** paisagens reconhecíveis passam de natureza e infraestrutura humana para contaminação e geometria alienígena.
3. **Tecnologia alienígena impossível:** hexágonos, losangos, estruturas articuladas, núcleos, portais e partes que se reorganizam.

O neon ciano/magenta atual pode continuar como identidade de interface. No mundo, a saturação deve ser reservada para gameplay: tiros, pickups, alertas, weak points e efeitos de impacto. Cenário usa cores mais baixas e valores controlados.

### Regras de leitura

- Jogador: contorno/sinal ciano ou cor exclusiva da nave, sempre separado do cenário.
- Tiros do jogador: forma e movimento exclusivos por nave; alta luminosidade, mas sem esconder hitboxes.
- Tiros inimigos: família quente (vermelho, laranja, magenta) com núcleo claro e borda consistente.
- Pickups: família verde/dourada e animação pulsante, nunca a mesma silhueta de um projétil.
- Perigo ambiental: telegraph amarelo/âmbar antes de ficar vermelho.
- Cenário: contraste local inferior ao dos elementos interativos.

## 6. Backgrounds

### Estado atual

`js/background.js` já possui uma boa base: dez biomas, três offsets/velocidades (25, 70 e 130 px/s), gradiente atmosférico, estrelas, terreno procedural 9 × 16, partículas ambientais e linhas de velocidade. `world1.js` já escolhe um `biome` por fase.

Na execução atual, a floresta aparece como uma grade abstrata de blocos escuros. A mudança de paleta existe, mas os ambientes ainda têm pouca semântica visual e poucos marcos. As três velocidades não equivalem ainda a três camadas ambientais ricas: uma é o campo de pontos, outra é a grade de terreno e outra são linhas de velocidade.

### Direção proposta

Manter um único **Background System** e mover variações para configurações por ambiente:

```js
{
  palette,
  baseLayer,
  terrainPattern,
  distantObjects,
  midgroundObjects,
  foregroundAccents,
  scrollSpeeds,
  weather,
  ambientParticles,
  landmarks,
  transition
}
```

Isto é uma direção de arquitetura, não código aprovado. O futuro registry pode ser consumido por `Background`; ele não deve transformar `world1.js` nem `background.js` em catálogos gigantes.

### Identidade sugerida para World 1

| Fase | Leitura dominante | Marcos e movimento |
|---|---|---|
| Floresta | copas profundas, clareiras | rios estreitos, torres de observação, folhas/esporos |
| Estrada | corredor direcional | faixas, pontes, caminhões/placas como objetos de chão |
| Montanhas | massas triangulares e neve | sombras de picos, nuvens baixas, rajadas de neve |
| Represa | eixo de água e concreto | comportas, espuma, torres, reflexos deslocados |
| Cidade | quarteirões e vias | telhados, tráfego distante, letreiros discretos |
| Cidade destruída | interrupção e assimetria | crateras, incêndios, fumaça, estruturas tombadas |
| Base militar | geometria ortogonal | pistas, hangares, radares, luzes de aproximação |
| Área alienígena | contaminação híbrida | raízes tecnológicas, fissuras, pulsos sincronizados |
| Base alienígena | megaestrutura viva | portais, canais de energia, módulos repetidos |
| Fortaleza | escala monumental | muralhas, núcleo distante, partes móveis e eclipse de luz |

## 7. Parallax

### Como obter profundidade somente com Canvas 2D

- **Camada 0 — atmosfera:** gradiente, névoa e vinheta por paleta; scroll nulo ou muito lento.
- **Camada 1 — distância:** silhuetas grandes, baixa opacidade, 0,15–0,3× da velocidade principal.
- **Camada 2 — terreno:** tile/chunk contínuo, 1×.
- **Camada 3 — objetos próximos:** copas, postes, cabos, nuvens e detritos passando nas bordas, 1,4–2×.
- **Sombras falsas:** elipses suaves ou sprites escuros deslocados criam altura para unidades e objetos.
- **Escala por Y com moderação:** objetos ambientais podem crescer levemente ao descer; gameplay e hitboxes continuam em coordenadas 2D fixas.
- **Oclusão controlada:** foreground apenas nas bordas e nunca sobre o corredor central durante padrões densos.
- **Landmarks agendados:** sequências de objetos em timestamps/progresso da fase, em vez de puro ruído aleatório.
- **Transições:** interpolar paleta, clima e densidade por alguns segundos; não trocar o biome em um frame.

## 8. Nave do jogador

### Estado atual

Há sete naves no `shipRegistry`, todas com sprites procedurais de aproximadamente 32 × 36 e parâmetros reais de velocidade/cadência. A seleção é visualmente consistente com a identidade cyber-arcade e já comunica stats e descrição. Entretanto, os cards ficam comprimidos na largura de 360 px e nomes são truncados; no celular, essa área merece navegação paginada/carrossel ou lista mais legível.

### Direção

- Preservar envelope semelhante de hitbox para balanceamento, mas variar o contorno visual fora dele.
- Exagerar um traço por nave: asas simétricas da Vanguard; lâminas/presas da Crimson; pétalas separadas da Cherry; núcleo solar circular; espinhos longitudinais; cristal da Lotus; halo/orbes da Orchid.
- Adotar uma assinatura de propulsor e de muzzle flash por nave, não apenas uma cor.
- Confirmar a nave em 80–120 ms de leitura por silhueta + padrão de tiro.
- Manter stats no registry; seleção e gameplay devem continuar consumindo o mesmo catálogo.

## 9. Inimigos

### Estado atual

Existem basic, fast, heavy, shooter, kamikaze e power-up carrier. Os arquétipos possuem movimento e ataque, as fases usam pools e o intervalo cai aproximadamente de 1,2 s para 0,75–0,8 s. A variedade sistêmica é melhor que a variedade visual percebida: sprites pequenos e paleta semelhante fazem ondas diferentes parecerem próximas.

### Direção

- Definir famílias visuais por função: scout fino, shooter com canhão evidente, heavy largo, kamikaze pontudo, carrier dourado com pulso.
- Usar formações como unidades de composição: V, coluna, pinça, arco, escolta e serpentina.
- Reservar aceleração extrema para ataques telegrafados; tempo na tela deve permitir identificar e reagir.
- Variar entrada e saída, não apenas velocidade vertical.
- Aplicar sinais de dano: flash curto, pequenas peças e fumaça em inimigos pesados.

## 10. Bosses

### Estado atual

O projeto já separa entidade (`boss.js`), dados (`bossRegistry.js`) e ataques (`attackRegistry.js`/`world1Attacks.js`). Há dez bosses, tamanhos aproximados de 72–108 px e o Terra Breaker possui três fases por limiar de HP. Entradas, warnings, anéis e explosões existem. Muitos padrões, porém, são variações de leque, rajada direcionada e anel radial com projéteis de 7–14 px; a mudança mecânica nem sempre é acompanhada por transformação visual.

### Direção própria

- Boss deve ocupar 25–40% da largura útil, exceto formas deliberadamente alongadas.
- Entrada em três tempos: limpeza/queda de intensidade, warning curto, silhueta/sombra seguida de revelação.
- Separar **núcleo**, **carcaça** e **módulos móveis**. Mesmo sem hitboxes por parte inicialmente, movimento articulado comunica fase.
- Cada fase altera ao menos dois eixos: geometria/silhueta, posição, ritmo, origem dos tiros, paleta ou arena.
- Telegraphing: mostrar emissor, linha/cono de intenção e intervalo de reação; projétil só depois.
- Criar padrões com “gramática” do boss: hexágono gera seis eixos; losango abre diagonais; flor mecânica alterna pétalas; fortaleza move paredes laterais.
- Bullet hell controlado: corredores visíveis, velocidade consistente dentro de uma família e sobreposição limitada entre projéteis, pickups e partículas.

Conceitos autorais possíveis: **Prisma de Cerco** (losango que se desdobra), **Catedral Hexagonal** (módulos orbitais), **Raiz de Órbita** (máquina botânica alienígena) e **Eclipse Engine** (anel que reconfigura o campo). São direções, não designs finais.

## 11. Tiros

### Estado atual

`weaponRegistry.js` já dá assinaturas mecânicas distintas às sete naves: spread progressivo, rajadas cruzadas, ondas/pétalas, orbe explosivo com fragmentos, espinhos, cristais concentrados e orbes oscilantes. Esta é uma força do projeto. O problema principal é apresentação: vários tiros ainda compartilham dimensões, núcleo retangular e pouca persistência visual; em densidade alta, identidade de trajetória pode ser mais clara que identidade do emissor.

### Direção

| Nave | Assinatura visual proposta |
|---|---|
| Vanguard | lanças ciano com abertura progressiva e muzzle flash simétrico |
| Crimson Fangs | rajadas curtas vermelhas em pares, rastro serrilhado e impacto perfurante |
| Cherry Blossom | pétalas branco-rosa em curva, giro/flip de sprite perceptível |
| Sunflower | esfera âmbar com halo crescente, flash de detonação e fragmentos curtos |
| Green Thorn | agulhas verdes estreitas, linhas de conexão/vinha muito sutis |
| Blue Lotus | cristais azuis alternados, pulso de carga limpo e eixo concentrado |
| Night Orchid | orbes violetas com satélites/fase e rastro pontilhado |

Usar brilho em duas camadas (núcleo opaco + halo barato) apenas nos projéteis principais. Evitar `shadowBlur` em centenas de objetos; sprites/gradientes pré-renderizados são mais previsíveis.

## 12. Partículas

### Estado atual

O `ParticleSystem` oferece explosões quadradas, thrusters, hit sparks, pulse rings e textos. Remoção usa `splice` em loops reversos e não há orçamento global, pooling, debris, flash de tela ou camera shake.

### Feedback em camadas

- Tiro: flash de boca curto + recuo visual mínimo.
- Acerto: spark direcional e flash de 1–2 frames no alvo.
- Destruição leve: núcleo branco, fragmentos coloridos e fumaça curta.
- Destruição pesada: pré-explosões locais, debris, anel e flash global muito breve.
- Boss: sequência escalonada, não uma única emissão maior.
- Dano no jogador: redução momentânea de saturação, flash de borda e pequeno shake; nunca esconder projéteis ativos.

Todos os efeitos precisam de presets e níveis de qualidade. Partículas decorativas devem ceder prioridade a tiros e telegraphs.

## 13. HUD

### Estado atual

Score/vidas ficam no topo esquerdo; power/progresso no topo direito; especiais ficam no rodapé. A leitura é compacta e coerente com a fonte pixel. O botão de áudio ocupa canto superior direito e pode competir com o HUD. Os cards Q/W/E parecem botões, mas são desenhados no Canvas e hoje não recebem toque.

### Direção

- Criar margens lógicas de safe area e uma área de conteúdo que nunca fique atrás de notch/barras.
- Manter score secundário; vidas e power são prioridade.
- Boss HP em faixa própria, surgindo somente no encontro.
- Cooldown deve combinar preenchimento radial/vertical, número curto e mudança de luminosidade.
- No mobile, botões reais (DOM ou hit regions centralizadas no InputManager) precisam de estados pressed/disabled/ready e alvos mínimos de cerca de 44–48 CSS px.
- Reduzir scanlines/vinheta sobre gameplay em telas pequenas; o efeito atual dá identidade, mas diminui leitura de pixels pequenos.

## 14. Mobile

### Diagnóstico atual

- A resolução lógica é fixa em 360 × 640 e o CSS preserva 9:16 com `min()` entre viewport width/height.
- A meta viewport bloqueia zoom e o wrapper ocupa `100vw × 100vh`.
- `touchmove` usa apenas o primeiro toque e normaliza corretamente para coordenadas lógicas.
- Não há `touchstart`, `pointerdown`/`pointermove`, pointer capture, identificação do dedo de movimento, compensação entre dedo e nave, safe-area CSS, orientação, DPR explícito ou controles touch para habilidades.
- O listener é `passive: false`, mas não chama `preventDefault()`; o `body` com overflow hidden ajuda, porém não substitui `touch-action: none` no alvo apropriado.
- O áudio já tenta desbloquear/resumir `AudioContext` no primeiro `pointerdown`, tecla ou clique, o que é uma base correta para restrições mobile.

### Proposta de controle

Usar **Pointer Events** como camada única para mouse, caneta e toque, mantendo teclado Q/W/E em paralelo:

```text
┌──────────────────────────┐
│ HUD                  som │
│                          │
│       área de jogo       │
│                          │
│ dedo move em qualquer    │
│ área livre               │
│                  [Q]     │
│              [W]   [E]   │
└──────────────────────────┘
```

- O primeiro pointer iniciado fora dos botões torna-se o pointer de movimento até `pointerup/cancel`.
- Movimento relativo é preferível: a nave mantém um offset acima do dedo (aprox. 50–80 px lógicos), permitindo enxergá-la e fazer microajustes.
- Botões em triângulo no canto inferior direito favorecem polegar direito; oferecer opção “controles à esquerda” é desejável para evento e acessibilidade.
- Área inferior reservada não pode reduzir demais o corredor de esquiva. Em telas muito estreitas, botões podem ficar parcialmente fora do Canvas em overlay DOM, respeitando safe areas.
- Botões chamam o mesmo `consume/trigger` lógico usado por Q/W/E; não duplicar habilidades.
- Testar single-touch, multi-touch (arrastar + especial), cancelamento por notificação, rotação e retorno da aba.

### Matriz mínima Android

- Chrome Android em 360 × 800, 393 × 873 e 412 × 915 CSS px.
- DPR 2, 2.625, 3 e 3.5.
- 60 Hz e 120 Hz.
- Notch/cutout, barra de navegação gestual e barra clássica.
- Android intermediário com CPU/GPU limitada, além de aparelho topo de linha.
- Retrato como orientação recomendada; se landscape, mostrar orientação assistida em vez de esticar o jogo.

PWA pode ser uma etapa futura (instalação, ícone, fullscreen e cache), mas não deve entrar antes de input, áudio e responsividade estarem sólidos no navegador.

## 15. Áudio

### Estado atual

`AudioManager` centraliza Web Audio, volumes master/music/SFX, unlock mobile, SFX procedurais e BGM procedural em loop de 32 passos. Boss acelera o intervalo de 150 ms para 120 ms e muda timbre. É leve, sem assets e responde bem, mas tende a ter pouca evolução harmônica, pouca identidade por ambiente e fadiga em sessões maiores.

### Opções

| Estratégia | Vantagens | Desvantagens |
|---|---|---|
| A — procedural | tamanho mínimo, variação dinâmica, fácil sincronização com eventos | timbre limitado, repetição, composição/manutenção em código |
| B — tracks próprias | identidade forte, mix e narrativa musical melhores | peso/download, licenciamento/produção, loops e transições exigem cuidado |
| C — híbrida | tracks autorais para identidade + camadas procedurais para intensidade | pipeline e mix mais complexos, precisa de regras de prioridade |

### Recomendação: C — híbrida

- Tracks autorais em loops curtos e comprimidos para menu, grupos de ambientes e boss.
- Web Audio continua como mixer, SFX e camadas adaptativas: pulso de urgência, drone alienígena, percussion layer no boss e stingers.
- Música de boss não deve ser só “a mesma mais rápida”: usar transição/stinger, nova tonalidade/textura e camadas por fase.
- Cada nave pode ter assinatura curta de tiro/power-up, respeitando fadiga e limitando vozes simultâneas.
- Implementar ducking leve da música em warning, dano crítico e explosão final.

## 16. Performance

### Riscos atuais e futuros

- Canvas lógico 360 × 640 é barato, mas não usa backing store ajustado por DPR; aumentar resolução sem orçamento pode multiplicar fill-rate.
- `Date.now()` por estrela a cada frame, múltiplos loops de entidades e partículas e remoções por `splice` são aceitáveis hoje, mas escalam mal com bullet hell + foreground.
- Partículas, projéteis e gradientes sem pooling/limites podem causar garbage collection e stutter mobile.
- `shadowBlur`, filtros, grandes áreas alpha e muitos `save/restore` custam mais em aparelhos fracos.
- Fontes Google externas podem atrasar primeira apresentação offline/rede ruim; avaliar hospedagem local/licença em etapa própria.
- BGM com `setInterval` pode derivar e sofrer jitter; para música mais rica, agendar eventos pelo relógio do `AudioContext`.
- HUD e Canvas não consideram `visualViewport`/safe areas; barras móveis podem alterar altura visível.

### Orçamentos sugeridos

- Meta: 60 fps; modo de qualidade reduzida quando frame time sustentado exceder o orçamento.
- Pool/limite separado para player bullets, enemy bullets, particles e debris.
- Camadas de background pré-renderizadas em offscreen canvas quando estáticas.
- Culling com margem; não atualizar/renderizar objetos muito fora da tela.
- Evitar foreground sobre o centro e reduzir automaticamente clima/partículas durante boss bullet hell.
- Medir p95 de frame time e contagem máxima de objetos em aparelho real; FPS médio sozinho esconde travadas.

## 17. Sugestões técnicas

Sem implementar agora, a direção arquitetural recomendada é:

```text
world/stage config
        │
        ├── backgroundRegistry ──> Background renderer
        ├── encounter config  ───> Game orchestration
        ├── boss registry      ──> Boss + attack registry
        └── audio cues         ──> AudioManager/mixer

InputManager
   ├── keyboard Q/W/E
   ├── pointer movement
   └── touch skill regions
          └── mesmos triggers de Player.updateSkills()
```

Princípios:

- `Background` renderiza componentes reutilizáveis; registries guardam dados de bioma.
- `world1.js` referencia IDs/presets, não funções de desenho extensas.
- `Game` continua orquestrador, mas lógica de transição, câmera e orçamento de efeitos deve viver em componentes próprios se crescer.
- `AudioManager` continua fachada; composição/agendamento pode migrar para sequencer/track registry sem mudar chamadas de gameplay.
- Estados visuais de bosses pertencem a config/componentes do boss, ataques continuam no registry.
- O InputManager expõe ações sem saber o que EMP/Shield/Missile fazem.

## 18. Roadmap visual

### Fase 0 — baseline e métricas

1. Capturar screenshots/vídeos das dez fases no estado atual.
2. Definir métricas mobile: frame time, contagem de objetos, latência do drag e dispositivos alvo.
3. Fixar regras de contraste funcional e paleta.

### Fase 1 — mobile fundamental

1. Pointer Events unificados, pointer capture e movimento relativo com offset.
2. Botões touch Q/W/E ligados às mesmas ações do teclado.
3. Safe areas, `100dvh`, orientação e testes Android reais.
4. Ajuste de HUD/scanlines para telas pequenas.

### Fase 2 — Background System v2 (primeira prioridade visual)

1. Extrair configuração de biomas para registry.
2. Implementar camadas distantes, terreno, objetos e foreground com orçamento.
3. Criar primeiro vertical slice: floresta → estrada, com transição.
4. Validar legibilidade e performance antes de produzir os outros oito ambientes.

### Fase 3 — feedback de combate

1. Presets de muzzle flash, hit flash, debris, explosão e camera shake.
2. Contraste de projéteis/pickups e assinatura por nave.
3. Pooling/limites de partículas e qualidade adaptativa.

### Fase 4 — inimigos e formações

1. Silhuetas por arquétipo.
2. Formation/entry registry e momentos de respiro.
3. Damage states para heavies/elites.

### Fase 5 — boss vertical slice

1. Escolher um boss (idealmente Terra Breaker) e criar entrada, módulos móveis, telegraphs e transição de fases.
2. Medir densidade/clareza no mobile.
3. Transformar soluções aprovadas em componentes reutilizáveis para os demais bosses.

### Fase 6 — áudio híbrido

1. Definir tema musical autoral e orçamento de download.
2. Criar uma track de fase + uma de boss e stingers procedurais.
3. Agendamento por relógio do AudioContext, mix, ducking e teste de autoplay/retomada.

### Fase 7 — polimento e PWA (opcional, posterior)

1. Accessibility/controles canhotos, qualidade visual e opções de intensidade.
2. Testes de sessão longa e compatibilidade.
3. Só então avaliar manifest, service worker, instalação e fullscreen PWA.

## Comparativo: Earth Vanguard hoje vs. direção desejada

| Área | Earth Vanguard hoje | Direção desejada |
|---|---|---|
| Background | 10 paletas/biomas, grade procedural, pontos e partículas | landmarks, objetos semânticos, camadas configuráveis e transições |
| Parallax | três velocidades, mas apenas uma camada de terreno rica | distância/terreno/foreground claramente separados |
| Jogador | sprite pequeno e legível, suavização e auto-fire | silhueta, thruster e muzzle flash exclusivos por nave |
| Tiros | mecânicas já distintas no weapon registry | assinatura visual inequívoca e contraste funcional |
| Inimigos | seis arquétipos funcionais, sprites próximos em leitura | famílias visuais e formações reconhecíveis |
| Bosses | registries, warnings e padrões; Terra Breaker em 3 fases | módulos móveis, transformação, telegraphs e gramática geométrica |
| Explosões | partículas quadradas + ring | flash + sparks + debris + fumaça + shake com orçamento |
| HUD | compacto e coerente; Q/W/E desenhados no Canvas | safe areas, hierarquia refinada e controles realmente tocáveis |
| Mobile | drag básico por `touchmove`; Canvas 9:16 | Pointer Events, multi-touch, offset do dedo, botões e matriz Android |
| Canvas | resolução lógica fixa 360 × 640, CSS responsivo | política consciente de DPR/qualidade e viewport dinâmica |
| Áudio | SFX/BGM procedurais, unlock mobile | tracks próprias + camadas procedurais e mix adaptativo |
| Performance | adequada ao escopo atual, sem budgets/pooling | limites por sistema, offscreen cache, culling e medição p95 |

## Decisões que precisam de aprovação antes de implementar

1. Aprovar a direção “defesa orbital eco-tecnológica” e as regras de contraste.
2. Aprovar mobile como Fase 1 técnica antes ou em paralelo ao Background System v2.
3. Escolher o vertical slice de background: **floresta → estrada** é a recomendação.
4. Confirmar se controles touch devem ficar à direita por padrão e se haverá opção canhota.
5. Aprovar áudio híbrido e um orçamento aproximado de download.
6. Escolher um boss para o vertical slice de transformação e telegraphing.

