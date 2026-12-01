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
    e,
    t = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    o = null,
  ) {
    this._bitmaps.push(new PlaneTextureBitmap(e, t, r, a, s, o));
  }
  getBitmap(e) {
    return this.getPlaneTextureBitmap(e)?.bitmap ?? null;
  }
  getPlaneTextureBitmap(e) {
    if (e == null) return null;
    for (let t of this._bitmaps)
      if (e.x >= t.normalMinX && e.x <= t.normalMaxX && e.y >= t.normalMinY && e.y <= t.normalMaxY) return t;
    return null;
  }
  getAssetName(e) {
    return this.getPlaneTextureBitmap(e)?.assetName ?? null;
  }
};
