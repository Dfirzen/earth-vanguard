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

O laboratório foi entregue para essa inspeção, mas novas capturas dele ainda não foram verificadas nesta etapa. A revisão da Vanguard completa (bank/fire/hit) e a coleta real também permanecem pendentes. Nenhum asset novo foi gerado.
