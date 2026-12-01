var LevelDetailsConfigPrebake = class {
  constructor(e, t, r) {
    this.background = e;
    this.badgePainter = t;
    this.numberPainter = r;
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
  getOrCreateProgressRendererConfig(e) {
    if (this._progressRendererConfig == null) {
      this._progressRendererConfig = e();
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
    let t = new BitmapData(e, LevelDetailsRenderer.FRAME_HEIGHT, true, 0);
    t.lock();
    try {
      let r = new VariableFxBitmapComposer(t);
      r.clear(0);
      r.drawThreeSlice(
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
      t.unlock();
    }
    return t;
  }
};
