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
  constructor(window, toggleDesktop, showCallback = null, hideFunction = null) {
    this._window = window;
    this._toggleDesktop = toggleDesktop;
    this._showCallback = showCallback;
    this._hideFunction = hideFunction;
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
    let window = this._window;
    if (window != null) {
      if (this.visible) {
        if (this.active) {
          if (this._hideFunction == null) {
            this.hide();
          } else {
            this._hideFunction();
          }
        } else {
          if (WindowToggle.isHiddenByOtherWindows(window)) {
            window.activate();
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
  static isHiddenByOtherWindows(windowModel) {
    let desktop = windowModel.desktop;
    let numChildren = desktop.numChildren;
    let childIndex = desktop.getChildIndex(windowModel);
    if (childIndex < 0) throw new Error("Window must be contained by the desktop!");
    let flashRectangle = new FlashRectangle();
    let flashRectangle2 = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    for (let i = childIndex + 1; i < numChildren; i++) {
      let child = desktop.getChildAt(i);
      if (child?.visible && (child.getGlobalRectangle(flashRectangle2), flashRectangle.intersects(flashRectangle2)))
        return true;
    }
    return false;
  }
};
