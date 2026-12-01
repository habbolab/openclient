var PlaceholderWidgetHandler = class {
  static {
    __name(this, "PlaceholderWidgetHandler");
  }
  _container = null;
  dispose() {
    this._container = null;
  }
  get disposed() {
    return false;
  }
  get type() {
    return RoomWidgetEnum.FURNI_PLACEHOLDER_WIDGET;
  }
  set container(e) {
    this._container = e;
  }
  getWidgetMessages() {
    return [RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_PLACEHOLDER_WIDGET];
  }
  processWidgetMessage(e) {
    switch (e.type) {
      default:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetShowPlaceholderEvent(RoomWidgetShowPlaceholderEvent.SHOW_PLACEHOLDER),
        );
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
