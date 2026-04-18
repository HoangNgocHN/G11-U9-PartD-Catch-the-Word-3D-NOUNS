/* ============================================
   GAME CONFIG — All tunable values
   ============================================ */

const GAME_CONFIG = {
  width: 1280,
  height: 760,

  // Neon colors (hex for Phaser, css for CSS text)
  colors: {
    neonPink:   0xff2e97,
    neonCyan:   0x00f0ff,
    neonPurple: 0xb829ff,
    neonYellow: 0xffee00,
    neonGreen:  0x00ff88,
    neonRed:    0xff3366,
    dark:       0x0a0118
  },

  // Basket (player) - kiểu phone/net cyberpunk
  basket: {
    width: 180,
    height: 48,
    startY: 680,
    moveSpeed: 9,
    catchRangeX: 90
  },

  // Falling word cards
  wordCard: {
    width: 220,
    height: 60,
    fontSize: 20,
    initialFallSpeed: 120,   // px/s
    speedIncreasePerLevel: 20,
    spawnInterval: 1800,      // ms
    minSpawnInterval: 800,
    correctProbability: 0.45  // 45% chance spawn correct word
  },

  // Scoring
  scoring: {
    correctBase: 15,
    comboMultiplier: 0.5,
    missedCorrectPenalty: 1,  // lives
    caughtWrongPenalty: 1     // lives
  },

  // Lives & level
  startLives: 3,
  pointsPerLevel: 60,

  // Effects
  effects: {
    shakeDuration: 250,
    shakeIntensity: 0.006,
    particleCount: 25
  }
};
