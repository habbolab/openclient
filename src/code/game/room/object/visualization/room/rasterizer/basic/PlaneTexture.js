var PlaneTexture = class PlaneTexture {
  static {
    __name(this, "PlaneTexture");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  _bitmaps = [];
  dispose() {
    for (let bitmap of this._bitmaps) bitmap.dispose();
    this._bitmaps = [];
  }
  addBitmap(
    bitmapData,
    normalMinX = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneTexture.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneTexture.MAX_NORMAL_COORDINATE_VALUE,
    assetName = null,
  ) {
    this._bitmaps.push(new PlaneTextureBitmap(bitmapData, normalMinX, normalMaxX, normalMinY, normalMaxY, assetName));
  }
  getBitmap(vector3d) {
    return this.getPlaneTextureBitmap(vector3d)?.bitmap ?? null;
  }
  getPlaneTextureBitmap(vector3d) {
    if (vector3d == null) return null;
    for (let textureBitmap of this._bitmaps)
      if (
        vector3d.x >= textureBitmap.normalMinX &&
        vector3d.x <= textureBitmap.normalMaxX &&
        vector3d.y >= textureBitmap.normalMinY &&
        vector3d.y <= textureBitmap.normalMaxY
      )
        return textureBitmap;
    return null;
  }
  getAssetName(vector3d) {
    return this.getPlaneTextureBitmap(vector3d)?.assetName ?? null;
  }
};
