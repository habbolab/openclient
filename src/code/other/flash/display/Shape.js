var Shape = class extends DisplayObjectContainer {
  static {
    __name(this, "Shape");
  }
  getMaskTarget() {
    return this.graphics.pixiObject;
  }
};
