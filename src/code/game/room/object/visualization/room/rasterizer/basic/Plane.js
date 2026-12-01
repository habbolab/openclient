var Plane = class {
  static {
    __name(this, "Plane");
  }
  _planeVisualizations = new HabboMap();
  _sizes = [];
  _lastPlaneVisualization = null;
  _lastSize = -1;
  isStatic(e) {
    return true;
  }
  dispose() {
    for (let e of this._planeVisualizations.getValues()) e.dispose();
    this._planeVisualizations.dispose();
    this._lastPlaneVisualization = null;
    this._sizes = [];
  }
  clearCache() {
    for (let e of this._planeVisualizations.getValues()) e.clearCache();
  }
  createPlaneVisualization(e, t, r) {
    if (this._planeVisualizations.getValue(String(e)) != null) return null;
    let a = new PlaneVisualization(e, t, r);
    this._planeVisualizations.add(String(e), a);
    this._sizes.push(e);
    this._sizes.sort((s, o) => s - o);
    return a;
  }
  getLayers() {
    return this.getPlaneVisualization(this._lastSize)?.getLayers() ?? [];
  }
  getPlaneVisualization(e) {
    if (e === this._lastSize) return this._lastPlaneVisualization;
    let t = this.getSizeIndex(e);
    this._lastPlaneVisualization =
      t < this._sizes.length ? (this._planeVisualizations.getValue(String(this._sizes[t])) ?? null) : null;
    this._lastSize = e;
    return this._lastPlaneVisualization;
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
