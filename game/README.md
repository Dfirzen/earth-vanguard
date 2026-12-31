# Earth Vanguard — reboot (Godot 4)

Vertical voxel shoot-'em-up. This folder is the from-zero reboot approved in
`docs/reboot/PROPOSTA-REBOOT.md`; the legacy Canvas game in the repo root is
untouched.

**Current checkpoint: vertical slice + altitude pass** — hangar, World 1
Forest stage (~70 s + mini-boss), one ship (Vanguard), 5 enemy types,
abilities, pickups, pause/game over/victory, local high score. Everything
is built procedurally from colored boxes in code: no binary assets.

## Altitude pass + graphics quality

Diego's feedback on the slice screenshots was that the ship flew too close
to the treetops — and after the first altitude pass, that a still image
still had no sense of height ("joga a nave laaaaa pra cima"). Altitude
iteration 2 makes the separation dramatic and readable in a screenshot:
the whole flight plane rises from y 1.22 to **2.65**, scenery shrinks to
**46%** (a tree canopy goes from ~1.5 units tall next to a 2.1-wide ship
to ~0.7, and the river narrows from 1.55 to 0.92), the ground scrolls at
3.6 instead of 6.2 under stronger haze, and a real cloud deck of big
fluffy voxel clusters passes **below** the ship at 10.6 (edges/corners,
some sliding under the wings; the center only gets faint veils). The
ship's shadow lands on the ground far below and far offset (0.95/1.15,
60% size, 78% alpha), contrails are longer, and Alto adds wind streaks
at the edges. Gameplay is untouched: hitbox, bullet/enemy speeds and
playfield bounds never read the altitude profile. Clouds fade
automatically when the boss is up or
enemy bullets get dense — if a bullet could hide behind a cloud, the cloud
is wrong. Enemy bullets fly above the cloud plane and always win the depth
test.

Compare A/B in the hangar with the **Nuvens (altitude)** checkbox, or from
the terminal: `-- --altitude=off` vs `-- --altitude=on` (screenshot mode
uses a fixed seed, so both captures show the same scene).

Quality lives in the hangar too (**Qualidade**), persists, and defaults to
**Automático**: Alto on desktop, Baixo on phone/web-phone.

| | Alto (PC) | Baixo (celular) |
|---|---|---|
| Anti-aliasing | MSAA 4x | off |
| Shadows | directional (trees/tower/rocks cast) | blob/contact only |
| Ambient occlusion | fake AO: contact discs + canopy gradient | off |
| Shaders | cloud soft-edge, river shimmer, vignette | plain materials |
| Glow / color grade | on | off |
| Clouds / particles | 18 clusters, full particles | 10 clusters, 45% particles |

Honest note on AO: the project uses Godot's **Compatibility** renderer
because it is the only one that exports to Web and runs on weak Android
phones. Compatibility has no SSAO (Forward+ only), and switching would
lose the Web export, so Alto uses the fake-AO recipe above plus real
directional shadows. It reads as occlusion without breaking universality.

## Run it (Diego / Hermes, Bazzite)

1. Install **Godot 4.8 stable** (standard build, not .NET):
   https://godotengine.org/download/linux/
2. Open Godot → Import → select `game/project.godot` in this repo.
3. Press **F5** (Run Project). The main scene is `scenes/main.tscn`.
4. To try portrait like a phone: Project → Project Settings → Display →
   Window, or just resize the game window tall/narrow; the UI and camera
   adapt. Landscape works too.

Or from a terminal, if `godot` is on PATH:

```sh
godot --path game
```

## Controls

| Action | PC | Mobile |
|---|---|---|
| Move | Mouse follow, or A/S/D + arrow keys, or gamepad stick | Drag finger (ship flies **above** the finger) |
| Fire | Automatic | Automatic |
| EMP (clears enemy bullets) | Q | Q · EMP button |
| Shield | W | W · ESCUDO button |
| Homing missiles | E | E · MÍSSEIS button |
| Pause | P or Esc | ❚❚ button |

W is reserved for the shield, so keyboard flight is A/S/D + arrows — no key
ever does two jobs (the old version's help screen contradicted itself here).

Sensitivity, mute, quality and the altitude toggle live in the hangar and
persist between runs, together with the high score (`user://profile.cfg`).

## Tests

Logic tests (headless, no editor/display):

```sh
godot --headless --path game --script res://tests/run_tests.gd
```

Smoke test (boots the game, starts a run, fires abilities, spawns and kills
the boss, checks retry fully resets score/hearts/power/coins):

```sh
godot --headless --path game -- --smoke
```

Screenshots (hangar/gameplay/boss + dense-bullet boss) under Xvfb or a
real display; combine with `--quality=alto|baixo` and `--altitude=on|off`:

```sh
godot --path game --resolution 720x1280 -- --shots=/tmp/earth-vanguard
```

## Layout

- `scripts/main.gd` — orchestration: hangar, HUD, run loop, collisions.
- `scripts/logic.gd` — pure rules (reset, score, power, cooldowns, economy);
  unit-tested, no nodes.
- `scripts/data.gd` — enemy specs and the Forest wave timeline. Balancing
  changes belong here. Opening waves teach one pattern at a time.
- `scripts/voxel.gd` — procedural voxel models (ship, enemies, Iron Wolf,
  trees, watchtower) from shared box meshes/materials.
- `scripts/audio.gd` — synthesized SFX + music player. Soundtrack is the
  original Mureka tracks in `audio/` (menu/forest/boss OGG loops, crossfade
  between states, synth fallback if a file is missing); prompts and status
  in `docs/musica-mureka-prompts.md`.
- `scripts/quality.gd` — quality tiers + cloud-fade rules; pure, unit-tested.
- `shaders/` — cloud soft-edge, river shimmer, vignette (Alto tier).
- `tests/run_tests.gd` — headless logic tests (59 checks).

## Exports

`export_presets.cfg` carries starter presets for Linux, Windows, Android
and Web. Before the first export, install the matching export templates in
the editor (Editor → Manage Export Templates). Android also needs the
Android SDK/JDK configured in Editor Settings; signing keys are Diego's and
must never be committed. Web export needs a server with the usual Godot
headers (or itch.io-style hosting).

## Design notes

- Enemy bullets are magenta-red with a white core; player bullets are warm
  yellow; pickups are green/white/gold. These color families never appear
  in the scenery, so danger is always readable.
- Player hitbox is a small central circle (bullet-hell fair), much smaller
  than the ship sprite.
- Retry resets the entire run state through `EVLogic.reset_run()` — covered
  by a regression test, after the old version's accumulating-score bug.
- Bullet/particle counts are pooled or capped for later bullet-hell worlds.


## APK v2 (playtest do Diego, 2026-12-31)

Correções do teste no celular: **vertical de verdade** no Android (o v1
abriu horizontal: o valor de orientação estava como string e o Godot caiu
para landscape; agora é o enum inteiro `1` (portrait) + trava em runtime
no mobile, desktop
segue responsivo), **botões de habilidade grandes e redondos** no canto
inferior direito (EMP maior no canto, escudo à esquerda, mísseis acima,
semitransparentes, com anel radial de cooldown), **ritmo ~15–20% mais
rápido** (scroll, inimigos, balas e timeline 66s→58s até o boss, abertura
ainda gentil) e **rio contínuo** (segmentos rotacionados unindo pontos
exatos da curva, chunks reciclados continuando a sequência de índices —
sem quebras nas emendas). APK v2: `EarthVanguard-v2.apk`, versionName
0.2.0 / versionCode 2, mesma chave de assinatura do v1 (instala por cima).

## APK v3 (música do Mureka, 2026-12-31)

Trilha original gerada no Mureka (Custom, Instrumental, V9.5, prompts
aprovados em `docs/musica-mureka-prompts.md`, 90 Gold no total) e
integrada: `audio/menu.ogg` ("Hangar da Vanguarda"), `audio/forest.ogg`
("Rio Verde") e `audio/boss.ogg` ("Iron Wolf"), versões v1 de cada
faixa; as v2 ficam guardadas fora do repo para o Diego trocar depois se
quiser. Edição: silêncio de cabeça/cauda cortado, loop limpo com
crossfade de 2s da cauda sobre o início, loudness normalizado a
−14 LUFS (true peak ≤ −1,5 dBTP), OGG Vorbis q5 (~160 kbps). Crossfade
menu → fase → boss → menu em `scripts/audio.gd`, música abaixo dos SFX.
APK v3: `EarthVanguard-v3.apk`, versionName 0.3.0 / versionCode 3, mesma
chave (instala por cima do v2).
