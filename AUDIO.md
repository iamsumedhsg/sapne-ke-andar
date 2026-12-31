# Audio inventory

The game plays entirely from the local build. The six Ogg files are the only third-party audio assets. The score and synthesized effects use Web Audio at runtime.

## Downloaded effects

The file-by-file list below includes original filenames, authors, licences and links to the official packs. The portable build also includes SOURCES.md and credits Kenney in the game.

Kenney created these effects and released both packs under [Creative Commons Zero 1.0 Universal (CC0)](https://creativecommons.org/publicdomain/zero/1.0/). Each pack includes a `License.txt` confirming the dedication. Credit is optional. The original Ogg files are unchanged apart from their names.

| Game file | Use | Original file in pack | Creator and source | Licence |
| --- | --- | --- | --- | --- |
| `click.ogg` | Button press | `Audio/click_001.ogg` | [Kenney, Interface Sounds 1.0](https://kenney.nl/assets/interface-sounds) | CC0 1.0 |
| `key.ogg` | Key pickup | `Audio/glass_001.ogg` | [Kenney, Interface Sounds 1.0](https://kenney.nl/assets/interface-sounds) | CC0 1.0 |
| `step.ogg` | Footstep | `Audio/footstep_carpet_001.ogg` | [Kenney, Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `grab.ogg` | Pillow pickup | `Audio/impactSoft_medium_000.ogg` | [Kenney, Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `thump.ogg` | Pillow impact | `Audio/impactSoft_heavy_000.ogg` | [Kenney, Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |
| `latch.ogg` | Gate latch | `Audio/impactWood_light_000.ogg` | [Kenney, Impact Sounds 1.0](https://kenney.nl/assets/impact-sounds) | CC0 1.0 |

## Synthesized music and effects

| Source | Content | Rights |
| --- | --- | --- |
| client/score.ts | Dream in D entry theme, nine round variations, three Clock King arrangements, wake-up and group photo theme, instrumental credits song | Original for this game, CC0 1.0 |
| client/claySounds.ts | Footsteps, landing, knockdown, recovery, teammate ping, pillow pickup and impact, alarm hush, gate opening | Original for this game, CC0 1.0 |
| client/audio.ts | Oscillator and filtered noise mixer, UI pops, dream dive, snoring, stage events and alarms, clock ticks, bells, gears, pillow throws and placements, shockwaves, cooker, scolding, falls, awards, camera shutter, win and fail cues | Existing project synthesis with original additions. No external recordings or samples beyond the six above |
| client/main.ts and client/play.ts | Jump, dash, ping, key, warning and recovery triggers | Existing project synthesis |

CC0 here applies to the identified new score and effects and the listed Kenney recordings. It does not change ownership or licensing of the existing game's source code or artwork. These sources require no additional third-party audio attribution.

The development file clay-sounds.wav is a listening sample rendered by tests/preview-sounds.mjs from the project's effects. It is excluded from the game and the portable archive.
