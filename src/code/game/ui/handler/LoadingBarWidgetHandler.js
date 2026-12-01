var LoadingBarWidgetHandler = class {
  static {
    __name(this, "LoadingBarWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.LOADINGBAR;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomWidgetLoadingBarUpdateEvent.SHOW, RoomWidgetLoadingBarUpdateEvent.HIDE];
  }
  processEvent(e) {
    switch (e.type) {
      case RoomWidgetLoadingBarUpdateEvent.SHOW:
      case RoomWidgetLoadingBarUpdateEvent.HIDE:
        this._container?.events?.dispatchEvent?.(e);
        break;
    }
  }
  update() {}
};
