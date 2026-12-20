var LevelWithProgressConfigPrebake = class {
  constructor(badgePainter) {
    this.badgePainter = badgePainter;
  }
  static {
    __name(this, "LevelWithProgressConfigPrebake");
  }
  disposed = false;
  _progressRendererConfig = null;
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
      if (this._progressRendererConfig != null) {
        VariableFxConfigRendererPrebake.disposeConfigPrebake(this._progressRendererConfig);
        this._progressRendererConfig = null;
      }
    }
  }
};
