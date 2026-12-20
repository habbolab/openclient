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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(child, left, top, right, bottom, customWindow = null, stretchMode = false) {
    this._left = left;
    this._top = top;
    this._right = right;
    this._bottom = bottom;
    this._stretchMode = stretchMode;
    this._window = customWindow ?? this._presetManager.createLayout("growing_container_view");
    this._window.addChild(child.window);
    this._child = child;
    this._child.window.x = this._left;
    this._child.window.y = this._top;
    this._child.window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResizeListener);
  }
  onResizeListener = __name((...args) => {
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
  resizeToWidth(cachedWidth) {
    this._cachedWidth = cachedWidth;
    this._ignoreListeners = true;
    if (this._stretchMode) {
      cachedWidth = this.staticWidth;
    }
    super.resizeToWidth(cachedWidth);
    this._window.width = cachedWidth;
    this._child.resizeToWidth(cachedWidth - this._left - this._right);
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
