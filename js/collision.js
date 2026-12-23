import { WORLD } from "./config.js";

export function intersects(a, b) {
  return a.x < b.x + b.width
    && a.x + a.width > b.x
    && a.y < b.y + b.height
    && a.y + a.height > b.y;
}

export function isOverGap(player, cameraX, hazards) {
  const feetX = player.x + WORLD.playerWidth / 2;
  const worldX = feetX + cameraX;
  return hazards.some((hazard) => {
    if (hazard.type !== "gap") return false;
    return worldX >= hazard.worldX && worldX <= hazard.worldX + hazard.width;
  });
}
