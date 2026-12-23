import { WORLD } from "./config.js";

const PALETTE = {
  skyTop: "#62c4f5",
  skyHorizon: "#d9f4ff",
  hillFar: "#a9dfb0",
  hillNear: "#75c985",
  grass: "#56bd65",
  grassLight: "#8cdb75",
  grassDark: "#35934d",
  soil: "#8d6048",
  soilDark: "#63483d",
  rail: "#b9d1d6",
  railShade: "#526c78",
  sleeper: "#895b3e",
};

function repeatAcross(ctx, cameraX, parallax, period, drawTile) {
  const offset = (cameraX * parallax) % period;
  for (let x = -period - offset; x < WORLD.width + period; x += period) {
    drawTile(ctx, x);
  }
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255, 255, 255, .86)";
  ctx.beginPath();
  ctx.ellipse(0, 10, 37, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(-17, 4, 17, 15, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -4, 21, 21, 0, 0, Math.PI * 2);
  ctx.ellipse(25, 4, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHills(ctx, cameraX, parallax, period, color, baseline, rise, phase) {
  repeatAcross(ctx, cameraX, parallax, period, (canvas, tileX) => {
    canvas.fillStyle = color;
    canvas.beginPath();
    canvas.moveTo(tileX, baseline - rise * 0.25);
    canvas.bezierCurveTo(
      tileX + period * 0.18,
      baseline - rise * (0.65 + phase),
      tileX + period * 0.3,
      baseline - rise * (1.15 - phase),
      tileX + period * 0.48,
      baseline - rise * 0.52,
    );
    canvas.bezierCurveTo(
      tileX + period * 0.7,
      baseline + rise * 0.05,
      tileX + period * 0.82,
      baseline - rise * (0.8 + phase),
      tileX + period,
      baseline - rise * 0.25,
    );
    canvas.lineTo(tileX + period, WORLD.groundY + 40);
    canvas.lineTo(tileX, WORLD.groundY + 40);
    canvas.closePath();
    canvas.fill();
  });
}

function drawTown(ctx, x) {
  const buildings = [
    { x: 30, width: 58, height: 75, color: "#f0ca91" },
    { x: 98, width: 77, height: 104, color: "#e89f78" },
    { x: 190, width: 54, height: 68, color: "#f3d9a8" },
    { x: 268, width: 86, height: 91, color: "#e9b181" },
    { x: 392, width: 67, height: 118, color: "#f3d39d" },
    { x: 505, width: 75, height: 79, color: "#e99b78" },
  ];

  for (const building of buildings) {
    const left = x + building.x;
    const top = 376 - building.height;
    ctx.fillStyle = building.color;
    ctx.fillRect(left, top, building.width, building.height);
    ctx.fillStyle = "#b36f62";
    ctx.beginPath();
    ctx.moveTo(left - 5, top + 2);
    ctx.lineTo(left + building.width / 2, top - 15);
    ctx.lineTo(left + building.width + 5, top + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 245, 196, .82)";
    for (let wy = top + 16; wy < 363; wy += 22) {
      for (let wx = left + 11; wx < left + building.width - 6; wx += 22) {
        ctx.fillRect(wx, wy, 8, 11);
      }
    }
    ctx.fillStyle = "#875a4d";
    ctx.fillRect(left + building.width / 2 - 7, 351, 14, 25);
  }
}

function drawTree(ctx, x, baseY, scale, variant) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#8b5a3f";
  ctx.fillRect(-6, -63, 12, 65);
  const greens = ["#258b50", "#34a85b", "#197b4d"];
  ctx.fillStyle = greens[variant % greens.length];
  ctx.beginPath();
  ctx.arc(0, -89, 32, 0, Math.PI * 2);
  ctx.arc(-21, -71, 23, 0, Math.PI * 2);
  ctx.arc(23, -70, 24, 0, Math.PI * 2);
  ctx.arc(0, -57, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(173, 235, 119, .55)";
  ctx.beginPath();
  ctx.arc(-10, -95, 8, 0, Math.PI * 2);
  ctx.arc(10, -76, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBush(ctx, x, baseY, scale, color) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -8, 23, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(-14, -5, 13, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(14, -5, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSignal(ctx, x, baseY, time, variant) {
  const top = baseY - 76;
  ctx.fillStyle = "#66777a";
  ctx.fillRect(x - 3, top + 18, 6, baseY - top - 18);
  ctx.fillStyle = "#4c5a5d";
  ctx.fillRect(x - 10, baseY - 3, 20, 4);

  if (variant === "signal") {
    ctx.fillStyle = "#354b51";
    ctx.beginPath();
    ctx.roundRect(x - 12, top, 24, 47, 7);
    ctx.fill();
    const redOn = Math.floor(time * 2) % 2 === 0;
    ctx.fillStyle = redOn ? "#ff564e" : "#6f413d";
    ctx.beginPath();
    ctx.arc(x, top + 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = redOn ? "#62694f" : "#88e46b";
    ctx.beginPath();
    ctx.arc(x, top + 33, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.save();
    ctx.translate(x, top + 15);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#fff1bd";
    ctx.fillRect(-11, -11, 22, 22);
    ctx.strokeStyle = "#d94e43";
    ctx.lineWidth = 3;
    ctx.strokeRect(-11, -11, 22, 22);
    ctx.restore();
    ctx.strokeStyle = "#d94e43";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 5, top + 11);
    ctx.lineTo(x + 5, top + 21);
    ctx.moveTo(x + 5, top + 11);
    ctx.lineTo(x - 5, top + 21);
    ctx.stroke();
  }
}

export class Environment {
  drawBackdrop(ctx, game) {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.61, "#a8e3fb");
    sky.addColorStop(1, PALETTE.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.fillStyle = "rgba(255, 232, 153, .92)";
    ctx.beginPath();
    ctx.arc(785, 112, 37, 0, Math.PI * 2);
    ctx.fill();

    const cloudShift = game.cameraX * 0.12 + game.time * 7;
    repeatAcross(ctx, cloudShift, 1, 330, (canvas, tileX) => {
      drawCloud(canvas, tileX + 68, 87, 0.9);
      drawCloud(canvas, tileX + 235, 155, 0.62);
    });

    drawHills(ctx, game.cameraX, 0.12, 590, PALETTE.hillFar, 353, 68, 0.15);
    drawHills(ctx, game.cameraX, 0.23, 650, PALETTE.hillNear, 371, 45, 0.45);
    repeatAcross(ctx, game.cameraX, 0.28, 700, (canvas, tileX) => drawTown(canvas, tileX));

    const field = ctx.createLinearGradient(0, 350, 0, 510);
    field.addColorStop(0, "#83d676");
    field.addColorStop(1, PALETTE.grass);
    ctx.fillStyle = field;
    ctx.fillRect(0, 358, WORLD.width, 151);

    ctx.fillStyle = "rgba(225, 247, 158, .48)";
    ctx.fillRect(0, 358, WORLD.width, 5);
    this.drawScenery(ctx, game);
    this.drawTrackside(ctx, game);
    this.drawGrassTufts(ctx, game);
  }

  drawScenery(ctx, game) {
    repeatAcross(ctx, game.cameraX, 0.62, 470, (canvas, tileX) => {
      drawTree(canvas, tileX + 74, 411, 0.9, 0);
      drawTree(canvas, tileX + 315, 410, 0.72, 1);
      drawBush(canvas, tileX + 155, 405, 0.9, "#228d4b");
      drawBush(canvas, tileX + 217, 408, 0.68, "#38a952");
      drawBush(canvas, tileX + 385, 407, 0.82, "#287d48");

      canvas.fillStyle = "#8d765b";
      canvas.beginPath();
      canvas.ellipse(tileX + 272, 395, 13, 7, -0.2, 0, Math.PI * 2);
      canvas.ellipse(tileX + 438, 397, 9, 5, 0.15, 0, Math.PI * 2);
      canvas.fill();

      for (const flowerX of [tileX + 34, tileX + 178, tileX + 355, tileX + 448]) {
        canvas.strokeStyle = "#35814c";
        canvas.lineWidth = 2;
        canvas.beginPath();
        canvas.moveTo(flowerX, 400);
        canvas.lineTo(flowerX, 388);
        canvas.stroke();
        canvas.fillStyle = (Math.floor(flowerX) % 2) ? "#ffdc67" : "#f68aa0";
        canvas.beginPath();
        canvas.arc(flowerX, 386, 4, 0, Math.PI * 2);
        canvas.fill();
        canvas.fillStyle = "#fff5d5";
        canvas.beginPath();
        canvas.arc(flowerX + 3, 388, 2, 0, Math.PI * 2);
        canvas.fill();
      }
    });
  }

  drawTrackside(ctx, game) {
    repeatAcross(ctx, game.cameraX, 0.92, 760, (canvas, tileX) => {
      drawSignal(canvas, tileX + 115, 401, game.time, "signal");
      drawSignal(canvas, tileX + 488, 401, game.time, "warning");

      canvas.fillStyle = "#faf0d1";
      canvas.fillRect(tileX + 235, 368, 54, 18);
      canvas.fillStyle = "#db5147";
      canvas.fillRect(tileX + 235, 368, 54, 4);
      canvas.font = "700 9px Consolas, monospace";
      canvas.fillStyle = "#435a50";
      canvas.fillText("RAIL", tileX + 245, 381);
    });
  }

  drawGrassTufts(ctx, game) {
    repeatAcross(ctx, game.cameraX, 1, 52, (canvas, tileX) => {
      const variation = Math.floor((tileX + 5000) / 52) % 3;
      canvas.strokeStyle = variation === 0 ? "#268c48" : "#3a9d4c";
      canvas.lineWidth = 2;
      canvas.beginPath();
      canvas.moveTo(tileX + 8, 503);
      canvas.lineTo(tileX + 5, 494);
      canvas.moveTo(tileX + 8, 503);
      canvas.lineTo(tileX + 12, 496);
      canvas.moveTo(tileX + 28, 502);
      canvas.lineTo(tileX + 27, 496);
      canvas.stroke();
    });
  }

  drawTrack(ctx, game) {
    const ballast = ctx.createLinearGradient(0, 502, 0, WORLD.height);
    ballast.addColorStop(0, "#ae8054");
    ballast.addColorStop(1, PALETTE.soilDark);
    ctx.fillStyle = ballast;
    ctx.fillRect(0, 504, WORLD.width, WORLD.height - 504);

    const sleeperWidth = 15;
    const spacing = 58;
    const offset = (game.cameraX % spacing + spacing) % spacing;
    for (let x = -spacing - offset; x < WORLD.width + spacing; x += spacing) {
      ctx.fillStyle = "rgba(49, 50, 42, .45)";
      ctx.fillRect(x + 2, 507, sleeperWidth, 32);
      ctx.fillStyle = PALETTE.sleeper;
      ctx.fillRect(x, 505, sleeperWidth, 30);
      ctx.fillStyle = "#b17b50";
      ctx.fillRect(x + 2, 507, sleeperWidth - 4, 3);
    }

    for (const railY of [511, 530]) {
      ctx.fillStyle = PALETTE.railShade;
      ctx.fillRect(0, railY + 3, WORLD.width, 4);
      ctx.fillStyle = PALETTE.rail;
      ctx.fillRect(0, railY, WORLD.width, 4);
      ctx.fillStyle = "rgba(245, 255, 255, .78)";
      ctx.fillRect(0, railY, WORLD.width, 1);
    }

    ctx.fillStyle = PALETTE.soil;
    ctx.fillRect(0, 539, WORLD.width, 1);
  }
}
