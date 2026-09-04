# Earth Vanguard — Progressão, Hangar e Lado B

> Documento de direção de produto e game design. Este arquivo define a proposta funcional antes da implementação. Valores de economia, dificuldade e recompensas são parâmetros iniciais para prototipagem e deverão ser validados em playtests.

## 1. Objetivo

Dar ao Earth Vanguard uma jornada mais clara e uma identidade menos genérica por meio de quatro pilares:

1. mundos com identidade visual e progressão ambiental;
2. um hangar que concentre nave, mundo, fase, loja e ajuda;
3. progressão permanente baseada em desempenho, sem transações com dinheiro real;
4. um Lado B de cada mundo voltado a jogadores experientes e padrões de bullet hell.

O sistema deve preservar:

- gameplay vertical 2D em Canvas;
- partidas curtas e rejogáveis;
- identidade mecânica de cada nave;
- experiência adequada a desktop e Android;
- arquitetura orientada a configurações e registries;
- possibilidade de expansão para novos mundos sem duplicar sistemas.

## 2. Princípios de design

### 2.1 A nave inicial deve ser divertida

O nível 0 representa o equipamento padrão de fábrica, não uma nave incompleta. Upgrades melhoram possibilidades e eficiência, mas não devem corrigir controles ruins ou transformar uma arma sem graça em uma arma funcional.

### 2.2 Progressão não substitui habilidade

Upgrades ajudam, mas não devem eliminar a necessidade de movimentação, leitura de padrões e uso consciente de especiais.

### 2.3 Score e moeda têm funções diferentes

- **Score:** mede o desempenho em uma tentativa e alimenta recordes.
- **Vanguard Points (VP):** moeda permanente usada no hangar.
- **Estrelas:** registram domínio de uma fase; não são consumidas.

Gastar Vanguard Points nunca reduz score ou recordes.

### 2.4 Lado B é desafio opcional

O Lado B recompensa domínio do sistema. Ele não deve bloquear o acesso ao próximo mundo da campanha principal.

### 2.5 Reutilização precisa parecer transformação

O Lado B pode reutilizar a base ambiental do Lado A, mas deve mudar ritmo, paleta, objetos, formações, padrões e atmosfera. Ele não pode parecer apenas a mesma fase com mais HP.

## 3. Estrutura dos mundos

Cada mundo possui dez fases e duas variantes.

### Lado A — Campanha

- apresenta inimigos e mecânicas gradualmente;
- possui densidade acessível de projéteis;
- prioriza ambientação, ritmo e leitura;
- desbloqueia fases de forma sequencial;
- concluir a fase 10 libera o próximo mundo, quando disponível;
- concluir a fase 10 também libera o Lado B daquele mundo.

### Lado B — Ruptura

- é liberado após a conclusão da fase 10 do Lado A;
- possui progresso, estrelas e recordes separados;
- reutiliza temas do mundo como versões corrompidas ou alternativas;
- introduz formações avançadas e padrões de bullet hell;
- dá maior recompensa de Vanguard Points;
- adiciona ataques ou fases alternativas aos bosses;
- não é obrigatório para avançar na campanha principal.

Fluxo conceitual:

```text
Mundo 1-A — Fases 1 a 10
          ↓
Conclusão do Mundo 1-A
          ├── desbloqueia Mundo 2-A, quando disponível
          └── desbloqueia Mundo 1-B
```

### 3.1 Fantasia visual do Lado B

Nome de trabalho: **Ruptura**.

O Lado B representa uma realidade em que a invasão alterou o ambiente. O jogador reconhece a região, mas encontra:

- paletas deslocadas ou instáveis;
- geometria alienígena sobre estruturas humanas;
- parallax com movimentos não naturais;
- fissuras, pulsos, ecos e duplicações;
- clima mais agressivo;
- música com camadas adicionais;
- bosses parcialmente transformados.

O nome definitivo poderá ser alterado após validação narrativa.

## 4. Identidade ambiental das fases

O sistema de background deve ser único e orientado por configurações. Cada fase combina camadas, objetos, clima, paleta, velocidade e marcos próprios.

Cada missão deve possuir três atos visuais:

```text
APROXIMAÇÃO → ZONA PRINCIPAL → ÁREA DO BOSS
```

### Exemplo: floresta

**Aproximação:** copas densas, rio estreito e névoa leve.

**Zona principal:** clareiras, torres de observação, pontes e sinais da batalha.

**Área do boss:** terreno danificado, árvores afastadas e uma arena visualmente reconhecível.

### Exemplo: floresta no Lado B

- copas contaminadas por estruturas geométricas;
- rio com pulsos luminosos em sentido contrário ao scroll;
- esporos que reagem às ondas inimigas;
- fissuras antes de formações avançadas;
- arena do boss transformada por uma ruptura alienígena.

Marcos ambientais devem aparecer em momentos planejados da fase, e não depender somente de geração aleatória.

## 5. Novo fluxo de navegação

O menu principal atual deve futuramente evoluir para um **Hangar de Comando**. O objetivo é eliminar a duplicidade entre “Jogar” e “Seleção de fase”.

Fluxo proposto:

```text
ABERTURA
   ↓
HANGAR
   ├── escolher mundo
   ├── alternar Lado A/B
   ├── escolher fase
   ├── consultar estrelas e recordes
   ├── escolher nave
   ├── abrir loja
   ├── abrir ajuda
   └── decolar
```

### 5.1 Composição conceitual

```text
┌────────────────────────────┐
│ AJUDA              VP 0000 │
│                            │
│       MUNDO 1: TERRA       │
│          LADO A            │
│      ←            →        │
│                            │
│        [ NAVE ATIVA ]      │
│                            │
│  01 02 🔒 🔒 🔒 🔒 🔒 ... │
│       ★★★★☆                │
│                            │
│ [NAVE] [LOJA] [DECOLAR]    │
└────────────────────────────┘
```

### 5.2 Regras do hangar

- gesto horizontal ou setas trocam de mundo;
- fases bloqueadas permanecem visíveis;
- o seletor A/B aparece após o desbloqueio do Lado B;
- a nave equipada é mostrada no centro;
- estrelas, melhor score e melhor resultado ficam vinculados à fase selecionada;
- Ajuda ocupa um botão compacto no topo;
- Loja e seleção de nave fazem parte do mesmo contexto;
- Decolar inicia a combinação selecionada de mundo, lado, fase e nave.

### 5.3 Mobile

- alvos de toque devem ter pelo menos 44–48 CSS px;
- carrosséis devem funcionar com arraste e botões visíveis;
- nenhuma informação importante deve depender apenas de hover;
- safe areas devem respeitar notch e barras do navegador;
- a interface deve continuar legível na largura lógica de 360 px;
- transições devem ser curtas e não impedir seleção rápida.

## 6. Sistema de estrelas

Cada fase possui avaliação de uma a cinco estrelas. Lados A e B guardam resultados separados.

### 6.1 Critérios iniciais

| Estrela | Condição |
|---|---|
| 1 | Concluir a fase |
| 2 | Destruir pelo menos 70% dos inimigos contabilizados |
| 3 | Destruir pelo menos 90% dos inimigos contabilizados |
| 4 | Não perder nenhuma vida |
| 5 | Cumprir o objetivo de maestria da fase |

O resultado é cumulativo. Uma conclusão perfeita concede cinco estrelas.

### 6.2 Objetivo de maestria

Na primeira versão, a maestria pode ser derrotar o boss dentro de um tempo-alvo. Futuramente, cada fase poderá definir um objetivo próprio em configuração, por exemplo:

- derrotar o boss sem sofrer dano;
- destruir uma formação especial completa;
- concluir acima de um score-alvo;
- impedir a fuga de um alvo prioritário.

O objetivo deve estar visível antes da decolagem e na tela de resultados.

### 6.3 Regras de contabilização

- inimigos invulneráveis, decorativos ou usados apenas em transições não entram no percentual;
- inimigos gerados infinitamente não podem ser explorados para melhorar a avaliação;
- elites opcionais podem fornecer bônus, mas não devem impedir 90% se não aparecerem;
- o uso de EMP, escudo ou mísseis não reduz estrelas;
- a melhor avaliação histórica é preservada;
- uma tentativa inferior não apaga um resultado superior.

## 7. Vanguard Points e recompensas

Vanguard Points são obtidos somente jogando. Não haverá compra, anúncio, transação ou moeda premium.

### 7.1 Fontes de VP

- conclusão da fase;
- bônus pelas estrelas obtidas naquela tentativa;
- bônus pela primeira conclusão;
- bônus do Lado B;
- pequena conversão do score final;
- objetivos especiais futuros.

### 7.2 Fórmula conceitual

```text
VP recebido = base da fase
             + bônus de desempenho
             + bônus de primeira conclusão
             + bônus de Lado B
             + conversão limitada do score
```

A conversão de score deve possuir limite por fase. Isso impede farming por prolongamento artificial ou spawns repetidos.

### 7.3 Repetição e grind

- a primeira conclusão concede a melhor recompensa fixa;
- repetições continuam concedendo VP;
- melhorar estrelas oferece um bônus significativo;
- repetir uma fase fácil indefinidamente deve ser possível, mas menos eficiente que avançar;
- o jogo não deve exigir dezenas de repetições para um único nível.

Meta inicial de ritmo:

| Upgrade | Partidas boas esperadas |
|---|---:|
| Nível 1 | 1–2 |
| Nível 2 | 2–3 |
| Nível 3 | 3–4 |
| Nível 4 | 4–5 |
| Nível 5 | 5–7 |

Esses valores são metas de sensação, não preços finais.

## 8. Loja e upgrades

### 8.1 Categorias iniciais

- **Tiro principal:** dano, cadência ou evolução da assinatura da arma.
- **Mísseis:** quantidade, aquisição de alvo, dano ou intervalo de lançamento.
- **EMP:** alcance, eficiência ou custo.
- **Escudo:** duração e propriedades defensivas controladas.
- **Sistema da nave:** opção futura para coleta, recuperação ou utilidade.

Começar com quatro categorias reduz complexidade. O quinto sistema só deve entrar se tiver função real e distinta.

### 8.2 Cinco níveis por categoria

```text
Nível 0 — equipamento padrão
Nível 1 — melhoria pequena e perceptível
Nível 2 — melhoria de eficiência
Nível 3 — evolução da identidade do equipamento
Nível 4 — efeito secundário moderado
Nível 5 — versão veterana visualmente marcante
```

### 8.3 Identidade por nave

O nível é um conceito compartilhado, mas cada nave interpreta o upgrade segundo seu próprio armamento.

Exemplos:

- Vanguard expande seu spread de maneira controlada;
- Cherry Blossom melhora perseguição e curvas das pétalas;
- Crimson Fangs reforça perfuração e rajadas concentradas;
- Sunflower altera explosão e fragmentos;
- Green Thorn amplia controle e trajetória de espinhos;
- Blue Lotus reforça precisão e alternância dos cristais;
- Night Orchid evolui os orbes e seus movimentos secundários.

Não criar um catálogo paralelo de armas na loja. A execução deve continuar ligada ao `weaponRegistry` e às configurações das naves.

### 8.4 Limites de poder

- upgrades não devem multiplicar dano de forma extrema;
- nenhuma nave maximizada pode ignorar padrões do Lado B;
- o Lado A precisa ser concluível no nível 0;
- o Lado B precisa ser possível com equipamento padrão para jogadores habilidosos;
- upgrades devem reduzir dificuldade de forma moderada, não remover o desafio;
- melhorias laterais e comportamentais são preferíveis a números gigantes.

### 8.5 Escudo

O escudo pode aumentar de duração, mas precisa de teto para não virar invulnerabilidade permanente. O balanceamento deve considerar duração, custo e disponibilidade como um conjunto.

## 9. Bullet hell do Lado B

Bullet hell não significa simplesmente colocar mais projéteis na tela.

### 9.1 Regras de legibilidade

- projéteis inimigos têm família visual consistente;
- pickups nunca compartilham forma ou cor funcional com tiros perigosos;
- partículas decorativas cedem prioridade a projéteis e telegraphs;
- corredores de fuga permanecem identificáveis;
- padrões têm origem e intenção visualmente legíveis;
- densidade sobe em ondas, alternando pressão e recuperação;
- hitbox do jogador deve ser pequena e claramente comunicada;
- velocidade e densidade não devem atingir picos simultâneos sem aviso.

### 9.2 Evolução dos inimigos

No Lado B, inimigos podem:

- entrar por laterais ou por trás;
- usar formações combinadas;
- disparar padrões sincronizados;
- proteger emissores prioritários;
- transformar padrões quando parte da formação é destruída;
- criar zonas temporárias de risco.

A dificuldade não deve depender principalmente de mais HP.

### 9.3 Bosses

Bosses do Lado B devem receber pelo menos duas mudanças relevantes:

- novo ataque ou nova fase;
- mudança visual ou transformação;
- alteração das origens dos tiros;
- módulos móveis adicionais;
- comportamento de arena;
- ritmo e música alternativos.

## 10. Resultados da missão

A tela de conclusão deve explicar o desempenho:

```text
FASE CONCLUÍDA

Inimigos:        92%  ★
Sem perder vida: SIM  ★
Maestria:        NÃO  ☆
Avaliação:       ★★★★☆

Score:         128.400
Novo recorde:      SIM
Vanguard Points:  +145
Primeira vitória:  +60
```

A animação pode revelar critérios em sequência curta. O jogador precisa entender por que recebeu cada estrela e como melhorar.

## 11. Persistência

O estado atual do `WorldManager` apaga o progresso salvo durante a inicialização e mantém desbloqueios apenas na memória. Esse comportamento deve ser substituído antes da implementação da economia.

### 11.1 Responsabilidades sugeridas

- `WorldManager`: catálogo e consultas de mundos/fases.
- `PlayerProfile`: leitura, validação, migração e gravação do progresso.
- `ProgressionService`: desbloqueios, estrelas e resultados.
- `EconomyService`: cálculo de recompensas e compras.
- registries/configurações: definições de upgrades e custos.

O `Game` deve orquestrar esses módulos, não armazenar todas as regras diretamente.

### 11.2 Estrutura conceitual

```js
{
  version: 3,
  currency: 0,
  selectedShip: 'vanguard',
  campaign: {
    1: {
      sideAUnlockedStage: 1,
      sideBUnlocked: false,
      sideBUnlockedStage: 1,
      ratings: {
        A: {},
        B: {}
      },
      highScores: {
        A: {},
        B: {}
      }
    }
  },
  upgrades: {
    vanguard: {
      primary: 0,
      missiles: 0,
      emp: 0,
      shield: 0
    }
  }
}
```

Esta estrutura é ilustrativa e deve ser refinada antes da implementação.

### 11.3 Requisitos de segurança do save

- versão explícita do schema;
- valores ausentes preenchidos com defaults;
- números inválidos limitados a faixas aceitas;
- gravação após compra e conclusão de fase;
- falha de `localStorage` não pode impedir o jogo de iniciar;
- Dev Mode não pode contaminar o progresso normal;
- opção futura de apagar progresso deve exigir confirmação clara;
- migrações devem preservar dados válidos de versões anteriores.

## 12. Configuração de fases

Fases devem expor dados suficientes para avaliação e variante sem duplicar o motor.

Exemplo conceitual:

```js
{
  world: 1,
  stage: 1,
  name: 'Floresta',
  sideA: {
    background: 'forest_a',
    encounterSet: 'forest_a',
    mastery: { type: 'boss_time', targetSeconds: 75 }
  },
  sideB: {
    background: 'forest_rupture',
    encounterSet: 'forest_b',
    rewardMultiplier: 1.5,
    bossVariant: 'iron_wolf_rupture',
    mastery: { type: 'boss_no_hit' }
  }
}
```

O formato definitivo deve respeitar a arquitetura existente e evitar arquivos de fase gigantes.

## 13. Balanceamento inicial

### 13.1 Objetivos

- primeiro upgrade chega cedo e demonstra valor;
- níveis finais exigem dedicação moderada;
- avançar é mais eficiente que repetir sempre a fase 1;
- cinco estrelas são alcançáveis sem equipamento máximo;
- diferentes naves continuam equivalentes em potencial;
- nenhuma compra é obrigatória para vencer o Lado A.

### 13.2 Telemetria local para playtest

Sem enviar dados para servidores, o modo de desenvolvimento pode exibir:

- duração da fase;
- inimigos elegíveis e destruídos;
- vidas perdidas;
- dano causado por fonte;
- usos de habilidades;
- VP calculado;
- estimativa de partidas por upgrade;
- quantidade máxima de projéteis e partículas na tela.

Esses dados ajudam a balancear sem criar coleta externa.

## 14. Performance e mobile

O Lado B aumenta o risco de queda de desempenho. Devem existir orçamentos explícitos:

- máximo de projéteis inimigos ativos;
- máximo de partículas decorativas;
- pooling ou reaproveitamento de objetos quando necessário;
- efeitos de brilho pré-renderizados em vez de `shadowBlur` massivo;
- redução de detalhes decorativos antes de reduzir telegraphs;
- testes em Android real, não apenas em emulação desktop;
- medição em telas com diferentes DPR e taxas de atualização.

A prioridade de renderização é:

```text
GAMEPLAY E TELEGRAPHS
        ↓
HUD E FEEDBACK ESSENCIAL
        ↓
AMBIENTAÇÃO
        ↓
PARTÍCULAS DECORATIVAS
```

## 15. Fatia vertical recomendada

Antes de produzir todo o sistema, construir uma experiência completa pequena:

1. novo hangar funcional;
2. perfil persistente versionado;
3. Floresta A com três atos ambientais;
4. Floresta B como prova de bullet hell;
5. avaliação por estrelas;
6. Vanguard Points;
7. uma categoria de upgrade para a Vanguard;
8. tela de resultados detalhada;
9. teste desktop e Android.

Essa fatia valida simultaneamente navegação, progressão, economia, direção visual e dificuldade.

## 16. Roadmap de implementação

### Etapa 1 — Fundação de dados

- definir schema final do perfil;
- remover a limpeza automática de progresso;
- implementar validação, migração e persistência;
- garantir isolamento do Dev Mode.

### Etapa 2 — Hangar

- substituir o fluxo duplicado de Jogar/Seleção de fase;
- criar seletor de mundo, lado e fase;
- integrar nave, estrelas, recorde, VP, loja e ajuda;
- validar navegação touch e teclado.

### Etapa 3 — Resultados e estrelas

- contabilizar inimigos elegíveis;
- registrar vidas perdidas e maestria;
- criar avaliação persistente;
- apresentar explicação na conclusão.

### Etapa 4 — Economia mínima

- calcular VP;
- criar uma categoria de upgrade;
- implementar compra e aplicação;
- medir tempo real de progressão.

### Etapa 5 — Protótipo ambiental

- refazer Floresta A com três atos e marcos;
- construir Floresta B transformada;
- estabelecer budgets de renderização.

### Etapa 6 — Bullet hell

- introduzir padrões avançados controlados;
- melhorar comunicação de hitbox e projéteis;
- criar variante do Iron Wolf;
- testar densidade e reação em Android.

### Etapa 7 — Expansão

- aplicar o sistema às demais fases;
- liberar novas categorias de upgrade;
- balancear custos e recompensas;
- revisar estrelas, bosses e performance por mundo.

## 17. Decisões já estabelecidas

- não haverá monetização ou transações com dinheiro real;
- cada mundo possui dez fases no Lado A;
- concluir a fase 10 libera o Lado B daquele mundo;
- o Lado B será orientado a bullet hell;
- estrelas variam de uma a cinco por fase;
- score não será gasto;
- Vanguard Points formam a moeda permanente;
- o nível 0 é funcional e divertido;
- progressão permanente exige save versionado;
- backgrounds devem usar sistema compartilhado com configurações por fase;
- a primeira implementação deve ser uma fatia vertical, não todos os mundos ao mesmo tempo.

## 18. Pontos a validar em playtest

- nome final de Vanguard Points;
- nome final do Lado B/Ruptura;
- critério definitivo da quinta estrela;
- multiplicador de recompensa do Lado B;
- quantidade final de níveis por categoria;
- se upgrades pertencem a cada nave ou parcialmente ao perfil global;
- custos reais de cada nível;
- limite confortável de projéteis em Android;
- duração ideal de cada fase;
- clareza do novo hangar em tela de 360 px.

Esses pontos não precisam bloquear a fundação técnica, mas não devem ser tratados como valores finais antes de testes reais.
