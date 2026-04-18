/* ============================================
   GAME SCENE — Main gameplay
   ============================================
   Flow:
   1. Pick 1 random word as "target"
   2. Show definition at top
   3. Spawn falling word cards (mix of correct + distractors)
   4. Player moves basket to catch correct word
   5. Catch correct → +points, new target
   6. Catch wrong / miss correct → -life
   7. Game over at 0 lives
*/

class GameScene extends Phaser.Scene {
  constructor() { super({ key: 'GameScene' }); }

  init() {
    this.score = 0;
    this.lives = GAME_CONFIG.startLives;
    this.level = 1;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctCatches = 0;
    this.wrongCatches = 0;
    this.missedCorrect = 0;
    this.fallingCards = [];
    this.currentTarget = null;
    this.gameOver = false;
    this.fallSpeed = GAME_CONFIG.wordCard.initialFallSpeed;
    this.startTime = 0;
  }

  create() {
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    this.createHUD();
    this.createDefinitionBox();
    this.createBasket();
    this.setupInput();
    this.pickNewTarget();
    this.startSpawning();

    this.startTime = this.time.now;
    this.cameras.main.fadeIn(300);
  }

  update(time, delta) {
    if (this.gameOver) return;

    this.handleKeyboardMovement(delta);
    this.updateFallingCards(delta);
  }

  // ========== HUD (top-right corner style) ==========
  createHUD() {
    const W = GAME_CONFIG.width;

    // HUD panel (glassmorphism)
    const panel = this.add.graphics();
    panel.fillStyle(0x0a0118, 0.6);
    panel.fillRoundedRect(15, 15, 310, 60, 12);
    panel.lineStyle(2, 0x00f0ff, 0.5);
    panel.strokeRoundedRect(15, 15, 310, 60, 12);

    // Lives (hearts)
    this.livesContainer = this.add.container(50, 45);
    this.renderLives();

    // Score
    this.add.text(160, 30, 'SCORE', {
      fontSize: '11px', color: '#00f0ff', letterSpacing: 2
    }).setOrigin(0.5);
    this.scoreText = this.add.text(160, 52, '0', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffee00',
      stroke: '#ff2e97', strokeThickness: 2
    }).setOrigin(0.5);

    // Level
    this.add.text(250, 30, 'LV', {
      fontSize: '11px', color: '#00f0ff', letterSpacing: 2
    }).setOrigin(0.5);
    this.levelText = this.add.text(250, 52, '1', {
      fontSize: '22px', fontStyle: 'bold', color: '#ffffff',
      stroke: '#b829ff', strokeThickness: 3
    }).setOrigin(0.5);

    // Combo (right panel)
    const comboPanel = this.add.graphics();
    comboPanel.fillStyle(0x0a0118, 0.6);
    comboPanel.fillRoundedRect(W - 200, 15, 185, 60, 12);
    comboPanel.lineStyle(2, 0xff2e97, 0.5);
    comboPanel.strokeRoundedRect(W - 200, 15, 185, 60, 12);

    this.add.text(W - 107, 30, 'COMBO', {
      fontSize: '11px', color: '#ff2e97', letterSpacing: 2
    }).setOrigin(0.5);
    this.comboText = this.add.text(W - 107, 52, '×1', {
      fontSize: '28px', fontStyle: 'bold', color: '#ff2e97',
      stroke: '#ffffff', strokeThickness: 2
    }).setOrigin(0.5);
  }

  renderLives() {
    this.livesContainer.removeAll(true);
    this.add.text(20, 22, 'LIVES', {
      fontSize: '11px', color: '#ff2e97', letterSpacing: 2
    });
    for (let i = 0; i < GAME_CONFIG.startLives; i++) {
      const filled = i < this.lives;
      const heart = this.add.text(i * 22 - 30, 12, '♥', {
        fontSize: '28px',
        color: filled ? '#ff2e97' : '#333',
        stroke: filled ? '#ffffff' : '#666',
        strokeThickness: 1
      });
      if (filled) {
        this.tweens.add({
          targets: heart,
          scale: { from: 1, to: 1.15 },
          duration: 800,
          delay: i * 150,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut'
        });
      }
      this.livesContainer.add(heart);
    }
  }

  // ========== DEFINITION BOX (top center) ==========
  createDefinitionBox() {
    const W = GAME_CONFIG.width;

    // Background panel
    const panel = this.add.graphics();
    panel.fillStyle(0x1a0533, 0.7);
    panel.fillRoundedRect(W / 2 - 400, 100, 800, 90, 16);
    panel.lineStyle(2.5, 0x00f0ff, 0.9);
    panel.strokeRoundedRect(W / 2 - 400, 100, 800, 90, 16);
    // Inner glow accent
    panel.lineStyle(1, 0xff2e97, 0.4);
    panel.strokeRoundedRect(W / 2 - 395, 105, 790, 80, 14);

    // "Catch the word for:" label
    this.add.text(W / 2, 118, '📖  CATCH THE WORD FOR', {
      fontSize: '13px',
      color: '#ff2e97',
      letterSpacing: 4,
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Definition text
    this.definitionText = this.add.text(W / 2, 158, '', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'italic',
      align: 'center',
      wordWrap: { width: 760 },
      stroke: '#b829ff',
      strokeThickness: 1
    }).setOrigin(0.5);
  }

  // ========== BASKET ==========
  createBasket() {
    const W = GAME_CONFIG.width;
    const cfg = GAME_CONFIG.basket;

    this.basket = this.add.image(W / 2, cfg.startY, 'basket');

    // Pulse animation
    this.tweens.add({
      targets: this.basket,
      scale: { from: 1, to: 1.02 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });
  }

  // ========== INPUT ==========
  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();

    this.input.on('pointermove', (pointer) => {
      if (this.gameOver) return;
      const W = GAME_CONFIG.width;
      this.basket.x = Phaser.Math.Clamp(pointer.x, 80, W - 80);
    });
  }

  handleKeyboardMovement(delta) {
    const W = GAME_CONFIG.width;
    const speed = GAME_CONFIG.basket.moveSpeed;
    if (this.cursors.left.isDown)  this.basket.x = Math.max(80, this.basket.x - speed);
    if (this.cursors.right.isDown) this.basket.x = Math.min(W - 80, this.basket.x + speed);
  }

  // ========== TARGET SELECTION ==========
  pickNewTarget() {
    // Random word from pool, avoid repeating the immediate previous
    let next;
    do {
      next = VOCABULARY.all[Math.floor(Math.random() * VOCABULARY.all.length)];
    } while (this.currentTarget && next.word === this.currentTarget.word && VOCABULARY.all.length > 1);

    this.currentTarget = next;
    this.definitionText.setText(next.definition);

    // Pulse the definition text
    this.tweens.add({
      targets: this.definitionText,
      scale: { from: 1.1, to: 1 },
      duration: 350,
      ease: 'Back.out'
    });
  }

  // ========== SPAWN FALLING CARDS ==========
  startSpawning() {
    this.spawnTimer = this.time.addEvent({
      delay: GAME_CONFIG.wordCard.spawnInterval,
      callback: this.spawnCard,
      callbackScope: this,
      loop: true
    });
  }

  spawnCard() {
    if (this.gameOver) return;

    const cfg = GAME_CONFIG.wordCard;

    // Decide: spawn correct word or distractor
    let word;
    if (Math.random() < cfg.correctProbability) {
      word = this.currentTarget;
    } else {
      // Random distractor (not the correct word)
      do {
        word = VOCABULARY.all[Math.floor(Math.random() * VOCABULARY.all.length)];
      } while (word.word === this.currentTarget.word);
    }

    const x = Phaser.Math.Between(120, GAME_CONFIG.width - 120);
    const cardColors = ['cardPink', 'cardCyan', 'cardPurple', 'cardYellow', 'cardGreen'];
    const textureName = Phaser.Utils.Array.GetRandom(cardColors);

    const container = this.add.container(x, -40);

    const bg = this.add.image(0, 0, textureName);
    const text = this.add.text(0, 0, word.word, {
      fontSize: cfg.fontSize + 'px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center'
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.word = word.word;
    // Lưu ý: KHÔNG lưu card.isCorrect tại spawn — đánh giá động tại check time.
    // Vì target có thể đổi khi card còn đang rơi (user bắt đúng → target mới),
    // nên card "đúng với target cũ" không còn đúng với target hiện tại.
    container.spawnedForTarget = this.currentTarget.word;  // chỉ để debug
    container.caught = false;

    // Subtle rotation wobble
    this.tweens.add({
      targets: container,
      angle: { from: -3, to: 3 },
      duration: 1500 + Math.random() * 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });

    this.fallingCards.push(container);
  }

  // ========== UPDATE FALLING ==========
  updateFallingCards(delta) {
    const cfg = GAME_CONFIG.wordCard;
    const basketY = GAME_CONFIG.basket.startY;
    const catchRange = GAME_CONFIG.basket.catchRangeX;

    for (let i = this.fallingCards.length - 1; i >= 0; i--) {
      const card = this.fallingCards[i];
      if (card.caught) continue;

      card.y += (this.fallSpeed / 1000) * delta;

      // Catch zone check
      if (card.y > basketY - 30 && card.y < basketY + 30) {
        if (Math.abs(card.x - this.basket.x) < catchRange) {
          this.handleCatch(card);
          continue;
        }
      }

      // Falls off screen — đánh giá ĐỘNG với target HIỆN TẠI (không phải target khi spawn)
      if (card.y > GAME_CONFIG.height + 40) {
        const matchesCurrentTarget =
          this.currentTarget && card.word === this.currentTarget.word;
        if (matchesCurrentTarget) this.handleMissedCorrect(card);
        // Nếu không khớp target hiện tại → chỉ destroy, KHÔNG trừ mạng
        card.destroy();
        this.fallingCards.splice(i, 1);
      }
    }
  }

  // ========== CATCH HANDLERS ==========
  handleCatch(card) {
    card.caught = true;

    // Đánh giá ĐỘNG với target HIỆN TẠI tại thời điểm bắt.
    // Không dùng card.isCorrect (flag đã outdated khi target đổi).
    const matchesCurrentTarget =
      this.currentTarget && card.word === this.currentTarget.word;

    if (matchesCurrentTarget) {
      this.onCorrectCatch(card);
    } else {
      this.onWrongCatch(card);
    }

    // Flash & destroy card
    this.tweens.add({
      targets: card,
      scale: 1.3,
      alpha: 0,
      duration: 250,
      onComplete: () => {
        card.destroy();
        const idx = this.fallingCards.indexOf(card);
        if (idx >= 0) this.fallingCards.splice(idx, 1);
      }
    });
  }

  onCorrectCatch(card) {
    this.correctCatches++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    const base = GAME_CONFIG.scoring.correctBase;
    const bonus = Math.floor(base * GAME_CONFIG.scoring.comboMultiplier * (this.combo - 1));
    const gained = base + bonus;
    this.score += gained;

    this.updateScoreUI();
    this.checkLevelUp();

    // Visual feedback
    this.burstParticles(card.x, card.y, 0x00ff88);
    this.showFloatingText(card.x, card.y - 40, '+' + gained, '#00ff88');

    if (this.combo >= 3) {
      this.showFloatingText(GAME_CONFIG.width / 2, 240,
        '🔥  ' + this.combo + '  COMBO!', '#ff2e97', 40);
    }

    // Basket bounce
    this.tweens.add({
      targets: this.basket,
      scaleY: 1.2,
      duration: 100,
      yoyo: true
    });

    // Pick new target after brief delay
    this.time.delayedCall(200, () => {
      if (!this.gameOver) this.pickNewTarget();
    });
  }

  onWrongCatch(card) {
    this.wrongCatches++;
    this.combo = 0;

    this.burstParticles(card.x, card.y, 0xff3366);
    this.showFloatingText(card.x, card.y - 40, 'WRONG!', '#ff3366');

    this.loseLife();
  }

  handleMissedCorrect(card) {
    this.missedCorrect++;
    this.combo = 0;
    this.showFloatingText(card.x, GAME_CONFIG.height - 80, '✗ missed', '#ff9900');
    this.loseLife();
    // Pick new target since the correct one fell off
    this.time.delayedCall(400, () => {
      if (!this.gameOver) this.pickNewTarget();
    });
  }

  loseLife() {
    this.lives--;
    this.combo = 0;
    this.updateScoreUI();
    this.renderLives();

    this.cameras.main.shake(
      GAME_CONFIG.effects.shakeDuration,
      GAME_CONFIG.effects.shakeIntensity
    );

    // Flash red vignette
    const flash = this.add.rectangle(
      GAME_CONFIG.width / 2, GAME_CONFIG.height / 2,
      GAME_CONFIG.width, GAME_CONFIG.height,
      0xff0033, 0.3
    ).setDepth(99);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 400,
      onComplete: () => flash.destroy()
    });

    if (this.lives <= 0) this.endGame();
  }

  // ========== LEVEL UP ==========
  checkLevelUp() {
    if (this.score >= this.level * GAME_CONFIG.pointsPerLevel) {
      this.level++;
      this.fallSpeed += GAME_CONFIG.wordCard.speedIncreasePerLevel;
      this.spawnTimer.delay = Math.max(
        GAME_CONFIG.wordCard.minSpawnInterval,
        this.spawnTimer.delay - 100
      );
      this.levelText.setText(this.level);
      this.showFloatingText(
        GAME_CONFIG.width / 2, 400,
        'LEVEL UP  ➜  ' + this.level,
        '#00f0ff', 44
      );
    }
  }

  // ========== UPDATE UI ==========
  updateScoreUI() {
    this.scoreText.setText(this.score.toString());
    this.comboText.setText('×' + (this.combo + 1));
    this.tweens.add({
      targets: this.scoreText,
      scale: { from: 1.3, to: 1 },
      duration: 200
    });
  }

  // ========== FX ==========
  burstParticles(x, y, color) {
    const count = GAME_CONFIG.effects.particleCount;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dist = Phaser.Math.Between(40, 100);
      const p = this.add.image(x, y, 'particle').setTint(color).setScale(0.7);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        scale: 0,
        alpha: 0,
        duration: 600,
        ease: 'Cubic.out',
        onComplete: () => p.destroy()
      });
    }
  }

  showFloatingText(x, y, text, color, size) {
    const t = this.add.text(x, y, text, {
      fontSize: (size || 26) + 'px',
      fontStyle: 'bold',
      color: color,
      stroke: '#000',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(100);

    this.tweens.add({
      targets: t,
      y: y - 80,
      alpha: 0,
      scale: 1.3,
      duration: 900,
      ease: 'Cubic.out',
      onComplete: () => t.destroy()
    });
  }

  // ========== GAME OVER ==========
  endGame() {
    this.gameOver = true;
    this.spawnTimer.remove();
    const elapsed = (this.time.now - this.startTime) / 1000;

    this.time.delayedCall(500, () => {
      this.cameras.main.fadeOut(500);
      this.time.delayedCall(500, () => {
        this.scene.start('ResultScene', {
          score: this.score,
          level: this.level,
          maxCombo: this.maxCombo,
          correct: this.correctCatches,
          wrong: this.wrongCatches,
          missed: this.missedCorrect,
          elapsed
        });
      });
    });
  }
}
