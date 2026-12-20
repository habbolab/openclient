var Tab = class Tab {
  static {
    __name(this, "Tab");
  }
  static WIDTH = 127;
  static HEIGHT = 36;
  static DATA;
  static FRIENDS;
  static GAMES;
  static VIEW;
  static ASSETS;
  static WINDOWING;
  static LOCALIZATION;
  static TRACKING;
  static CROPPER;
  static AVATAR_RENDER_MANAGER;
  static MOTIONS_ENABLED = false;
  static _MOTION_TIME = 80;
  static MOTION_EASE_RATE = 3;
  _window = null;
  _recycled = false;
  _exposed = false;
  _selected = false;
  _disposed = false;
  get window() {
    return this._window;
  }
  get selected() {
    return this._selected;
  }
  get recycled() {
    return this._recycled;
  }
  get disposed() {
    return this._disposed;
  }
  get exposed() {
    return this._exposed;
  }
  select(animate) {
    this.conceal();
    this._selected = true;
  }
  deselect(animate) {
    this._selected = false;
  }
  recycle() {
    this.conceal();
    this._recycled = true;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._disposed = true;
    }
  }
  expose() {
    this._exposed = true;
  }
  conceal() {
    this._exposed = false;
  }
  onMouseClick = __name((event) => {
    if (!(this.disposed || this.recycled)) {
      if (this.selected) {
        Tab.VIEW.deSelect(true);
      } else {
        Tab.VIEW.selectTab(this, true);
      }
    }
  }, "onMouseClick");
  onMouseOver = __name((event) => {
    if (!(this.disposed || this.recycled || this.selected)) {
      this.expose();
    }
  }, "onMouseOver");
  onMouseOut = __name((event) => {
    if (!(this.disposed || this.recycled || this._window == null) && !this.selected) {
      let flashPoint = new FlashPoint(event.stageX, event.stageY);
      if (!this._window.hitTestGlobalPoint(flashPoint)) {
        this.conceal();
      }
    }
  }, "onMouseOut");
};
