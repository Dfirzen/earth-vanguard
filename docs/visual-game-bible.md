# Earth Vanguard — Visual Game Bible

> Versão 1.0 — 4 de setembro de 2026  
> Status: direção proposta para aprovação antes da produção do vertical slice.  
> Base: `research-and-audit.md`, `visual-reference-sky-wings.md` e `progression-hangar-side-b-design.md`.

## 1. Função deste documento

Esta Bible é o contrato visual de Earth Vanguard. Ela define como arte, interface, animação e efeitos devem trabalhar juntos sem alterar a tecnologia ou reconstruir o jogo.

Ela deve orientar:

- conceitos e geração de assets;
- sprites procedurais e rasterizados;
- composição dos cenários;
- HUD, Hangar e telas de resultado;
- efeitos e animações;
- critérios de aprovação do vertical slice;
- expansão consistente das fases 2–10.

Quando uma nova peça visual contrariar estas regras, ela deve ser revisada ou a Bible deve ser atualizada conscientemente. Não criar exceções silenciosas.

## 2. Identidade central

### 2.1 Proposta

**Defesa orbital eco-tecnológica.**

A Terra ainda é reconhecível, mas está sendo atravessada por uma invasão que combina máquinas, geometrias impossíveis e biotecnologia alienígena. As forças humanas respondem com aeronaves compactas inspiradas em formas naturais terrestres: pétalas, espinhos, raízes, sementes, flores e animais.

O contraste central é:

```text
TERRA ORGÂNICA E VIVA
          ×
INVASÃO GEOMÉTRICA E ARTIFICIAL
```

O jogo não deve parecer apenas “navinhas neon sobre qualquer fundo”. O cenário, as unidades e os efeitos devem comunicar que a batalha acontece sobre uma Terra específica e progressivamente transformada.

### 2.2 Promessa visual

Em poucos segundos, o jogador deve perceber:

1. onde está sua nave;
2. o que pode coletar;
3. o que causa dano;
4. qual inimigo representa maior ameaça;
5. em qual região da campanha está;
6. que Earth Vanguard possui identidade própria.

### 2.3 Sensação desejada

- imediato como um arcade clássico;
- vivo e satisfatório como um shooter moderno;
- legível mesmo em tela pequena;
- heroico, não militarmente realista;
- tecnológico sem virar interface abstrata;
- intenso sem se tornar visualmente caótico.

## 3. Público e experiência

### Público principal

- jogadores de shooters arcade e bullet hell acessível;
- usuários de PC e Android;
- sessões curtas e repetíveis;
- jogadores que valorizam progressão sem monetização agressiva.

### Curva de experiência

```text
ENTENDER → DOMINAR → IMPROVISAR → SOBREVIVER → SUPERAR
```

- Lado A ensina códigos visuais e padrões.
- Lado B reorganiza esses códigos de forma mais agressiva, sem abandonar legibilidade.
- Upgrades ampliam expressão e eficiência, mas não corrigem leitura ruim nem substituem habilidade.

## 4. Pilares visuais

### 4.1 Leitura antes do espetáculo

Projéteis, hitboxes, telegraphs e pickups sempre têm prioridade sobre cenário e partículas.

### 4.2 Silhueta antes de detalhe

Uma nave ou inimigo deve ser reconhecível em tamanho real, sem zoom. Cor é reforço, não o único identificador.

### 4.3 Profundidade controlada

O 2.5D é criado por escala, sobreposição, sombra, velocidade relativa e atmosfera. Perspectiva nunca deve alterar coordenadas de gameplay ou esconder o corredor de esquiva.

### 4.4 Transformação ambiental

Cada fase deve ter começo, desenvolvimento e arena. O jogador atravessa um lugar, não um tile infinito.

### 4.5 Tecnologia com raízes orgânicas

Humanos usam formas aerodinâmicas inspiradas na natureza. Alienígenas usam simetria perturbadora, ângulos, núcleos e módulos que se reorganizam.

### 4.6 Impacto em camadas

Tiro, acerto, destruição, coleta, dano e boss possuem respostas próprias. Mais partículas não equivalem a melhor feedback.

## 5. Linguagem visual escolhida

### 5.1 Abordagem híbrida controlada

Earth Vanguard usará uma abordagem híbrida, não pixel art estrita:

- **entidades interativas:** raster de baixa resolução ou Canvas procedural com pixels/blocos deliberados e contorno nítido;
- **projéteis e telegraphs:** formas simples, núcleos sólidos e halos rasterizados baratos;
- **cenários:** raster estilizado em camadas, com detalhe mais suave e menor contraste;
- **HUD e menus:** painéis vetoriais/CSS com tipografia técnica e ícones próprios de baixa resolução;
- **efeitos:** combinação de sprites curtos, formas Canvas e partículas limitadas.

### 5.2 Regra de compatibilidade

O fundo pode ser mais detalhado que as entidades, mas deve compartilhar com elas:

- direção de luz;
- perspectiva top-down inclinada;
- famílias de cor;
- bordas simplificadas nas massas principais;
- ausência de fotorrealismo;
- contraste funcional controlado.

Não usar uma pintura digital completa como tile infinito. Cenários devem ser decompostos em layers e chunks.

### 5.3 O que evitar

- mistura casual de emoji, pixel art, pintura, voxel e vetor;
- outlines com espessuras diferentes sem hierarquia;
- cenário mais saturado que tiros e pickups;
- detalhes menores que um pixel lógico nas entidades;
- sombras realistas em sprites simplificados;
- textura fotográfica;
- bloom em toda a tela;
- recolor como única variação de inimigo;
- animação feita deslocando o pivô entre frames.

## 6. Resolução, câmera e escala

### 6.1 Sistema lógico

- resolução lógica base: **360 × 640**;
- proporção: **9:16**;
- orientação principal: retrato;
- origem: canto superior esquerdo;
- posições das entidades: centro do sprite;
- gameplay e colisões permanecem em coordenadas lógicas.

Não alterar essa resolução durante o vertical slice.

### 6.2 Escala física

- priorizar escala CSS que preserve proporção;
- evitar dimensões físicas fracionárias quando possível;
- testar zoom do navegador em 100%;
- não habilitar DPR global antes de um protótipo comparativo;
- cenário suavizado e entidades nítidas podem usar canvases/layers diferentes no futuro.

### 6.3 Perspectiva

- câmera vertical fixa, sem rotação;
- visão top-down com inclinação visual leve do terreno;
- objetos ambientais crescem no máximo 10–18% entre topo e base;
- entidades de gameplay não usam escala por Y;
- foreground restrito às bordas externas;
- nenhum objeto decorativo deve cobrir a faixa central em padrão denso.

### 6.4 Envelopes de escala

| Categoria | Dimensão visual aproximada | Observação |
|---|---:|---|
| Nave do jogador | 32 × 36 px | Envelope atual preservado |
| Scout/fast | 18–24 px | Silhueta estreita e direção clara |
| Basic | 22–28 px | Unidade de leitura padrão |
| Shooter | 26–32 px | Emissor visível |
| Heavy | 34–44 px | Massa e sombra maiores |
| Carrier | 30–38 px | Forma lateral e sinal dourado |
| Elite | 56–80 px | Deve parecer encontro intermediário |
| Mini-boss | 76–112 px | Aproximadamente 22–32% da largura |
| Boss final | 108–144 px | Aproximadamente 30–40% da largura |
| Tiro aliado comum | 4–8 × 10–20 px | Núcleo ciano/branco |
| Tiro hostil comum | 7–12 px | Núcleo claro + borda quente |
| Pickup | 18–24 px | Maior que tiro e com pulso lento |

## 7. Sistema de cor

### 7.1 Paleta de interface

| Função | Cor | Uso |
|---|---|---|
| Fundo espacial | `#050914` | Exterior da cabine e telas escuras |
| Painel profundo | `#081A26` | Cards e modais |
| Painel médio | `#0D3444` | Divisões e superfícies |
| Ciano Vanguard | `#00E5FF` | Seleção, aliado, foco e energia |
| Magenta invasor | `#F20AAE` | ameaça alienígena e seleção crítica |
| Âmbar ação | `#FFB703` | decolar, recompensa e alerta |
| Verde sistema | `#00D66B` | escudo, cura e confirmação |
| Vermelho dano | `#FF365E` | dano, perigo imediato e falha |
| Texto principal | `#F3FBFF` | títulos e valores |
| Texto secundário | `#8FA3B7` | descrições e metadados |

### 7.2 Paleta funcional do gameplay

#### Jogador e tiros aliados

- núcleo: `#F4FFFF`;
- energia principal: `#00E5FF`;
- borda/sombra: `#087EA4`;
- variações por nave podem mudar a cor secundária, mas mantêm núcleo claro e movimento ascendente.

#### Tiros hostis

- núcleo: `#FFF3E8`;
- família comum: `#FF3B6B`;
- pesada: `#FF7A1A`;
- alienígena avançada: `#F20AAE`;
- borda escura: `#72123A` ou equivalente.

Tiro inimigo nunca pode usar apenas azul/ciano sem uma forma e tratamento completamente distintos.

#### Pickups

- power: `#FFD43B`;
- cura: `#43E07D`;
- especial: `#B4FF48`;
- núcleo sempre claro;
- pulso lento e anel incompleto;
- movimento diferente de qualquer projétil.

#### Telegraphs

```text
atenção âmbar → confirmação laranja → perigo vermelho/magenta
```

O jogador deve receber pelo menos uma mudança de forma ou movimento, além da cor.

### 7.3 Contraste

- cenário trabalha principalmente em saturação e luminosidade médias/baixas;
- elementos interativos recebem núcleo claro;
- texto pequeno exige contraste alto e fundo sólido/semitransparente;
- não posicionar tiro hostil sobre acentos ambientais da mesma cor;
- máscaras de legibilidade podem reduzir contraste local do cenário, sem escurecer toda a tela uniformemente.

## 8. Linguagem de formas

### 8.1 Forças terrestres

- eixo longitudinal claro;
- asas e módulos com curvas inspiradas em folhas/pétalas;
- simetria funcional;
- motores e emissores ciano;
- materiais: liga azul-escura, cerâmica clara e energia colorida;
- dano quebra simetria por fumaça, faísca ou módulo piscando.

### 8.2 Invasores comuns

- polígonos, mandíbulas, ferrões e carapaças;
- simetria mais rígida que a humana;
- núcleos magenta;
- emissores hostis visíveis antes do tiro;
- nenhum inimigo deve parecer apenas uma versão colorida de outro.

### 8.3 Elites

- combinam duas linguagens de inimigos comuns;
- possuem um módulo secundário ou núcleo exposto;
- sombra e massa maiores;
- ao menos uma animação/telegraph exclusivo.

### 8.4 Bosses

- núcleo, carcaça e módulos móveis identificáveis;
- silhueta legível mesmo totalmente escura;
- fases alteram pelo menos dois eixos: geometria, posição, emissor, paleta, ritmo ou arena;
- módulos móveis podem ser visuais antes de virarem hitboxes independentes;
- boss final deve parecer arquitetura móvel, não apenas nave grande.

## 9. Naves jogáveis

Cada nave mantém envelope semelhante de colisão e exagera um traço visual.

| Nave | Forma dominante | Propulsão | Assinatura de tiro |
|---|---|---|---|
| Vanguard | asas abertas e equilíbrio | dois jatos ciano simétricos | lanças que abrem em leque |
| Crimson Fangs | lâminas/presas dianteiras | jato curto vermelho-ciano | pares serrilhados e perfurantes |
| Cherry Blossom | pétalas laterais separadas | partículas suaves rosadas | pétalas curvas com rotação |
| Sunflower | núcleo circular e raios | halo âmbar pulsante | orbe crescente e fragmentos |
| Green Thorn | fuselagem estreita e espinhos | rastro verde segmentado | agulhas alinhadas |
| Blue Lotus | cristal central e folhas baixas | chama azul em camadas | cristais concentrados |
| Night Orchid | halo e pequenos satélites | pontos violetas orbitais | orbes oscilantes |

### Estados mínimos futuros

```text
idle → bank left → bank right → firing accent → hit → overdrive
```

Banking não altera hitbox nem desloca pivô. O primeiro slice pode usar três frames de idle/propulsor e efeitos separados para tiro e dano.

## 10. Inimigos

| Arquétipo | Silhueta | Movimento | Emissor/telegraph |
|---|---|---|---|
| Basic | losango/asa curta | avanço estável | núcleo frontal acende |
| Fast | agulha ou seta | seno lateral rápido | flash pequeno antes do tiro |
| Shooter | corpo largo com canhão | pausa em zona de ataque | canhão evidente carrega |
| Heavy | bloco/carapaça | lento e dominante | dois módulos laterais |
| Kamikaze | ferrão triangular | trava e investe | corpo inteiro pulsa âmbar/vermelho |
| Carrier | cápsula lateral/dourada | serpentina controlada | anel de recompensa, não ameaça pura |

### Regras

- usar formações V, coluna, pinça, arco, escolta e serpentina;
- variar entrada e saída;
- reservar aceleração extrema para telegraph;
- heavy recebe dano visível progressivo;
- carrier deve ser reconhecido antes de entrar na zona de tiro;
- inimigos invulneráveis/decorativos não compartilham o mesmo brilho de alvos válidos.

## 11. Chefes e encontros

### Entrada em três tempos

1. reduzir densidade e limpar ruído decorativo;
2. mostrar warning com nome/sinal sonoro;
3. projetar sombra/silhueta e revelar o boss.

### Fases visuais

- mudança de fase precisa ser visível antes do novo padrão;
- núcleo pode abrir, módulos podem se deslocar e arena pode mudar;
- transição dura entre 0,5 e 1,5 s conforme risco;
- boss não dispara padrão mortal durante ocultação total por explosão/flash.

### Iron Wolf — direção para o slice

- fantasia: predador mecânico que patrulha a floresta;
- silhueta: fuselagem larga com duas “orelhas”/sensores e mandíbula frontal;
- material: metal grafite, placas verde-militar e núcleo âmbar-magenta;
- módulo esquerdo e direito comunicam tiros gêmeos;
- ataque radial nasce do núcleo;
- arc sweep é antecipado por sensores laterais percorrendo o arco;
- ao entrar em rage, placas se abrem e revelam veios alienígenas;
- não copiar anatomia ou nave específica de qualquer referência.

## 12. Projéteis

### Gramática comum

- núcleo opaco claro;
- borda colorida;
- halo opcional com raio pequeno;
- orientação coerente com trajetória;
- origem alinhada ao emissor;
- velocidade consistente dentro da mesma família;
- hitbox menor ou igual ao núcleo visual, nunca ao halo.

### Prioridade de leitura

```text
telegraph letal > tiro hostil > jogador > pickup > inimigo > tiro aliado > efeito > cenário
```

### Densidade

- Lado A usa padrões espaçados e corredores largos;
- Lado B aumenta quantidade, combinação e persistência, não apenas velocidade;
- padrões devem formar áreas compreensíveis;
- partículas nunca devem imitar trajetórias de projéteis.

## 13. Animação

### Regras gerais

- pivô constante em todos os frames;
- silhueta não pode “respirar” involuntariamente;
- movimento principal deve sobreviver a 30 FPS;
- spritesheets usam células fixas e sem invasão;
- animação não substitui telegraph;
- partículas e halos podem ser desacoplados da folha principal.

### Orçamento inicial de frames

| Elemento | Frames | Ritmo sugerido |
|---|---:|---:|
| Nave idle/propulsor | 3–4 | 10–14 FPS |
| Banking | 2 por lado | guiado por movimento |
| Hit flash | 1 máscara/efeito | 50–90 ms |
| Inimigo comum idle | 2–4 | 6–10 FPS |
| Telegraph comum | 2–3 | 150–350 ms total |
| Carrier | 4 | 8 FPS |
| Mini-boss idle | 4–6 | 8–12 FPS |
| Mudança de fase | 4–8 | execução única |
| Impacto | 3–5 | 16–24 FPS |
| Explosão leve | 5–7 | 18–24 FPS |
| Explosão pesada | 8–12 | 18–24 FPS |
| Pickup | 4–6 | 8–12 FPS |

Valores são ponto de partida; `asset-specification.md` definirá cada item.

## 14. Feedback de combate

### Tiro

- muzzle flash de 40–70 ms;
- recoil visual máximo de 1–2 px, sem mover hitbox;
- som curto e assinatura por nave;
- tiro automático não pode produzir flash contínuo que oculte a nave.

### Acerto

- spark direcional de 2–4 partículas;
- flash do alvo por 50–80 ms;
- som diferenciado por peso;
- sem shake para acerto comum.

### Destruição leve

- núcleo branco de um frame;
- 5–10 fragmentos;
- fumaça curta;
- duração total de 250–400 ms.

### Destruição pesada

- 2–4 pré-explosões locais;
- fragmentos maiores;
- ring curto;
- shake controlado;
- duração de 600–1000 ms.

### Dano no jogador

- flash de borda;
- breve redução de saturação;
- shake pequeno;
- invulnerabilidade comunicada por pulsação regular;
- manter tiros hostis visíveis.

### Coleta

- pickup converge/desaparece para a nave;
- ring verde/dourado;
- texto curto;
- som ascendente;
- nunca usar explosão hostil.

## 15. Efeitos, shake e acessibilidade

### Intensidade padrão

| Evento | Shake lógico | Flash |
|---|---:|---:|
| Tiro comum | 0 | 0 |
| Dano em inimigo | 0 | alvo apenas |
| Inimigo leve destruído | 0–1 px | local |
| Heavy/elite destruído | 2–4 px | local + borda leve |
| Jogador atingido | 3–5 px | borda curta |
| Boss muda de fase | 2–4 px | até 80 ms |
| Boss derrotado | 5–8 px | sequência controlada |

### Modo reduzido

- shake limitado a 0–2 px;
- flashes globais removidos;
- partículas decorativas reduzidas em 50–70%;
- scanlines reduzidas ou desligadas;
- telegraphs e núcleos de projéteis permanecem intactos.

### Dependência de cor

Toda categoria usa ao menos dois sinais:

- cor + forma;
- cor + direção;
- cor + ritmo;
- cor + ícone/texto.

## 16. Cenários e paralaxe

### Camadas padrão

```text
L0 atmosfera        0–0,10×
L1 distância        0,15–0,30×
L2 terreno/chunks   1,00×
L3 landmarks        0,90–1,10× conforme altura aparente
L4 foreground       1,35–1,80×, apenas bordas
L5 clima/partículas variável e limitado
```

Nem toda fase precisa usar as seis camadas. O mínimo do slice é atmosfera, terreno, midground/landmarks e foreground discreto.

### Regras de continuidade

- chunks possuem entradas e saídas compatíveis;
- rio/estrada/trilho usam pontos de conexão fixos;
- iluminação não muda abruptamente entre chunks;
- landmarks não repetem antes de 20–30 s;
- posição não é sorteada novamente durante render;
- aleatoriedade usa seed da tentativa quando afetar composição;
- transição de ato interpola paleta e densidade.

### Três atos por fase

```text
APROXIMAÇÃO → ZONA PRINCIPAL → ARENA DO BOSS
```

- aproximação apresenta paleta e corredor;
- zona principal introduz landmarks e sinais de combate;
- arena reduz ruído, abre espaço e antecipa boss.

## 17. Fase 1 — Floresta

### Fantasia

Uma reserva tropical protegida por instalações de observação sofre o primeiro ataque. A paisagem ainda é majoritariamente terrestre; sinais alienígenas são raros e servem como prenúncio.

### Paleta

| Função | Cor |
|---|---|
| sombra profunda | `#06140F` |
| copa escura | `#0D2A1C` |
| copa média | `#185236` |
| folha iluminada | `#3B8F57` |
| água profunda | `#0D5864` |
| água clara | `#4EB9B0` |
| névoa | `#C7E4D9` |
| estrutura humana | `#56666A` |
| alerta humano | `#FFB703` |
| contaminação inicial | `#F20AAE` |

### Composição

- corredor central não precisa coincidir sempre com o rio;
- rio ocupa 18–30% da largura e cruza a tela com curvas suaves;
- copas densas ficam nas laterais;
- penhascos criam altura sem formar linhas horizontais contínuas;
- névoa usa massas largas e lentas, nunca faixas retas;
- landmarks: torre de observação, ponte pequena, clareira, posto destruído e primeiro fragmento alienígena.

### Atos

#### Aproximação

- copas fechadas;
- rio estreito;
- névoa leve;
- poucas estruturas;
- baixa contaminação.

#### Zona principal

- clareira parcial;
- torre e ponte;
- sinais de combate;
- árvore danificada e crateras pequenas;
- primeiro elemento alienígena geométrico.

#### Arena Iron Wolf

- rio deslocado para uma borda ou desaparece;
- copa se afasta do centro;
- terreno queimado e estrutura de observação quebrada;
- sombra do boss aparece antes da entidade;
- contraste do fundo cai 10–20% durante padrões densos.

### Correção obrigatória do slice

O PNG completo atual não será tratado como tile final. A versão de produção deve:

- eliminar a emenda horizontal;
- manter continuidade de rio e luz;
- separar pelo menos três planos;
- evitar deriva lateral do curso d'água;
- permitir landmarks agendados;
- oferecer fallback procedural coerente.

## 18. Progressão visual do Mundo 1

| Fase | Identidade | Progressão/landmarks | Ameaça visual |
|---|---|---|---|
| 1. Floresta | natureza preservada | rio, torres, clareira | primeiro fragmento alienígena |
| 2. Estrada da Floresta | corredor humano | asfalto, pontes, comboios abandonados | bloqueios e ataques em pinça |
| 3. Montanhas | altitude e massa | picos, nuvens baixas, túneis | rajadas, sombras e quedas |
| 4. Represa | água + concreto | comportas, vertedouros, torres | estruturas sabotadas e espuma contaminada |
| 5. Cidade Periférica | vida civil interrompida | bairros, avenidas, telhados | invasores entre infraestrutura humana |
| 6. Cidade Destruída | assimetria e perda | crateras, incêndios, prédios tombados | fumaça e geometrias emergentes |
| 7. Base Militar | ordem defensiva | pistas, hangares, radares | defesa humana sob domínio alienígena |
| 8. Complexo Alienígena | hibridização | raízes tecnológicas e portais | pulsos e superfícies vivas |
| 9. Base Alienígena | território inimigo | canais de energia e módulos | gravidade/ritmo visual não natural |
| 10. Fortaleza Alienígena | escala monumental | muralhas, eclipses e núcleo | arquitetura móvel e Terra Breaker |

### Arco de paleta

```text
verde/azul terrestre
→ concreto/âmbar humano
→ cinza/vermelho de destruição
→ magenta/violeta alienígena
→ preto/ciano/âmbar do confronto final
```

As cores de gameplay mantêm função constante durante todo o arco.

## 19. Lado B — Ruptura

O Lado B não é apenas paleta trocada ou inimigo com mais HP.

### Transformações visuais

- geometria alienígena atravessa estruturas conhecidas;
- paleta desloca sombras para violeta/azul profundo;
- landmarks aparecem quebrados, duplicados ou invertidos;
- foreground reage a padrões inimigos;
- boss revela módulos antes ocultos;
- transições usam ecos, fissuras e pulsos, sem flicker aleatório.

### Regras de legibilidade

- tiros hostis continuam com núcleo claro;
- distorção não move hitboxes invisivelmente;
- parallax antinatural afeta cenário, não coordenadas de entidades;
- efeitos de ruptura cedem prioridade durante padrões densos;
- modo reduzido remove duplicações e aberrações mais agressivas.

## 20. HUD

### Hierarquia durante gameplay

1. vidas e condição crítica;
2. habilidades prontas/em cooldown;
3. power/overdrive;
4. boss HP quando aplicável;
5. score e progresso de carrier.

### Regras

- manter corredor central livre;
- botão de áudio não pode cobrir power/progresso;
- números pequenos usam painel sólido e espaçamento suficiente;
- cooldown combina preenchimento + número/sinal + luminosidade;
- boss bar aparece somente no encontro;
- alertas não permanecem sobre tiros após o período de leitura;
- controles touch possuem ao menos 44–48 CSS px e estado pressed/disabled/ready;
- ícones finais devem ser autorais e substituir emoji.

## 21. Hangar e menus

### Linguagem

- cabine tecnológica terrestre;
- linhas limpas e módulos retangulares com cantos discretos;
- ciano para navegação, magenta para seleção/ruptura e âmbar para ação;
- diorama representa o bioma com menos detalhe que o gameplay;
- informação principal legível sem hover.

### Ordem de leitura

```text
recursos → mundo/lado → missão → nave → decolar → navegação secundária
```

### Regras responsivas

- nenhum título ou botão pode ser cortado;
- seleção de nave deve paginar ou rolar conscientemente em altura curta;
- nomes não devem depender de truncamento para caber;
- desktop pode ampliar a cabine até limite legível, mantendo 9:16;
- safe areas se aplicam a todos os overlays;
- elementos escondidos não permanecem expostos à árvore acessível;
- DEV é utilitário e não participa da composição final.

### Estados obrigatórios

- normal;
- hover quando aplicável;
- focus-visible;
- pressed;
- selected;
- locked;
- disabled;
- loading/fallback quando asset relevante não carregar.

## 22. Telas de resultado e pausa

### Resultado

- título claro: missão concluída ou derrota;
- score da tentativa e recorde separados;
- estrelas reveladas em sequência curta;
- critérios explicam estrelas obtidas/perdidas;
- VP recebido discriminado;
- ações: repetir, próxima missão, Hangar;
- não usar apenas cor para diferenciar recorde novo.

### Pausa

- congela gameplay e áudio de forma previsível;
- mantém cena escurecida sem ocultar contexto;
- ações grandes: continuar, reiniciar, Hangar, áudio e efeitos;
- botão touch discreto no topo;
- pause não deve ser confundido com game over.

## 23. Tipografia e iconografia

### Tipografia

- fonte pixel somente para títulos curtos, valores e labels arcade;
- fonte técnica mais legível para descrições e textos longos;
- evitar texto pixel abaixo de tamanho físico confortável;
- caixa alta reservada a títulos, alertas e ações curtas;
- números usam largura estável quando possível.

### Ícones

- construir conjunto próprio em grid comum;
- espessura visual consistente;
- ícones de habilidade refletem função: pulso, barreira e míssil;
- bloqueio usa cadeado/placa, não apenas baixa opacidade;
- estrela, VP e power-up não compartilham a mesma silhueta;
- emoji pode permanecer somente durante protótipo interno.

## 24. Áudio como parte da apresentação

Embora esta Bible seja visual, sincronização audiovisual influencia leitura.

- telegraph sonoro antecede ataques fora do centro visual;
- cada peso de inimigo tem impacto distinto;
- carrier usa assinatura ascendente e positiva;
- alerta de boss interrompe ou filtra a música comum;
- Lado B adiciona camadas, não apenas volume;
- áudio não deve mascarar informação por repetição excessiva do tiro automático.

## 25. Ordem de desenho recomendada

Para o vertical slice:

```text
1. atmosfera
2. distância
3. terreno/chunks
4. landmarks de chão
5. foreground controlado
6. pickups
7. inimigos, elite e boss
8. jogador
9. tiros aliados
10. telegraphs e tiros hostis
11. impactos/efeitos com prioridade
12. HUD
```

Esta ordem é uma hipótese a validar. Se tiros aliados precisarem aparecer sob entidades para comunicar impacto, usar subcamadas explícitas em vez de uma lista única.

## 26. Orçamento visual do vertical slice

Escopo:

- Vanguard;
- basic;
- fast;
- carrier;
- tiros aliados e hostis;
- impacto e explosão;
- Floresta em camadas;
- HUD mínimo;
- Iron Wolf se o orçamento permitir.

Limites iniciais:

- até 4 camadas principais de background;
- até 24 partículas decorativas persistentes;
- até 80 partículas de combate simultâneas em qualidade normal;
- halos pré-renderizados ou simples;
- nenhum `shadowBlur` por bullet;
- gradientes estáticos pré-calculados quando possível;
- assets do slice carregados antes de decolar ou com fallback explícito;
- uma cena de estresse reproduzível para medir performance.

## 27. Critérios de aprovação visual

O vertical slice só é aprovado quando:

- não existe seam perceptível no fundo;
- rio e landmarks mantêm continuidade;
- jogador é localizado em menos de um segundo;
- basic e fast são reconhecíveis sem depender de cor;
- carrier não parece projétil ou inimigo comum;
- tiros aliados, hostis e pickups não se confundem;
- explosões não cobrem padrões perigosos;
- HUD e botões touch continuam legíveis;
- seleção de naves não corta conteúdo na viewport-alvo;
- pivôs não tremem entre frames;
- hitboxes permanecem independentes da transparência;
- fallback procedural continua funcional;
- console não apresenta erros;
- frame time atende à meta definida na auditoria;
- modo reduzido preserva informação essencial;
- toda arte é original e rastreada no log de geração.

## 28. Matriz de influência e transformação

| Referência | Princípio estudado | Transformação em Earth Vanguard | Proibido |
|---|---|---|---|
| Sky Wings / Retro Shooting | profundidade, escala e acabamento mobile | 2.5D falso em Canvas por layers e sombras | copiar voxel, UI, aeronaves ou cenários |
| Sonic Wings / Aero Fighters | clareza, ritmo e silhueta arcade | entidades pequenas com contorno e forma funcional | reproduzir naves, formações ou layouts |
| Shooters bullet hell clássicos | gramática de padrões e corredores | Lado B com famílias próprias e telegraph consistente | copiar padrões completos reconhecíveis |
| Jogos mobile modernos | alvos de toque e fluxo curto | Hangar integrado e controles diretos | replicar layout, ícones ou economia |
| Natureza terrestre | curvas, folhas, flores, espinhos | linguagem das naves humanas | tracing fotográfico ou uso de marcas |
| Geometria e arquitetura | simetria, módulos e estruturas | linguagem dos invasores e bosses | reproduzir obra específica identificável |

## 29. Guia rápido: fazer e evitar

### Fazer

- validar sempre em tamanho real;
- testar junto ao fundo e aos tiros;
- manter pivô e grid documentados;
- usar landmarks planejados;
- reservar saturação para gameplay;
- mostrar emissor antes do projétil;
- manter fallbacks até aprovação;
- registrar prompt, versão e avaliação de assets;
- comparar antes/depois na mesma cena.

### Evitar

- gerar dezenas de imagens antes do asset spec;
- esconder seam com névoa pesada;
- usar ruído aleatório para simular riqueza;
- adicionar detalhe que não aparece em 360 × 640;
- fazer partículas da mesma forma/cor de tiros;
- ampliar boss sem ajustar composição;
- usar recolor como identidade de fase;
- alterar gameplay para acomodar arte ruim;
- remover sistemas antigos sem substituição validada.

## 30. Decisões abertas para aprovação

Antes do `asset-specification.md`, validar:

1. **Abordagem híbrida controlada** como linguagem definitiva.
2. **Defesa orbital eco-tecnológica** como identidade central.
3. Fundo da Floresta produzido em **layers/chunks**, abandonando a ilustração completa como tile infinito.
4. Vanguard, basic, fast e carrier como elenco obrigatório do primeiro slice.
5. Iron Wolf incluído apenas depois que a leitura dos elementos comuns estiver aprovada.
6. Substituição progressiva dos emojis por iconografia própria.
7. Manutenção do nome Earth Vanguard até decisão explícita futura.

## 31. Próximo passo

Após aprovação desta Bible, criar `docs/asset-specification.md` e `assets/manifest.json` apenas para o vertical slice da Fase 1. Em seguida, produzir uma prancha de referência antes dos assets finais.

