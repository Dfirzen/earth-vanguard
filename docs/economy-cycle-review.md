# Revisão do ciclo econômico

Teste reproduzível: `scripts/review-economy-cycle.cjs`, Vite ativo e Playwright em NODE_PATH. Contexto mobile isolado; não usa perfil pessoal.

## Resultado

- Fase 1 completa com spawn, atualização, colisões, score e crédito reais.
- Automação garante sobrevivência, reposiciona tiros já produzidos sobre alvos e coleta todos os itens. Não mede dificuldade, tempo humano ou ganho médio.
- Execução observada: 21.100 pontos → 211 moedas; tempo simulado 47,47 s (não usar como duração típica).
- Compra de escudo nível 1 por 120: saldo 91. Próxima tentativa recebe duração 3,2 s.
- Game over controlado com mais 250 pontos: +2 moedas, saldo 93. Repetir liquidação não duplica crédito.
- Reload preserva saldo 93 e escudo nível 1. Sem erros de JavaScript.

## Balanceamento: pendências, não corrigidas nesta revisão

Chefes dão 50 pontos por acerto, além do bônus de morte. Exemplo teórico P1 com projéteis base de dano 1: 140 HP exigem cerca de 175 acertos a 0,8 de dano contra 100 acertos a 1,4; recompensa cai de cerca de 13.750 para 10.000 pontos. Arredondamento de ponto flutuante e outros tiros podem alterar a contagem. Isso pune indiretamente upgrades e estilos concentrados. EMP também não passa pela mesma pontuação por acerto.

Recomendação prioritária: separar moeda por derrota/progresso da recompensa por quantidade de acertos, ou pontuar dano efetivo limitado ao HP restante. Escolher regra antes de alterar recordes existentes.

Com preços atuais, primeira barra de tiro custa 1.200 moedas; os quatro módulos até nível 15 custam 22.950 moedas. A 211 por fase seriam cerca de 6 e 109 conclusões, respectivamente, apenas uma comparação aritmética com o cenário controlado. Não prova ritmo aceitável de grind.

Recomendação seguinte: medir ganhos com derrotas e partidas reais, então calibrar preços e progressão dos mundos. Não publicar como economia final ainda. Código de gameplay e preços não alterados neste gate.

## Correção aprovada — pontuação por dano efetivo

Chefes passam a conceder 50 pontos por HP efetivamente removido; elites, 40. Arredondamento cumulativo impede diferenças por fragmentação em tiros pequenos. Dano excedente é descartado. Mantido o bônus de derrota existente, concedido uma única vez, inclusive quando o golpe fatal é EMP. Nenhuma reescrita de recordes já salvos.

Iron Wolf de 140 HP: 7000 por dano + 5000 por derrota = 12000 pontos, independentemente da força ou quantidade dos ataques. Elite do teste de 50 HP: 2000 + 2000 = 4000. Ataques durante invulnerabilidade de entrada não pontuam.

58 testes e build passaram. Reexecução do ciclo controlado: 20000 pontos, 200 moedas; compra de escudo 120, game over com 250 pontos adiciona 2; saldo final 82 e nível persistidos. Não representa média de partidas reais. Preços e taxa de conversão mantidos. Sem deploy.
