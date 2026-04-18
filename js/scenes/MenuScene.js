/* ============================================
   MENU SCENE — Cyberpunk start screen
   ============================================ */

class MenuScene extends Phaser.Scene {
  constructor() { super({ key: 'MenuScene' }); }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    // Không có background — để 3D layer thấy rõ

    // Title - giant neon with shadow layers
    this.createTitle(W / 2, H * 0.32);

    // Instructions
    this.createInstructions(W / 2, H * 0.52);

    // Start button
    this.createStartButton(W / 2, H * 0.78);

    // Decorative corner accents
    this.createCornerAccents();
  }

  createTitle(x, y) {
    // Shadow (pink)
    this.add.text(x + 4, y + 4, 'CATCH THE WORD', {
      fontSize: '84px', fontStyle: 'bold',
      color: '#ff2e97'
    }).setOrigin(0.5).setAlpha(0.6);

    // Shadow (cyan, offset other way)
    this.add.text(x - 4, y - 4, 'CATCH THE WORD', {
      fontSize: '84px', fontStyle: 'bold',
      color: '#00f0ff'
    }).setOrigin(0.5).setAlpha(0.6);

    // Main title (white, bright)
    const main = this.add.text(x, y, 'CATCH THE WORD', {
      fontSize: '84px', fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#b829ff',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(x, y + 60, 'VOCABULARY ARCADE', {
      fontSize: '22px',
      color: '#00f0ff',
      fontStyle: 'italic',
      letterSpacing: 8
    }).setOrigin(0.5).setAlpha(0.8);

    // Pulse animation
    this.tweens.add({
      targets: main,
      scale: { from: 1, to: 1.03 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });
  }

  createInstructions(x, y) {
    const lines = [
      { icon: '🎯', text: 'A definition appears at the top' },
      { icon: '📱', text: 'Words fall from above' },
      { icon: '🫳', text: 'Catch the one matching the definition' },
      { icon: '⚡', text: 'Build combos for bonus points' },
      { icon: '❤️', text: '3 lives — make them count!' }
    ];

    lines.forEach((line, i) => {
      const rowY = y + i * 32;

      // Icon
      this.add.text(x - 180, rowY, line.icon, {
        fontSize: '22px'
      }).setOrigin(0.5);

      // Text
      this.add.text(x - 150, rowY, line.text, {
        fontSize: '18px',
        color: '#ffffff'
      }).setOrigin(0, 0.5).setAlpha(0.9);
    });
  }

  createStartButton(x, y) {
    // Outer glow ring
    const glow = this.add.rectangle(x, y, 300, 80, 0xff2e97, 0.2)
      .setStrokeStyle(4, 0xff2e97);

    // Inner button
    const btn = this.add.rectangle(x, y, 280, 68, 0x0a0118)
      .setStrokeStyle(3, 0x00f0ff)
      .setInteractive({ useHandCursor: true });

    const txt = this.add.text(x, y, '▶  START', {
      fontSize: '32px', fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Pulse
    this.tweens.add({
      targets: [glow, btn, txt],
      scale: { from: 1, to: 1.05 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });

    // Color cycle
    let colors = [0x00f0ff, 0xff2e97, 0xb829ff];
    let ci = 0;
    this.time.addEvent({
      delay: 1200,
      loop: true,
      callback: () => {
        ci = (ci + 1) % colors.length;
        btn.setStrokeStyle(3, colors[ci]);
      }
    });

    btn.on('pointerover', () => {
      btn.setFillStyle(0x1a0533);
      this.tweens.add({ targets: txt, scale: 1.15, duration: 150 });
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0x0a0118);
      this.tweens.add({ targets: txt, scale: 1, duration: 150 });
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(400, () => this.scene.start('GameScene'));
    });
  }

  createCornerAccents() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    const drawCorner = (x, y, flipX, flipY) => {
      const g = this.add.graphics();
      g.lineStyle(3, 0x00f0ff, 0.8);
      g.beginPath();
      g.moveTo(x, y + 40 * (flipY ? -1 : 1));
      g.lineTo(x, y);
      g.lineTo(x + 40 * (flipX ? -1 : 1), y);
      g.strokePath();

      g.lineStyle(3, 0xff2e97, 0.6);
      g.beginPath();
      g.moveTo(x + 10 * (flipX ? -1 : 1), y + 15 * (flipY ? -1 : 1));
      g.lineTo(x + 10 * (flipX ? -1 : 1), y + 5 * (flipY ? -1 : 1));
      g.lineTo(x + 25 * (flipX ? -1 : 1), y + 5 * (flipY ? -1 : 1));
      g.strokePath();
    };

    drawCorner(30, 30, false, false);
    drawCorner(W - 30, 30, true, false);
    drawCorner(30, H - 30, false, true);
    drawCorner(W - 30, H - 30, true, true);
  }
}
