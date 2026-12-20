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
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._disposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetScriptProceedMessage.ANSWER];
  }
  processWidgetMessage(roomWidgetMessage) {
    if ((roomWidgetMessage instanceof RoomWidgetScriptProceedMessage ? roomWidgetMessage : null) == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetScriptProceedMessage.ANSWER:
        this._container?.roomSession?.sendScriptProceed();
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
