export const WORLD = {
  width: 960,
  height: 540,
  groundY: 396,
  playerX: 188,
  playerWidth: 34,
  playerHeight: 52,
  gravity: 1750,
  jumpVelocity: -635,
  doubleJumpVelocity: -565,
  maxHits: 3,
  hitGrace: 1.15,
};

export const LEVELS = [
  {
    name: "The Switchyard",
    subtitle: "Keep your footing. The chase is on.",
    distance: 1900,
    speed: 270,
    color: "#eaa35b",
    hazards: [
      { at: 520, type: "crate" },
      { at: 790, type: "gap", width: 112 },
      { at: 1050, type: "barrel" },
      { at: 1370, type: "gap", width: 105 },
      { at: 1580, type: "crate" },
      { at: 1780, type: "barrel" },
    ],
  },
  {
    name: "Last Express",
    subtitle: "Faster train. No second chances.",
    distance: 2300,
    speed: 335,
    color: "#ee765d",
    hazards: [
      { at: 440, type: "barrel" },
      { at: 680, type: "gap", width: 112 },
      { at: 900, type: "drone" },
      { at: 1130, type: "crate" },
      { at: 1360, type: "gap", width: 118 },
      { at: 1550, type: "drone" },
      { at: 1770, type: "barrel" },
      { at: 1980, type: "gap", width: 110 },
      { at: 2160, type: "drone" },
    ],
  },
];
