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
  set areaLimit(areaLimit) {
    this._areaLimit = areaLimit;
  }
  constructor(displayObject) {
    super(displayObject);
    this._eventTypes = [];
    this._areaLimit = MouseListenerType.AREA_LIMIT_NONE;
  }
  end(windowModel) {
    this._eventTypes.length = 0;
    return super.end(windowModel);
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
