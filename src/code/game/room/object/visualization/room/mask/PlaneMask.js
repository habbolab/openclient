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
    let t = new PlaneMaskVisualization();
    this._maskVisualizations.add(String(e), t);
    this._sizes.push(e);
    this._sizes.sort((r, a) => r - a);
    return t;
  }
  getGraphicAsset(e, t) {
    return this.getMaskVisualization(e)?.getAsset(t) ?? null;
  }
  getAssetName(e) {
    return this._assetNames.getValue(String(e));
  }
  setAssetName(e, t) {
    this._assetNames.add(String(e), t);
  }
  getMaskVisualization(e) {
    if (e === this._lastSize) return this._lastMaskVisualization;
    let t = this.getSizeIndex(e);
    this._lastMaskVisualization =
      t < this._sizes.length ? (this._maskVisualizations.getValue(String(this._sizes[t])) ?? null) : null;
    this._lastSize = e;
    return this._lastMaskVisualization;
  }
  getSizeIndex(e) {
    let t = 0;
    for (let r = 1; r < this._sizes.length; r++) {
      let a = this._sizes[r] ?? 0;
      let s = this._sizes[r - 1] ?? 0;
      if (a > e) {
        if (a - e < e - s) {
          t = r;
        }
        break;
      }
      t = r;
    }
    return t;
  }
};
