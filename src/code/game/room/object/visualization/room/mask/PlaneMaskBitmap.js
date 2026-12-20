var PlaneMaskBitmap = class PlaneMaskBitmap {
  constructor(
    asset,
    normalMinX = PlaneMaskBitmap.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxX = PlaneMaskBitmap.MAX_NORMAL_COORDINATE_VALUE,
    normalMinY = PlaneMaskBitmap.MIN_NORMAL_COORDINATE_VALUE,
    normalMaxY = PlaneMaskBitmap.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this.asset = asset;
    this.normalMinX = normalMinX;
    this.normalMaxX = normalMaxX;
    this.normalMinY = normalMinY;
    this.normalMaxY = normalMaxY;
  }
  static {
    __name(this, "PlaneMaskBitmap");
  }
  static MIN_NORMAL_COORDINATE_VALUE = -1;
  static MAX_NORMAL_COORDINATE_VALUE = 1;
  dispose() {
    this.asset = null;
  }
};
