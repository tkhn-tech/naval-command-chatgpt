# Naval Command — Three.js PvE Fleet Sandbox

A modular TypeScript and Three.js browser game prototype. Built with Vite and deployed as a static site through GitHub Pages.

## Run locally
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Build and type-check with `npm run build`.

## Controls
- **W / S** — throttle forward / reverse
- **A / D** — rudder
- **Tab** — select next friendly ship
- **1 / 2 / 3** — line ahead, echelon, line abreast
- **F / Space** — main battery
- **G** — torpedo
- **Click the ocean** — issue a fleet waypoint

## Systems
- `OceanEnvironment`: six Gerstner-style wave bands, CPU surface sampling, sea-state and storm controls.
- `WarshipPhysicsController`: 12 buoyancy sampling nodes, acceleration, drag, roll, flooding and sinking.
- `FleetCommandSystem`: ship selection, formations, waypoint steering and hostile AI.
- `NavalCollisionSystem`: hull contact resolution, impulses and collision damage.
- `Warship`: procedural destroyer construction and damage state.
- `ScenePostProcessing`: ACES tone mapping and scene presentation.

## Scope
This is an extensible gameplay prototype, not a validated naval engineering simulator. Ship models and island geometry are procedural stand-ins. Further production work should add authored GLTF assets, detailed compartment simulation, weapons and armour modelling, particle wakes/spray, GPU ocean shading, quality settings and automated browser tests.

World up is +Y; ship forward is local +Z. Distances are meters and time is seconds.

## License
MIT. Three.js is separately licensed under MIT.
