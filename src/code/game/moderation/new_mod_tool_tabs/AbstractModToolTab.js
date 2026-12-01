var AbstractModToolTab = class {
  constructor(e, t) {
    this._tool = e;
    this._window = t;
    this._window.visible = false;
  }
  static {
    __name(this, "AbstractModToolTab");
  }
  _visible = false;
  _previewerDisposed = false;
  set visible(e) {
    if (this._visible !== e) {
      this._visible = e;
      this._window.visible = e;
    }
  }
  get tool() {
    return this._tool;
  }
  get window() {
    return this._window;
  }
  get visible() {
    return this._visible;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  onOpen() {}
  dispose() {
    if (!this._previewerDisposed) {
      this._window = null;
      this._tool = null;
      this._previewerDisposed = true;
    }
  }
};
