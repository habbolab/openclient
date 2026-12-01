var PaddedContainerPreset = class extends WiredUIPreset {
  static {
    __name(this, "PaddedContainerPreset");
  }
  _window;
  _child;
  _left = 0;
  _top = 0;
  _right = 0;
  _bottom = 0;
  _stretchMode = false;
  _cachedWidth = 0;
  _ignoreListeners = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s, o = null, d = false) {
    this._left = t;
    this._top = r;
    this._right = a;
    this._bottom = s;
    this._stretchMode = d;
    this._window = o ?? this._presetManager.createLayout("growing_container_view");
    this._window.addChild(e.window);
    this._child = e;
    this._child.window.x = this._left;
    this._child.window.y = this._top;
    this._child.window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResizeListener);
  }
  onResizeListener = __name((...e) => {
    if (!this._ignoreListeners) {
      this.resizeToWidth(this._cachedWidth);
    }
  }, "onResizeListener");
  get window() {
    return this._window;
  }
  get childPresets() {
    return [this._child];
  }
  hasStaticWidth() {
    return this._stretchMode;
  }
  get staticWidth() {
    return this._stretchMode ? this._child.window.width + this._left + this._right : -1;
  }
  resizeToWidth(e) {
    this._cachedWidth = e;
    this._ignoreListeners = true;
    if (this._stretchMode) {
      e = this.staticWidth;
    }
    super.resizeToWidth(e);
    this._window.width = e;
    this._child.resizeToWidth(e - this._left - this._right);
    this._window.height = this._child.window.height + this._top + this._bottom;
    this._ignoreListeners = false;
  }
  dispose() {
    if (!this.disposed) {
      this._child.window.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResizeListener);
      super.dispose();
      this._window.dispose();
      this._window = null;
      this._child = null;
    }
  }
};
