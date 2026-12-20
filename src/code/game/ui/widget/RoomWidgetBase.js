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
  constructor(handler, windowManager, assets = null, localizations = null) {
    this._handler = handler;
    this._windowManager = windowManager;
    this._assets = assets;
    this._localizations = localizations;
  }
  get state() {
    return 0;
  }
  get disposed() {
    return this._disposed;
  }
  initialize(state = 0) {}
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
  set messageListener(messageListener) {
    this._messageListener = messageListener;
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
  registerUpdateEvents(events) {
    if (events instanceof EventDispatcherWrapper) {
      this._events = events;
    }
  }
  unregisterUpdateEvents(eventDispatcher) {}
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
  reuse(roomDesktop) {}
  set reusable(reusable) {
    this._reusable = reusable;
  }
  get reusable() {
    return this._reusable;
  }
  set widgetType(widgetType) {
    this._widgetType = widgetType;
  }
  get widgetType() {
    return this._widgetType;
  }
};
