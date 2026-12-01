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
  constructor(e, t, r) {
    this._widget = e;
    this._windowManager = t;
    this._assets = r;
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
  setElementVisible(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.visible = t;
    }
  }
  setCollapsed(e) {}
  get isCollapsed() {
    return this._isCollapsed;
  }
  get window() {
    return this._window;
  }
  get handler() {
    return this._widget?.handler ?? null;
  }
  set visible(e) {
    if (this._window != null) {
      this._window.visible = e;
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
  collapseTimerEventHandler = __name((e) => {
    this.clearCollapseTimer();
    this.setCollapsed(true);
  }, "collapseTimerEventHandler");
};
