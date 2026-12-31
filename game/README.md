# Earth Vanguard — reboot (Godot 4)

Vertical voxel shoot-'em-up. This folder is the from-zero reboot approved in
`docs/reboot/PROPOSTA-REBOOT.md`; the legacy Canvas game in the repo root is
untouched.

**Current checkpoint: vertical slice** — hangar, World 1 Forest stage
(~70 s + mini-boss), one ship (Vanguard), 5 enemy types, abilities, pickups,
pause/game over/victory, local high score. Everything is built procedurally
from colored boxes in code: no binary assets.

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

Sensitivity and mute live in the hangar and persist between runs, together
with the high score (`user://profile.cfg`).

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

Screenshots (hangar/gameplay/boss) under Xvfb or a real display:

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
- `scripts/audio.gd` — synthesized placeholder SFX + loop. Real soundtrack
  will be original Mureka tracks; draft prompts awaiting Diego's approval
  are in `docs/musica-mureka-prompts.md`. Nothing was generated yet.
- `tests/run_tests.gd` — headless logic tests (39 checks).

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
