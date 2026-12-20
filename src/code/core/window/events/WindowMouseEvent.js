var WindowMouseEvent = class WindowMouseEvent extends WindowEvent {
  static {
    __name(this, "WindowMouseEvent");
  }
  static CLICK = "WME_CLICK";
  static CLICK_AWAY = "WME_CLICK_AWAY";
  static DOUBLE_CLICK = "WME_DOUBLE_CLICK";
  static DOWN = "WME_DOWN";
  static HOVERING = "WME_HOVERING";
  static MIDDLE_CLICK = "WME_MIDDLE_CLICK";
  static MIDDLE_DOWN = "WME_MIDDLE_DOWN";
  static MIDDLE_UP = "WME_MIDDLE_UP";
  static MOVE = "WME_MOVE";
  static OUT = "WME_OUT";
  static OVER = "WME_OVER";
  static RIGHT_CLICK = "WME_RIGHT_CLICK";
  static RIGHT_DOWN = "WME_RIGHT_DOWN";
  static RIGHT_UP = "WME_RIGHT_UP";
  static ROLL_OUT = "WME_ROLL_OUT";
  static ROLL_OVER = "WME_ROLL_OVER";
  static UP = "WME_UP";
  static UP_OUTSIDE = "WME_UP_OUTSIDE";
  static WHEEL = "WME_WHEEL";
  static WHEEL_HORIZONTAL = "WME_WHEEL_HORIZONTAL";
  static MOUSE_EVENT_POOL = [];
  delta = 0;
  localX = 0;
  localY = 0;
  stageX = 0;
  stageY = 0;
  altKey = false;
  ctrlKey = false;
  shiftKey = false;
  buttonDown = false;
  static allocate(
    type,
    window,
    related,
    localXOrCancelable = 0,
    localY = 0,
    stageX = 0,
    stageY = 0,
    altKey = false,
    ctrlKey = false,
    shiftKey = false,
    buttonDown = false,
    delta = 0,
  ) {
    let windowEvent = WindowMouseEvent.MOUSE_EVENT_POOL.pop() ?? new WindowMouseEvent();
    windowEvent._type = type;
    windowEvent._window = window;
    windowEvent._related = related;
    windowEvent._recycled = false;
    windowEvent._cancelable = typeof localXOrCancelable == "boolean" ? localXOrCancelable : true;
    windowEvent._isDefaultPrevented = false;
    windowEvent._pool = WindowMouseEvent.MOUSE_EVENT_POOL;
    windowEvent.localX = typeof localXOrCancelable == "number" ? localXOrCancelable : 0;
    windowEvent.localY = localY;
    windowEvent.stageX = stageX;
    windowEvent.stageY = stageY;
    windowEvent.altKey = altKey;
    windowEvent.ctrlKey = ctrlKey;
    windowEvent.shiftKey = shiftKey;
    windowEvent.buttonDown = buttonDown;
    windowEvent.delta = delta;
    return windowEvent;
  }
  clone() {
    return WindowMouseEvent.allocate(
      this._type,
      this.window,
      this.related,
      this.localX,
      this.localY,
      this.stageX,
      this.stageY,
      this.altKey,
      this.ctrlKey,
      this.shiftKey,
      this.buttonDown,
      this.delta,
    );
  }
  toString() {
    return `WindowMouseEvent { type: ${this._type} cancelable: ${this._cancelable} window: ${this._window} localX: ${this.localX} localY: ${this.localY} }`;
  }
};
