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
    for (let maskVisualization of this._maskVisualizations.getValues()) maskVisualization.dispose();
    this._maskVisualizations.dispose();
    this._assetNames.dispose();
    this._sizes = [];
    this._lastMaskVisualization = null;
  }
  createMaskVisualization(size) {
    if (this._maskVisualizations.getValue(String(size)) != null) return null;
    let planeMaskVisualization = new PlaneMaskVisualization();
    this._maskVisualizations.add(String(size), planeMaskVisualization);
    this._sizes.push(size);
    this._sizes.sort((sizeA, sizeB) => sizeA - sizeB);
    return planeMaskVisualization;
  }
  getGraphicAsset(size, vector3d) {
    return this.getMaskVisualization(size)?.getAsset(vector3d) ?? null;
  }
  getAssetName(size) {
    return this._assetNames.getValue(String(size));
  }
  setAssetName(size, assetName) {
    this._assetNames.add(String(size), assetName);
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
