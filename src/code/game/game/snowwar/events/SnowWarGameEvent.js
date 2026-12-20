var SnowWarGameEvent = class {
  static {
    __name(this, "SnowWarGameEvent");
  }
  _previewerDisposed = false;
  apply(synchronizedGameStage) {}
  dispose() {
    this._previewerDisposed = true;
  }
  get disposed() {
    return this._previewerDisposed;
  }
};
