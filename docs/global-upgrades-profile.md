# Upgrades globais — etapa 1

Perfil v4: `earth_vanguard_profile_v4`.

`globalUpgrades` contém `primary`, `emp`, `missiles` e `shield`, todos zero em perfis novos e na migração padrão do v3. `getGlobalUpgrades()` retorna uma cópia independente da nave selecionada. Não existe API de compra nesta etapa.

Migração preserva moeda, campanha, avaliações, recordes e seleção. A chave v3 permanece intacta como backup. O campo antigo `upgrades` por nave permanece apenas por compatibilidade, sem conversão para bônus globais. Nenhuma compra havia sido ativada; não se infere equivalência entre o antigo limite de cinco níveis e os futuros segmentos.

Níveis são inteiros não negativos seguros. O limite econômico por mundo será definido na etapa de compras, não pelo formato de armazenamento. Não confundir nível zero com dano zero.

Sem mudança no combate, conversão de pontos ou saldo. O Arsenal continua demonstrativo, com níveis e preços fictícios; ainda não consome estes campos.

Validação: 39 testes e build aprovados. Cobertura de migração v3, backup intacto, falha de escrita, normalização, persistência, troca de nave e proteção contra mutação pelo getter. Sem deploy nesta etapa.

## Etapa 2 — leitura real no Arsenal

Arsenal consulta níveis globais e moeda persistida, sem escrita. Benefícios numéricos fictícios substituídos por indicação de nível e benefício a definir. Preços continuam demonstrativos e compra desativada.

## Etapa 3 — crédito por tentativa

Taxa inicial configurável em `economy.js`: 100 pontos = 1 moeda, arredondamento para baixo em cada tentativa. Crédito em conclusão de fase, vitória ou game over; abandonar/recarregar em combate não credita. Usa diferença entre score final e score no início da fase, pois o jogo acumula score entre fases. Sem conversão retroativa de recordes.

UUID por tentativa e recibos `rewardedAttempts` no perfil v4 impedem crédito repetido. Recibo e saldo são gravados no mesmo JSON; campos ausentes recebem defaults. DEV não credita. Na falha de storage o crédito fica apenas em memória e a tela informa que não foi salvo. Não há sincronização ou arbitragem entre abas simultâneas; esta continua uma economia local de protótipo.

Tela de resultado mostra moedas recebidas. Saldo disponível no Arsenal. Sem compras, modificadores de dano ou limite econômico definitivo nesta etapa. Recibos não são podados nesta versão; compactação pode ser planejada se necessário.

44 testes e build aprovados. Revisão do encontro no Chrome mobile emulado verifica 120 moedas no caso controlado, persistência após recarregar, zero no DEV e progressão intacta. Taxa e preços ainda exigem balanceamento. Sem deploy.

## Etapa 4 — compras persistentes, ainda sem bônus de combate

Compra de um nível global por ação, preço inicial primary 180, EMP 150, missiles 240, shield 120, acréscimo de 30 por nível. Limite inicial de 15 por módulo (três barras de cinco). Valores configurados em economy.js; balanceamento provisório.

Valida chave, nível esperado, saldo e limite. Grava saldo e nível no mesmo JSON antes de atualizar memória. Falha de storage cancela a compra sem gasto. Nível esperado protege contra reenvio da mesma compra. Não fornece coordenação entre abas simultâneas.

Arsenal mostra saldo, próximo preço, barra atualizada, saldo insuficiente e limite. Aviso explícito: níveis ainda não aplicam bônus ao combate. Não há mudança de dano ou habilidades nesta entrega. Próxima etapa: conectar primeiro o tiro principal aos níveis globais, preservando o padrão de cada nave.

47 testes e build passaram; compra por toque em contexto isolado verificada no Chrome, incluindo desconto 1000→820, nível 0→1, preenchimento de um segmento e reload. Sem publicação.

## Etapa 5 — dano do tiro principal

Multiplicador global `0,80 + 0,04 × nível`, limitado a 15, em upgradeEffects.js. Nível 0 causa 80% do dano anterior; nível 5 restaura 100%; nível 15 chega a 140%. Curva provisória, não teste final de dificuldade.

Snapshot do nível no início da missão. Multiplica apenas o dano dos novos projéteis produzidos pelo disparo automático; preserva padrões de todas as naves e POWER P1–P5. Não altera cadência, hitboxes, velocidade ou quantidade. Habilidades Q/W/E mantidas. Arsenal informa dano relativo ao antigo valor-base e deixa explícito que os outros módulos continuam sem bônus.

49 testes e build aprovados. Cobertura em todas as naves e P1–P5 para níveis 0/5/15. Fluxo browser mobile verifica compra do nível 1 seguida de decolagem, aplicação de 84% e persistência após reload. Sem deploy.

## Etapa 6 — dano da salva de mísseis

Salva E agora consulta o nível global no início da missão. Dano por míssil: 2,40 no nível 0; 2,52 no nível 1; 3,00 no nível 5; 4,20 no nível 15. Curva provisória igual à proporção do tiro principal. Quatro mísseis, homing, trajetórias e cooldown de 8 s preservados; não depende do nível de tiro principal. EMP e escudo ainda sem bônus.

Arsenal mostra dano por míssil atual e próximo. 51 testes e build passaram. Teste Chrome mobile compra nível 1, confere 2,52 no menu e nos quatro projéteis após iniciar fase, saldo 580 após as duas compras (180 + 240) e reload dos níveis. Sem deploy.

## Etapa 7 — duração do escudo

Escudo W: 3 s no nível 0, +0,2 s por nível, máximo 6 s. Nível 5 recupera os antigos 4 s. Recarga mantida em 15 s desde a ativação. Duração aplicada ao iniciar missão e mostrada no Arsenal. EMP continua sem bônus.

53 testes e build passaram. Todas as naves verificadas nos níveis 0/1/15, com proteção, expiração e reset. Fluxo mobile emulado verifica compra, duração 3,2 s, ativação por toque e reload. Saldo 460 após as três compras no teste isolado. Sem deploy.
