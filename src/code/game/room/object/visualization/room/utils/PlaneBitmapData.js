var PlaneBitmapData = class {
  constructor(e, t) {
    this.texture = e;
    this.timeStamp = t;
  }
  static {
    __name(this, "PlaneBitmapData");
  }
  dispose() {
    this.texture = null;
  }
};
