var AbstractModToolTab = class {
  constructor(tool, window) {
    this._tool = tool;
    this._window = window;
    this._window.visible = false;
  }
  static {
    __name(this, "AbstractModToolTab");
  }
  _visible = false;
  _previewerDisposed = false;
  set visible(visible) {
    if (this._visible !== visible) {
      this._visible = visible;
      this._window.visible = visible;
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
