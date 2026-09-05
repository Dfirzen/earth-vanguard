# Earth Vanguard — Pesquisa técnica, auditoria visual e baseline

> Auditoria executada em 4 de setembro de 2026 sobre o checkpoint local `0b60f01`.  
> Escopo: Fases 0 e 1 do briefing visual, sem correções de código ou substituição de assets.  
> Ambiente observado: Vite 5.4.21, navegador Chromium integrado, Windows, Canvas lógico 360 × 640.

## 1. Resumo do estado real

Earth Vanguard é um shoot 'em up vertical funcional construído com HTML5 Canvas, JavaScript ES Modules, CSS, Web Audio API e Vite. O jogo possui um Mundo 1 com dez fases configuradas, sete naves, cinco inimigos comuns, carrier de power-up, elites, dez bosses, tiro automático, overdrive e habilidades Q/W/E.

O fluxo principal já não é “boas-vindas → nave → fase”. O estado observado inicia no Hangar, que concentra mundo, lado, missão, nave, ajuda, loja placeholder e decolagem. A seleção de nave continua como uma tela separada; a antiga seleção de fases ainda existe no HTML/código como fluxo residual.

O perfil v3 persiste nave, seleção, progresso e recorde geral e já reserva estruturas para VP, estrelas, recordes por fase, Lado B e upgrades. Esses últimos sistemas ainda não têm cálculo nem aplicação funcional.

A Fase 1 usa um raster de floresta específico em rolagem contínua, com esporos, névoa e máscara de contraste. As demais fases usam background procedural. A captura real revelou uma emenda horizontal forte no raster durante a rolagem, confirmando que o asset atual não é visualmente seamless nas condições reais de desenho.

## 2. Como executar

```bash
npm install
npm run dev
```

O Vite abriu localmente em:

```text
http://127.0.0.1:3000/
```

Validações disponíveis:

```bash
npm test
npm run build
git diff --check
```

Resultado desta auditoria:

| Verificação | Resultado |
|---|---|
| Testes automatizados | 6/6 aprovados |
| Escopo dos testes | Perfil v3, migração, sanitização, persistência e WorldManager |
| Build Vite | Aprovada, 33 módulos transformados |
| Bundle JS | 154,74 kB; 38,45 kB gzip |
| Bundle CSS | 25,47 kB; 6,04 kB gzip |
| `git diff --check` | Aprovado |
| Console durante as capturas | Nenhum warning ou error registrado |
| Push/publicação | Não realizados |

## 3. Método e limites

Foram usados:

- leitura integral dos módulos centrais e documentos existentes;
- inspeção do Git e do checkpoint local;
- build e testes automatizados;
- execução real do jogo no navegador;
- inspeção visual do Hangar, seleção de naves e gameplay da Fase 1;
- inspeção do accessibility tree e do console;
- viewport estreito observado na sessão padrão e viewport desktop solicitado em 1440 × 900;
- documentação oficial de Canvas/MDN, web.dev e Vite.

Limites:

- não foi executado playthrough integral das dez fases;
- carrier, elite, boss, vitória e derrota não foram alcançados naturalmente nesta sessão;
- não houve aparelho Android físico;
- não foi coletado trace de Performance/Memory do DevTools;
- FPS não foi instrumentado, portanto não há número confiável de frame time ainda;
- as capturas desta auditoria foram persistidas em `docs/baseline-captures/`; uma rotina automatizada e repetível ainda deve ser criada para comparações futuras.

## 4. Registro das capturas reais

### CAP-01 — Hangar, viewport estreito

Estado inicial após reload, perfil zerado.

![Baseline do Hangar em viewport estreito](baseline-captures/cap-01-hangar-mobile.png)

Observado:

- Hangar cabe integralmente na altura disponível;
- hierarquia mundo → rota → nave → decolar é compreensível;
- Lado B aparece bloqueado e explica a condição via texto acessível;
- VP e estrelas estão visíveis, mas em zero por não haver integração funcional;
- texto e ícones são muito pequenos na escala física observada;
- nave e cenário do diorama permanecem reconhecíveis;
- o botão DEV fica fora da cabine e compete visualmente com a apresentação.

### CAP-02 — Seleção de naves, viewport estreito

![Baseline da seleção de naves em viewport estreito](baseline-captures/cap-02-ship-selection-mobile.png)

Observado:

- as sete naves estão presentes e navegáveis;
- cards usam abreviação/truncamento agressivo;
- título superior aparece parcialmente cortado;
- botão “Voltar” fica cortado na borda inferior;
- o conteúdo é denso e exige fonte menor que a desejável para celular;
- a nave selecionada tem boa silhueta e contraste no preview;
- o estado “Disponível” domina espaço sem agregar decisão porque todas as naves estão liberadas.

Conclusão: a tela não está aprovada para mobile apenas por caber na largura lógica. Precisa de revisão vertical, safe-area efetiva e teste de alvos físicos.

### CAP-03 — Gameplay da Fase 1, viewport estreito

![Baseline do gameplay da Floresta em viewport estreito](baseline-captures/cap-03-forest-gameplay-mobile.png)

Observado:

- jogador, tiros aliados ciano, inimigos magenta e tiros hostis pequenos são distinguíveis;
- botões touch Q/W/E ficam acessíveis na região inferior direita;
- o fundo possui profundidade e riqueza muito superiores ao background procedural anterior;
- a arte detalhada do fundo e os sprites pixelados usam linguagens distintas sem regra formal;
- inimigos têm pouca variação de volume/silhueta;
- tiros hostis são pequenos diante do nível de detalhe do cenário;
- rio central compete com a coluna de tiros aliados;
- a emenda horizontal do raster é nitidamente visível no meio da tela;
- a repetição também altera abruptamente iluminação, geometria e continuidade do rio;
- não foram observados flicker ou reposicionamento aleatório por frame nesta versão;
- a névoa pode atravessar área útil, mas na captura não impediu a leitura.

### CAP-04 — Hangar, viewport desktop solicitado em 1440 × 900

![Baseline do Hangar em viewport desktop](baseline-captures/cap-04-hangar-desktop.png)

Observado:

- a cabine mantém 9:16 e fica centralizada;
- existe muito espaço vazio lateral, comportamento aceitável para preservar composição mobile-first;
- a cabine física resultante ainda é relativamente pequena para desktop;
- textos pixelados perdem legibilidade pela redução;
- não há layout desktop alternativo ou ampliação controlada do Hangar;
- o botão DEV permanece isolado no canto inferior esquerdo.

## 5. Fatos observados, hipóteses e decisões propostas

| Tipo | Registro |
|---|---|
| Fato | Canvas lógico possui 360 × 640 e é escalado por CSS. |
| Fato | `imageSmoothingEnabled` é falso no contexto principal e verdadeiro no desenho do raster da Floresta. |
| Fato | A captura de gameplay mostra uma emenda horizontal forte no fundo. |
| Hipótese | O asset não possui bordas superior/inferior compatíveis; o problema não é somente arredondamento. |
| Decisão proposta | Não tentar esconder a emenda apenas com blur ou máscara. Redesenhar o fundo como chunks compatíveis ou camadas separadas. |
| Fato | Pointer Events, pointer capture, offset do dedo e botões Q/W/E já existem. |
| Fato | A seleção de naves fica verticalmente cortada na viewport estreita observada. |
| Hipótese | Regras baseadas apenas em `max-height` não cobrem todas as proporções e barras de navegador. |
| Decisão proposta | Definir área útil com safe areas e uma estratégia de overflow/paginação antes de polir cards. |
| Fato | O mapa de arquivos externos fica hardcoded em `js/main.js`. |
| Decisão proposta | Criar manifesto somente após a especificação do vertical slice. |
| Fato | Não há animação geral baseada em frames/spritesheet. |
| Decisão proposta | Criar metadados comuns de animação antes de produzir folhas finais. |
| Fato | O console não apresentou warnings/errors durante as capturas. |
| Hipótese | Assets externos ausentes falham silenciosamente como projetado; isso reduz ruído, mas também dificulta detectar erro de path. |
| Decisão proposta | Em DEV, registrar asset ausente uma única vez; em produção, manter fallback silencioso e telemetria local opcional. |

## 6. Auditoria técnica

### 6.1 Resolução, escala e nitidez

O buffer lógico fixo de 360 × 640 é apropriado para gameplay previsível e mobile-first. A cabine usa CSS para preservar 9:16 e o Canvas pede renderização pixelated. Isso protege a composição, mas não garante pixels físicos alinhados quando a dimensão CSS resultante é fracionária.

O projeto não adapta o backing store ao `devicePixelRatio`. Isso não é automaticamente um bug: em pixel art, manter baixa resolução pode ser uma decisão estética. Porém, a estratégia híbrida atual usa um fundo raster detalhado e suavizado, enquanto sprites/HUD são nítidos. Sem uma regra explícita, telas HiDPI podem deixar o fundo agradável e o texto pequeno/irregular.

Implicação: a Game Bible deve escolher conscientemente entre:

1. composição inteira low-resolution/pixel-perfect;
2. backing store HiDPI com coordenadas lógicas preservadas;
3. híbrido em layers/canvases separados.

Recomendação: manter 360 × 640 como sistema lógico, testar escala inteira quando possível e prototipar HiDPI apenas para fundo/HUD antes de alterar o jogo inteiro.

### 6.2 Loop e performance

O loop usa `requestAnimationFrame`, calcula delta time e limita `dt` a 0,1 s. Isso evita saltos grandes ao retornar à aba.

Riscos encontrados:

- remoção de bullets, inimigos e partículas com `splice` em loops;
- criação de gradientes por frame no fundo;
- múltiplas passagens de arrays;
- screen shake baseado em `Math.random()` por frame;
- renderer de Floresta desenha duas ou três cópias redimensionadas de um PNG grande;
- asset ativo da Floresta possui aproximadamente 1,52 MB; o concept possui aproximadamente 2,25 MB;
- futuro bullet hell multiplicará bullets, colisões e efeitos.

Não há evidência suficiente para otimizar agora. Primeiro é necessário instrumentar contagem de entidades, média/p95 do frame e pior cena reproduzível.

Meta proposta para o slice:

- desktop: média abaixo de 10 ms por frame na cena-alvo;
- Android intermediário: manter 60 FPS quando possível, sem quedas prolongadas abaixo de 50;
- qualidade reduzida deve cortar névoa/partículas antes de alterar telegraphs ou tiros.

### 6.3 Assets, cache e fallback

O `AssetLoader`:

- carrega imagens de forma assíncrona;
- guarda imagens carregadas em `Map`;
- usa fábricas procedurais para fallbacks;
- não bloqueia o início do jogo esperando todos os assets.

Pontos positivos:

- falha visual não impede gameplay;
- geradores procedurais estão separados do loader;
- substituição incremental é possível.

Lacunas:

- ausência de manifesto;
- ausência de status por asset (`loading`, `loaded`, `fallback`, `failed`);
- ausência de dimensões/frames/pivôs centralizados;
- ausência de preload por fase e orçamento de memória;
- imagens externas simples e sprites procedurais compartilham a mesma interface, mas não metadados;
- `loadAll()` não é aguardado antes do loop, então um sprite pode trocar de fallback para imagem durante a sessão.

### 6.4 Coordenadas e colisões

- jogador, inimigos, bosses e bullets usam posição central;
- input converte coordenadas CSS para as dimensões lógicas do Canvas;
- colisão usa AABB;
- hitbox do jogador é reduzida para 14 × 16 dentro de um visual 32 × 36;
- boss reduz 14 px de largura e altura em relação ao visual;
- inimigos e bullets usam dimensões visuais completas;
- transparência do sprite não participa da colisão.

Ponto forte: a base já respeita a exigência de separar colisão da transparência.

Risco: não há debug overlay comum para pivôs/hitboxes/hurtboxes. Isso dificultará validar assets maiores e animações.

### 6.5 Ordem de desenho

Ordem atual:

```text
background
→ pickups
→ projéteis
→ inimigos
→ elite/boss
→ jogador
→ partículas
→ HUD
```

Problema potencial: projéteis são desenhados antes das entidades e podem ser encobertos. Para um bullet hell, tiros hostis e telegraphs precisam de prioridade explícita. Partículas desenhadas depois de tudo também podem ocultar tiros.

Decisão proposta para o slice:

```text
fundo distante → terreno → objetos próximos controlados
→ pickups → inimigos/boss → jogador
→ projéteis aliados → projéteis hostis/telegraphs
→ efeitos com orçamento e prioridade → HUD
```

Essa ordem deve ser validada visualmente; não deve ser alterada globalmente sem teste de regressão.

## 7. Auditoria visual por sistema

### 7.1 Direção geral

A identidade mais promissora já documentada é **defesa orbital eco-tecnológica**:

- natureza militarizada nas naves e nomes;
- Terra reconhecível em transformação;
- invasão alienígena baseada em geometria impossível;
- ciano/magenta/âmbar como linguagem funcional, não como preenchimento universal.

O jogo atual já contém partes dessa identidade, mas ainda mistura:

- UI cyber-arcade;
- sprites procedurais pixelados;
- emoji na seleção;
- fundo raster detalhado e suavizado;
- backgrounds procedurais geométricos nos outros biomas.

Não é necessário escolher exclusivamente pixel art. Uma abordagem híbrida é viável se regras de resolução, perspectiva, contraste e material forem fechadas na Game Bible.

### 7.2 Background e profundidade

Pontos positivos da Floresta:

- cenário finalmente possui semântica clara;
- rio cria direção e profundidade;
- árvores, penhascos e névoa vendem altitude;
- paleta verde-azulada sustenta ciano/magenta dos atores;
- a base não se reposiciona aleatoriamente por frame.

Problemas:

- seam horizontal crítico;
- iluminação e geografia não fecham no loop;
- rio central compete com tiro aliado;
- perspectiva é mais ilustrativa que a dos sprites;
- não há landmarks agendados nem atos aproximação/zona/boss;
- névoa é gerada por gradiente a cada frame;
- o raster inteiro rolando limita composição e controle por camada.

Recomendação: não continuar tentando tornar uma ilustração completa seamless. Separar atmosfera, chão/curso do rio, copas laterais, landmarks e foreground em chunks determinísticos.

### 7.3 Jogador

- visual 32 × 36, hitbox pequena e justa;
- boa leitura ciano sobre a Floresta;
- assinatura de tiro varia por nave no registry;
- thruster e overdrive possuem feedback procedural;
- falta spritesheet de idle/banking/dano/overdrive;
- falta indicador explícito da pequena hitbox;
- não há regra comum de pivô além da posição central.

### 7.4 Inimigos e carrier

- arquétipos possuem comportamento distinto;
- todos os principais arquétipos atiram, exceto funções específicas de colisão;
- tamanhos variam aproximadamente de 20 a 34 px;
- paleta e massa visual ainda deixam inimigos parecidos;
- a captura mostrou naves magenta legíveis, mas genéricas;
- tiros hostis de 7–12 px podem desaparecer em detalhes vermelhos/escuros do fundo;
- carrier dourado possui código visual diferente e drop garantido, o que é uma boa base.

### 7.5 Bosses

- dados, entidade e ataques estão separados;
- tamanhos variam de aproximadamente 72 a 108 px;
- warning, HP, rage/fases e explosões existem;
- Terra Breaker possui três fases;
- não há estados animados padronizados de entrada, dano, mudança de fase e morte;
- padrões mudam mecanicamente mais do que o boss muda visualmente.

### 7.6 Projéteis e efeitos

- aliado ciano e hostil magenta/laranja criam separação inicial;
- armas das sete naves possuem trajetórias diferentes;
- muitos tiros ainda usam núcleo retangular/circular pequeno;
- efeitos não possuem orçamento ou níveis de qualidade;
- partículas após projéteis podem prejudicar leitura;
- screen shake não possui opção reduzida;
- não há preferência `prefers-reduced-motion` aplicada ao Canvas.

### 7.7 HUD

- score/vidas à esquerda, power/progresso à direita e especiais na base;
- hierarquia arcade reconhecível;
- botão de áudio compete com HUD superior;
- fonte pixel é pequena na escala desktop observada;
- Q/W/E no Canvas e botões touch coexistem;
- cooldown possui estado visual, mas falta teste de contraste em movimento;
- HUD não tem safe-area lógica centralizada.

### 7.8 Hangar e telas

Pontos fortes:

- fluxo principal mais coerente;
- fases bloqueadas continuam visíveis;
- nave, missão, alvo, recorde e estrelas ocupam um só contexto;
- diorama ajuda a antecipar o bioma;
- elementos possuem labels acessíveis.

Problemas:

- excesso de microtexto;
- escala física pequena em desktop;
- seleção de naves cortada verticalmente no viewport estreito;
- emojis destoam da direção visual;
- estrela por missão aparece em dois formatos (três sobre nó, cinco na avaliação);
- loja, VP e estrelas parecem funcionais sem ainda serem;
- tela antiga de seleção de fase permanece no DOM/código;
- não existe pause.

## 8. Auditoria mobile e acessibilidade

Já implementado:

- Pointer Events;
- pointer capture;
- offset vertical para o dedo não cobrir a nave;
- botões touch Q/W/E;
- `touch-action: none`;
- `100dvh`;
- safe-area nos controles touch;
- ARIA labels em ações importantes;
- gameplay lógico 9:16.

Ainda necessário:

- testar celular Android real;
- confirmar alvo mínimo físico de 44–48 CSS px;
- testar dois dedos: movimento + habilidade;
- `pointercancel`, troca de aba, rotação e retorno;
- safe-area em todas as telas, não só controles;
- escala da fonte em diferentes densidades;
- navegação por teclado/foco visível no Hangar;
- não depender somente de ciano/magenta/verde/vermelho;
- controles para shake, flashes, scanlines e intensidade de partículas;
- contraste medido por estado;
- semântica correta para elementos escondidos: a árvore acessível ainda expôs overlays fora da tela em algumas leituras.

## 9. Gargalos arquiteturais relevantes à arte

| Área | Evidência | Impacto visual | Ação focada |
|---|---|---|---|
| `game.js` | ~900 linhas | Adicionar resultados/estrelas aumentará acoplamento | Extrair somente `RunResultService` e progressão quando implementados |
| `audio.js` | >500 linhas | Difícil versionar camadas por fase/boss | Manter registry e adiar refatoração até haver requisito de mix |
| `main.js` | mapa manual de assets | Metadados ficam espalhados | Migrar slice para manifesto validado |
| Background | renderer exclusivo + sistema genérico | Dois pipelines visuais | Definir interface única por layers/chunks |
| Sprites | canvas procedural estático | Sem animação determinística | Criar descriptor de frames/pivôs |
| UI | overlays antigos e novos coexistem | inconsistência e acessibilidade | Remover fluxo legado apenas após teste/aceite |

## 10. Referências e o que ensinam

### Referências visuais

O documento `docs/visual-reference-sky-wings.md` já registra fontes públicas e limites de originalidade.

- **Sky Wings / Retro Shooting:** profundidade por cenário, hierarquia de escala, sensação mobile e separação funcional de projéteis.
- **Sonic Wings / Aero Fighters:** economia visual, silhuetas rápidas, ritmo de formação e clareza arcade.
- **Shooters verticais adicionais:** devem ser usados apenas para comparar telegraphing, contraste, densidade e feedback, nunca para copiar assets, layouts ou padrões completos.

Transformação autoral proposta: preservar Canvas 2D e criar 2.5D falso por camadas, landmarks e sombras, com natureza terrestre militarizada e contaminação geométrica alienígena.

### Fontes técnicas oficiais/confiáveis

- [MDN — CanvasRenderingContext2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D): confirma o modelo de desenho imediato e os estados do contexto.
- [MDN — imageSmoothingEnabled](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled): fundamenta a diferença entre ampliação suavizada e pixel art nítida.
- [web.dev — High DPI Canvas](https://web.dev/articles/canvas-hidipi): explica backing store ajustado a `devicePixelRatio` para nitidez em HiDPI.
- [web.dev — Pixel-perfect rendering com devicePixelContentBox](https://web.dev/articles/device-pixel-content-box): mostra por que CSS pixels fracionários podem produzir artefatos físicos.
- [web.dev — Rendering performance](https://web.dev/articles/rendering-performance): usa 16,66 ms como janela de 60 Hz e recomenda margem para o trabalho da aplicação.
- [web.dev — Improving HTML5 Canvas performance](https://web.dev/articles/canvas-performance): sustenta uso de `requestAnimationFrame`, medição no dispositivo e redução de trabalho repetido.
- [Vite — Static Deploy](https://vite.dev/guide/static-deploy): documenta build e configuração de base para GitHub Pages.

## 11. Problemas priorizados

### P0 — Bloqueiam aprovação visual do slice

1. Seam horizontal do fundo da Floresta.
2. Ausência de Game Bible e contrato técnico de assets.
3. Seleção de naves cortada em viewport estreito.
4. Ausência de baseline versionada/automatizada e métricas de frame.

### P1 — Devem entrar no vertical slice

5. Mistura de raster detalhado e sprites pixelados sem regra.
6. Tiros hostis pequenos e potencialmente encobertos.
7. Inimigos com silhuetas muito próximas.
8. Ordem de desenho sem prioridade explícita de projéteis/telegraphs.
9. Background sem atos e landmarks determinísticos.
10. Manifesto/metadados de asset ausentes.

### P2 — Antes de expandir para as fases 2–10

11. Medição em Android real.
12. Preferências de efeitos reduzidos.
13. Pause.
14. Limpeza do fluxo legado de seleção de fase.
15. Validação do deploy GitHub Pages e case sensitivity.

### Fora desta entrega visual

- cálculo de estrelas e VP;
- loja e upgrades;
- desbloqueio e conteúdo do Lado B;
- recordes por fase/lado.

## 12. Decisões recomendadas para a Game Bible

1. Manter Canvas 2D e coordenadas lógicas 360 × 640.
2. Adotar arte híbrida com contrato explícito, não mistura livre.
3. Interativos em baixa resolução e bordas nítidas; cenários com baixa frequência visual e smoothing controlado.
4. Projéteis hostis com núcleo claro, halo limitado e forma distinta de pickups.
5. Fundo sempre com contraste inferior ao gameplay e corredor central controlado.
6. Floresta construída por layers/chunks, não por uma ilustração completa repetida.
7. Landmarks agendados em três atos: aproximação, zona principal e arena do boss.
8. Animações pequenas e determinísticas, com pivô estável.
9. Shake, flashes, scanlines e partículas com níveis normal/reduzido.
10. Nenhuma expansão de arte antes de aprovar o vertical slice da Fase 1.

## 13. Critério de saída desta fase

Fase 0/1 está documentada, mas ainda existem dois itens operacionais para uma baseline completa:

- persistir uma matriz automatizada de capturas dentro do repositório;
- coletar frame time/FPS e memória em cenas reproduzíveis.

Esses itens devem ser incorporados ao início da implementação do slice, sem alterar a direção de arte antes da Game Bible.

Próximo documento recomendado: `docs/visual-game-bible.md`.
