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
  getBackgroundPrebake(e, t) {
    let r = Math.max(1, e | 0);
    let a = Math.max(1, t | 0);
    if (r > LevelBadgePainter.MAX_SHARED_BADGE_PREBAKE_DIGITS)
      return { bitmapData: this.createBackgroundPrebake(a), ownsPrebake: true };
    let s = String(r);
    let o = this._backgroundPrebakes[s];
    if (o == null) {
      o = this.createBackgroundPrebake(a);
      this._backgroundPrebakes[s] = o;
    }
    return { bitmapData: o, ownsPrebake: false };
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
      for (let e in this._backgroundPrebakes) this._backgroundPrebakes[e]?.dispose();
      this._backgroundPrebakes = {};
      if (this._progressRendererConfig != null) {
        VariableFxConfigRendererPrebake.disposeConfigPrebake(this._progressRendererConfig);
        this._progressRendererConfig = null;
      }
    }
  }
  createBackgroundPrebake(e) {
    let bitmapData = new BitmapData(e, LevelDetailsRenderer.FRAME_HEIGHT, true, 0);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      variableFxBitmapComposer.drawThreeSlice(
        this.background,
        LevelDetailsRenderer.BACKGROUND_SLICE_LEFT_WIDTH,
        LevelDetailsRenderer.BACKGROUND_SLICE_RIGHT_WIDTH,
        e,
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
