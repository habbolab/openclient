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
  set assets(assets) {
    this._assets = assets;
  }
  get assets() {
    return this._assets;
  }
};
