# DRIFT//ZERO
### Orbital salvage • Pilot handbook

A complete five-sortie single-player game for desktop browsers. You fly a salvage tug through the remains of the fictional Halcyon station. The three-dimensional flight model carries momentum through turns, and a powered magnet lets you reel in equipment or launch loose material.

## Launch

Extract the complete ZIP and open **index.html** in current desktop Chrome or Edge with WebGL 2 and hardware acceleration. No package installation, account, network connection or API key is required. Keep the rest of the files beside the entry point. To host the game, upload the complete folder to a static server. If a browser restricts local files, run `python -m http.server 8080 --bind 127.0.0.1` inside the folder and visit http://127.0.0.1:8080/.

Start with **New game**. Your first orange supply pod is already in range. Click the view once or press **G** and wait for the pod to reach the collector. Press **Z** to approach the next target. The pod aligns, accelerates and slows in magnetic range. When the cyan arrow and GRAPPLE label appear, click or press **G**. For manual flight, hold **F** to face the target, press **W** to fly closer and hold **Space** to brake. Repeat for the last pod.

Amber arrows point toward your objective, including when you need to turn around. DETOUR indicates a suggested path around a solid obstacle. A cyan arrow marks what G will grab. If the reticle is on a loose panel instead of the mission objective, follow the amber arrows to realign. You can steer while reeling. The small gold marker is an optional recorder.

| Input | Function |
| --- | --- |
| W / S | Forward and reverse thrust |
| A / D | Strafe left and right |
| E / Q | Ascend and descend relative to the cockpit |
| Mouse drag or arrows | Turn the cockpit |
| F | Face tracked target. Hold to follow its bearing |
| Z | Start or cancel a guided approach to the current destination |
| Tab | Cycle between eligible cargo, cells and optional recorders |
| Click or G | Latch or release an object |
| Right click or X | Launch attached mass along your sight line |
| Space | Brake in all three axes |
| 1 / 2 / 3 | Fine, cruise and full thrust |
| Shift | Boost after buying Afterburner |
| R | Repair hull or restart the drive at the final berth |
| Esc or P | Pause. Escape also backs out of menus |
| Enter / Space / Esc | Skip the final flyby |

Guided approach is optional. Tap Z for each new leg. Steer, drag, thrust or brake to take back control. It can steer around nearby stationary obstacles, but watch for rotating machinery and incoming rocks. Towing a cell changes the destination to its receiver. Press Z again to tow it there. You still handle the magnet, repairs and missed approaches.

## Sorties

1. **Awakening** — Retrieve the air recycler, field kit and reserve tank. Practice braking and turning independently.
2. **The Wreck** — Recover three freight pods around the rotating carrier. Watch the moving arms and pass above or below the sweep.
3. **Debris Storm** — Four cores, crossing rock streams and higher oxygen consumption. Collision alerts estimate time to contact. Thrust perpendicular to the incoming rock.
4. **The Silent Station** — A blue cell stays ahead of your ship on a spring. With it latched, hold F to line up on the cyan ring. Tow the cell within receiver range or fire it with X. Repeat in the second chamber, then retrieve the reactor key. A missed cell can be grabbed again.
5. **Escape** — Recover the two drive components. Fly inside the cyan berth and press R. This replenishes your reserves and starts a 52-second countdown. Steer through four orange rings. Use F to turn, W to accelerate and Space before sharp corrections.

## Scoring and upgrades

Each ordinary capture earns 300 points. Powering an airlock earns 500. Recorders pay 450 points and 90 extra credits, restoring oxygen and fuel. Ring crossings pay 320. Results also count hull and remaining time against the mission's scoring target.

S requires a recorder, a clean hull record and a time bonus. A requires less than 20 damage and a time bonus. B requires at least half the hull remaining. Other completions earn C. A lower rank still unlocks the next mission. Replay to beat your best score or fund a second upgrade tier.

Visit the Equipment bay after a mission or from Mission select. Flux coil increases range and pulling force. Afterburner unlocks boost and increases thrust. Reinforced hull reduces impact damage and adds repairs. First tiers cost 120 credits, second tiers 220.

## Saves and settings

Progress is stored in the current browser profile, under the current address. Continue restores the latest flight checkpoint, otherwise it starts the last selected or next unlocked mission. Checkpoints occur at launch, periodically during play, on pause and when leaving the page. Pause and **Save & exit** before quitting. Launching a different mission replaces the active checkpoint. New game asks before resetting an existing career. Private browsing, moving the folder, switching from file to HTTP or clearing storage can hide or erase saves.

Low reduces pixel density and disables dynamic shadows. Medium is the default. High increases pixel density where supported. Flight assist adds drag when you release thrust. Reduced motion suppresses camera lean, speed FOV changes, the damage flash and the final flyby. It does not remove essential flight motion.

## Project files

- GAME_DESIGN.md and TECHNICAL_PLAN.md record the design and engineering plan.
- TESTING.md covers verification and known limitations.
- source contains Blender GLBs and rebuild scripts. The game uses embedded equivalents for offline access.
- tests contains optional browser regression scripts. Playing has no test dependencies.
- CREDITS.md covers original work and third-party notices.


