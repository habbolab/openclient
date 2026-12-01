var SnowballVisualizationData = class {
  static {
    __name(this, "SnowballVisualizationData");
  }
  _assets = null;
  dispose() {
    this._assets = null;
  }
  initialize(e) {
    return true;
  }
  set assets(e) {
    this._assets = e;
  }
  get assets() {
    return this._assets;
  }
};
