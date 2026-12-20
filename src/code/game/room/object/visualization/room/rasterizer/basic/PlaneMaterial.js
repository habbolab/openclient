var PlaneMaterial = class PlaneMaterial {
  static {
    __name(this, "PlaneMaterial");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _planeMaterialItems = [];
  _isCached = false;
  dispose() {
    for (let planeMaterialItem of this._planeMaterialItems) planeMaterialItem.dispose();
    this._planeMaterialItems = [];
  }
  clearCache() {
    if (this._isCached) {
      for (let planeMaterialItem of this._planeMaterialItems) planeMaterialItem.clearCache();
      this._isCached = false;
    }
  }
  addMaterialCellMatrix(
    columnCount,
    repeatMode,
    alignMode,
    normalMinX = PlaneMaterial.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneMaterial.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneMaterial.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneMaterial.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    let planeMaterialCellMatrix = new PlaneMaterialCellMatrix(
      columnCount,
      repeatMode,
      alignMode,
      normalMinX,
      normalMaxX,
      normalMinY,
      normalMaxY,
    );
    this._planeMaterialItems.push(planeMaterialCellMatrix);
    return planeMaterialCellMatrix;
  }
  getMaterialCellMatrix(vector3d) {
    if (vector3d == null) return null;
    for (let matrix of this._planeMaterialItems)
      if (
        vector3d.x >= matrix.normalMinX &&
        vector3d.x <= matrix.normalMaxX &&
        vector3d.y >= matrix.normalMinY &&
        vector3d.y <= matrix.normalMaxY
      )
        return matrix;
    return null;
  }
  render(bitmapData, width, height, vector3d, useTexture, offsetX, offsetY, alignTop) {
    width = Math.max(1, width);
    height = Math.max(1, height);
    let materialCellMatrix = this.getMaterialCellMatrix(vector3d);
    return materialCellMatrix != null
      ? ((this._isCached = true),
        materialCellMatrix.render(bitmapData, width, height, vector3d, useTexture, offsetX, offsetY, alignTop))
      : null;
  }
};
