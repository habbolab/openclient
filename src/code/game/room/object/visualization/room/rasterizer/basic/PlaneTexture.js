var PlaneTexture = class PlaneTexture {
  static {
    __name(this, "PlaneTexture");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _bitmaps = [];
  dispose() {
    for (let e of this._bitmaps) e.dispose();
    this._bitmaps = [];
  }
  addBitmap(
    bitmapData,
    t = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    o = null,
  ) {
    this._bitmaps.push(new PlaneTextureBitmap(bitmapData, t, r, a, s, o));
  }
  getBitmap(vector3d) {
    return this.getPlaneTextureBitmap(vector3d)?.bitmap ?? null;
  }
  getPlaneTextureBitmap(vector3d) {
    if (vector3d == null) return null;
    for (let t of this._bitmaps)
      if (
        vector3d.x >= t.normalMinX &&
        vector3d.x <= t.normalMaxX &&
        vector3d.y >= t.normalMinY &&
        vector3d.y <= t.normalMaxY
      )
        return t;
    return null;
  }
  getAssetName(vector3d) {
    return this.getPlaneTextureBitmap(vector3d)?.assetName ?? null;
  }
};
