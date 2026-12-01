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
  static allocate(e, t, r, a = 0, s = 0, o = 0, d = 0, c = 0, f = 0, l = 0, b = false, _ = false, u = false) {
    let p = WindowTouchEvent.TOUCH_EVENT_POOL.pop() ?? new WindowTouchEvent();
    p._type = e;
    p._window = t;
    p._related = r;
    p._recycled = false;
    p._cancelable = typeof a == "boolean" ? a : false;
    p._isDefaultPrevented = false;
    p._pool = WindowTouchEvent.TOUCH_EVENT_POOL;
    p.sizeX = o;
    p.sizeY = d;
    p.localX = typeof a == "number" ? a : 0;
    p.localY = s;
    p.stageX = c;
    p.stageY = f;
    p.pressure = l;
    p.altKey = b;
    p.ctrlKey = _;
    p.shiftKey = u;
    return p;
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
