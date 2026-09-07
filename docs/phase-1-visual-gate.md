# Gate visual da Fase 1 — 5 de setembro de 2026

Resultado: aprovação técnica parcial; aprovação visual global pendente.

## Evidência reproduzível

Execute `npm run dev` e abra `/docs/visual-gate.html`. A cena usa Enemy, Bullet, PowerUp, ParticleSystem e ForestRenderer reais, com posições e relógio controlados. Pause e avance o tempo para revisar os frames e a junção do fundo. Não altera perfil ou progressão. Esta página é um laboratório de render, não uma captura de gameplay.

## Confronto com o resultado atual

| Item | Constatação | Decisão |
|---|---|---|
| Fast | A integração do Carrier trocou a altura do recorte por frameWidth, cortando 4 linhas do Fast | Corrigido para 24×28; regressão coberta no drawImage |
| Carrier | Impacto de dois frames em 80 ms (25 fps), agora documentado no manifesto; removido brightness(2.2) sobre a folha animada | Corrigido em 05/09; fallback estático mantém flash. Revisão estética em jogo ainda pendente |
| Projéteis | Dimensões físicas mantidas; margem transparente reduz a massa visível em relação ao fallback | Revisar percepção de contato no teste de coleta/dano |
| Pickup | Render de 20×20 tem corpo interno menor que bounds de 18×18 | Testar bordas de coleta; não declarar alinhamento pixel a pixel |
| Impacto leve | Adicionado a toda chamada spawnHitSparks, incluindo habilidades e outros usos | Escopo mais amplo que acerto comum; avaliar excesso visual |
| Explosão | Núcleo opt-in em Enemy, incluindo pesado e Carrier; partículas originais preservadas | Implementada; aprovação estética ainda depende de observar sobreposição |
| Fundo | A imagem não possui bordas compatíveis para repetição | Corrigido em 05/09: composição fixa com cover proporcional e atmosfera animada, conforme preferência anterior do usuário; teste cobre estabilidade em diferentes offsets |
| Capturas anteriores | Screenshots isolados não demonstram todos os estados, coleta ou frames curtos | Não equivalem a validação completa de animação |

## Sequência recomendada

1. Continuidade do fundo corrigida: não há mais ladrilhos ou reinício de rolagem do terreno. Aprovação estética do enquadramento em jogo ainda pendente.
2. Timings alinhados: Carrier hit 80 ms/25 fps; Vanguard hit 80 ms e janela fire 55 ms. Flash duplicado do Carrier removido. Áreas visíveis e coleta ainda exigem revisão.
3. Registrar capturas controladas de idle, telegraph, dano, explosão e coleta, além de combate real.
4. Só então iniciar o Iron Wolf, com o elenco comum estabilizado.

## Verificação em navegador — 05/09/2026

Executada com Chrome headless em contextos isolados: desktop 1280×900 e mobile emulado 390×844 com toque. Reprodução: iniciar Vite e executar `scripts/verify-visual-gate.cjs` com Playwright disponível em NODE_PATH. Não representa medição em aparelho físico.

- Ambos iniciaram combate sem erros de JavaScript ou overflow horizontal; toque enviado na sessão mobile.
- Capturas inspecionadas: [combate mobile](baseline-captures/gate-2026-09-05/mobile-combat.png) e [estados controlados](baseline-captures/gate-2026-09-05/desktop-controlled.png). Floresta contínua no enquadramento fixo, controles visíveis, projéteis distinguíveis por forma e cor.
- Rotina real `Game.checkCollisions` exercitada com Player e PowerUp reais em estado isolado: a 0,1 px fora da borda não coleta; após avançar 0,2 px coleta, POWER passa de 1 para 2 e score aumenta 250. Não é uma simulação de destruição e coleta pelo toque.
- [Resultados estruturados](baseline-captures/gate-2026-09-05/results.json) e quatro capturas salvas no diretório da revisão.
- Carrier continua muito claro no frame de impacto mesmo sem filtro duplicado. Ajuste estético opcional; não impede teste jogável.

Conclusão: aprovado para continuar o protótipo e testes externos; não é aprovação final de arte. Permanecem pendentes desempenho em celular físico, revisão completa bank/fire/hit da Vanguard e sequência integral de destruição do Carrier até coleta por toque. Nenhum asset novo foi gerado.

## Complemento — Vanguard e hangar, 07/09/2026

- Laboratório ampliado com cinco instâncias reais de Player em escala de combate: idle, fire, bank esquerdo, bank direito e hit. Estados forçados para revisar recortes; não validam a duração ou transição durante uma partida.
- Capturas em 0, 0,1, 0,2 e 0,3 s, além da cena em 0,05 s, executadas em desktop e mobile emulado. Inspecionados visualmente o hangar mobile e a cena desktop em 0,1 s: uma única Vanguard no menu e estados separados, sem vazamento de células vizinhas.
- Evidências desta reexecução salvas no diretório original `baseline-captures/gate-2026-09-05/` (as capturas e results.json anteriores foram atualizados). Novos arquivos: `mobile-hangar.png`, `desktop-hangar.png` e `*-vanguard-*.png`.
- Teste de regressão verifica os onze recortes usados por Player.render e a preservação da hitbox. Total: 26 testes aprovados e build concluído.
- Chrome desktop e mobile emulado: sem erros de JavaScript; partida sem overflow horizontal; teste isolado de coleta aprovado novamente.
- Fundo e regras de combate não alterados. Correções e laboratório continuam locais, sem novo deploy.

Próxima pendência técnica: sequência integral de destruição do Carrier e coleta por toque. A avaliação dos timings em combate e o desempenho em aparelho físico continuam distintos desta inspeção controlada. Iron Wolf vem depois dessa estabilização.
