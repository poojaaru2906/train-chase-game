import { WORLD } from "./config.js";

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = WORLD.playerX;
    this.y = WORLD.groundY - WORLD.playerHeight;
    this.vy = 0;
    this.vx = 0;
    this.jumps = 0;
    this.hits = 0;
    this.invulnerable = 0;
    this.runTime = 0;
    this.landingTime = 0;
    this.animation = "idle";
    this.direction = 0;
    this.isGrounded = true;
  }

  get grounded() {
    return this.isGrounded;
  }

  setMoveDirection(direction) {
    this.direction = Math.max(-1, Math.min(1, direction));
  }

  jump() {
    if (this.grounded) {
      this.jumps = 0;
    } else if (this.jumps >= 2) {
      return false;
    }
    this.vy = this.jumps === 0 ? WORLD.jumpVelocity : WORLD.doubleJumpVelocity;
    this.jumps += 1;
    this.isGrounded = false;
    this.landingTime = 0;
    this.animation = "jumping";
    return true;
  }

  update(dt, hasGround = true, isRunning = true) {
    const targetVelocity = this.direction * WORLD.playerRunSpeed;
    const response = Math.min(1, dt * 12);
    this.vx += (targetVelocity - this.vx) * response;
    this.x += this.vx * dt;
    const maxX = Math.min(WORLD.playerMaxX, WORLD.width - WORLD.playerWidth - 20);
    this.x = Math.max(WORLD.playerMinX, Math.min(maxX, this.x));
    if (this.x === WORLD.playerMinX && this.vx < 0) this.vx = 0;
    if (this.x === maxX && this.vx > 0) this.vx = 0;

    this.runTime += dt * (isRunning ? 1 : 0.3);
    this.landingTime = Math.max(0, this.landingTime - dt);
    if (this.grounded && !hasGround) {
      this.isGrounded = false;
      this.jumps = Math.max(this.jumps, 1);
      this.vy = 0;
    }

    if (!this.grounded) {
      const previousY = this.y;
      this.vy += WORLD.gravity * dt;
      this.y += this.vy * dt;

      const floor = WORLD.groundY - WORLD.playerHeight;
      if (hasGround && this.vy >= 0 && this.y >= floor) {
        this.y = floor;
        this.vy = 0;
        this.jumps = 0;
        this.isGrounded = true;
        this.landingTime = 0.16;
      } else if (this.y > previousY) {
        this.animation = "falling";
      } else {
        this.animation = "jumping";
      }
    } else if (this.landingTime > 0) {
      this.animation = "landing";
    } else {
      this.animation = isRunning ? "running" : "idle";
    }

    this.invulnerable = Math.max(0, this.invulnerable - dt);
  }

  getBounds() {
    return {
      x: this.x + 7,
      y: this.y + 5,
      width: WORLD.playerWidth - 14,
      height: WORLD.playerHeight - 7,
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
