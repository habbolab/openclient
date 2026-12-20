var PlaneTextureBitmap = class PlaneTextureBitmap {
  constructor(
    bitmap,
    normalMinX = PlaneTextureBitmap.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneTextureBitmap.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneTextureBitmap.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneTextureBitmap.MAX_NORMAL_COORDINATE_VALUE,
    assetName = null,
  ) {
    this.bitmap = bitmap;
    this.normalMinX = normalMinX;
    this.normalMaxX = normalMaxX;
    this.normalMinY = normalMinY;
    this.normalMaxY = normalMaxY;
    this.assetName = assetName;
  }
  static {
    __name(this, "PlaneTextureBitmap");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  dispose() {
    this.bitmap = null;
  }
};
