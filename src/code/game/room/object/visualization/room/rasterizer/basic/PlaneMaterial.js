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
    let planeMaterialCellMatrix = new PlaneMaterialCellMatrix(e, t, r, a, s, o, d);
    this._planeMaterialItems.push(planeMaterialCellMatrix);
    return planeMaterialCellMatrix;
  }
  getMaterialCellMatrix(vector3d) {
    if (vector3d == null) return null;
    for (let t of this._planeMaterialItems)
      if (
        vector3d.x >= t.normalMinX &&
        vector3d.x <= t.normalMaxX &&
        vector3d.y >= t.normalMinY &&
        vector3d.y <= t.normalMaxY
      )
        return t;
    return null;
  }
  render(bitmapData, t, r, vector3d, s, o, d, c) {
    t = Math.max(1, t);
    r = Math.max(1, r);
    let materialCellMatrix = this.getMaterialCellMatrix(vector3d);
    return materialCellMatrix != null
      ? ((this._isCached = true), materialCellMatrix.render(bitmapData, t, r, vector3d, s, o, d, c))
      : null;
  }
};
