/* ============================================
   BOOT SCENE — Create reusable textures
   ============================================ */

class BootScene extends Phaser.Scene {
  constructor() { super({ key: 'BootScene' }); }

  preload() {
    this.createCardTextures();
    this.createBasketTexture();
    this.createParticleTexture();
    this.createGlowDot();
  }

  create() {
    this.scene.start('MenuScene');
  }

  // ========== CARD NEON (glassmorphism + neon border) ==========
  createCardTextures() {
    const C = GAME_CONFIG.colors;
    const w = GAME_CONFIG.wordCard.width;
    const h = GAME_CONFIG.wordCard.height;

    // Neon card — 3 màu variant để phân biệt cards
    this.makeNeonCard('cardPink',   w, h, C.neonPink);
    this.makeNeonCard('cardCyan',   w, h, C.neonCyan);
    this.makeNeonCard('cardPurple', w, h, C.neonPurple);
    this.makeNeonCard('cardYellow', w, h, C.neonYellow);
    this.makeNeonCard('cardGreen',  w, h, C.neonGreen);
  }

  makeNeonCard(name, width, height, borderColor) {
    const g = this.add.graphics();

    // Glass fill (semi-transparent dark)
    g.fillStyle(0x1a0533, 0.7);
    g.fillRoundedRect(0, 0, width, height, 12);

    // Outer glow (thick fade)
    g.lineStyle(8, borderColor, 0.2);
    g.strokeRoundedRect(-2, -2, width + 4, height + 4, 14);

    // Main border (bright)
    g.lineStyle(2.5, borderColor, 1);
    g.strokeRoundedRect(0, 0, width, height, 12);

    // Inner highlight line (top)
    g.fillStyle(0xffffff, 0.12);
    g.fillRoundedRect(3, 3, width - 6, height / 3, 8);

    g.generateTexture(name, width + 4, height + 4);
    g.destroy();
  }

  // ========== BASKET (neon phone/platform) ==========
  createBasketTexture() {
    const w = GAME_CONFIG.basket.width;
    const h = GAME_CONFIG.basket.height;
    const C = GAME_CONFIG.colors;

    const g = this.add.graphics();

    // Glow halo
    g.fillStyle(C.neonCyan, 0.2);
    g.fillRoundedRect(-8, -8, w + 16, h + 16, 18);

    // Main platform
    g.fillStyle(0x0a1428, 1);
    g.fillRoundedRect(0, 0, w, h, 12);

    // Gradient top highlight (fake glass)
    g.fillStyle(0x1a2850, 0.8);
    g.fillRoundedRect(3, 3, w - 6, h / 2, 10);

    // Neon borders (cyan top, pink bottom)
    g.lineStyle(3, C.neonCyan, 1);
    g.strokeRoundedRect(0, 0, w, h, 12);

    g.lineStyle(2, C.neonPink, 0.8);
    g.beginPath();
    g.moveTo(10, h - 3);
    g.lineTo(w - 10, h - 3);
    g.strokePath();

    // Corner accent dots
    g.fillStyle(C.neonCyan, 1);
    g.fillCircle(10, h / 2, 2);
    g.fillCircle(w - 10, h / 2, 2);

    g.generateTexture('basket', w + 16, h + 16);
    g.destroy();
  }

  // ========== PARTICLE ==========
  createParticleTexture() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(6, 6, 5);
    g.generateTexture('particle', 12, 12);
    g.destroy();
  }

  // ========== GLOW DOT ==========
  createGlowDot() {
    const g = this.add.graphics();
    for (let i = 10; i >= 1; i--) {
      g.fillStyle(0xffffff, 0.1);
      g.fillCircle(16, 16, i * 1.6);
    }
    g.fillStyle(0xffffff, 1);
    g.fillCircle(16, 16, 3);
    g.generateTexture('glowDot', 32, 32);
    g.destroy();
  }
}
