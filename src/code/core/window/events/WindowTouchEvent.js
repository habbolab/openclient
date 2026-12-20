var WindowTouchEvent = class WindowTouchEvent extends WindowEvent {
  static {
    __name(this, "WindowTouchEvent");
  }
  static WINDOW_EVENT_TOUCH_BEGIN = "WTE_BEGIN";
  static WINDOW_EVENT_TOUCH_END = "WTE_END";
  static WINDOW_EVENT_TOUCH_MOVE = "WTE_MOVE";
  static WINDOW_EVENT_TOUCH_OUT = "WTE_OUT";
  static WINDOW_EVENT_TOUCH_OVER = "WTE_OVER";
  static WINDOW_EVENT_TOUCH_ROLL_OUT = "WTE_ROLL_OUT";
  static WINDOW_EVENT_TOUCH_ROLL_OVER = "WTE_ROLL_OVER";
  static WINDOW_EVENT_TOUCH_TAP = "WTE_TAP";
  static TOUCH_EVENT_POOL = [];
  altKey = false;
  ctrlKey = false;
  localX = 0;
  localY = 0;
  pressure = 0;
  shiftKey = false;
  sizeX = 0;
  sizeY = 0;
  stageX = 0;
  stageY = 0;
  static allocate(
    type,
    window,
    related,
    localXOrCancelable = 0,
    localY = 0,
    sizeX = 0,
    sizeY = 0,
    stageX = 0,
    stageY = 0,
    pressure = 0,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
  ) {
    let windowEvent = WindowTouchEvent.TOUCH_EVENT_POOL.pop() ?? new WindowTouchEvent();
    windowEvent._type = type;
    windowEvent._window = window;
    windowEvent._related = related;
    windowEvent._recycled = false;
    windowEvent._cancelable = typeof localXOrCancelable == "boolean" ? localXOrCancelable : false;
    windowEvent._isDefaultPrevented = false;
    windowEvent._pool = WindowTouchEvent.TOUCH_EVENT_POOL;
    windowEvent.sizeX = sizeX;
    windowEvent.sizeY = sizeY;
    windowEvent.localX = typeof localXOrCancelable == "number" ? localXOrCancelable : 0;
    windowEvent.localY = localY;
    windowEvent.stageX = stageX;
    windowEvent.stageY = stageY;
    windowEvent.pressure = pressure;
    windowEvent.altKey = altKey;
    windowEvent.ctrlKey = ctrlKey;
    windowEvent.shiftKey = shiftKey;
    return windowEvent;
  }
  clone() {
    return WindowTouchEvent.allocate(
      this._type,
      this.window,
      this.related,
      this.localX,
      this.localY,
      this.sizeX,
      this.sizeY,
      this.stageX,
      this.stageY,
      this.pressure,
      this.altKey,
      this.ctrlKey,
      this.shiftKey,
    );
  }
  toString() {
    return `WindowTouchEvent { type: ${this._type} cancelable: ${this._cancelable} window: ${this._window} localX: ${this.localX} localY: ${this.localY} }`;
  }
};
