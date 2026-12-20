var PlaneBitmapData = class {
  constructor(texture, timeStamp) {
    this.texture = texture;
    this.timeStamp = timeStamp;
  }
  static {
    __name(this, "PlaneBitmapData");
  }
  dispose() {
    this.texture = null;
  }
};
