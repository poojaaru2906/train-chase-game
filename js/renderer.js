import { WORLD } from "./config.js";
import { Environment } from "./environment.js";

const COLORS = {
  ink: "#17212b",
  train: "#314654",
  trainLight: "#526a76",
  cream: "#f5ead3",
  orange: "#efa24f",
  red: "#e96b57",
};

export class Renderer {
  constructor(canvas, context) {
    this.canvas = canvas;
    this.ctx = context;
    this.width = WORLD.width;
    this.height = WORLD.height;
    this.environment = new Environment();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * ratio);
    this.canvas.height = Math.round(rect.width * (9 / 16) * ratio);
    this.ctx.setTransform(this.canvas.width / WORLD.width, 0, 0, this.canvas.height / WORLD.height, 0, 0);
    this.canvas.style.height = `${rect.width * (9 / 16)}px`;
  }

  draw(game) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);
    this.environment.drawBackdrop(ctx, game);
    this.drawTrain(game);
    this.environment.drawTrack(ctx, game);
    this.drawHazards(game);
    this.drawPlayer(game);
    this.drawHud(game);
    if (game.state !== "playing") this.drawOverlay(game);
  }

  drawTrain(game) {
    const ctx = this.ctx;
    const { carWidth, gapWidth, carHeight } = game.train;
    const segment = carWidth + gapWidth;
    const offset = game.cameraX % segment;
    const firstX = -offset;
    const y = WORLD.groundY;

    for (let x = firstX - segment; x < WORLD.width + segment; x += segment) {
      ctx.fillStyle = COLORS.train;
      ctx.fillRect(x, y + 13, carWidth, carHeight - 13);
      ctx.fillStyle = COLORS.trainLight;
      ctx.fillRect(x, y + 3, carWidth, 13);
      ctx.fillStyle = "#253842";
      ctx.fillRect(x + 8, y + 17, carWidth - 16, 5);
      for (let wx = x + 23; wx < x + carWidth - 18; wx += 46) {
        ctx.fillStyle = "#e9ab6a";
        ctx.fillRect(wx, y + 39, 27, 24);
        ctx.fillStyle = "#293d49";
        ctx.fillRect(wx + 4, y + 43, 19, 16);
      }
      ctx.fillStyle = "#19252e";
      ctx.fillRect(x + 14, y + 89, carWidth - 28, 4);
    }

    for (const hazard of game.hazards) {
      if (hazard.type !== "gap") continue;
      const x = hazard.worldX - game.cameraX;
      if (x + hazard.width < 0 || x > WORLD.width) continue;
      ctx.fillStyle = "#18232b";
      ctx.fillRect(x, y, hazard.width, 105);
      ctx.fillStyle = "#10191f";
      ctx.fillRect(x + 7, y, hazard.width - 14, 86);
      ctx.strokeStyle = "rgba(239, 162, 79, .58)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 7);
      ctx.lineTo(x + hazard.width - 2, y + 7);
      ctx.stroke();
    }
  }

  drawHazards(game) {
    const ctx = this.ctx;
    for (const hazard of game.hazards) {
      if (hazard.type === "gap") continue;
      const x = hazard.screenX(game.cameraX);
      const y = hazard.getY(game.time);
      if (x + hazard.width < -20 || x > WORLD.width + 20) continue;

      if (hazard.type === "crate") {
        ctx.fillStyle = "#a85d38";
        ctx.fillRect(x, y, hazard.width, hazard.height);
        ctx.strokeStyle = "#f0ac62";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, hazard.width - 6, hazard.height - 6);
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 5);
        ctx.lineTo(x + hazard.width - 5, y + hazard.height - 5);
        ctx.moveTo(x + hazard.width - 5, y + 5);
        ctx.lineTo(x + 5, y + hazard.height - 5);
        ctx.stroke();
      } else if (hazard.type === "barrel") {
        ctx.fillStyle = "#d17b45";
        ctx.beginPath();
        ctx.ellipse(x + hazard.width / 2, y + hazard.height / 2, hazard.width / 2, hazard.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#6b4037";
        ctx.fillRect(x + 5, y + 8, hazard.width - 10, 4);
        ctx.fillRect(x + 5, y + hazard.height - 12, hazard.width - 10, 4);
      } else {
        ctx.fillStyle = "#263944";
        ctx.fillRect(x + 10, y + 7, hazard.width - 20, hazard.height - 12);
        ctx.fillStyle = COLORS.red;
        ctx.fillRect(x + 17, y + 11, hazard.width - 34, 5);
        ctx.strokeStyle = "#263944";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 3);
        ctx.lineTo(x + hazard.width, y + 3);
        ctx.moveTo(x + 8, y);
        ctx.lineTo(x + 8, y + 8);
        ctx.moveTo(x + hazard.width - 8, y);
        ctx.lineTo(x + hazard.width - 8, y + 8);
        ctx.stroke();
      }
    }
  }

  drawPlayer(game) {
    const ctx = this.ctx;
    const player = game.player;
    if (player.invulnerable > 0 && Math.floor(game.time * 14) % 2 === 0) return;
    const animation = ["ready", "paused", "levelComplete", "won"].includes(game.state)
      ? "idle"
      : player.animation;
    const x = player.x;
    const y = player.y;
    const phase = player.runTime * 13;
    const poseTime = animation === "idle" ? game.animationTime : player.runTime;
    const stride = animation === "running" ? Math.sin(phase) : 0;
    const armSwing = animation === "running" ? Math.sin(phase + Math.PI) : 0;
    const crouch = animation === "landing" ? 3 : 0;
    const bob = animation === "running" ? Math.max(0, Math.sin(phase * 2)) * 1.5 : Math.sin(poseTime * 3) * 0.6;
    const center = x + WORLD.playerWidth / 2;
    const bodyY = y + 18 + bob + crouch;

    ctx.fillStyle = "rgba(14, 22, 29, .2)";
    ctx.beginPath();
    ctx.ellipse(center, WORLD.groundY + 1, player.grounded ? 22 : 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    let leftKneeX = center - 5 + stride * 7;
    let rightKneeX = center + 5 - stride * 7;
    let leftFootX = center - 7 + stride * 10;
    let rightFootX = center + 7 - stride * 10;
    let leftFootY = y + 53 - bob;
    let rightFootY = y + 53 + bob;
    let leftHandX = center - 14 - armSwing * 5;
    let rightHandX = center + 14 + armSwing * 5;
    let leftHandY = bodyY + 19 + armSwing * 3;
    let rightHandY = bodyY + 19 - armSwing * 3;

    if (animation === "jumping") {
      leftKneeX = center - 8;
      rightKneeX = center + 8;
      leftFootX = center - 11;
      rightFootX = center + 10;
      leftFootY = y + 48;
      rightFootY = y + 42;
      leftHandX = center - 19;
      rightHandX = center + 19;
      leftHandY = bodyY + 5;
      rightHandY = bodyY + 2;
    } else if (animation === "falling") {
      leftKneeX = center - 13;
      rightKneeX = center + 13;
      leftFootX = center - 18;
      rightFootX = center + 18;
      leftFootY = y + 49;
      rightFootY = y + 47;
      leftHandX = center - 21;
      rightHandX = center + 21;
      leftHandY = bodyY + 3;
      rightHandY = bodyY + 3;
    } else if (animation === "landing") {
      leftKneeX = center - 9;
      rightKneeX = center + 9;
      leftFootX = center - 13;
      rightFootX = center + 13;
      leftFootY = y + 53;
      rightFootY = y + 53;
      leftHandY = bodyY + 16;
      rightHandY = bodyY + 16;
    }

    this.drawPlayerLimb(ctx, center - 6, y + 37, leftKneeX, y + 44, "#344b59", 6);
    this.drawPlayerLimb(ctx, leftKneeX, y + 44, leftFootX, leftFootY, "#344b59", 5);
    this.drawPlayerShoe(ctx, leftFootX, leftFootY);
    this.drawPlayerLimb(ctx, center + 6, y + 37, rightKneeX, y + 44, "#283d4c", 6);
    this.drawPlayerLimb(ctx, rightKneeX, y + 44, rightFootX, rightFootY, "#283d4c", 5);
    this.drawPlayerShoe(ctx, rightFootX, rightFootY);

    this.drawPlayerLimb(ctx, center - 9, bodyY + 6, leftHandX, leftHandY, "#e78948", 6);
    this.drawPlayerLimb(ctx, center + 9, bodyY + 6, rightHandX, rightHandY, "#e78948", 6);

    ctx.fillStyle = "#d9773e";
    ctx.beginPath();
    ctx.roundRect(center - 12, bodyY - 1, 24, 23, 7);
    ctx.fill();
    ctx.fillStyle = "#f2a34f";
    ctx.beginPath();
    ctx.roundRect(center - 9, bodyY + 1, 18, 19, 5);
    ctx.fill();
    ctx.fillStyle = "#284653";
    ctx.beginPath();
    ctx.moveTo(center - 5, bodyY + 1);
    ctx.lineTo(center, bodyY + 7);
    ctx.lineTo(center + 5, bodyY + 1);
    ctx.lineTo(center + 3, bodyY + 13);
    ctx.lineTo(center - 3, bodyY + 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f5d992";
    ctx.fillRect(center - 1, bodyY + 12, 2, 6);
    ctx.fillStyle = "#d9773e";
    ctx.fillRect(center - 8, bodyY + 16, 5, 4);
    ctx.fillRect(center + 3, bodyY + 16, 5, 4);

    ctx.fillStyle = "#edbd91";
    ctx.beginPath();
    ctx.arc(center, y + 11 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#45342e";
    ctx.beginPath();
    ctx.arc(center - 1, y + 8 + bob, 9, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(center + 9, y + 11 + bob, center + 7, y + 13 + bob);
    ctx.lineTo(center + 5, y + 11 + bob);
    ctx.lineTo(center + 2, y + 14 + bob);
    ctx.lineTo(center - 1, y + 11 + bob);
    ctx.lineTo(center - 5, y + 14 + bob);
    ctx.lineTo(center - 8, y + 11 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#293943";
    ctx.beginPath();
    ctx.arc(center + 3, y + 12 + bob, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#a85d4d";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(center + 3, y + 15 + bob, 2, 0.2, 1.5);
    ctx.stroke();
  }

  drawPlayerLimb(ctx, startX, startY, endX, endY, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.fillStyle = "#edbd91";
    ctx.beginPath();
    ctx.arc(endX, endY, width * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlayerShoe(ctx, x, y) {
    ctx.fillStyle = "#263a46";
    ctx.beginPath();
    ctx.ellipse(x + 3, y, 7, 4, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2a34f";
    ctx.fillRect(x - 1, y + 2, 9, 2);
  }

  drawHud(game) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(17, 28, 37, .68)";
    ctx.beginPath();
    ctx.roundRect(24, 22, 282, 64, 12);
    ctx.fill();
    ctx.fillStyle = "#f1eadb";
    ctx.font = "600 15px 'Segoe UI', sans-serif";
    ctx.fillText(`LEVEL 0${game.levelIndex + 1}`, 42, 48);
    ctx.fillStyle = "#aebac0";
    ctx.font = "12px Consolas, monospace";
    ctx.fillText(game.level.name.toUpperCase(), 42, 69);
    ctx.fillStyle = "rgba(255,255,255,.15)";
    ctx.fillRect(42, 78, 244, 3);
    ctx.fillStyle = game.level.color;
    ctx.fillRect(42, 78, 244 * game.progress, 3);

    ctx.fillStyle = "rgba(17, 28, 37, .68)";
    ctx.beginPath();
    ctx.roundRect(WORLD.width - 146, 22, 122, 64, 12);
    ctx.fill();
    ctx.fillStyle = "#aebac0";
    ctx.font = "10px Consolas, monospace";
    ctx.fillText("HEARTS", WORLD.width - 128, 45);
    for (let i = 0; i < WORLD.maxHits; i += 1) {
      this.drawHeart(WORLD.width - 125 + i * 31, 65, i >= game.player.hits);
    }
  }

  drawHeart(x, y, active) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.8, 0.8);
    ctx.fillStyle = active ? "#ec765f" : "rgba(232, 240, 235, .2)";
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-18, -2, -8, -14, 0, -6);
    ctx.bezierCurveTo(8, -14, 18, -2, 0, 8);
    ctx.fill();
    ctx.restore();
  }

  drawOverlay(game) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(12, 22, 29, .58)";
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    const centerX = WORLD.width / 2;
    ctx.textAlign = "center";

    let title;
    let subtitle;
    let prompt;
    let accent = game.level.color;
    if (game.state === "ready") {
      title = "CATCH THE EXPRESS";
      subtitle = "Two levels. One runaway train. Don't lose your footing.";
      prompt = "PRESS ENTER TO START";
    } else if (game.state === "paused") {
      title = "TAKE A BREATHER";
      subtitle = "The train can wait. Your pursuer can't.";
      prompt = "PRESS P OR ESCAPE TO RESUME";
    } else if (game.state === "levelComplete") {
      title = "CLEAN GETAWAY";
      subtitle = "Level one clear. The next train is moving faster.";
      prompt = "PRESS ENTER FOR LEVEL TWO";
    } else if (game.state === "gameOver") {
      title = "CHASE OVER";
      subtitle = game.reason === "gap" ? "You missed the car. Watch the gaps next run." : "The train got away. Take another run at it.";
      prompt = "PRESS ENTER TO TRY AGAIN";
      accent = COLORS.red;
    } else {
      title = "YOU'RE OFF THE GRID";
      subtitle = "Both levels cleared. The train is finally yours.";
      prompt = "PRESS ENTER TO RACE AGAIN";
      accent = COLORS.orange;
    }

    ctx.fillStyle = accent;
    ctx.font = "500 11px Consolas, monospace";
    ctx.fillText("— TRAIN CHASE —", centerX, 194);
    ctx.fillStyle = COLORS.cream;
    ctx.font = "700 39px 'Segoe UI', sans-serif";
    ctx.fillText(title, centerX, 246);
    ctx.fillStyle = "rgba(245, 242, 233, .76)";
    ctx.font = "15px 'Segoe UI', sans-serif";
    ctx.fillText(subtitle, centerX, 279);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(centerX - 123, 314, 246, 47, 9);
    ctx.fill();
    ctx.fillStyle = "#17212b";
    ctx.font = "700 12px Consolas, monospace";
    ctx.fillText(prompt, centerX, 344);
    ctx.fillStyle = "rgba(245, 242, 233, .58)";
    ctx.font = "12px Consolas, monospace";
    ctx.fillText("← / → OR A / D MOVE · W / SPACE / ↑ JUMP · DOUBLE JUMP", centerX, 393);
    ctx.textAlign = "start";
  }
}
