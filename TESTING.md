# Release verification

## Observed results

Local file build, desktop Chrome driven by Playwright Core at 1240 × 760 with software WebGL enabled. The final suite completed all four test groups. Captured views were also inspected for menu layout, lighting, materials, the magnetic tether, pilot instruments, the rotating wreck, the station, exit rings, flyby, loss and victory screens.

| Group | Checks |
| --- | --- |
| Campaign | New game, five sequential mission starts through the result buttons, three emergency pods, three wreck pods, four storm cores, two receiver activations, reactor key, two drive parts, repair, four exit rings, final flyby and career completion. All five scores were recorded with no purchased gear. |
| Controls | Actual keyboard, mouse drag, click and pause inputs, quality changes, flight assist switch, six thrust axes, locked missions, reload with a linked object, reverse polarity, restart, fuel failure, upgrade purchase and boost. High preset and saved upgrade persisted after reload. |
| Recovery | Tether and stow, drift on release, brake, asteroid impact, emergency patch and oxygen failure. An 8 m/s test impact took hull from 100 to 80 and the patch restored it to 100. |
| Extras | Optional flight recorder, loose panel pull and ejection, hull failure, timed exit failure, blue-cell checkpoint restoration and drive restart. |

The campaign harness drives the normal fixed-step simulation with synthetic steering, thrust, brake and grapple commands. It does not teleport through the campaign or award test victories. Mouse and keyboard checks also run through the browser. Focused tests inject selected velocities, near-empty reserves, upgrade money or a late countdown to isolate individual code paths. Logs and screenshots during development were inspected in addition to the script assertions. No human completion time or satisfaction measurement is implied.

## Running tests

Install Node.js, Chrome and playwright-core in a development environment. From this folder run `node tests/run.cjs`. CHROME_PATH can point to a Chrome executable and PLAYWRIGHT_CORE can point to a local Playwright Core package. Test contexts are isolated from the player's browser profile. Scripts are optional and are never loaded in the game.

## Limitations

- No physical laptop benchmark, cross-browser matrix, GPU memory profiling, mobile controls or formal accessibility and audio listening studies. Designed for a keyboard, mouse and modern desktop WebGL 2. Chrome software rendering verifies functional behavior but does not establish a laptop frame rate.
- Distant rocks are visual dressing. Near flight geometry uses spherical and compound collision proxies and analytic tube and door boundaries. These approximate the detailed mesh. Solar-panel edges and the ends of decorative modules can clip. The cable does not wrap around obstacles.
- Reflection lighting uses a generated environment map. Glows and atmospheric rim shaders simulate light scattering. The game does not implement ray tracing or a volumetric fluid simulation.
- Paused flight restores gameplay state. Camera shake, short effects, the music playback phase and other cosmetic transients can restart. Saves are local and require browser storage. One career and one live checkpoint are supported.
- Mission times use simulation time. Under heavy load, a bounded frame step favors stable flight over wall-clock synchronization. Reduce the graphics preset if animation becomes slow.


## Updated guidance verification

The expanded tests/run.cjs suite passed campaign, controls, recovery, extras and guided groups in desktop Chrome. The additional guided.cjs simulation exercises the approach controller to its slowdown point, then commands the magnet and repair when needed. All five sorties cleared. A separate live input check pressed Z, interrupted it with A, restarted guidance and observed the pod approach the Field kit to approximately 16 metres and 0.21 m/s. Inspected off-screen turns, on-screen arrows, cyan lock brackets and station receivers. These tests do not guarantee automatic collision avoidance against moving bodies.
