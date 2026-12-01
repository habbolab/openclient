var RoomWidgetBase = class {
  static {
    __name(this, "RoomWidgetBase");
  }
  _disposed = false;
  _events = null;
  _messageListener = null;
  _windowManager;
  _assets;
  _localizations;
  _handler;
  _reusable = false;
  _widgetType = null;
  constructor(e, t, r = null, a = null) {
    this._handler = e;
    this._windowManager = t;
    this._assets = r;
    this._localizations = a;
  }
  get state() {
    return 0;
  }
  get disposed() {
    return this._disposed;
  }
  initialize(e = 0) {}
  dispose() {
    if (!this.disposed) {
      this._messageListener = null;
      this._windowManager = null;
      if (this._events != null && !this._events.disposed) {
        this.unregisterUpdateEvents(this._events);
      }
      this._handler?.dispose();
      this._handler = null;
      this._events = null;
      this._assets = null;
      this._localizations = null;
      this._reusable = false;
      this._disposed = true;
    }
  }
  set messageListener(e) {
    this._messageListener = e;
  }
  get messageListener() {
    return this._messageListener;
  }
  get windowManager() {
    return this._windowManager;
  }
  get assets() {
    return this._assets;
  }
  get localizations() {
    return this._localizations;
  }
  registerUpdateEvents(e) {
    if (e instanceof EventDispatcherWrapper) {
      this._events = e;
    }
  }
  unregisterUpdateEvents(e) {}
  get mainWindow() {
    return null;
  }
  get _widgetHandler() {
    return this._handler;
  }
  release() {
    if (this._handler != null) {
      this._handler.container = null;
    }
    this._messageListener = null;
    if (this._events != null) {
      this.unregisterUpdateEvents(this._events);
      this._events = null;
    }
  }
  reuse(e) {}
  set reusable(e) {
    this._reusable = e;
  }
  get reusable() {
    return this._reusable;
  }
  set widgetType(e) {
    this._widgetType = e;
  }
  get widgetType() {
    return this._widgetType;
  }
};
