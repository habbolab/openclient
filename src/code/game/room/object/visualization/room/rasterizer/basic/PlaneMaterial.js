var PlaneMaterial = class PlaneMaterial {
  static {
    __name(this, "PlaneMaterial");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _planeMaterialItems = [];
  _isCached = false;
  dispose() {
    for (let e of this._planeMaterialItems) e.dispose();
    this._planeMaterialItems = [];
  }
  clearCache() {
    if (this._isCached) {
      for (let e of this._planeMaterialItems) e.clearCache();
      this._isCached = false;
    }
  }
  addMaterialCellMatrix(
    e,
    t,
    r,
    a = PlaneMaterial.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneMaterial.MAX_NORMAL_COORDINATE_VALUE,
    o = PlaneMaterial.MIN_NORMAL_COORDINATE_VALUE,
    d = PlaneMaterial.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    let c = new PlaneMaterialCellMatrix(e, t, r, a, s, o, d);
    this._planeMaterialItems.push(c);
    return c;
  }
  getMaterialCellMatrix(e) {
    if (e == null) return null;
    for (let t of this._planeMaterialItems)
      if (e.x >= t.normalMinX && e.x <= t.normalMaxX && e.y >= t.normalMinY && e.y <= t.normalMaxY) return t;
    return null;
  }
  render(e, t, r, a, s, o, d, c) {
    t = Math.max(1, t);
    r = Math.max(1, r);
    let f = this.getMaterialCellMatrix(a);
    return f != null ? ((this._isCached = true), f.render(e, t, r, a, s, o, d, c)) : null;
  }
};
