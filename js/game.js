import { LEVELS, WORLD } from "./config.js";
import { intersects, isOverGap } from "./collision.js";
import { Hazard, Player, Train } from "./entities.js";
import { Renderer } from "./renderer.js";

const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
if (!context) throw new Error("This browser does not support the Canvas 2D context.");

const renderer = new Renderer(canvas, context);
const train = new Train();
const player = new Player();

const game = {
  state: "ready",
  levelIndex: 0,
  cameraX: 0,
  time: 0,
  progress: 0,
  reason: "",
  level: LEVELS[0],
  player,
  train,
  hazards: [],
};

function loadLevel(index, state = "playing") {
  game.levelIndex = index;
  game.level = LEVELS[index];
  game.cameraX = 0;
  game.progress = 0;
  game.time = 0;
  game.reason = "";
  game.hazards = game.level.hazards.map((definition) => new Hazard(definition, definition.at));
  player.reset();
  game.state = state;
}

function startRun() {
  player.reset();
  loadLevel(0);
}

function advance() {
  if (game.state === "ready" || game.state === "gameOver" || game.state === "won") {
    startRun();
  } else if (game.state === "levelComplete") {
    loadLevel(1);
  }
}

function jump() {
  if (game.state === "ready" || game.state === "levelComplete" || game.state === "gameOver" || game.state === "won") {
    advance();
    return;
  }
  if (game.state === "playing") player.jump();
}

function togglePause() {
  if (game.state === "playing") game.state = "paused";
  else if (game.state === "paused") game.state = "playing";
}

function handleKeyDown(event) {
  if (["Space", "ArrowUp"].includes(event.code)) {
    event.preventDefault();
    if (!event.repeat) jump();
    return;
  }
  if (event.code === "Enter") {
    if (["ready", "levelComplete", "gameOver", "won"].includes(game.state)) advance();
    return;
  }
  if (event.code === "Escape" || event.code === "KeyP") {
    togglePause();
    return;
  }
  if (event.code === "KeyR") startRun();
}

window.addEventListener("keydown", handleKeyDown);
canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jump();
});

function update(dt) {
  if (game.state !== "playing") return;
  game.time += dt;
  game.cameraX += game.level.speed * dt;
  game.progress = Math.min(1, game.cameraX / game.level.distance);
  player.update(dt);

  const bounds = player.getBounds();
  for (const hazard of game.hazards) {
    if (hazard.type === "gap" || hazard.passed) continue;
    const obstacle = hazard.getBounds(game.cameraX, game.time);
    if (obstacle.x + obstacle.width < bounds.x) {
      hazard.passed = true;
      continue;
    }
    if (player.invulnerable === 0 && intersects(bounds, obstacle)) {
      hazard.passed = true;
      player.hits += 1;
      player.invulnerable = WORLD.hitGrace;
      if (player.hits >= WORLD.maxHits) {
        game.reason = "hit";
        game.state = "gameOver";
        return;
      }
    }
  }

  if (isOverGap(player, game.cameraX, game.hazards) && player.grounded) {
    game.reason = "gap";
    game.state = "gameOver";
    return;
  }

  if (game.cameraX >= game.level.distance) {
    game.state = game.levelIndex === 0 ? "levelComplete" : "won";
  }
}

const step = 1 / 120;
let accumulator = 0;
let lastFrame = 0;

function frame(timestamp) {
  const elapsed = lastFrame === 0 ? 0 : Math.min((timestamp - lastFrame) / 1000, 0.1);
  lastFrame = timestamp;
  accumulator += elapsed;

  while (accumulator >= step) {
    update(step);
    accumulator -= step;
  }
  renderer.draw(game);
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
