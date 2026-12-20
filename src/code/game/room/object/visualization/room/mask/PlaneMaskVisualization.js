var PlaneMaskVisualization = class PlaneMaskVisualization {
  static {
    __name(this, "PlaneMaskVisualization");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _bitmaps = [];
  dispose() {
    for (let bitmap of this._bitmaps) bitmap.dispose();
    this._bitmaps = [];
  }
  addBitmap(
    graphicAsset,
    normalMinX = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this._bitmaps.push(new PlaneMaskBitmap(graphicAsset, normalMinX, normalMaxX, normalMinY, normalMaxY));
  }
  getAsset(vector3d) {
    if (vector3d == null) return null;
    for (let bitmap of this._bitmaps)
      if (
        vector3d.x >= bitmap.normalMinX &&
        vector3d.x <= bitmap.normalMaxX &&
        vector3d.y >= bitmap.normalMinY &&
        vector3d.y <= bitmap.normalMaxY
      )
        return bitmap.asset;
    return null;
  }
};
