var WiredUIKeyboardKey = class WiredUIKeyboardKey {
  constructor(e, code, r826120877b490e, r28b11583d3766a) {
    this.code = code;
    this._r826120877b490e = r826120877b490e;
    this._r28b11583d3766a = r28b11583d3766a;
    this._window = e.clone();
    this._window.name = WiredUIKeyboardLayout._rae37d8d4b335ac(code);
    WiredUIKeyboardKey._r5ca2c486dd1735(this._window, code);
    this._window.addEventListener(WindowMouseEvent.DOWN, this.onMouseDown);
    this._window.addEventListener(WindowMouseEvent.UP, this._rfc5c82916cebc0);
    this._window.addEventListener(WindowMouseEvent.OUT, this._rfc5c82916cebc0);
  }
  static {
    __name(this, "WiredUIKeyboardKey");
  }
  _window;
  _r66315c6f95342e = false;
  _rc156a8e39b60f9 = false;
  _disposed = false;
  _r670d2cefc3ac8f = 0;
  static _r5ca2c486dd1735(e, t) {
    if (t < 37 || t > 40) {
      e.caption = WiredUIKeyboardLayout.label(t);
      return;
    }
    e.caption = "";
    let r = t === 38 || t === 40;
    let a = e.context.create(
      "key_arrow",
      "",
      WindowType.WINDOW_TYPE_ICON,
      [2, 1, 3, 0][t - 37],
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER,
      new FlashRectangle(0, 0, r ? 9 : 10, r ? 10 : 9),
      null,
      e,
      0,
    );
    a.color = 4278190080;
    a.center();
  }
  onMouseDown = __name(() => this._r826120877b490e(this, false), "onMouseDown");
  _rfc5c82916cebc0 = __name(() => this._r28b11583d3766a(this, false), "_rfc5c82916cebc0");
  get held() {
    return this._r66315c6f95342e || this._rc156a8e39b60f9;
  }
  press(e) {
    let held = this.held;
    if (e) {
      this._r66315c6f95342e = true;
    } else {
      this._rc156a8e39b60f9 = true;
    }
    return !held;
  }
  release(e) {
    if (e) {
      this._r66315c6f95342e = false;
    } else {
      this._rc156a8e39b60f9 = false;
    }
  }
  reset() {
    this._rc156a8e39b60f9 = this._r66315c6f95342e = false;
    this._r670d2cefc3ac8f = 0;
    this.setPressed(false);
  }
  setPressed(e) {
    this._window.setStateFlag(WindowState.WINDOW_STATE_PRESSED, e);
    this._window.color = e ? 4290306812 : 4294967295;
  }
  _r474facda3b8955(e) {
    this._window.limits.minWidth = this._window.limits.maxWidth = e;
    this._window.width = e;
  }
  set enabled(e) {
    WindowUtils.disableSection(this._window, !e);
    let childByName = this._window.getChildByName("key_arrow");
    if (childByName) {
      WindowUtils.disableSection(childByName, !e);
    }
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._window.removeEventListener(WindowMouseEvent.DOWN, this.onMouseDown);
      this._window.removeEventListener(WindowMouseEvent.UP, this._rfc5c82916cebc0);
      this._window.removeEventListener(WindowMouseEvent.OUT, this._rfc5c82916cebc0);
      this._window.dispose();
      this._disposed = true;
    }
  }
};
