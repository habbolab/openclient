var CenteredContainerPreset = class extends WiredUIPreset {
  static {
    __name(this, "CenteredContainerPreset");
  }
  _window;
  _child;
  _topBottomMargin = 0;
  _ignoreListeners = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(child, topBottomMargin, containerWindow = null) {
    this._window = containerWindow ?? this._presetManager.createLayout("container_view");
    this._window.addChild(child.window);
    this._child = child;
    this._child.window.y = topBottomMargin;
    this._topBottomMargin = topBottomMargin;
    this._child.window.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onResizeListener);
    if (!this._child.hasStaticWidth()) throw new Error("CenteredContainerPreset only works with static with children");
  }
  onResizeListener = __name((...args) => {
    if (!this._ignoreListeners) {
      this.resizeToWidth(this._window.width);
    }
  }, "onResizeListener");
  get window() {
    return this._window;
  }
  get childPresets() {
    return [this._child];
  }
  resizeToWidth(width) {
    this._ignoreListeners = true;
    super.resizeToWidth(width);
    this._window.width = width;
    this._child.resizeToWidth(this._child.staticWidth);
    this._window.height = this._child.window.height + this._topBottomMargin * 2;
    this._child.window.x = width / 2 - this._child.staticWidth / 2;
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
