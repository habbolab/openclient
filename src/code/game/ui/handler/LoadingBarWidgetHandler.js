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
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomWidgetLoadingBarUpdateEvent.SHOW, RoomWidgetLoadingBarUpdateEvent.HIDE];
  }
  processEvent(event) {
    switch (event.type) {
      case RoomWidgetLoadingBarUpdateEvent.SHOW:
      case RoomWidgetLoadingBarUpdateEvent.HIDE:
        this._container?.events?.dispatchEvent?.(event);
        break;
    }
  }
  update() {}
};
