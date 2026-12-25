var WiredUIKeyboardKey = class WiredUIKeyboardKey {
  constructor(template, code, pressHandler, releaseHandler) {
    this.code = code;
    this._pressHandler = pressHandler;
    this._releaseHandler = releaseHandler;
    this._window = template.clone();
    this._window.name = WiredUIKeyboardLayout.inputKey(code);
    WiredUIKeyboardKey.setKeyCaption(this._window, code);
    this._window.addEventListener(WindowMouseEvent.DOWN, this.onMouseDown);
    this._window.addEventListener(WindowMouseEvent.UP, this.onMouseRelease);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseRelease);
  }
  static {
    __name(this, "WiredUIKeyboardKey");
  }
  _window;
  _isHeldByKeyboard = false;
  _isHeldByMouse = false;
  _disposed = false;
  nextRepeatTime = 0;
  static setKeyCaption(keyWindow, code) {
    if (code < 37 || code > 40) {
      keyWindow.caption = WiredUIKeyboardLayout.label(code);
      return;
    }
    keyWindow.caption = "";
    let isVertical = code === 38 || code === 40;
    let arrow = keyWindow.context.create(
      "key_arrow",
      "",
      WindowType.WINDOW_TYPE_ICON,
      [2, 1, 3, 0][code - 37],
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT |
        WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER |
        WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER,
      new FlashRectangle(0, 0, isVertical ? 9 : 10, isVertical ? 10 : 9),
      null,
      keyWindow,
      0,
    );
    arrow.color = 4278190080;
    arrow.center();
  }
  onMouseDown = __name(() => this._pressHandler(this, false), "onMouseDown");
  onMouseRelease = __name(() => this._releaseHandler(this, false), "onMouseRelease");
  get held() {
    return this._isHeldByKeyboard || this._isHeldByMouse;
  }
  press(fromKeyboard) {
    let held = this.held;
    if (fromKeyboard) {
      this._isHeldByKeyboard = true;
    } else {
      this._isHeldByMouse = true;
    }
    return !held;
  }
  release(fromKeyboard) {
    if (fromKeyboard) {
      this._isHeldByKeyboard = false;
    } else {
      this._isHeldByMouse = false;
    }
  }
  reset() {
    this._isHeldByMouse = this._isHeldByKeyboard = false;
    this.nextRepeatTime = 0;
    this.setPressed(false);
  }
  setPressed(pressed) {
    this._window.setStateFlag(WindowState.WINDOW_STATE_PRESSED, pressed);
    this._window.color = pressed ? 4290306812 : 4294967295;
  }
  setKeyWidth(width) {
    this._window.limits.minWidth = this._window.limits.maxWidth = width;
    this._window.width = width;
  }
  set enabled(enabled) {
    WindowUtils.disableSection(this._window, !enabled);
    let keyArrow = this._window.getChildByName("key_arrow");
    if (keyArrow) {
      WindowUtils.disableSection(keyArrow, !enabled);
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
      this._window.removeEventListener(WindowMouseEvent.UP, this.onMouseRelease);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onMouseRelease);
      this._window.dispose();
      this._disposed = true;
    }
  }
};
