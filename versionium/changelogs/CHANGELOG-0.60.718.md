# 0.60.718 — one .eg: the screen and the code behind it

James Brooks, 2026-12-05: "think of having the same .eg for everything, could have a ui file showing graphics while being the backend file
runnning in the same eg… dead simple ui editing." · "do it".

## What changed
- `emerge/kinds/component.eg` (new): the component kind, EmergentGraphics' code. Body text, runs false: read by what holds it.
- `emerge/kinds/core/open.eg`: a file of several boxes no longer opens a box of a kind that does not run; what holds it reads it.
- `emerge/kinds/scene.eg`: a scene file's first box is its scene, and component boxes after it are its code. The handler passes the scene to
  EGX's compose and keys the player by that code, so a scene with code plays in a player that has it.
- `emerge.cos` hashes; emerge.adaptive.spec ADDENDUM (AD3).
- EmergentGraphics (its own commit, L-084): `egx/hooks/act.eg`, compose's scene argument, scenefile reading the code boxes, the player handing
  actions to them and starting from the scene's vars, `scenes/counter.eg`, `tests/own_code.eg`; `bin/egx.exe` rebuilt.

## Checked
- EGX tests/own_code.eg 11/11; core 93, interaction 13, layers 9, builtin 9, components 33, fluid 523/0, builder 33, morph 10, motion 18,
  design 12, agent 16.
- open on scenes/counter.eg (a scratch copy of the kinds pointed at the EGX checkout): the code box is left to the scene, compose builds
  counter-code in, and play.eg then stops only where Linux has no window door. On his PC the player is built for Windows.
- Not run on Windows here.

## How he uses it
Open `scenes/counter.eg` the way any scene opens (double-click once AD5 is in; not yet). The number changes with − and +, done by the
code inside the same file.

## The coder's part
The act hook, the reading of the code boxes and the build key are the coder's; the idea of one .eg for screen and code is his.

## Correction, 2026-12-05 (his: "you said in copilot")
This changelog said a scene opens through "Copilot's open". Copilot has no such verb: it cannot open a scene, and it cannot reach
EmergentGraphics at all. Said as if built when it was not. Today a scene's own code runs only when Nexus's scene kind opens it from a command.
