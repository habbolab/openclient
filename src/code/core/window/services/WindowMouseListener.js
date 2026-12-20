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
  handler = __name((...args) => {
    let event = args[0];
    if (
      !(!this._working || this._window === null || this._window.disposed || event == null) &&
      !(this._eventTypes.indexOf(event.type) < 0)
    ) {
      if (event instanceof WindowMouseEvent) {
        let isInside = this._window.hitTestGlobalPoint(new FlashPoint(event.stageX, event.stageY));
        if (
          (this._areaLimit === MouseListenerType.AREA_LIMIT_INSIDE && !isInside) ||
          (this._areaLimit === MouseListenerType.AREA_LIMIT_OUTSIDE && isInside)
        )
          return;
      }
      this._window.update(null, event);
    }
  }, "handler");
  operate(mouseX, mouseY) {}
};
