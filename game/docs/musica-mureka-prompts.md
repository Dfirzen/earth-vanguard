# Música do Earth Vanguard — prompts do Mureka (rascunho para aprovação)

> **Nada foi gerado ainda.** Cada prompt abaixo espera a aprovação do Diego
> antes de qualquer geração no Mureka (regra do projeto: ele aprova o
> prompt, gera-se uma vez, baixam-se as duas versões em MP3).
> Enquanto isso, o jogo usa um loop sintetizado placeholder (`scripts/audio.gd`).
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

## Próximos passos (depois da aprovação)

1. Gerar as 3 faixas no Mureka (Custom, Instrumental), baixar os MP3s.
2. Editar loops limpos, converter para OGG e ligar no `audio.gd`
   (menu → fase → boss, com transição no aviso do boss).
3. Repetir o processo por mundo, um de cada vez, conforme os mundos nascem.
