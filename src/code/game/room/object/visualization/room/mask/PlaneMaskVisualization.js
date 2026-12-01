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
    e,
    t = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this._bitmaps.push(new PlaneMaskBitmap(e, t, r, a, s));
  }
  getAsset(e) {
    if (e == null) return null;
    for (let t of this._bitmaps)
      if (e.x >= t.normalMinX && e.x <= t.normalMaxX && e.y >= t.normalMinY && e.y <= t.normalMaxY) return t.asset;
    return null;
  }
};
