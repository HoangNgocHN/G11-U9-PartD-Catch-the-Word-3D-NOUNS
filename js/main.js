/* ============================================
   MAIN — Initialize both Three.js + Phaser
   ============================================ */

// HIDPI FIX — crisp text on high-DPR screens
(function enableCrispText() {
  const Factory = Phaser.GameObjects.GameObjectFactory.prototype;
  const _origText = Factory.text;
  const resolution = Math.max(2, window.devicePixelRatio || 1);

  Factory.text = function (x, y, text, style) {
    const t = _origText.call(this, x, y, text, style);
    t.setResolution(resolution);
    return t;
  };
})();

// Start Three.js background (independent render loop)
window.addEventListener('load', () => {
  Background3D.init();

  // Phaser config - transparent background so 3D shows through
  const phaserConfig = {
    type: Phaser.AUTO,
    parent: 'game-2d',
    transparent: true,         // ← critical: let 3D bleed through
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height
    },
    scene: [BootScene, MenuScene, GameScene, ResultScene]
  };

  new Phaser.Game(phaserConfig);
});
