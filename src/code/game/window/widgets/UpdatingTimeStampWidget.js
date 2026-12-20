var UpdatingTimeStampWidget = class UpdatingTimeStampWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    this._widgetRoot = this._windowManager?.create(
      "",
      WindowType.WINDOW_TYPE_LABEL,
      100,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(),
    );
    if (this._widgetRoot != null) {
      this._widgetRoot.textColor = 5592405;
    }
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot;
    }
    UpdatingTimeStampWidget.UPDATE_TIMER.addEventListener(TimerEvent.TIMER, this.onTimeStampTimerTick);
    this.reset();
  }
  static {
    __name(this, "UpdatingTimeStampWidget");
  }
  static TYPE = "updating_timestamp";
  static UPDATE_TIMER = (() => {
    let timer = new Timer(6e4);
    timer.start();
    return timer;
  })();
  _disposed = false;
  _widgetRoot = null;
  _timeStamp = Date.now();
  reset() {
    this._timeStamp = Date.now();
    this.onTimeStampTimerTick();
  }
  get properties() {
    return [];
  }
  set properties(properties) {}
  set align(align) {
    let widgetRoot = this._widgetRoot;
    if (widgetRoot?.defaultTextFormat != null) {
      widgetRoot.defaultTextFormat.align = align;
    }
  }
  dispose() {
    if (!this._disposed) {
      UpdatingTimeStampWidget.UPDATE_TIMER.removeEventListener(TimerEvent.TIMER, this.onTimeStampTimerTick);
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
  get timeStamp() {
    return this._timeStamp;
  }
  set timeStamp(timeStamp) {
    this._timeStamp = timeStamp;
    this.onTimeStampTimerTick();
  }
  onTimeStampTimerTick = __name((event = null) => {
    if (!(this._disposed || this._widgetRoot == null || this._windowManager?.localization == null)) {
      this._widgetRoot.caption = FriendlyTime.getFriendlyTime(
        this._windowManager.localization,
        (Date.now() - Math.abs(this._timeStamp)) / 1e3,
        ".ago",
        1,
      );
    }
  }, "onTimeStampTimerTick");
};
