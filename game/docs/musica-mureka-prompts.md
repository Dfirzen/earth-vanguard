# Música do Earth Vanguard — prompts do Mureka (geradas e integradas)

> **Status (2026-12-31): geradas e integradas no APK v3.** Diego aprovou
> e autorizou a geração; as 3 faixas foram geradas no Mureka (Custom,
> Instrumental, V9.5, prompts exatos abaixo, uma geração por faixa, duas
> versões baixadas em MP3 cada), custando **90 Gold no total** (saldo
> 3930 → 3840). As versões **v1** entraram no jogo como
> `audio/menu.ogg`, `audio/forest.ogg` e `audio/boss.ogg`; as **v2**
> ficam guardadas fora do repo (`~/workspace/earth-vanguard-music/`)
> para o Diego ouvir e trocar depois se preferir — o veredito dele sobre
> as faixas ainda está pendente.
>
> Durações originais: menu v1 3:04 / v2 3:00; floresta v1 2:54 / v2
> 2:38; boss v1 2:32 / v2 2:54. Edição das v1: silêncio de cabeça/cauda
> cortado, loop limpo com crossfade de 2s da cauda sobre o início,
> loudness normalizado a −14 LUFS (true peak ≤ −1,5 dBTP), OGG Vorbis
> q5 (~160 kbps), loops finais de 2:59 / 2:49 / 2:29. Crossfade
> menu → fase → boss → menu em `scripts/audio.gd`, música abaixo dos
> SFX, com fallback sintetizado se um arquivo faltar.
>
> Direção: trilha original, clima arcade anos 80 / synthwave, melodias
> próprias — inspirada no *espírito* dos shmups clássicos, sem copiar
> melodia, arranjo ou timbre reconhecível de nenhum jogo existente.
> Formato pensado para loop limpo em jogo: intro curta, groove constante,
> sem fade-out; depois cortamos/editamos o loop e convertemos para OGG.

## 1. Menu / Hangar — "Hangar da Vanguarda"

```
Instrumental arcade synthwave menu theme, hopeful and heroic, warm analog
synth pads, gentle arpeggiated bassline, soft electronic drums at 104 BPM,
a simple memorable original lead melody on a bright square-wave synth,
nostalgic 1980s space shooter hangar atmosphere, clean loopable structure,
no vocals, no lyrics
```

## 2. Mundo 1 · Floresta — "Rio Verde"

```
Instrumental fast-paced arcade shoot-'em-up stage theme, driving synthwave
with chiptune arpeggios, punchy electronic drums at 138 BPM, energetic
original lead melody, bright FM synth brass stabs, sense of flying low over
a green forest river at sunrise, heroic and playful, loopable, no vocals,
no lyrics
```

## 3. Boss — "Iron Wolf"

```
Instrumental intense arcade boss battle theme, dark synthwave with heavy
distorted synth bass, aggressive electronic drums at 150 BPM, tense minor
key original riff, alarm-like synth stabs, metallic percussion, feeling of
facing a giant mechanical wolf, loopable, no vocals, no lyrics
```

## Próximos passos

1. Diego ouvir as v1 no jogo (APK v3) e as v2 guardadas; trocar alguma
   faixa se preferir a outra versão.
2. Repetir o processo por mundo, um de cada vez, conforme os mundos
   nascem — sempre com o Diego aprovando o prompt antes de gerar.
