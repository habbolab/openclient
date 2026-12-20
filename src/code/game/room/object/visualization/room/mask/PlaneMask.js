var PlaneMask = class {
  static {
    __name(this, "PlaneMask");
  }
  _maskVisualizations = new HabboMap();
  _assetNames = new HabboMap();
  _sizes = [];
  _lastMaskVisualization = null;
  _lastSize = -1;
  dispose() {
    for (let e of this._maskVisualizations.getValues()) e.dispose();
    this._maskVisualizations.dispose();
    this._assetNames.dispose();
    this._sizes = [];
    this._lastMaskVisualization = null;
  }
  createMaskVisualization(e) {
    if (this._maskVisualizations.getValue(String(e)) != null) return null;
    let planeMaskVisualization = new PlaneMaskVisualization();
    this._maskVisualizations.add(String(e), planeMaskVisualization);
    this._sizes.push(e);
    this._sizes.sort((r, a) => r - a);
    return planeMaskVisualization;
  }
  getGraphicAsset(e, vector3d) {
    return this.getMaskVisualization(e)?.getAsset(vector3d) ?? null;
  }
  getAssetName(e) {
    return this._assetNames.getValue(String(e));
  }
  setAssetName(e, t) {
    this._assetNames.add(String(e), t);
  }
  getMaskVisualization(lastSize) {
    if (lastSize === this._lastSize) return this._lastMaskVisualization;
    let sizeIndex = this.getSizeIndex(lastSize);
    this._lastMaskVisualization =
      sizeIndex < this._sizes.length
        ? (this._maskVisualizations.getValue(String(this._sizes[sizeIndex])) ?? null)
        : null;
    this._lastSize = lastSize;
    return this._lastMaskVisualization;
  }
  getSizeIndex(e) {
    let t = 0;
    for (let i = 1; i < this._sizes.length; i++) {
      let a = this._sizes[i] ?? 0;
      let s = this._sizes[i - 1] ?? 0;
      if (a > e) {
        if (a - e < e - s) {
          t = i;
        }
        break;
      }
      t = i;
    }
    return t;
  }
};
