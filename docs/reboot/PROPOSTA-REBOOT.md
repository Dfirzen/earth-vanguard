# Earth Vanguard — Proposta de Reboot

> **Status:** proposta para aprovação do Diego. Nenhum código do jogo atual é
> apagado por este documento. A decisão registrada em 31/12/2026 é recomeçar
> do zero, em vez de remendar a versão feita com a Hermes.

## 1. Por que recomeçar

A versão atual (HTML5 Canvas 2D) tem problemas sérios de direção, não só de
polimento:

- a música procedural não tem identidade nem qualidade de trilha de jogo;
- o fundo parece parado/abstrato, sem sensação de voo sobre um lugar real;
- o design das naves não convence;
- o hangar fica quebrado/zoado no PC e no celular (textos cortados,
  sobreposições, grade de naves estourando a tela);
- não existe uma versão mobile de verdade nem uma versão de PC de verdade —
  o navegador foi um atalho, não o destino;
- a abertura já é densa demais para a proposta "começa gentil, termina
  bullet hell", e as balas inimigas se camuflam no cenário;
- bugs de estado, como o placar que não zera no "Tentar novamente".

O documento antigo de referência (`docs/visual-reference-sky-wings.md`)
chegou a pesquisar a referência certa, mas concluiu o oposto do desejado:
manter Canvas 2D e não seguir o visual voxel/3D. Este reboot corrige a
direção na raiz.

## 2. Referência e identidade

Referência principal: **Sky Wings: Pixel Fighter 3D** (antes chamado
**Retro Shooting**), da SHMUP Games/LIVEZEN — shooter vertical estilo
Sonic Wings/Raiden com gráficos voxel/pixel 3D.

O que queremos aprender com ele (princípios, nunca cópia de assets, naves,
bosses, músicas ou layouts):

- naves, inimigos, bosses e cenário modelados em **blocos/voxel**, com
  volume, sombra e câmera levemente inclinada;
- cenário rolando continuamente, com marcos reconhecíveis (rio, estrada,
  pontes, construções), criando sensação de velocidade;
- muitas naves com identidade própria (no Sky Wings, várias têm nome de
  flor — identidade que o Earth Vanguard já abraçou e deve manter, com
  designs originais);
- drones acompanhantes, bomba/escudo/skill com recarga;
- campanha por fases + dificuldades (Rookie/Champion/Hero) + modo infinito;
- upgrades com moedas coletadas na fase, parte deles valendo para todas as
  naves;
- música marcante, com clima anos 80, como parte da identidade.

Identidade própria do Earth Vanguard: defesa da Terra, naves com nomes
botânicos, mundos que vão da natureza terrestre à contaminação alienígena,
e a curva de dificuldade assinatura do projeto — **começa Gradius-like,
gentil e legível, e termina bullet hell**.

## 3. Engine e plataformas

**Recomendação: Godot 4.**

- Faz o visual 2.5D/voxel com folga, com câmera inclinada de verdade.
- Exporta do mesmo projeto para **Windows, Linux, Android e Web** — a
  versão universal desejada. O navegador vira uma saída, não a casa do jogo.
- UI responsiva com âncoras, para o hangar funcionar em qualquer tela.
- Suporte nativo a mouse, teclado, gamepad e toque.
- Gratuita, sem royalties, e roda bem no Bazzite para validação local.

Alternativas consideradas: Unity (é a engine do Sky Wings, mas é mais
pesada e o fluxo de trabalho com agentes é pior aqui) e web com
Three.js + empacotadores (universal no papel, mas cada plataforma vira um
remendo). Godot é o melhor equilíbrio para este projeto.

## 4. Estrutura do jogo (visão completa)

- **10 mundos**, cada um com tema próprio, subindo de dificuldade:
  1. Floresta e rios · 2. Cânions e deserto · 3. Montanhas nevadas ·
  4. Oceano e plataformas · 5. Cidade · 6. Cidade em ruínas ·
  7. Vulcão e forjas · 8. Zona de contaminação alienígena ·
  9. Fortaleza orbital · 10. Órbita da Terra (confronto final).
- Cada mundo: **3 fases** (2 de percurso + 1 de boss), totalizando 30
  fases na visão completa. Bosses grandes, com entrada dramática, fases de
  fúria e padrões com gramática própria.
- **Curva de dificuldade:** mundos iniciais com poucos tiros, padrões
  previsíveis e espaço para aprender; padrões novos são apresentados
  sozinhos antes de serem combinados; mundos finais são bullet hell com
  corredores legíveis, hitbox pequena no centro da nave e EMP como válvula
  de escape.
- **Dificuldades** desbloqueáveis por mundo (ex.: Recruta → Campeão →
  Herói), mudando densidade/velocidade dos padrões e recompensas.
- **Modo Infinito** de sobrevivência com recorde local (ranking online é
  etapa posterior, se fizer sentido).
- **Naves:** começar com 3 jogáveis bem diferentes (Vanguard equilibrada,
  Cherry Blossom de tiros em leque/pétalas, Night Orchid de orbes), crescer
  para 7+ com nomes botânicos, cada uma com padrão de tiro e skill próprios.
- **Drones** acompanhantes equipáveis.
- **Upgrades:** moedas da fase melhoram arma principal e mísseis da nave;
  upgrades globais (ímã de coleta, recarga de skill, escudo) valem para
  todas as naves. Sem pay-to-win, sem anúncios: é um jogo do Diego.
- **Habilidades:** EMP (limpa projéteis), escudo temporário e mísseis
  teleguiados, com recarga visível — mantendo o que já era bom na versão
  antiga, agora com botões tocáveis no mobile.

## 5. Controles

- **Mobile:** arrastar o dedo move a nave com **offset acima do dedo**
  (a nave nunca fica escondida sob o dedo — reclamação clássica no jogo de
  referência), sensibilidade ajustável, tiro automático, botões de
  habilidade grandes nas bordas, opção de controles à esquerda.
- **PC:** mouse (nave segue o ponteiro), teclado (setas/WASD sem conflito
  com habilidades) e gamepad.
- Uma única camada de entrada: todas as plataformas disparam as mesmas
  ações lógicas.

## 6. Arte voxel

- Modelos em blocos construídos de forma procedural/paramétrica no próprio
  projeto (caixas com cor por face), sem depender de assets externos.
  Ferramentas como MagicaVoxel podem entrar depois, se um modelo pedir.
- Silhueta legível em tamanho pequeno, um traço exagerado por nave/inimigo.
- Código de cores funcional e inviolável: tiros do jogador, tiros inimigos
  (núcleo claro + contorno, família quente), coletáveis e perigo ambiental
  nunca se confundem entre si nem com o cenário.
- Cenário com saturação controlada; o brilho é reservado ao gameplay.
- Sombras falsas sob as unidades para vender a altura do voo.

## 7. Música e som

- **Trilha original gerada no Mureka**, uma faixa por mundo + tema de boss
  + tema de menu/hangar, com clima arcade anos 80/synthwave e melodias
  originais. Cada prompt é aprovado pelo Diego antes de gerar; nada de
  gastar créditos sem o ok dele.
- Faixas editadas em loop limpo (corte/crossfade) e comprimidas (OGG)
  para não pesar nas builds.
- Efeitos sonoros próprios, com mix que abaixa a música em alertas e
  explosões grandes.

## 8. Arquitetura (para não repetir os erros)

- Dados separados de apresentação: mundos, fases, ondas, inimigos, bosses,
  naves e upgrades em arquivos de dados/registries, não espalhados pelo
  código.
- Pooling de projéteis e partículas desde o início (bullet hell sem
  travadas), com orçamento de objetos por sistema.
- Estado de partida com reset completo e testado (placar, recorde por
  partida, eventos) — o bug do "Tentar novamente" vira teste automatizado.
- Save local versionado (progresso, moedas, upgrades, recorde, opções).
- Testes automatizados para regras de jogo (economia, upgrades, reset,
  dano de boss), como o projeto antigo já fazia bem.
- UI desenhada uma vez, responsiva, testada em retrato e paisagem, celular
  e PC, antes de qualquer tela nova ser considerada pronta.

## 9. Plano em etapas (cada etapa jogável e aprovável)

1. **Vertical slice:** 1 fase da Floresta jogável de ponta a ponta —
   nave voxel, cenário rolando com marcos, 3 tipos de inimigo, power-up,
   mini-boss, hangar mínimo responsivo e 1 faixa de música. É a prova de
   que a direção nova funciona, antes de produzir conteúdo em massa.
2. **Mundo 1 completo:** 3 fases + boss Iron Wolf redesenhado, 3 naves,
   drones, upgrades, save.
3. **Builds universais:** Windows, Linux, Android e Web exportando do
   mesmo projeto, testadas em aparelho real.
4. **Mundos 2–10**, um de cada vez, cada um com tema, inimigos, boss e
   faixa próprios, subindo a curva até o bullet hell.
5. **Modos e polimento:** dificuldades, modo infinito, opções de
   acessibilidade (sensibilidade, intensidade de partículas, controles).

## 10. O que acontece com o código antigo

Nada é apagado sem decisão do Diego. A versão Canvas continua no histórico
e pode ficar arquivada numa branch/tag (`legacy-canvas`) quando o reboot
assumir a raiz do repositório. O reboot nasce em pasta própria
(`reboot/` ou `game/`, a decidir na aprovação) para não misturar os dois
projetos.

## 11. Decisões para o Diego aprovar neste PR

1. Engine **Godot 4** e reboot do zero, sem reaproveitar o código Canvas.
2. Manter o nome **Earth Vanguard** e a identidade de naves botânicas.
3. Estrutura de **10 mundos × 3 fases**, começando por um vertical slice
   da Floresta.
4. Música do **Mureka** por mundo, com prompts aprovados antes de gerar.
5. Repositório: mesmo repo, código novo em pasta própria, legado arquivado
   depois — ou repo novo, se preferir separar de vez.
