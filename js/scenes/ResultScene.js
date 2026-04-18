/* ============================================
   RESULT SCENE — Cyberpunk game over screen
   ============================================ */

class ResultScene extends Phaser.Scene {
  constructor() { super({ key: 'ResultScene' }); }

  init(data) {
    this.score    = data.score || 0;
    this.level    = data.level || 1;
    this.maxCombo = data.maxCombo || 0;
    this.correct  = data.correct || 0;
    this.wrong    = data.wrong || 0;
    this.missed   = data.missed || 0;
    this.elapsed  = data.elapsed || 0;
  }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.cameras.main.fadeIn(500);

    // GAME OVER title with glitch
    this.createGlitchTitle(W / 2, 140);

    // Rank
    const rank = this.calculateRank();
    this.drawRankBadge(W / 2, 280, rank);

    // Stats panel
    this.drawStatsPanel(W / 2, 500);

    // Buttons
    this.drawPlayAgainButton(W / 2 - 150, 690);
    this.drawMenuButton(W / 2 + 150, 690);

    // Confetti if rank S
    if (rank === 'S') this.launchConfetti();
  }

  createGlitchTitle(x, y) {
    // Pink shadow
    this.add.text(x + 6, y + 4, 'GAME OVER', {
      fontSize: '72px', fontStyle: 'bold', color: '#ff2e97'
    }).setOrigin(0.5).setAlpha(0.7);

    // Cyan shadow
    this.add.text(x - 6, y - 4, 'GAME OVER', {
      fontSize: '72px', fontStyle: 'bold', color: '#00f0ff'
    }).setOrigin(0.5).setAlpha(0.7);

    const main = this.add.text(x, y, 'GAME OVER', {
      fontSize: '72px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#b829ff', strokeThickness: 4
    }).setOrigin(0.5);

    // Glitch flicker
    this.time.addEvent({
      delay: 200,
      loop: true,
      callback: () => {
        if (Math.random() > 0.85) {
          main.setX(x + (Math.random() - 0.5) * 8);
          this.time.delayedCall(80, () => main.setX(x));
        }
      }
    });
  }

  calculateRank() {
    // Based on score + accuracy
    const totalCatches = this.correct + this.wrong + this.missed;
    const accuracy = totalCatches > 0 ? this.correct / totalCatches : 0;

    if (this.score >= 500 && accuracy >= 0.8) return 'S';
    if (this.score >= 300 && accuracy >= 0.7) return 'A';
    if (this.score >= 150 && accuracy >= 0.5) return 'B';
    if (this.score >= 50) return 'C';
    return 'D';
  }

  drawRankBadge(x, y, rank) {
    const colors = {
      'S': { bg: 0xffd700, border: 0xffffff, emoji: '🏆' },
      'A': { bg: 0xff2e97, border: 0xffffff, emoji: '⚡' },
      'B': { bg: 0x00f0ff, border: 0xffffff, emoji: '💪' },
      'C': { bg: 0xb829ff, border: 0xffffff, emoji: '👍' },
      'D': { bg: 0x666666, border: 0xaaaaaa, emoji: '🎮' }
    };
    const c = colors[rank];

    // Outer glow
    const glow = this.add.circle(x, y, 100, c.bg, 0.3);
    const glow2 = this.add.circle(x, y, 85, c.bg, 0.5);

    // Badge
    const badge = this.add.circle(x, y, 70, 0x0a0118)
      .setStrokeStyle(5, c.bg);

    // Rank letter
    const letter = this.add.text(x, y - 5, rank, {
      fontSize: '80px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#' + c.bg.toString(16).padStart(6, '0'),
      strokeThickness: 5
    }).setOrigin(0.5);

    // Emoji
    this.add.text(x, y + 50, c.emoji, {
      fontSize: '32px'
    }).setOrigin(0.5);

    // Pop in animation
    [glow, glow2, badge, letter].forEach(o => o.setScale(0));
    this.tweens.add({
      targets: [glow, glow2, badge, letter],
      scale: 1,
      duration: 700,
      ease: 'Back.out',
      delay: 300
    });

    // Glow pulse
    this.tweens.add({
      targets: glow,
      scale: 1.3,
      alpha: { from: 0.3, to: 0.1 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      delay: 1000
    });
  }

  drawStatsPanel(x, y) {
    const panel = this.add.container(x, y);

    // Background glass
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0118, 0.85);
    bg.fillRoundedRect(-340, -110, 680, 220, 16);
    bg.lineStyle(2, 0x00f0ff, 0.7);
    bg.strokeRoundedRect(-340, -110, 680, 220, 16);
    panel.add(bg);

    const rows = [
      ['🎯 SCORE',       this.score.toString(),       '#ffee00'],
      ['⚡ LEVEL',       this.level.toString(),       '#00f0ff'],
      ['🔥 MAX COMBO',   '×' + this.maxCombo,         '#ff2e97'],
      ['✅ CORRECT',     this.correct + ' words',     '#00ff88'],
      ['❌ WRONG',       this.wrong + ' catches',     '#ff6b35'],
      ['⏱ TIME',        this.elapsed.toFixed(1)+'s', '#b829ff']
    ];

    rows.forEach((row, i) => {
      const col = i % 2;
      const rowIdx = Math.floor(i / 2);
      const rx = col === 0 ? -180 : 160;
      const ry = -70 + rowIdx * 60;

      panel.add(this.add.text(rx, ry, row[0], {
        fontSize: '14px', color: '#a5f3fc', letterSpacing: 2
      }).setOrigin(0.5));

      panel.add(this.add.text(rx, ry + 25, row[1], {
        fontSize: '26px', fontStyle: 'bold', color: row[2],
        stroke: '#000', strokeThickness: 2
      }).setOrigin(0.5));
    });

    panel.setScale(0);
    this.tweens.add({
      targets: panel,
      scale: 1,
      duration: 500,
      delay: 1000,
      ease: 'Back.out'
    });
  }

  drawPlayAgainButton(x, y) {
    const btn = this.add.rectangle(x, y, 240, 60, 0xff2e97)
      .setStrokeStyle(3, 0xffffff)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, '🔄  PLAY AGAIN', {
      fontSize: '20px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0xff4db0);
      this.tweens.add({ targets: [btn, txt], scale: 1.05, duration: 150 });
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0xff2e97);
      this.tweens.add({ targets: [btn, txt], scale: 1, duration: 150 });
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, () => this.scene.start('GameScene'));
    });
  }

  drawMenuButton(x, y) {
    const btn = this.add.rectangle(x, y, 240, 60, 0x00f0ff)
      .setStrokeStyle(3, 0xffffff)
      .setInteractive({ useHandCursor: true });
    const txt = this.add.text(x, y, '🏠  MAIN MENU', {
      fontSize: '20px', fontStyle: 'bold', color: '#0a0118'
    }).setOrigin(0.5);

    btn.on('pointerover', () => {
      btn.setFillStyle(0x4df3ff);
      this.tweens.add({ targets: [btn, txt], scale: 1.05, duration: 150 });
    });
    btn.on('pointerout', () => {
      btn.setFillStyle(0x00f0ff);
      this.tweens.add({ targets: [btn, txt], scale: 1, duration: 150 });
    });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(300, () => this.scene.start('MenuScene'));
    });
  }

  launchConfetti() {
    const W = GAME_CONFIG.width;
    const colors = [0xffd700, 0x00f0ff, 0xff2e97, 0xb829ff, 0x00ff88];

    for (let i = 0; i < 100; i++) {
      this.time.delayedCall(i * 30, () => {
        const x = Phaser.Math.Between(0, W);
        const p = this.add.rectangle(x, -20,
          Phaser.Math.Between(6, 12), Phaser.Math.Between(6, 12),
          Phaser.Utils.Array.GetRandom(colors));
        p.setAngle(Phaser.Math.Between(0, 360));

        this.tweens.add({
          targets: p,
          y: GAME_CONFIG.height + 30,
          angle: '+=' + Phaser.Math.Between(180, 720),
          duration: Phaser.Math.Between(2000, 4000),
          ease: 'Cubic.in',
          onComplete: () => p.destroy()
        });
      });
    }
  }
}
