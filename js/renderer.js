import { WORLD } from "./config.js";

const COLORS = {
  skyTop: "#182b3a",
  skyBottom: "#b86f57",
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
    this.drawSky(game);
    this.drawTrain(game);
    this.drawHazards(game);
    this.drawPlayer(game);
    this.drawHud(game);
    if (game.state !== "playing") this.drawOverlay(game);
  }

  drawSky(game) {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(0.7, game.levelIndex === 1 ? "#985b57" : "#b86f57");
    gradient.addColorStop(1, "#e29c68");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.fillStyle = "rgba(255, 210, 145, .72)";
    ctx.beginPath();
    ctx.arc(760, 150, 43, 0, Math.PI * 2);
    ctx.fill();

    const drift = (game.cameraX * 0.18) % 310;
    for (let i = 0; i < 6; i += 1) {
      const x = i * 190 - drift;
      const h = 70 + ((i * 43) % 110);
      ctx.fillStyle = i % 2 ? "rgba(29, 48, 62, .43)" : "rgba(36, 54, 65, .56)";
      ctx.fillRect(x, WORLD.groundY - h, 88, h);
      ctx.fillStyle = "rgba(236, 178, 126, .18)";
      for (let wy = WORLD.groundY - h + 14; wy < WORLD.groundY - 8; wy += 24) {
        ctx.fillRect(x + 13, wy, 6, 8);
        ctx.fillRect(x + 39, wy, 6, 8);
        ctx.fillRect(x + 65, wy, 6, 8);
      }
    }

    ctx.fillStyle = "rgba(22, 34, 43, .14)";
    ctx.fillRect(0, WORLD.groundY - 16, WORLD.width, 16);
  }

  drawTrain(game) {
    const ctx = this.ctx;
    const { carWidth, gapWidth, carHeight } = game.train;
    const segment = carWidth + gapWidth;
    const offset = game.cameraX % segment;
    const firstX = -offset;
    const y = WORLD.groundY;

    ctx.fillStyle = "#18232b";
    ctx.fillRect(0, y + 100, WORLD.width, 44);
    ctx.fillStyle = "#758087";
    ctx.fillRect(0, y + 119, WORLD.width, 3);
    ctx.fillStyle = "#414b50";
    for (let x = -((game.cameraX * 1.2) % 66); x < WORLD.width; x += 66) {
      ctx.fillRect(x, y + 114, 7, 17);
    }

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
    const run = player.grounded ? Math.sin(player.runTime * 15) : 0.7;
    const x = player.x;
    const y = player.y;

    ctx.fillStyle = "rgba(14, 22, 29, .22)";
    ctx.beginPath();
    ctx.ellipse(x + 17, WORLD.groundY + 1, player.grounded ? 24 : 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#25343e";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 37);
    ctx.lineTo(x + 10 + run * 7, y + 50);
    ctx.moveTo(x + 24, y + 37);
    ctx.lineTo(x + 27 - run * 7, y + 50);
    ctx.stroke();

    ctx.fillStyle = COLORS.orange;
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 17, 27, 25, 7);
    ctx.fill();
    ctx.fillStyle = "#283a45";
    ctx.beginPath();
    ctx.arc(x + 19, y + 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f1d7ad";
    ctx.beginPath();
    ctx.arc(x + 22, y + 13, 7, -1.3, 1.3);
    ctx.fill();
    ctx.fillStyle = "#25323a";
    ctx.beginPath();
    ctx.arc(x + 24, y + 12, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.red;
    ctx.fillRect(x + 3, y + 19, 27, 6);
    ctx.fillStyle = "#f5efe0";
    ctx.fillRect(x + 7, y + 28, 4, 4);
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
    ctx.fillText("SPACE / ↑ / CLICK TO JUMP · DOUBLE JUMP AVAILABLE", centerX, 393);
    ctx.textAlign = "start";
  }
}
