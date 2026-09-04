# Earth Vanguard — Documento de Contexto, Arquitetura e Roadmap

> **Objetivo deste arquivo:** dar ao Codex o contexto completo do projeto para que ele possa abrir a pasta do jogo, entender a jornada até aqui, preservar o que já funciona e continuar o desenvolvimento de forma incremental, modular e segura.
>
> **Nome usado durante o desenvolvimento:** **Earth Vanguard**.  
> O usuário também se referiu ao projeto como “Dwarf Vanguard” na conversa atual; antes de renomear qualquer arquivo, pasta, título ou identificador interno, **confirmar o nome definitivo**. Não renomear automaticamente.

---

# 1. Visão geral do projeto

Earth Vanguard é um **shoot 'em up vertical 2D** inspirado em jogos clássicos de navinha, como *Sonic Wings / Aero Fighters*, mas com estrutura moderna de progressão.

A ideia central é simples:

> Uma força alienígena está invadindo a Terra. Pilotos especiais são convocados para defender o planeta.

O foco principal não é lore complexa, e sim:

- gameplay arcade;
- fases curtas e rejogáveis;
- variedade de naves;
- padrões de tiro diferentes;
- power-ups;
- mini-chefes;
- bosses;
- mundos;
- progressão;
- score;
- suporte a PC e celular;
- expansão futura sem transformar o projeto em um monólito.

O jogo já está funcionando e já foi publicado online via **GitHub Pages**.

---

# 2. Tecnologia atual

O projeto utiliza:

- HTML5;
- CSS;
- JavaScript ES Modules;
- HTML5 Canvas;
- Vite;
- Web Audio API;
- localStorage para progresso;
- Git/GitHub;
- GitHub Pages.

Servidor local de desenvolvimento:

```text
http://127.0.0.1:5173
```

ou equivalente gerado pelo Vite.

Existe um arquivo `.bat` criado para facilitar a execução local sem precisar abrir manualmente o terminal e digitar o endereço.

O jogo deve continuar funcionando:

- localmente;
- no GitHub Pages;
- em desktop;
- em celular.

Não adicionar backend sem necessidade.

---

# 3. Filosofia de desenvolvimento

O projeto começou como um protótipo pequeno, mas foi crescendo.

Uma preocupação importante já identificada foi:

> Não repetir a situação de arquivos gigantes com tudo misturado.

Já foi feita uma refatoração arquitetural importante antes da criação de novos mundos.

A regra de ouro daqui para frente é:

> **Dados em registros/configurações; comportamento em módulos reutilizáveis; orquestração no Game; nada de switches gigantes ou hardcode espalhado.**

Sempre que possível:

- evitar duplicação;
- evitar novos God Objects;
- separar dados de comportamento;
- utilizar configurações data-driven;
- preservar compatibilidade;
- testar regressões após cada mudança.

---

# 4. Arquitetura atual relevante

A estrutura exata deve ser confirmada olhando o projeto real antes de alterar qualquer coisa, mas os módulos principais existentes incluem:

```text
js/
├── game.js
├── player.js
├── enemy.js
├── bullet.js
├── boss.js
├── audio.js
├── assetLoader.js
├── ui.js
├── background.js
├── particleSystem / particle.js
│
├── bosses/
│   ├── attackRegistry.js
│   └── world1Attacks.js
│
├── stages/
│   ├── world1.js
│   └── worldManager.js
│
├── sprites/
│   ├── spriteUtils.js
│   ├── commonSprites.js
│   └── world1BossSprites.js
│
├── ships/
│   ├── shipRegistry.js
│   └── shipSelection.js
│
└── dev/
    ├── devConfig.js
    └── devMenu.js
```

Antes da refatoração, alguns arquivos tinham mais de 800 linhas. Isso já foi corrigido em pontos críticos.

---

# 5. Refatorações já realizadas

## 5.1 Bosses

Antes:

- `boss.js` tinha aproximadamente 822 linhas;
- todos os ataques de 10 bosses estavam dentro da classe;
- havia um grande `switch(this.key)`.

Depois:

- `boss.js` virou uma entidade genérica;
- os ataques do Mundo 1 foram movidos para `world1Attacks.js`;
- `attackRegistry.js` resolve o comportamento;
- a intenção é permitir novos mundos sem tocar no motor base do Boss.

Regra para o futuro:

> Não colocar ataques específicos de novos bosses novamente dentro de `boss.js`.

---

## 5.2 WorldManager

Antes:

- `game.js` importava diretamente `world1.js`;
- a progressão era orientada apenas a “fase 1–10”;
- localStorage não suportava múltiplos mundos.

Depois:

- existe `WorldManager`;
- existe suporte conceitual para `getStage(worldId, stageNumber)`;
- a progressão está preparada para novos mundos;
- houve migração compatível com progresso legado.

Formato conceitual:

```json
{
  "currentWorld": 1,
  "currentStage": 1,
  "unlockedStages": {
    "1": 3
  }
}
```

O progresso normal **não pode ser alterado por Dev Mode**.

---

## 5.3 AssetLoader

Antes:

- carregava imagens;
- fazia cache;
- desenhava sprites procedurais;
- misturava dezenas de `fillRect`;
- tinha mais de 800 linhas.

Depois:

- `assetLoader.js` ficou focado em I/O/cache;
- sprites procedurais foram movidos para módulos próprios.

Regra para o futuro:

> Não voltar a colocar geradores procedurais dentro do AssetLoader.

---

# 6. Ferramentas de desenvolvimento já configuradas

## 6.1 RTK — Rust Token Killer

Projeto oficial:

```text
https://github.com/rtk-ai/rtk
```

Integração oficial com Google Antigravity.

Configuração:

```text
rtk init --agent antigravity
```

Regra criada:

```text
.agents/rules/antigravity-rtk-rules.md
```

O RTK deve ser usado quando fizer sentido para reduzir saída de terminal.

Exemplos:

```bash
rtk git status
rtk git diff
```

Também existe:

```bash
rtk gain
rtk gain --history
```

---

## 6.2 Graphify

Projeto oficial:

```text
https://github.com/Graphify-Labs/graphify
```

Instalado via:

```bash
pip install --upgrade graphifyy
graphify antigravity install
```

Comandos importantes:

```bash
graphify update .
graphify god-nodes
graphify explain "Game"
graphify explain "Boss"
graphify explain "Player"
graphify path "Player" "AudioManager"
graphify query "como funcionam os chefes e ataques"
```

Regra de desenvolvimento:

> Antes de alterações arquiteturais relevantes, usar Graphify para entender dependências reais.

---

# 7. Fluxo normal do jogo

Fluxo atual esperado:

```text
MENU
  ↓
SELEÇÃO DE NAVE
  ↓
SELEÇÃO DE FASE
  ↓
GAMEPLAY
  ↓
MINI-CHEFE / BOSS
  ↓
FASE CONCLUÍDA
```

A tela de seleção de nave já foi implementada.

---

# 8. Tela de seleção de naves

A seleção de naves já existe.

Visual:

- sci-fi;
- cyber arcade;
- neon;
- azul/ciano;
- cards tecnológicos;
- nave em destaque;
- stats;
- slots de futuras naves.

Inicialmente existia apenas a Vanguard e as outras apareciam como:

```text
REFORÇOS EM BREVE
```

Depois outras naves foram implementadas para testes.

A UI deve ser alimentada pelo `shipRegistry`.

Nunca criar um segundo catálogo paralelo de naves.

---

# 9. Controles atuais no PC

Regra importante:

## Movimento

O jogador movimenta a nave usando o:

```text
MOUSE
```

A nave acompanha o cursor com suavização/interpolação.

Ela não deve teleportar instantaneamente.

A nave não pode sair da área jogável.

## Tiro

O tiro principal é:

```text
AUTOMÁTICO
```

O jogador **não clica para atirar**.

A nave dispara continuamente.

## Especiais

Atalhos atuais:

```text
Q = Especial 1
W = Especial 2
E = Especial 3
```

Isso deve continuar funcionando no PC.

---

# 10. Suporte obrigatório a celular

O jogo também está sendo jogado em celular.

Além disso, existe intenção de reaproveitar o projeto no trabalho em um **evento**, para que pessoas possam jogar pelo celular.

Portanto:

> **Mobile não é opcional.**

O jogo deve continuar responsivo e jogável em telas touch.

---

# 11. Proposta de controles mobile

No celular, a nave deve poder ser movimentada com toque/arraste.

Sugestão:

- dedo arrasta;
- nave acompanha a posição do toque com suavização;
- tiro continua automático;
- não exigir botão de tiro.

Os poderes/especiais devem aparecer em botões touch.

Sugestão visual:

```text
          GAMEPLAY

                    ○ Q
                    ○ W
                    ○ E
```

ou:

```text
          GAMEPLAY

             ○
          ○     ○
```

Esses botões devem ficar:

- em uma lateral;
- próximos o suficiente para alcance do polegar;
- sem esconder a nave;
- sem esconder projéteis importantes;
- com feedback visual quando usados.

No PC:

```text
Q / W / E
```

No celular:

```text
botões touch equivalentes
```

O mesmo sistema de habilidade deve responder às duas interfaces.

Não duplicar a lógica do especial.

---

# 12. Gameplay principal

O jogo é um shoot 'em up vertical.

Elementos:

- nave na parte inferior;
- inimigos entram pelo topo;
- cenário rola verticalmente;
- tiros do jogador;
- tiros inimigos;
- power-ups;
- obstáculos;
- partículas;
- explosões;
- elites;
- mini-chefes;
- boss final de mundo.

---

# 13. Tiros dos inimigos

Os inimigos **não devem apenas atravessar a tela**.

Eles devem atacar o jogador.

Existem diferentes comportamentos:

- inimigo básico;
- rápido;
- pesado;
- atirador;
- kamikaze.

A dificuldade deve vir de:

- posicionamento;
- padrões;
- combinações;
- tiros;
- quantidade;
- comportamento.

Não simplesmente de inimigos absurdamente rápidos.

---

# 14. Velocidade dos inimigos

Já houve um problema em que inimigos atravessavam a tela em aproximadamente 2 segundos.

Isso foi considerado rápido demais.

Regra:

> Inimigos precisam permanecer tempo suficiente para o jogador identificar, atacar, desviar e reagir.

Evitar novamente aumentar exageradamente a velocidade vertical.

---

# 15. Sistema de Power-Up

Power não deve subir automaticamente.

A regra definida foi:

```text
10 inimigos comuns destruídos
        ↓
surge uma nave especial diferente
        ↓
jogador destrói essa nave
        ↓
recebe Power-Up
        ↓
Power aumenta
```

Esse inimigo especial deve:

- ser visualmente diferente;
- chamar atenção;
- entrar normalmente pela tela;
- precisar ser destruído.

Não entregar o Power-Up automaticamente ao jogador.

---

# 16. Elite Enemies — reaproveitamento de mini-chefes

Mini-chefes antigos podem retornar em fases futuras como **Elite Enemies**.

Exemplo:

```text
Fase 1 → Iron Wolf como mini-chefe
Fase 2 → outro mini-chefe
Fase 3 → outro mini-chefe

Fase 4 em diante:
Iron Wolf pode retornar como Elite
```

Características do Elite:

- aparece sozinho;
- inimigos normais param/diminuem por um momento;
- não existe anúncio de boss;
- possui HP menor que a versão original;
- pode ter padrões simplificados;
- funciona como um encontro especial;
- ao morrer, **sempre dropa Power-Up**.

Regra:

```text
ELITE DERROTADO
↓
POWER-UP GARANTIDO
```

Isso também deve funcionar entre mundos.

Bosses/mini-chefes antigos de World 1 podem futuramente aparecer como Elites no World 2.

---

# 17. Mundo 1

O Mundo 1 representa a Terra.

Tem 10 fases.

Progressão temática geral:

```text
natureza
↓
estrada/floresta
↓
montanhas
↓
represa
↓
cidade
↓
cidade destruída
↓
base militar
↓
complexo alienígena
↓
base alienígena
↓
fortaleza alienígena
```

---

# 18. Mini-chefes / identidade temática

Uma direção de naming que agradou bastante:

> Mini-chefes podem usar nomes de animais + conceito tecnológico/militar.

Exemplos discutidos:

- Iron Wolf;
- Sparrow Guardian;
- Cyber Badger;
- Crimson Scorpion;
- Venom Serpent;
- Steel Rhino;
- Phantom Fox;
- War Boar;
- Storm Hawk;
- Iron Bear.

Essa linguagem de nomes pode continuar.

---

# 19. Bosses finais

Boss final não precisa ser literalmente “uma nave”.

Pode ter formas futuristas abstratas:

- losango;
- polígono;
- estruturas geométricas;
- máquina alienígena;
- criatura mecânica;
- nave impossível;
- formas que mudam durante o combate.

A direção é:

> Podemos “viajar na maionese” no visual dos bosses.

O importante é que sejam:

- visualmente memoráveis;
- futuristas;
- grandes;
- legíveis;
- com fases/padrões diferentes.

---

# 20. Dificuldade futura dos bosses

Os bosses ainda estão considerados fáceis.

Roadmap desejado:

- bosses de mundos posteriores com mais HP;
- inimigos também ganham mais resistência;
- padrões mais complexos;
- bullet hell controlado;
- muitos tiros na tela;
- nunca impossível;
- sempre deve existir leitura/janela de reação;
- dificuldade deve subir por mundo.

Não transformar dificuldade apenas em “mais HP”.

Combinar:

- HP;
- fases;
- movimentos;
- padrões;
- tiros;
- ataques especiais;
- mudanças de comportamento.

---

# 21. Nave do jogador e dano

Atualmente não foi adotado um sistema completo de HP variável por nave.

A filosofia atual é:

> Não usar “Defesa” como atributo se não existir um efeito real no gameplay.

Os atributos mais importantes são:

- Fire Power;
- Movement;
- Fire Rate;
- Special.

Se futuramente for criado HP/Shield real por nave, então “Defesa” pode voltar a fazer sentido.

---

# 22. Filosofia das naves

Regra fundamental:

> **Nenhuma nave deve ser melhor ou pior.**

Cada nave representa um estilo de jogador.

Exemplos:

- jogador equilibrado;
- jogador agressivo;
- jogador de mobilidade;
- jogador de controle;
- jogador de área;
- jogador pesado/posicional.

Toda vantagem significativa deve possuir uma desvantagem significativa.

Exemplos:

```text
muito dano → menos mobilidade

muita mobilidade → dano individual menor

cadência alta → projétil mais fraco

tiro pesado → cadência baixa

especial forte → custo alto
```

---

# 23. Identidade visual das naves

Uma direção temática interessante foi definida:

> Naves podem usar nomes ligados a plantas, flores e natureza.

Nomes/conceitos discutidos:

- Vanguard;
- Cherry Blossom;
- Crimson Fangs;
- Sunflower;
- Green Thorn / Ivy;
- Blue Lotus;
- Night Orchid;
- Ironwood.

Alguns nomes podem mudar no futuro.

Não renomear nada sem validar o estado atual do projeto.

---

# 24. Tiros — regra de identidade

Regra extremamente importante:

> **Nenhuma nave deve compartilhar o mesmo padrão fundamental de tiro com outra nave.**

Não queremos:

```text
nave A = 5 tiros
nave B = 5 tiros vermelhos
nave C = 5 tiros rosa
```

Isso seriam skins.

Queremos:

```text
Vanguard      → spread frontal progressivo
Cherry        → perseguição / pétalas
Crimson       → perfuração / ataque concentrado
Sunflower     → projétil que explode e espalha fragmentos
Ivy/Thorn     → controle / vinhas / espinhos
Ironwood      → canhão pesado
```

---

# 25. Vanguard

Nave inicial / equilibrada.

Função:

```text
All-rounder
```

Atributos conceituais:

```text
Fire Power: 3/5
Movement:   3/5
Fire Rate:  3/5
```

Tiro:

- começa frontal;
- conforme Power aumenta, tiros vão abrindo;
- padrão atual da Vanguard deve ser preservado se já estiver funcionando.

A Vanguard serve como referência/base.

---

# 26. Cherry Blossom

Tema:

- Sakura;
- rosa/branco;
- elegante;
- rápida;
- precisa.

Atributos conceituais:

```text
Fire Power: 2/5
Movement:   5/5
Fire Rate:  4/5
```

Identidade de tiro:

- projétil central;
- projéteis auxiliares;
- comportamento perseguidor;
- pequenas curvas;
- aparência de pétalas.

Não copiar spread fixo da Vanguard.

---

# 27. Crimson Fangs

Tema:

- vermelho/crimson;
- presa/predador;
- agressiva.

Atributos conceituais:

```text
Fire Power: alto
Movement:   menor
Fire Rate:  controlado
```

Houve discussão sobre não deixar uma nave de grande poder também rápida demais.

Identidade desejada:

- alto impacto;
- ataque concentrado;
- perfuração;
- ou tiro reto + mísseis laterais que perseguem alvos.

A ideia de homing lateral foi considerada interessante para diferenciar a nave.

---

# 28. Sunflower

Foi a nave que mais se destacou visualmente durante os primeiros testes.

Identidade:

> Projétil explosivo / controle de área.

Comportamento desejado:

```text
nave dispara uma esfera
        ↓
esfera avança
        ↓
após tempo ou distância
        ↓
EXPLODE
        ↓
fragmentos são lançados em várias direções
```

Importante:

- fragmentos nunca podem atingir a própria nave;
- explosão deve ser controlada;
- não limpar a tela sozinha;
- não permitir que o jogador fique parado e ganhe automaticamente.

---

# 29. Ivy / Green Thorn

Tema:

- verde;
- plantas;
- espinhos;
- vinhas.

Identidade:

- controle;
- precisão;
- projéteis que alteram trajetória;
- espinhos;
- possíveis efeitos de slow/prisão futuramente.

Não precisa implementar efeitos complexos sem necessidade.

---

# 30. Blue Lotus

Tema:

- azul/ciano;
- serenidade;
- precisão.

Identidade:

- tiros limpos;
- concentrados;
- previsíveis;
- possível comportamento alternado.

Evitar repetir spread.

---

# 31. Night Orchid

Tema:

- roxo;
- violeta;
- noite.

Identidade:

- controle;
- projéteis com comportamento secundário;
- estilo visual diferente.

O tiro ainda precisa ser refinado futuramente.

---

# 32. Ironwood

Tema:

- árvore pesada;
- verde escuro;
- metal;
- “tanque voador”.

Conceito:

```text
Fire Power: 5/5
Movement:   1/5
Fire Rate:  1/5
```

Identidade:

- canhão concentrado;
- poucos tiros;
- projétil grande;
- impacto alto;
- depende de posicionamento.

A nave não pode parecer “pior que Crimson”; deve existir uma diferença mecânica clara.

---

# 33. Power Levels das armas

A evolução da arma não deve ser:

```text
P1 = 1 bala
P2 = 2 balas
P3 = 3 balas
```

O Power deve evoluir a **identidade** da arma.

Estrutura atual/conceitual:

```text
P1
P2
P3
Overdrive / Overcharge
```

Em algumas discussões também foi usado P1→P5; o Codex deve primeiro verificar o estado real atual do projeto e preservar o sistema existente.

Não criar um novo sistema paralelo.

---

# 34. Especiais — filosofia

Não queremos depender apenas de cooldown tradicional.

Motivo:

```text
usa especial
↓
espera cooldown
↓
usa especial novamente
```

Isso incentiva spam previsível.

Ideia preferida:

> **Usar especial consome parte do Power da arma.**

Exemplo:

```text
P3
↓ usa especial
P2
```

ou:

```text
Power máximo
↓ especial poderoso
Power cai 1 ou 2 níveis
```

Assim o jogador precisa decidir:

> “Uso o especial agora e fico com arma mais fraca, ou guardo meu Power?”

Esse sistema ainda pode precisar ser implementado/refinado.

---

# 35. Dev Mode

Existe um modo de desenvolvimento local.

Atalho:

```text
F2
```

Ele só deve existir em ambiente DEV.

Implementado usando:

```js
import.meta.env.DEV
```

O build de produção via Vite remove o Dev Mode.

No GitHub Pages:

```text
DEV MODE NÃO DEVE EXISTIR
```

---

# 36. Funções do Dev Mode

O Dev Mode permite testar rapidamente:

- World;
- Stage;
- Ship;
- Power Level;
- Invencibilidade;
- Overdrive infinito.

Exemplo de uso:

```text
F2
↓
World 1
Stage 7
Ship X
Power MAX
Invencibilidade ON
↓
INICIAR DIRETO
```

Objetivo:

> Não precisar jogar 9 fases para testar uma fase/boss.

---

# 37. Progresso e Dev Mode

Regra já testada:

> O Dev Mode não deve desbloquear fases permanentemente.

Exemplo:

- progresso normal libera Fase 1 e 2;
- Dev Mode entra direto na Fase 10;
- jogador mata boss;
- fecha e abre jogo;
- Fase 10 continua bloqueada no fluxo normal.

Isso é comportamento desejado.

---

# 38. localStorage

Chave atual relevante observada:

```text
earth_vanguard_progress_v2
```

Exemplo real visto durante testes:

```json
{
  "currentWorld": 1,
  "currentStage": 3,
  "unlockedStages": {
    "1": 3
  }
}
```

A lógica de progressão precisa respeitar:

```text
passou fase 1 → desbloqueia fase 2
repetiu fase 1 → NÃO desbloqueia fase 3
passou fase 2 → desbloqueia fase 3
```

Se isso ainda não estiver garantido, revisar.

---

# 39. Áudio atual

O jogo já possui áudio usando **Web Audio API procedural**.

Isso foi considerado uma boa arquitetura porque:

- não depende de arquivos externos;
- não tem problemas de load;
- é centralizado.

Porém:

> O áudio ainda pode ficar muito melhor.

O próximo ciclo de desenvolvimento pode melhorar:

- música de menu;
- música de fase;
- tema de boss;
- tiros;
- explosões;
- Power-Up;
- especiais;
- transições;
- feedback sonoro.

---

# 40. Próxima grande área: Música

O usuário quer que o Codex trabalhe na música.

Objetivo:

- músicas mais agradáveis;
- temas por mundo;
- boss music;
- menu music;
- loops melhores;
- transições suaves;
- identidade sonora.

Se continuar procedural:

- tornar o sequenciador data-driven;
- permitir tracks por mundo/fase;
- separar notas/configurações do AudioManager.

Exemplo conceitual:

```text
audio/
├── tracks/
│   ├── menuTrack.js
│   ├── world1Track.js
│   └── bossTrack.js
└── audio.js
```

Ou equivalente.

Não precisa seguir exatamente essa estrutura se o projeto real já tiver solução melhor.

---

# 41. Backgrounds

Outra prioridade próxima é melhorar backgrounds.

Referência estética desejada:

- pixel art moderna;
- cenário vertical;
- profundidade;
- parallax;
- sensação de deslocamento;
- ambiente vivo;
- floresta/estrada/cidade/base/alien etc.

O background não deve ser apenas uma cor ou textura plana.

Ideal:

```text
camada distante
↓
camada intermediária
↓
terreno
↓
objetos
↓
gameplay
```

Camadas podem mover em velocidades diferentes.

---

# 42. Parallax

Backgrounds podem usar:

```text
camada 1 → velocidade lenta
camada 2 → média
camada 3 → maior
```

O efeito deve criar sensação de profundidade.

Importante:

- não comprometer FPS no celular;
- não usar efeitos pesados sem necessidade;
- preservar legibilidade dos tiros.

---

# 43. Background por fase / mundo

Mundo 1 pode ter biomas:

- floresta;
- estrada;
- montanhas;
- represa;
- cidade;
- ruínas;
- base militar;
- território alienígena;
- fortaleza.

Evitar transformar `background.js` em outro monólito.

Preferir:

- config;
- registries;
- módulos por bioma;
- componentes reutilizáveis.

---

# 44. Performance no celular

Esse ponto é obrigatório.

Sempre testar:

- desktop;
- Android/iPhone quando possível;
- touch;
- telas diferentes.

Cuidados:

- evitar milhares de objetos por frame;
- evitar alocações desnecessárias;
- evitar blur/glow excessivo;
- limitar partículas;
- limitar sombras;
- cuidado com múltiplos Canvas offscreen;
- usar `requestAnimationFrame`;
- medir FPS.

Se um efeito visual bonito destruir performance no celular:

> reduzir/remover.

---

# 45. Interface mobile

O HUD precisa permanecer legível.

No mobile, considerar:

- score no topo;
- Power claro;
- vida clara;
- especiais na lateral;
- botões touch grandes o suficiente;
- safe areas;
- não bloquear gameplay.

Especialmente em telas 9:16.

---

# 46. Resolução / orientação

O jogo é vertical.

Desde o início foi pensada uma resolução lógica semelhante a:

```text
360 x 640
```

Escalada conforme a tela.

A proporção deve ser preservada.

No desktop:

- canvas centralizado.

No celular:

- aproveitar o máximo da tela;
- não distorcer.

---

# 47. Sprites

O jogo usa sprites/procedural pixel art.

A intenção é migrar/usar sprites reais quando fizer sentido.

Estrutura geral:

```text
assets/
├── player/
├── enemies/
├── bosses/
├── bullets/
├── effects/
├── backgrounds/
└── ui/
```

Não usar emojis como assets do jogo.

---

# 48. Neon e efeitos

Neon/glow são bem-vindos se fizerem sentido.

Podem ser usados em:

- projéteis;
- Power-Up;
- boss;
- Overdrive;
- interface;
- partículas.

Regra:

> clareza > efeitos.

Nunca deixar a tela bonita porém ilegível.

---

# 49. Score / futura economia

Existe score.

Uma ideia futura aprovada:

> Jogador ganha pontos/créditos e pode usar para comprar naves.

Exemplo futuro:

```text
Vanguard → inicial
Cherry Blossom → compra
Sunflower → compra
Crimson Fangs → compra
```

Nenhuma nave comprada deve ser “mais forte”.

Ela é apenas outro estilo de gameplay.

Ainda não implementar economia sem um design específico.

---

# 50. Possível sistema futuro de loja

Quando for implementado:

- usar uma moeda/crédito;
- separar score de moeda se necessário;
- salvar no localStorage;
- preservar progressão;
- nave comprada permanece desbloqueada;
- Dev Mode pode ignorar bloqueios.

Não misturar isso agora com o trabalho de backgrounds/música.

---

# 51. Dificuldade por mundo

Ideia futura:

World 1:
- fácil → médio.

World 2:
- mais HP;
- mais padrões;
- novos inimigos;
- bosses mais elaborados.

World 3:
- bullet hell mais forte;
- elites antigos misturados;
- chefes mais agressivos.

Regra:

> Não aumentar dificuldade apenas subindo números.

---

# 52. Testes — regra obrigatória

Sempre que alterar o projeto:

1. entender a arquitetura;
2. alterar o mínimo necessário;
3. rodar build;
4. testar gameplay;
5. testar Dev Mode;
6. testar PC;
7. quando houver mudança visual/input, testar mobile;
8. verificar regressões;
9. atualizar Graphify se arquitetura mudou;
10. não fazer merge automaticamente sem validação.

---

# 53. Checklist de regressão mínimo

Depois de qualquer alteração relevante, verificar:

```text
MENU
↓
SELEÇÃO DE NAVE
↓
SELEÇÃO DE FASE
↓
JOGO
↓
POWER-UP
↓
ELITE
↓
MINI-CHEFE
↓
BOSS
↓
FASE COMPLETA
↓
PROGRESSO
```

Também:

- Game Over;
- restart;
- retorno ao menu;
- F2;
- áudio;
- touch;
- Q/W/E;
- Power;
- Overdrive;
- localStorage.

---

# 54. Build

Sempre rodar:

```bash
npm run build
```

Não considerar uma alteração pronta apenas porque “o código parece certo”.

Build precisa passar.

Se houver testes automatizados no projeto, executar também.

---

# 55. Git

Prática já utilizada:

- branch por feature/refactor;
- evitar mudanças destrutivas;
- não fazer reset sem autorização;
- não sobrescrever alterações não commitadas;
- não mergear automaticamente para `main`.

Antes de mexer:

```bash
git status
```

Depois:

```bash
git diff
```

Usar RTK quando fizer sentido.

---

# 56. GitHub Pages

O jogo já roda online.

Toda alteração precisa preservar:

- caminhos relativos;
- imports;
- assets;
- build Vite;
- compatibilidade estática;
- ausência de backend obrigatório.

Não quebrar deploy para implementar ferramentas locais.

---

# 57. Próximos passos recomendados

A partir do estado atual, a ordem sugerida é:

## ETAPA A — Áudio

Melhorar:

- música de menu;
- música de gameplay;
- música de boss;
- SFX;
- mix de volume;
- transições.

Primeiro analisar o `AudioManager` existente.

---

## ETAPA B — Backgrounds

Criar sistema de cenários melhor:

- parallax;
- biomas;
- backgrounds por fase;
- performance mobile;
- legibilidade.

Não transformar `background.js` em um monólito.

---

## ETAPA C — Mobile controls

Formalizar controles touch:

- arraste da nave;
- botões laterais para especiais;
- feedback visual;
- equivalência Q/W/E;
- responsividade.

Testar em celular real.

---

## ETAPA D — Identidade das armas

Depois de áudio/background:

Revisar cada nave para garantir que realmente joga diferente.

Especialmente:

- Cherry Blossom;
- Crimson Fangs;
- Ivy / Green Thorn;
- Blue Lotus;
- Night Orchid.

Sunflower já foi percebida como uma das naves mais distintas.

---

## ETAPA E — Balanceamento

Ajustar:

- velocidade dos projéteis;
- dano;
- HP dos inimigos;
- bosses;
- elites.

Evitar jogador ficar parado e vencer automaticamente.

---

## ETAPA F — Bosses mais interessantes

Criar:

- mais HP;
- fases;
- padrões;
- bullet hell;
- formas futuristas;
- transformação;
- ataques únicos.

Sem tornar impossível.

---

## ETAPA G — Economia / desbloqueio de naves

Depois que todas as naves estiverem divertidas.

Criar:

- moeda;
- custo;
- compra;
- persistência;
- UI;
- desbloqueio.

---

## ETAPA H — Mundo 2

Somente depois que sistemas-base estiverem maduros.

Criar:

- tema;
- música;
- backgrounds;
- 10 fases;
- 10 mini-chefes;
- boss final;
- novos inimigos;
- elites retroativos.

---

# 58. Primeira tarefa sugerida ao Codex

Antes de alterar qualquer código, fazer uma auditoria curta do estado real do projeto.

Responder:

1. Qual é a branch atual?
2. O working tree está limpo?
3. Quais módulos atuais controlam:
   - áudio;
   - background;
   - mobile/touch;
   - seleção de nave;
   - tiros;
4. Quais partes já são data-driven?
5. Quais partes ainda possuem hardcode?
6. Há testes?
7. `npm run build` passa?
8. O Dev Mode ainda funciona?
9. O GitHub Pages depende de algum detalhe específico?
10. Onde é mais seguro implementar o próximo ciclo?

Não refatorar automaticamente.

---

# 59. Primeira feature recomendada ao Codex: áudio + background

Após a auditoria, priorizar:

## Música

Melhorar o sistema atual sem quebrar a Web Audio API.

Desejável:

- track de menu;
- track World 1;
- boss track;
- transições;
- loop;
- música configurável por mundo.

## Background

Melhorar o visual do Mundo 1:

- parallax;
- elementos de cenário;
- variedade por fase;
- boa performance;
- mobile-friendly.

As duas áreas podem evoluir juntas porque ajudam muito a identidade do jogo sem alterar profundamente o combate.

---

# 60. Regra de implementação para o Codex

Sempre seguir:

```text
ANALISAR
↓
PLANEJAR
↓
ALTERAR O MÍNIMO
↓
BUILD
↓
TESTAR
↓
TESTAR REGRESSÕES
↓
ATUALIZAR GRAPHIFY
↓
RELATAR
```

Não seguir:

```text
"acho que entendi"
↓
reescrever 20 arquivos
↓
torcer para funcionar
```

---

# 61. Regra de compatibilidade

Qualquer feature nova deve manter:

```text
PC
+
CELULAR
+
DEV MODE
+
GITHUB PAGES
```

Se algo funcionar apenas em desktop e quebrar touch:

> não está concluído.

Se algo funcionar localmente e quebrar GitHub Pages:

> não está concluído.

Se algo quebrar o Dev Mode:

> não está concluído.

---

# 62. Resultado desejado no longo prazo

Earth Vanguard deve evoluir para um jogo com:

- vários mundos;
- 10 fases por mundo;
- variedade de naves;
- naves desbloqueáveis;
- estilos de tiro próprios;
- especiais;
- Power;
- elites;
- mini-chefes;
- bosses futuristas;
- bullet hell progressivo;
- músicas temáticas;
- backgrounds ricos;
- suporte desktop/mobile;
- boa performance;
- ferramenta de desenvolvimento interna;
- arquitetura modular.

Mas continuar simples o suficiente para ser mantido.

---

# 63. Mensagem final ao Codex

Este projeto já passou por várias iterações e refatorações.

**Não trate o código atual como um protótipo descartável.**

Há várias partes funcionando e já testadas.

Antes de substituir um sistema:

> entenda por que ele existe.

Antes de adicionar um novo registro:

> veja se já existe um Registry.

Antes de criar um novo Manager:

> veja se já existe um Manager equivalente.

Antes de colocar um `switch`:

> veja se o sistema já utiliza Strategy/Registry.

Antes de alterar gameplay:

> confirmar se a tarefa realmente pede gameplay.

Antes de finalizar:

> testar.

A prioridade daqui para frente é:

> **crescer o jogo sem quebrar o que já funciona.**
