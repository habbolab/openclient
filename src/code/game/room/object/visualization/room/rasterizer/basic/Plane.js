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
  createPlaneVisualization(e, t, roomGeometry) {
    if (this._planeVisualizations.getValue(String(e)) != null) return null;
    let planeVisualization = new PlaneVisualization(e, t, roomGeometry);
    this._planeVisualizations.add(String(e), planeVisualization);
    this._sizes.push(e);
    this._sizes.sort((s, o) => s - o);
    return planeVisualization;
  }
  getLayers() {
    return this.getPlaneVisualization(this._lastSize)?.getLayers() ?? [];
  }
  getPlaneVisualization(lastSize) {
    if (lastSize === this._lastSize) return this._lastPlaneVisualization;
    let sizeIndex = this.getSizeIndex(lastSize);
    this._lastPlaneVisualization =
      sizeIndex < this._sizes.length
        ? (this._planeVisualizations.getValue(String(this._sizes[sizeIndex])) ?? null)
        : null;
    this._lastSize = lastSize;
    return this._lastPlaneVisualization;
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
