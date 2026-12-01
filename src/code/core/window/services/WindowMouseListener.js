var WindowMouseListener = class extends WindowMouseOperator {
  static {
    __name(this, "WindowMouseListener");
  }
  _eventTypes;
  _areaLimit;
  get eventTypes() {
    return this._eventTypes;
  }
  get areaLimit() {
    return this._areaLimit;
  }
  set areaLimit(e) {
    this._areaLimit = e;
  }
  constructor(e) {
    super(e);
    this._eventTypes = [];
    this._areaLimit = MouseListenerType.AREA_LIMIT_NONE;
  }
  end(e) {
    this._eventTypes.length = 0;
    return super.end(e);
  }
  handler = __name((...e) => {
    let t = e[0];
    if (
      !(!this._working || this._window === null || this._window.disposed || t == null) &&
      !(this._eventTypes.indexOf(t.type) < 0)
    ) {
      if (t instanceof WindowMouseEvent) {
        let r = this._window.hitTestGlobalPoint(new FlashPoint(t.stageX, t.stageY));
        if (
          (this._areaLimit === MouseListenerType.AREA_LIMIT_INSIDE && !r) ||
          (this._areaLimit === MouseListenerType.AREA_LIMIT_OUTSIDE && r)
        )
          return;
      }
      this._window.update(null, t);
    }
  }, "handler");
  operate(e, t) {}
};
