var PlaneMaskVisualization = class PlaneMaskVisualization {
  static {
    __name(this, "PlaneMaskVisualization");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _bitmaps = [];
  dispose() {
    for (let e of this._bitmaps) e.dispose();
    this._bitmaps = [];
  }
  addBitmap(
    graphicAsset,
    t = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this._bitmaps.push(new PlaneMaskBitmap(graphicAsset, t, r, a, s));
  }
  getAsset(vector3d) {
    if (vector3d == null) return null;
    for (let t of this._bitmaps)
      if (
        vector3d.x >= t.normalMinX &&
        vector3d.x <= t.normalMaxX &&
        vector3d.y >= t.normalMinY &&
        vector3d.y <= t.normalMaxY
      )
        return t.asset;
    return null;
  }
};
