# Iron Wolf — conceito v1

Data: 07/09/2026. Status: proposta para aprovação, não integrada.

## Atualização — integração da base aprovada

Direção aprovada pelo usuário e arte-base integrada. Fonte preservada, sem nova geração: `assets/slice/forest/bosses/boss-iron-wolf-source-v1.png`.

O carregamento remove margens transparentes e empacota proporcionalmente uma única célula Canvas 112×96, com 2 px mínimos de margem. Redução suave uma vez no carregamento; desenho final nearest-neighbor. Não é a folha planejada de 12 frames nem uma nova pintura simplificada.

Mantidos render 72×64, hurtbox 58×50 e 140 HP da configuração atual da Fase 1. A proposta 84×72 não foi aplicada para evitar mudança de geometria de combate. O recurso compartilhado também será usado quando o Iron Wolf reaparecer como elite, respeitando as dimensões existentes dessa variante. Flash de dano, movimento e ataques anteriores preservados.

Validação: 31 testes e build aprovados. `scripts/review-iron-wolf.cjs` verifica em Chrome mobile emulado célula 112×96, canto transparente, HP e fallback após bloquear a imagem. Sem erros de JavaScript. [Captura controlada no render de gameplay](asset-previews/iron-wolf-gameplay-v1.png) inspecionada: silhueta e núcleo legíveis sobre a floresta. Boss colocado antecipadamente para a captura; não representa uma partida completa.

Próxima etapa: animações e antecipações visuais específicas, ainda não implementadas. Sem deploy nesta entrega.

### Complemento — sinais animados de ataque

Implementada camada Canvas não destrutiva sobre a arte: pulso discreto do núcleo durante combate e preparação de 350 ms para radial (anel), canhões gêmeos (duas luzes) e varredura (arco). Usa exclusivamente os relógios existentes, sem alterar disparos, movimento, HP ou hurtbox. Desligada em entrada/morte e em outros bosses. Não é uma spritesheet animada: abertura de placas/rage permanece fora desta entrega.

33 testes e build aprovados; contagens 10/2/5 e intervalos 1,8/1,4/1,7 s verificados. Revisão Chrome mobile emulado sem erros, fallback preservado. Capturas `iron-wolf-cue-0-v1.png` a `iron-wolf-cue-2-v1.png` geradas pelo script de revisão; canhões inspecionados visualmente em escala real. A leitura durante uma partida completa ainda depende de playtest. Sem deploy.

### Complemento — placas articuladas

Adicionadas duas pequenas placas Canvas sobrepostas ao raster aprovado, com abertura máxima de 3 px lógicos e veios magenta. Abrem na janela de carga de 350 ms e fecham nos 120 ms seguintes ao disparo, usando os resets dos relógios existentes. Não são partes extraídas da imagem nem nova spritesheet; a arte original permanece intacta. Restritas ao Iron Wolf em combate com célula preparada 112×96; fallback e outros bosses não recebem as placas. Nenhum novo modo rage ou mudança de dificuldade.

34 testes e build aprovados. Revisão mobile emulada e fallback passaram novamente; captura radial atualizada e inspecionada. Testes cobrem abertura, fechamento e ausência de mutação do estado de combate. Sem novo deploy.

### Complemento — colapso visual

Iron Wolf agora escurece gradualmente, contrai a luz do núcleo, solta quatro fragmentos locais determinísticos e desvanece no último 30% do relógio de morte. Explosões e anel final existentes preservados; sem flashes de tela adicionais. Efeito exclusivamente de render, inclusive no fallback, sem alteração da morte de outros bosses.

36 testes, build e revisão mobile emulada passaram. Teste confirma término aos 2,4 s, evento final único, ausência de novos disparos durante a morte e scoreValue 5000. Capturas controladas em 0,4/1,2/2,1 s adicionadas em asset-previews; quadro intermediário inspecionado. A captura isola o render do casco, não simula as partículas acumuladas de uma partida. Desbloqueio de fases não foi alterado nem revalidado end-to-end nesta etapa. Sem deploy.

### Gate de progressão — encontro controlado

`scripts/review-stage-progression.cjs` passou em Chrome mobile emulado com dois perfis descartáveis (normal e DEV). Instrumenta somente a resposta servida de main.js, sem expor hooks no jogo publicado. Ondas antecipadas até o aviso; entrada e morte usam Game.update real. HP normalizado após a entrada para eliminar um possível acerto de tiro automático nesse tick; 140 projéteis de dano 1 inseridos nas colisões reais. Não é playtest manual nem avaliação de dificuldade.

Resultados: entrada → combate → dying → STAGE_CLEAR; sem pontuação duplicada nas atualizações seguintes. Perfil normal libera Fase 2, botão por toque inicia a Fase 2 e desbloqueio permanece após reload. Sessão DEV mantém somente a Fase 1 desbloqueada, inclusive após reload. Sem erros de JavaScript. Captura `iron-wolf-stage-clear-v1.png` inspecionada.

Pontuação existente explicitada: 50 por acerto × 140 + bônus de morte 5000 = 12000 pontos no teste controlado. A regra não foi alterada; armas de dano maior podem render menos pontos por terem menos acertos, tema para revisão futura de balanceamento.

Nenhuma correção de gameplay foi necessária neste gate. Próxima decisão recomendada: consolidar/publicar a versão para playtest físico, mediante autorização, antes de expandir a arte para outra fase.

Imagem: [conceito v1](asset-previews/iron-wolf-concept-v1.png).

Gerada pela ferramenta integrada de imagem, conforme a skill imagegen. Não é folha de animação nem sprite validado em escala real. Não altera gameplay, colisões, fundo ou deploy.

## Inspeção

Vista dorsal com frente para baixo, módulos laterais separados, sensores traseiros, casco verde/grafite e núcleo âmbar-magenta. A silhueta comunica o predador mecânico previsto na bíblia. A imagem contém mais detalhe interno que o desejável para 84×72: precisa de simplificação e teste em escala real antes de integração. O símbolo branco no casco é um detalhe gerado, não requisito aprovado.

## Próximo gate

Após aprovação da direção, preparar matriz técnica 112×96 e comparar render 84×72 com Vanguard e Carrier sobre a floresta. Conferir transparência, pivô, leitura e emissões. Só depois preparar animações. As dimensões documentadas são planejadas: não aplicar automaticamente ao Boss atual nem mudar sua hurtbox.

## Prompt final

Use case: stylized-concept. Asset type: approval concept for Earth Vanguard first forest miniboss Iron Wolf, not a finished spritesheet. Generate a single isolated original spacecraft, strict orthographic TOP DOWN dorsal view, nose facing DOWN toward player. Broad compact hull aspect 7:6, bilateral symmetry. Mechanical forest predator: two rear ear-like sensor fins, angular forward jaw-like armor, two separated lateral gun modules aimed down, central recessed amber reactor with restrained magenta seams. Graphite metal and military green armor, silver edge highlights. Pixel art with coarse deliberate clusters and limited palette, readable design intended eventually for a 112x96 cell rendered 84x72; prioritize three major masses and clear silhouette, no microtexture. Transparent background, no ground plane, no scenery, no cast shadow, no text, no labels, no frame grid, no duplicate views, no watermark. Entire ship centered with clear padding. This is a spaceship evoking a wolf, not an animal head or humanoid robot. Restrained glow confined inside silhouette.
