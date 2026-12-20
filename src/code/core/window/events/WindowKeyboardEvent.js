var WindowKeyboardEvent = class WindowKeyboardEvent extends WindowEvent {
  static {
    __name(this, "WindowKeyboardEvent");
  }
  static WINDOW_EVENT_KEY_DOWN = "WKE_KEY_DOWN";
  static WINDOW_EVENT_KEY_UP = "WKE_KEY_UP";
  static KEYBOARD_EVENT_POOL = [];
  _event = null;
  static allocate(e, event, r, a = null, s = false) {
    let o;
    let d;
    let c;
    let f;
    if (event instanceof FlashEvent) {
      o = event;
      d = r;
      c = a;
      f = s;
    } else {
      o = new FlashKeyboardEvent();
      d = event;
      c = r;
      f = typeof a == "boolean" ? a : false;
    }
    let l = WindowKeyboardEvent.KEYBOARD_EVENT_POOL.pop() ?? new WindowKeyboardEvent();
    l._type = e;
    l._event = o;
    l._window = d;
    l._related = c;
    l._recycled = false;
    l._cancelable = f;
    l._isDefaultPrevented = false;
    l._pool = WindowKeyboardEvent.KEYBOARD_EVENT_POOL;
    return l;
  }
  get charCode() {
    return this._event?.charCode ?? 0;
  }
  get keyCode() {
    return this._event?.keyCode ?? 0;
  }
  get keyLocation() {
    return this._event?.keyLocation ?? 0;
  }
  get altKey() {
    return this._event?.altKey ?? false;
  }
  get shiftKey() {
    return this._event?.shiftKey ?? false;
  }
  get ctrlKey() {
    return this._event?.ctrlKey ?? false;
  }
  clone() {
    return WindowKeyboardEvent.allocate(
      this._type,
      this._event ?? new FlashKeyboardEvent(),
      this.window,
      this.related,
      this.cancelable,
    );
  }
  toString() {
    return `WindowKeyboardEvent { type: ${this._type} cancelable: ${this._cancelable} window: ${this._window} charCode: ${this.charCode} }`;
  }
};
