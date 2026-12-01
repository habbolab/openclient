var PlaneMaskBitmap = class PlaneMaskBitmap {
  constructor(
    e,
    t = PlaneMaskBitmap.MIN_NORMAL_COORDINATE_VALUE,
    r = PlaneMaskBitmap.MAX_NORMAL_COORDINATE_VALUE,
    a = PlaneMaskBitmap.MIN_NORMAL_COORDINATE_VALUE,
    s = PlaneMaskBitmap.MAX_NORMAL_COORDINATE_VALUE,
  ) {
    this.asset = e;
    this.normalMinX = t;
    this.normalMaxX = r;
    this.normalMinY = a;
    this.normalMaxY = s;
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
