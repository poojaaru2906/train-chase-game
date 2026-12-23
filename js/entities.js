import { WORLD } from "./config.js";

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = WORLD.playerX;
    this.y = WORLD.groundY - WORLD.playerHeight;
    this.vy = 0;
    this.jumps = 0;
    this.hits = 0;
    this.invulnerable = 0;
    this.runTime = 0;
  }

  get grounded() {
    return this.y >= WORLD.groundY - WORLD.playerHeight - 0.5;
  }

  jump() {
    if (this.jumps >= 2) return false;
    this.vy = this.jumps === 0 ? WORLD.jumpVelocity : WORLD.doubleJumpVelocity;
    this.jumps += 1;
    return true;
  }

  update(dt) {
    this.runTime += dt;
    if (!this.grounded || this.vy < 0) {
      this.vy += WORLD.gravity * dt;
      this.y += this.vy * dt;
    }

    const floor = WORLD.groundY - WORLD.playerHeight;
    if (this.y >= floor) {
      this.y = floor;
      this.vy = 0;
      this.jumps = 0;
    }
    this.invulnerable = Math.max(0, this.invulnerable - dt);
  }

  getBounds() {
    return {
      x: this.x + 5,
      y: this.y + 4,
      width: WORLD.playerWidth - 10,
      height: WORLD.playerHeight - 6,
    };
  }
}

export class Hazard {
  constructor(definition, worldX) {
    this.type = definition.type;
    this.worldX = worldX;
    this.width = definition.width || (this.type === "drone" ? 52 : 38);
    this.height = this.type === "crate" ? 43 : this.type === "barrel" ? 36 : 28;
    this.baseY = this.type === "drone" ? WORLD.groundY - 92 : WORLD.groundY - this.height;
    this.phase = worldX * 0.013;
    this.passed = false;
  }

  screenX(cameraX) {
    return this.worldX - cameraX;
  }

  getY(time) {
    return this.type === "drone" ? this.baseY + Math.sin(time * 3.2 + this.phase) * 25 : this.baseY;
  }

  getBounds(cameraX, time) {
    return {
      x: this.screenX(cameraX) + 3,
      y: this.getY(time) + 3,
      width: this.width - 6,
      height: this.height - 5,
    };
  }
}

export class Train {
  constructor() {
    this.carWidth = 210;
    this.gapWidth = 28;
    this.carHeight = 104;
  }
}
