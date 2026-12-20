var LevelDetailsConfigPrebake = class {
  constructor(background, badgePainter, numberPainter) {
    this.background = background;
    this.badgePainter = badgePainter;
    this.numberPainter = numberPainter;
  }
  static {
    __name(this, "LevelDetailsConfigPrebake");
  }
  disposed = false;
  _backgroundPrebakes = {};
  _progressRendererConfig = null;
  getBackgroundPrebake(digitCount, frameWidth) {
    let safeDigitCount = Math.max(1, digitCount | 0);
    let safeFrameWidth = Math.max(1, frameWidth | 0);
    if (safeDigitCount > LevelBadgePainter.MAX_SHARED_BADGE_PREBAKE_DIGITS)
      return { bitmapData: this.createBackgroundPrebake(safeFrameWidth), ownsPrebake: true };
    let cacheKey = String(safeDigitCount);
    let prebake = this._backgroundPrebakes[cacheKey];
    if (prebake == null) {
      prebake = this.createBackgroundPrebake(safeFrameWidth);
      this._backgroundPrebakes[cacheKey] = prebake;
    }
    return { bitmapData: prebake, ownsPrebake: false };
  }
  getOrCreateProgressRendererConfig(callback) {
    if (this._progressRendererConfig == null) {
      this._progressRendererConfig = callback();
    }
    return this._progressRendererConfig;
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = true;
      this.badgePainter?.dispose();
      if (this.numberPainter != null) {
        this.numberPainter.dispose();
        this.numberPainter = null;
      }
      for (let cacheKey in this._backgroundPrebakes) this._backgroundPrebakes[cacheKey]?.dispose();
      this._backgroundPrebakes = {};
      if (this._progressRendererConfig != null) {
        VariableFxConfigRendererPrebake.disposeConfigPrebake(this._progressRendererConfig);
        this._progressRendererConfig = null;
      }
    }
  }
  createBackgroundPrebake(frameWidth) {
    let bitmapData = new BitmapData(frameWidth, LevelDetailsRenderer.FRAME_HEIGHT, true, 0);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        this.background,
        LevelDetailsRenderer.BACKGROUND_SLICE_LEFT_WIDTH,
        LevelDetailsRenderer.BACKGROUND_SLICE_RIGHT_WIDTH,
        frameWidth,
        0,
        0,
        BlendMode.NORMAL,
        255,
      );
    } finally {
      bitmapData.unlock();
    }
    return bitmapData;
  }
};
