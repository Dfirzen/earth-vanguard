# Revisão integrada dos quatro upgrades — 09/09/2026

Revisão encerrada com aprovação parcial. Não liberar como integração completa antes das duas correções abaixo. Nenhuma regra de gameplay alterada nesta revisão.

## Achados reproduzidos

1. **EMP ignora recompensas de inimigos comuns e Carrier.** Player.triggerEMP chama Enemy.takeDamage diretamente; o fluxo de score/drop/contador está em Game.checkCollisions para projéteis. Basic de 1 HP morto por EMP: score 0 e contador 0. Carrier de 1 HP: score 0, nenhum pickup, flag de Carrier permanece ligada. Como a remoção de inimigos só libera essa flag quando hp > 0, o ciclo de novos Carriers pode ficar travado. Prioridade alta.
2. **Fragmentos da Sunflower não herdam o upgrade primário.** O multiplicador é aplicado somente aos projéteis criados imediatamente por fireAutoWeapon; fragmentos surgem depois pelo onUpdate com dano literal. Em P1, dano do projétil inicial nos níveis 0/5/15: 0,72/0,9/1,26; os três fragmentos continuam com dano 0,35 nos três níveis. Prioridade média.

Reprodução: `node scripts/audit-upgrade-edges.mjs`. O diagnóstico não exige navegador nem altera perfil pessoal. Casos de inimigos reduzidos a 1 HP são preparados para testar golpe final, não representam HP normal.

## Verificações aprovadas

- 58 testes unitários e build de produção passaram. Esses testes não cobriam os dois achados acima.
- Compra dos quatro módulos, aplicação dos níveis e persistência: `scripts/review-purchase.cjs`, Chrome mobile emulado, sem erros.
- Ciclo de ondas/chefe → moedas → compra → nova tentativa → game over → reload: `scripts/review-economy-cycle.cjs`, sem erros. Execução desta revisão: 20.200 pontos, 202 moedas, compra de escudo 120, mais 2 moedas no game over, saldo final 84 e escudo nível 1. Spawn tem aleatoriedade; não é média nem benchmark humano.
- Mísseis mantêm salva/homing/cooldown; escudo mantém recarga e respeita expiração. Dano EMP em boss/elite já usa recompensa por dano efetivo.

## Próxima ação

Unificar recompensas de morte de inimigos comuns entre projéteis e EMP, garantindo drop/contador único; fazer os fragmentos herdarem o multiplicador do disparo original. Adicionar regressões para ambos e repetir esta revisão. Balanceamento de preços, multiaba e teste físico prolongado seguem pendentes. Sem deploy.

## Correções concluídas — 09/09/2026

Os dois achados acima foram corrigidos. Tiros e EMP compartilham rewardEnemyDefeated, com marca de recompensa única. O EMP percorre uma cópia dos alvos para não atingir Carriers criados durante a resolução do pulso. Pontuação, contador e drop recuperados; morte por colisão corporal mantém sua regra anterior.

Projéteis primários guardam o multiplicador no momento do disparo. Fragmentos da Sunflower usam esse valor ao nascer, sem consultar o nível atual da nave nem aplicar o fator duas vezes. P1: fragmentos 0,28 / 0,35 / 0,49 nos níveis 0/5/15.

61 testes e build aprovados. Regressões cobrem recompensa única, novo Carrier intacto e fragmentação P1–P5 em níveis 0/1/15. Diagnóstico reexecutado. Fluxos Chrome mobile de compra/reload e ciclo econômico passaram sem erros: execução controlada 198 moedas, compra 120, game over +2, saldo 80 persistido. Variação entre execuções decorre de spawn aleatório.

Pendências bloqueantes desta revisão resolvidas. Integração apta ao próximo playtest, não aprovação final de balanceamento ou concorrência entre abas. Sem publicação nesta entrega.
