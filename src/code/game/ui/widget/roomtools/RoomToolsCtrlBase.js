var RoomToolsCtrlBase = class {
  static {
    __name(this, "RoomToolsCtrlBase");
  }
  static DISTANCE_FROM_BOTTOM = 55;
  static TOOLBAR_X = -5;
  static COLLAPSE_MOVE_DURATION_MS = 100;
  _window = null;
  _widget;
  _windowManager;
  _assets;
  _isCollapsed = true;
  _collapseTimer = null;
  _collapsePending = false;
  _collapseDelay;
  constructor(widget, windowManager, assets) {
    this._widget = widget;
    this._windowManager = windowManager;
    this._assets = assets;
    this._collapseDelay = this.handler?.containerRef?.config?.getInteger("room.enter.info.collapse.delay", 5e3) ?? 5e3;
  }
  dispose() {
    if (this._window != null) {
      this._window.procedure = null;
      this._window.dispose();
      this._window = null;
    }
    this._collapseTimer?.reset();
    this._collapseTimer = null;
    this._collapsePending = false;
    this._widget = null;
  }
  setElementVisible(name, visible) {
    let childByName = this._window?.findChildByName(name);
    if (childByName != null) {
      childByName.visible = visible;
    }
  }
  setCollapsed(isCollapsed) {}
  get isCollapsed() {
    return this._isCollapsed;
  }
  get window() {
    return this._window;
  }
  get handler() {
    return this._widget?.handler ?? null;
  }
  set visible(visible) {
    if (this._window != null) {
      this._window.visible = visible;
    }
  }
  collapseAfterDelay() {
    this.clearCollapseTimer();
    this._collapseTimer = new Timer(this._collapseDelay, 1);
    this._collapseTimer.addEventListener(TimerEvent.TIMER, this.collapseTimerEventHandler);
    this._collapseTimer.start();
  }
  collapseIfPending() {
    if (this._collapsePending) {
      this.collapseAfterDelay();
    }
  }
  clearCollapseTimer() {
    this._collapseTimer?.reset();
    this._collapseTimer = null;
    this._collapsePending = false;
  }
  cancelWindowCollapse() {
    if (this._collapseTimer != null) {
      this.clearCollapseTimer();
      this._collapsePending = true;
    }
  }
  collapseTimerEventHandler = __name((event) => {
    this.clearCollapseTimer();
    this.setCollapsed(true);
  }, "collapseTimerEventHandler");
};
