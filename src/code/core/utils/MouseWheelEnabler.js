var MouseWheelEnabler = class {
  static {
    __name(this, "MouseWheelEnabler");
  }
  static useRawValues = false;
  static eventTimeout = 0;
  static _initialized = false;
  static lastEventTime = 0;
  static init(e, t = false) {
    if (!this._initialized) {
      e.addEventListener(FlashMouseEvent.MOUSE_WHEEL, this.onWheelStageMouseMove);
      this._initialized = true;
    }
    this.useRawValues = t;
  }
  static handleExternalMouseEvent(e, t) {}
  static getBrowserInfo() {
    return null;
  }
  static onWheelStageMouseMove = __name((e) => {
    this.lastEventTime = Date.now();
  }, "onWheelStageMouseMove");
};
