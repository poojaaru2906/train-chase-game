# Train Chase

A lightweight, two-level side-scrolling runner built with HTML, CSS, JavaScript ES modules, and the HTML5 Canvas API. The player sprints across the roofs of a moving train, jumps over obstacles and gaps, and tries to stay ahead of the chase.

## Play

Open `index.html` in a modern browser. Because the game uses JavaScript modules, serve the folder from a local static web server if your browser blocks modules loaded from `file://`.

- **Left/Right** or **A/D**: move backward/forward across the train
- **Space**, **Up**, **W**, or click/tap: jump (press again in midair for a double jump)
- **P** or **Escape**: pause or resume
- **Enter**: start, continue to level two, or retry after a run ends
- **R**: restart the current run

The runner has smoothed, screen-bounded horizontal movement and idle, running, jumping, falling, and landing poses. A gap removes ground support, so gravity carries the runner through the train opening; jumping remains limited to one initial jump and one midair double jump.

## Game concept

This is an arcade-style, single-player chase. The train and scenery scroll left while the runner stays in the camera's forward lane. Each level has a finite distance, with obstacles and car gaps arriving at an increasing pace. Clear both levels to escape the pursuer. Hitting an obstacle costs one of three hearts; falling through a car gap or losing all hearts ends the run. A short grace period after a hit prevents one obstacle from draining every heart at once.

Level one introduces crates, barrels, and train-car gaps. Level two is faster and adds a moving drone, with more frequent hazards. The visual style is original, geometric, and asset-free so the game runs without downloads or build tooling.

## Architecture

- `js/game.js` owns the animation loop, input, player/enemy updates, collision checks, level progression, and game-state transitions.
- `js/config.js` contains tuning values and the two level definitions, including speed, distance, and hazard placement.
- `js/entities.js` defines the player, obstacles, and scrolling train cars, keeping simulation data separate from drawing.
- The `Player` entity also owns smoothed horizontal movement, grounded/jump/fall/landing states, and a reusable collision box; the renderer draws its animated cartoon runner directly on Canvas.
- `js/environment.js` paints the layered scrolling sky, hills, town, greenery, signals, and foreground railway track.
- `js/collision.js` contains the small set of hitbox and landing checks used by gameplay.
- `js/renderer.js` composes the environment, train, hazards, player, and state-specific interface on the canvas; it does not mutate game state.
- `index.html` and `styles.css` provide the responsive canvas shell and loading entry point.

The loop uses `requestAnimationFrame`, clamps unusually long frame times, and advances simulation in small fixed steps. Input updates the model; collision and state logic resolve the model; rendering then paints a snapshot. Level data is declarative, so difficulty and obstacle layouts can be adjusted without changing the engine.
