var WindowToggle = class WindowToggle {
  static {
    __name(this, "WindowToggle");
  }
  static RESULT_ACTIVATE = 1;
  static RESULT_HIDE = 2;
  static RESULT_SHOW = 0;
  _window;
  _toggleDesktop;
  _disposed = false;
  _showCallback;
  _hideFunction;
  constructor(e, t, r = null, a = null) {
    this._window = e;
    this._toggleDesktop = t;
    this._showCallback = r;
    this._hideFunction = a;
  }
  get window() {
    if (this._window == null) throw new Error("WindowToggle has been disposed.");
    return this._window;
  }
  get visible() {
    return this._window != null && this._window.visible && this._window.parent != null;
  }
  get active() {
    return this.visible && this._window?.getStateFlag(WindowState.WINDOW_STATE_ACTIVE) === true;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
      this._toggleDesktop = null;
      this._showCallback = null;
      this._hideFunction = null;
      this._disposed = true;
    }
  }
  show() {
    if (!(this._window == null || this._toggleDesktop == null || this._window.disposed)) {
      if (this._window.parent !== this._toggleDesktop) {
        this._toggleDesktop.addChild(this._window);
      }
      if (!this._window.visible) {
        this._window.visible = true;
      }
      this._window.activate();
    }
  }
  hide() {
    if (!(this._window == null || this._toggleDesktop == null || this._window.disposed)) {
      if (this._window.parent === this._toggleDesktop) {
        this._toggleDesktop.removeChild(this._window);
      }
      if (this._window.visible) {
        this._window.visible = false;
      }
      this._window.deactivate();
    }
  }
  toggle() {
    let e = this._window;
    if (e != null) {
      if (this.visible) {
        if (this.active) {
          if (this._hideFunction == null) {
            this.hide();
          } else {
            this._hideFunction();
          }
        } else {
          if (WindowToggle.isHiddenByOtherWindows(e)) {
            e.activate();
          } else {
            if (this._hideFunction == null) {
              this.hide();
            } else {
              this._hideFunction();
            }
          }
        }
      } else {
        if (this._showCallback == null) {
          this.show();
        } else {
          this._showCallback();
        }
      }
    }
  }
  static isHiddenByOtherWindows(e) {
    let t = e.desktop;
    let r = t.numChildren;
    let a = t.getChildIndex(e);
    if (a < 0) throw new Error("Window must be contained by the desktop!");
    let s = new FlashRectangle();
    let o = new FlashRectangle();
    e.getGlobalRectangle(s);
    for (let d = a + 1; d < r; d++) {
      let c = t.getChildAt(d);
      if (c?.visible && (c.getGlobalRectangle(o), s.intersects(o))) return true;
    }
    return false;
  }
};
