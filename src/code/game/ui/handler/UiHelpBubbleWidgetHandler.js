var UiHelpBubbleWidgetHandler = class {
  static {
    __name(this, "UiHelpBubbleWidgetHandler");
  }
  _disposed = false;
  _container = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.UI_HELP_BUBBLE;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetScriptProceedMessage.ANSWER];
  }
  processWidgetMessage(e) {
    if ((e instanceof RoomWidgetScriptProceedMessage ? e : null) == null) return null;
    switch (e.type) {
      case RoomWidgetScriptProceedMessage.ANSWER:
        this._container?.roomSession?.sendScriptProceed();
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
};
