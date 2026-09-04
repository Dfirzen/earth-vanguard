# Earth Vanguard — Memória do estado atual e confronto com o briefing visual

> Data da auditoria: 4 de setembro de 2026  
> Escopo: leitura do repositório e do arquivo `Novo(a) Documento de Texto.txt`, sem alterar gameplay, arte ou regras de negócio.  
> Objetivo: registrar uma fonte durável de verdade sobre o projeto, separar o que existe do que está apenas projetado e orientar a próxima implementação.

## 1. Resumo executivo

Earth Vanguard é hoje um shoot 'em up vertical funcional em HTML5 Canvas, JavaScript ES Modules e Vite. O Mundo 1 possui dez fases configuradas, sete naves jogáveis, cinco arquétipos comuns, uma nave de suprimentos, elites, dez chefes, tiro automático, overdrive, EMP, escudo, mísseis, áudio procedural, Dev Mode e progressão básica.

O projeto avançou além do fluxo descrito no briefing em dois pontos importantes:

- o menu inicial foi substituído por um protótipo de Hangar integrado a mundo, fase, nave, ajuda e loja;
- o perfil persistente v3 já prevê moeda, estrelas, recordes por fase, Lado B e upgrades.

Porém, boa parte dessa estrutura ainda é somente fundação. VP, estrelas, loja, upgrades e Lado B não são calculados nem aplicados ao jogo. O Hangar exibe essas informações como estado vazio ou bloqueado.

Na apresentação visual, a Fase 1 ganhou um fundo raster específico com rolagem, partículas e névoa. Isso demonstra uma direção possível, mas foi implementado antes das entregas formais solicitadas pelo briefing: auditoria com linha de base, Game Bible, especificação/manifesto de assets e vertical slice completo. O resultado atual não constitui ainda uma pipeline visual reproduzível nem um slice validado.

Conclusão: não é necessário reconstruir o projeto nem trocar Canvas 2D. A melhor próxima ação é congelar a expansão de arte, consolidar direção e especificações, e então transformar a Fase 1 em um vertical slice pequeno, original, determinístico e mensurável.

## 2. Evidências verificadas

### 2.1 Estado do repositório

- Branch atual: `main`.
- Commit HEAD durante a auditoria: `c6ea476`.
- Existem alterações locais extensas e arquivos novos ainda não versionados. Elas devem ser tratadas como trabalho do usuário e preservadas.
- Não foi criado commit, push, PR ou publicação nesta auditoria.
- `git diff --check`: aprovado, sem erros de whitespace.

### 2.2 Execução e testes

Comandos confirmados:

```bash
npm install
npm run dev
npm test
npm run build
```

Resultados em 4 de setembro de 2026:

- `npm test`: 6 testes aprovados, todos relacionados a `PlayerProfile`/`WorldManager`;
- `npm run build`: aprovado com Vite 5.4.21, 33 módulos transformados;
- bundle produzido: aproximadamente 154,74 kB de JavaScript e 25,47 kB de CSS antes de gzip;
- não há teste automatizado de gameplay, renderização, input, áudio, UI ou performance.

### 2.3 Tecnologia e tela

- Canvas lógico fixo em `360 × 640`, proporção 9:16.
- CSS escala a cabine para o viewport e usa `image-rendering: pixelated/crisp-edges`.
- Canvas usa `imageSmoothingEnabled = false` por padrão.
- O fundo raster da floresta reativa smoothing localmente.
- Há `100dvh`, safe area para controles e `touch-action: none` no Canvas.
- O input já usa Pointer Events, pointer capture, compensação vertical do dedo e botões touch para Q/W/E.
- Não há tratamento explícito de DPR; a resolução interna permanece 360 × 640 mesmo em telas de alta densidade.
- Não existe pausa funcional.

## 3. Memória funcional do jogo atual

### 3.1 Fluxo de navegação

Fluxo principal atual:

```text
HANGAR
  ├── selecionar uma das fases liberadas
  ├── visualizar/trocar nave
  ├── abrir ajuda
  ├── abrir loja placeholder
  └── decolar
        ↓
      GAMEPLAY
        ├── derrota → game over / repetir / hangar
        ├── fase 1–9 concluída → próxima fase / hangar
        └── fase 10 concluída → vitória do Mundo 1
```

Ainda existe uma tela antiga de seleção de fase no HTML e no código, mas o Hangar é o fluxo principal. Isso cria duplicidade técnica residual, embora não seja mais a experiência inicial.

### 3.2 Conteúdo jogável

- Um mundo registrado: Mundo 1 — Terra.
- Dez fases data-driven em `js/stages/world1.js`.
- Biomas: floresta, estrada, montanhas, represa, cidade, ruínas, base militar, complexo alienígena, base alienígena e fortaleza.
- Três ondas na maioria das fases; a fase 10 possui duas.
- Inimigos comuns: `basic`, `fast`, `heavy`, `shooter` e `kamikaze`.
- Nave especial: `powerup_carrier`, gerada após dez abates comuns e com drop garantido quando destruída.
- Elites aparecem a partir da fase 4.
- Cada fase possui boss/mini-boss próprio; Terra Breaker é o chefe final.
- Os inimigos comuns disparam; velocidades e cadências variam por arquétipo.
- Colisões são AABB. A hitbox do jogador é menor que seu sprite; inimigos e projéteis usam majoritariamente suas dimensões completas.

### 3.3 Jogador e combate

- Sete naves cadastradas e selecionáveis.
- Nave lógica de aproximadamente `32 × 36`.
- Tiro principal automático e armas data-driven por nave.
- Overdrive baseado em power.
- Q: EMP; W: escudo; E: mísseis.
- Três vidas, invulnerabilidade após dano e feedback com partículas/screen shake.
- Power-up aumenta power e é separado visualmente de projéteis hostis.
- Projéteis, explosões, rings e textos são majoritariamente procedurais.

### 3.4 Progressão e persistência

Existe um perfil versionado v3 em `js/progression/playerProfile.js`, salvo em `earth_vanguard_profile_v3`. Ele:

- migra progresso v2, fase desbloqueada legada e high score legado;
- sanitiza dados inválidos;
- funciona em memória se `localStorage` falhar;
- persiste nave escolhida, seleção mais recente, high score geral e desbloqueio do Lado A;
- reserva estruturas para moeda, ratings A/B, recordes A/B, Lado B e upgrades por nave.

O que ainda não está funcional:

- não há cálculo ou concessão de VP;
- não há avaliação de estrelas;
- não há recorde por fase/lado sendo registrado;
- não há compra nem aplicação de upgrades;
- concluir a fase 10 não libera o Lado B;
- `WorldManager` ainda consulta/desbloqueia somente o Lado A;
- `startStage()` persiste explicitamente o lado `A`, mesmo que o Hangar futuramente selecione B;
- não existem configurações de encontros, bosses ou background do Lado B.

### 3.5 Assets e renderização

O `AssetLoader` separa carregamento/cache de imagens das fábricas de sprites procedurais e mantém fallback quando uma imagem externa falha. Isso é uma boa base incremental.

Situação atual:

- o mapa de assets está escrito manualmente em `js/main.js`;
- não existe `assets/manifest.json` nem metadados centrais de frame, pivô, hitbox, FPS ou memória;
- a maioria dos caminhos externos ainda depende de arquivos ausentes e, portanto, usa fallback procedural;
- não há spritesheets animadas nem um controlador geral de animação por frames;
- existem duas imagens grandes de floresta em `assets/backgrounds/`;
- o gameplay carrega `forest-seamless-bg.png` como fundo da Fase 1;
- `forest-25d-concept-v1.png` funciona como referência/conceito, não como asset ativo;
- o renderer da floresta repete verticalmente o raster e adiciona esporos, névoa, máscara de leitura e foco de boss;
- os demais nove biomas continuam com Canvas procedural baseado em presets.

Ordem atual de desenho:

```text
background → pickups → projéteis → inimigos → elites/boss → jogador → partículas → HUD
```

Ela é estável, mas deve ser revista durante a especificação: projéteis desenhados antes de inimigos podem ficar parcialmente encobertos, contrariando a prioridade de leitura em cenas densas.

### 3.6 Áudio

- Web Audio API, com SFX e músicas procedurais.
- Registro musical separado por tema.
- Desbloqueio do AudioContext no primeiro gesto do usuário.
- Preferência de mute persistida em chave própria.
- Não há pipeline de arquivos de áudio, orçamento, normalização ou relatório de clipping/performance.

### 3.7 Arquitetura

Pontos positivos:

- fases, naves, armas, bosses, ataques, música e backgrounds possuem registries/configurações;
- ataques específicos dos bosses estão fora de `boss.js`;
- sprites procedurais estão fora do `AssetLoader`;
- perfil persistente é uma fonte centralizada e testada;
- Dev Mode não deve alterar o progresso normal.

Pontos de atenção:

- `js/game.js` possui cerca de 900 linhas e concentra navegação, sessão, spawn, colisão, progressão e renderização;
- `js/audio.js` possui mais de 500 linhas;
- o manifesto de assets está embutido no ponto de entrada;
- fluxo legado de seleção de fase ainda convive com o Hangar;
- responsabilidades de resultados, recompensas e campanha ainda não têm serviços próprios;
- o background procedural antigo e o renderer exclusivo da floresta convivem com regras diferentes.

Esses tamanhos não justificam uma refatoração ampla por si só. A extração deve ocorrer apenas quando necessária para resultados/progressão, pipeline de assets ou vertical slice.

## 4. Confronto com o briefing recebido

Legenda: **Atendido**, **Parcial**, **Não iniciado**, **Precisa validar**.

| Exigência do documento | Estado | Evidência e diferença |
|---|---|---|
| Preservar HTML/CSS/JS/Canvas e evoluir incrementalmente | Atendido | Tecnologia mantida e módulos existentes preservados. |
| Ler estrutura real e preservar alterações locais | Atendido nesta auditoria | Estrutura, Git e mudanças locais foram inspecionados; nada foi descartado. |
| Linha de base com capturas das telas e gameplay | Não iniciado formalmente | Há screenshots pontuais da conversa, mas não existe matriz versionada de baseline. |
| Checkpoint Git recuperável antes de mudanças materiais | Não atendido para o lote local atual | O HEAD é anterior às mudanças extensas; não foi criado commit nesta auditoria. |
| Lista separada de bugs, inconsistências e riscos | Parcial | Há observações nos docs existentes; esta memória consolida os riscos, mas a auditoria formal pedida ainda falta. |
| Pesquisa técnica e visual com fontes | Parcial | `docs/visual-reference-sky-wings.md` contém pesquisa e fontes; falta consolidar tecnologia oficial, estado atual e capturas em `docs/research-and-audit.md`. |
| Auditoria de resolução, escala, assets, colisões, dimensões, contraste, feedback e arquitetura | Parcial | Muitos itens foram analisados em `visual-reference-sky-wings.md`; mudanças posteriores de input, Hangar e floresta deixaram trechos desatualizados. |
| Performance/frame time/memória medidos | Não iniciado | Não há instrumentação nem comparação quantitativa. |
| Acessibilidade além de cor | Parcial | Existem labels ARIA e formas distintas em alguns elementos; não há auditoria de contraste, daltonismo, flashes ou preferência de efeitos reduzidos. |
| `docs/research-and-audit.md` | Não iniciado | Arquivo não existe. |
| `docs/visual-game-bible.md` | Não iniciado | A direção “defesa orbital eco-tecnológica” existe em pesquisa, mas não foi elevada a Bible normativa. |
| Paleta funcional, formas, escalas, frames e regras por categoria | Parcial | Existem propostas dispersas; não são ainda contrato de produção. |
| `docs/asset-specification.md` | Não iniciado | Arquivo não existe. |
| `assets/manifest.json` legível por código | Não iniciado | Mapa atual está hardcoded em `js/main.js`. |
| Metadados de frame/pivô/hitbox/FPS/fallback/memória | Não iniciado | Entidades possuem dimensões em código, mas não uma especificação comum. |
| Vertical slice: 1 nave, 2 inimigos, carrier, tiros, impacto, explosão, fundo, HUD e possível mini-boss | Parcial e não formalizado | As peças funcionais existem, mas não foram redesenhadas como um conjunto visual coerente nem validadas como slice. |
| Fundo com 2–4 camadas de paralaxe | Parcial | Floresta usa raster rolável + esporos + névoa; a profundidade e o seamless ainda precisam de validação visual. |
| Log de geração de assets | Não iniciado | Não existe `docs/asset-generation-log.md`; origem e parâmetros das imagens atuais não estão totalmente rastreados. |
| Integração incremental com fallback | Atendido parcialmente | Fallback procedural foi preservado; metadados continuam descentralizados. |
| Colisão independente da transparência | Atendido na base | AABB usa dimensões lógicas; não depende da alpha do raster. |
| Correção de blur, bleeding, seams e escalas fracionárias | Precisa validar | Há smoothing intencional no fundo e escala CSS; não existe relatório visual em várias resoluções. |
| Validação desktop/mobile e interações reais | Não iniciado formalmente | Build e perfil passaram; falta matriz visual e funcional. |
| Pause | Não iniciado | Não existe estado/menu de pausa. |
| Relatório `docs/visual-validation-report.md` | Não iniciado | Arquivo não existe. |
| Expansão só após vertical slice aprovado | Ainda respeitável | Somente a Fase 1 recebeu fundo raster específico; a expansão deve permanecer congelada até o slice ser aprovado. |
| Originalidade e não reutilização de assets protegidos | Atendido no que foi inspecionado | O doc de pesquisa explicita os limites; não há assets de jogos de referência no repositório. |

## 5. Problemas e riscos atuais

### Prioridade alta

1. **A direção visual não está transformada em contrato.** Há boas ideias, mas sem Bible e asset spec cada nova imagem pode adotar escala, acabamento e perspectiva diferentes.
2. **A Floresta atual é um experimento isolado.** O fundo raster rolável, sprites procedurais pixelados e UI neon ainda não possuem regra explícita que explique a mistura de estilos.
3. **Não existe baseline reproduzível.** Sem capturas por tela/resolução e medidas simples de frame time, não é possível provar melhora ou regressão.
4. **A pipeline de assets não é data-driven.** Caminhos ficam no `main.js`, e não há contrato para recorte, pivô, animação ou orçamento.
5. **O vertical slice está incompleto como entrega visual.** Apenas o background recebeu tratamento específico; jogador, dois inimigos, carrier, tiros, impacto, explosão e HUD não foram redesenhados/validados juntos.

### Prioridade média

6. **Render order pode reduzir leitura de projéteis.** Projéteis são desenhados antes de inimigos e bosses.
7. **DPR e escalas fracionárias não foram auditados.** O Canvas é nítido em sua resolução lógica, mas telas e layouts diferentes podem introduzir blur ou deformação percebida.
8. **Performance de bullet hell não foi medida.** Há `splice` em loops, gradientes criados por frame, partículas e múltiplas passagens de entidades; isso pode escalar mal no Lado B.
9. **Game concentra novas responsabilidades.** Resultados, estrelas e recompensas não devem aumentar ainda mais `game.js`.
10. **Documentação parcialmente desatualizada.** O diagnóstico mobile antigo afirma ausência de Pointer Events e controles touch, mas ambos já foram implementados.

### Fora do escopo visual, mas relevantes

11. VP, estrelas, upgrades, recordes por fase e Lado B existem somente como esquema/UI.
12. Não há pausa, apesar de o briefing exigir sua validação e assets.
13. A tela antiga de seleção de fases permanece como fluxo residual.
14. Só a persistência possui testes automatizados.
15. O README descreve o Mundo 1 como completo, mas isso significa conteúdo configurado, não todos os sistemas de progressão/qualidade concluídos.

## 6. Recomendação de ações, em ordem

### Ação 1 — Criar um checkpoint local recuperável

Antes de nova alteração material, revisar o diff atual e criar um commit temático contendo o lote aprovado pelo usuário. Não publicar nem enviar ao remoto.

**Por quê:** o HEAD atual é anterior ao perfil v3, Hangar, input touch e fundo da Floresta. Hoje uma reversão segura exigiria separar manualmente mais de mil linhas alteradas.

### Ação 2 — Formalizar a Fase 0 e a auditoria atual

Criar `docs/research-and-audit.md` a partir desta memória e atualizar os diagnósticos que ficaram obsoletos. Executar o jogo e registrar capturas mínimas:

- Hangar em desktop e viewport mobile;
- seleção de nave;
- ajuda e loja placeholder;
- início, onda densa, carrier, elite, boss, vitória e derrota da Fase 1;
- uma fase procedural não-floresta para comparação.

Registrar console, frame time aproximado e comportamento de assets ausentes.

**Gate:** nenhuma nova geração de arte antes dessa linha de base.

### Ação 3 — Criar a Visual Game Bible

Recomenda-se consolidar a identidade já proposta: **defesa orbital eco-tecnológica**, em abordagem híbrida coerente:

- gameplay/interativos: pixel art ou raster de baixa resolução com bordas nítidas;
- cenário: raster estilizado em baixa frequência visual, com perspectiva 2.5D falsa;
- HUD/Hangar: linguagem cyber-arcade baseada em ciano, magenta e âmbar;
- saturação máxima reservada a tiros, pickups, weak points e alertas.

A Bible deve fechar paletas, escala, perspectiva, contornos, contraste, hierarquia, animação, flashes, shake e progressão das dez fases.

**Gate:** aprovar ao menos uma prancha da Fase 1 antes da especificação final.

### Ação 4 — Especificar e manifestar assets

Criar:

- `docs/asset-specification.md`;
- `assets/manifest.json`;
- um módulo pequeno para validar/consumir o manifesto sem remover os fallbacks.

Definir inicialmente apenas os assets do vertical slice. Não catalogar dezenas de itens ainda.

### Ação 5 — Refazer o vertical slice da Fase 1 como conjunto

Escopo recomendado:

- Vanguard;
- inimigos `basic` e `fast`;
- carrier;
- tiros aliados e hostis;
- hit spark e explosão;
- Floresta em 3 camadas estáveis;
- HUD mínimo;
- Iron Wolf se o orçamento permitir.

O background não deve ser avaliado sozinho. O critério é a leitura conjunta em movimento.

Para evitar os problemas já observados, a Floresta deve usar chunks/landmarks determinísticos, sem reposicionamento aleatório por frame, seams perceptíveis ou deriva lateral do rio. Movimento sutil deve existir apenas onde comunica altitude ou vida, não instabilidade.

### Ação 6 — Integrar com metadados e pequenos limites arquiteturais

Extrair de `game.js` somente o que a entrega exigir:

- `RunResultService` para métricas da tentativa;
- `ProgressionService` para estrelas, VP e desbloqueios;
- catálogo/manifesto para assets e animações.

Revisar ordem de desenho, cachear gradientes/presets repetidos quando necessário e manter hitboxes lógicas separadas dos sprites.

### Ação 7 — Validar antes de expandir

Criar `docs/visual-validation-report.md` com matriz de estados e resoluções. Incluir pelo menos:

- 360 × 640 lógico em desktop;
- viewport mobile estreito e alto;
- cena vazia, onda densa, carrier, boss e efeitos simultâneos;
- mouse, touch/drag, Q/W/E, botões touch e overdrive;
- asset carregado e fallback forçado;
- blur, seams, tremor, contraste e console;
- frame time antes/depois.

Somente após aprovação expandir linguagem e pipeline para as fases 2–10.

### Ação 8 — Retomar progressão funcional depois do slice

Em um lote separado:

- implementar resultados e métricas da fase;
- calcular estrelas e VP;
- registrar recorde por mundo/lado/fase;
- liberar Lado B ao concluir 1-A-10;
- implementar uma única categoria de upgrade para testar economia;
- só depois ampliar a loja e o bullet hell.

Isso evita misturar balanceamento, persistência e arte numa mesma revisão.

## 7. Ordem recomendada de documentos e implementação

```text
checkpoint local
  ↓
research-and-audit.md + baseline visual
  ↓
visual-game-bible.md
  ↓
asset-specification.md + assets/manifest.json
  ↓
asset-generation-log.md + prancha/slice da Fase 1
  ↓
integração incremental
  ↓
visual-validation-report.md
  ↓
aprovação do usuário
  ↓
expansão das fases e progressão funcional
```

## 8. Decisões que devem ser preservadas

- Nome atual: Earth Vanguard; não renomear sem aprovação.
- Tecnologia: Canvas 2D e ES Modules; não migrar para engine/biblioteca sem problema comprovado.
- Resolução lógica base: 360 × 640 até a auditoria recomendar mudança fundamentada.
- Progressão permanente em `PlayerProfile`; Dev Mode isolado.
- Configurações/registries para conteúdo; evitar switches gigantes e hardcode espalhado.
- Fallbacks procedurais permanecem até substituição visual validada.
- Referências são usadas somente para princípios; nenhum asset, tracing, layout ou identidade protegida deve ser copiado.
- Primeiro vertical slice: exclusivamente Fase 1 — Floresta.
- Nenhum push, PR ou publicação sem autorização explícita.

## 9. Próximo passo recomendado

Executar as Ações 1 e 2: revisar/versionar com segurança o lote local aprovado e produzir a linha de base visual formal em `docs/research-and-audit.md`. Depois disso, criar a Visual Game Bible antes de editar novamente o fundo ou gerar novas sprites.

