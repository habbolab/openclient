var PlaneTextureBitmap = class PlaneTextureBitmap {
  constructor(
    e,
    t = PlaneTextureBitmap.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneTextureBitmap.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneTextureBitmap.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneTextureBitmap.MAX_NORMAL_COORDINATE_VALUE,
    o = null,
  ) {
    this.bitmap = e;
    this.normalMinX = t;
    this.normalMaxX = r;
    this.normalMinY = a;
    this.normalMaxY = s;
    this.assetName = o;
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
