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
  static allocate(e, t, r, a = 0, s = 0, o = 0, d = 0, c = false, f = false, l = false, b = false, _ = 0) {
    let u = WindowMouseEvent.MOUSE_EVENT_POOL.pop() ?? new WindowMouseEvent();
    u._type = e;
    u._window = t;
    u._related = r;
    u._recycled = false;
    u._cancelable = typeof a == "boolean" ? a : true;
    u._isDefaultPrevented = false;
    u._pool = WindowMouseEvent.MOUSE_EVENT_POOL;
    u.localX = typeof a == "number" ? a : 0;
    u.localY = s;
    u.stageX = o;
    u.stageY = d;
    u.altKey = c;
    u.ctrlKey = f;
    u.shiftKey = l;
    u.buttonDown = b;
    u.delta = _;
    return u;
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
