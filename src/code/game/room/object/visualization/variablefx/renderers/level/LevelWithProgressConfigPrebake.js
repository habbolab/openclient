var LevelWithProgressConfigPrebake = class {
  constructor(e) {
    this.badgePainter = e;
  }
  static {
    __name(this, "LevelWithProgressConfigPrebake");
  }
  disposed = false;
  _progressRendererConfig = null;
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
      if (this._progressRendererConfig != null) {
        VariableFxConfigRendererPrebake.disposeConfigPrebake(this._progressRendererConfig);
        this._progressRendererConfig = null;
      }
    }
  }
};
