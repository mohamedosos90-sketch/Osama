# Game Design

A workspace for designing, prototyping and shipping games with Claude Code.

## Layout

| Folder | What goes here |
|---|---|
| `design/gdd/` | Game design documents, one per game (start from `TEMPLATE.md`) |
| `design/ideas/` | Rough pitches and concepts not yet in production |
| `prototypes/` | Quick, throwaway builds that test one question |
| `games/` | Finished or in-progress games |
| `assets/` | Shared art, audio and fonts |
| `.claude/skills/` | 81 game-dev agent skills (engines, genres, design disciplines, publishing) |

## Games

- [Lantern Keepers](games/lantern-keepers/) — a Phaser tower-defense game.

## Skills

The skills come from
[gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills);
versions are pinned in `skills-lock.json`. They cover Godot, Unity, Unreal, Phaser,
three.js, PixiJS, LÖVE, pygame, Roblox, Bevy, Defold and Ebitengine; genres such as
platformer, roguelike, tower defense, RPG, puzzle, card game, FPS and visual novel;
and disciplines such as game feel, AI, cameras, audio, UI/UX, level design, save
systems, shaders, performance, and publishing to itch.io and Steam.

## Workflow

1. Pitch an idea in `design/ideas/`.
2. Answer the riskiest question with a prototype in `prototypes/`.
3. Write the GDD in `design/gdd/`.
4. Build the game in `games/<name>/`.
