var MouseWheelEnabler = class {
  static {
    __name(this, "MouseWheelEnabler");
  }
  static useRawValues = false;
  static eventTimeout = 0;
  static _initialized = false;
  static lastEventTime = 0;
  static init(stage, useRawValues = false) {
    if (!this._initialized) {
      stage.addEventListener(FlashMouseEvent.MOUSE_WHEEL, this.onWheelStageMouseMove);
      this._initialized = true;
    }
    this.useRawValues = useRawValues;
  }
  static handleExternalMouseEvent(unused, unused2) {}
  static getBrowserInfo() {
    return null;
  }
  static onWheelStageMouseMove = __name((event) => {
    this.lastEventTime = Date.now();
  }, "onWheelStageMouseMove");
};
