var Plane = class {
  static {
    __name(this, "Plane");
  }
  _planeVisualizations = new HabboMap();
  _sizes = [];
  _lastPlaneVisualization = null;
  _lastSize = -1;
  isStatic(size) {
    return true;
  }
  dispose() {
    for (let planeVisualization of this._planeVisualizations.getValues()) planeVisualization.dispose();
    this._planeVisualizations.dispose();
    this._lastPlaneVisualization = null;
    this._sizes = [];
  }
  clearCache() {
    for (let planeVisualization of this._planeVisualizations.getValues()) planeVisualization.clearCache();
  }
  createPlaneVisualization(size, layerCount, roomGeometry) {
    if (this._planeVisualizations.getValue(String(size)) != null) return null;
    let planeVisualization = new PlaneVisualization(size, layerCount, roomGeometry);
    this._planeVisualizations.add(String(size), planeVisualization);
    this._sizes.push(size);
    this._sizes.sort((sizeA, sizeB) => sizeA - sizeB);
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
  getSizeIndex(size) {
    let sizeIndex = 0;
    for (let i = 1; i < this._sizes.length; i++) {
      let currentSize = this._sizes[i] ?? 0;
      let previousSize = this._sizes[i - 1] ?? 0;
      if (currentSize > size) {
        if (currentSize - size < size - previousSize) {
          sizeIndex = i;
        }
        break;
      }
      sizeIndex = i;
    }
    return sizeIndex;
  }
};
