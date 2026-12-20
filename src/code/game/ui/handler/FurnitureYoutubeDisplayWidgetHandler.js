var FurnitureYoutubeDisplayWidgetHandler = class {
  static {
    __name(this, "FurnitureYoutubeDisplayWidgetHandler");
  }
  _container = null;
  _widget = null;
  get type() {
    return RoomWidgetEnum.YOUTUBE;
  }
  set container(container) {
    this._container = container;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._container == null;
  }
  set widget(widget) {
    this._widget = widget;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(roomWidgetMessage) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(event) {
    let objectEvent = event;
    if (objectEvent == null || this._container?.roomEngine == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(
      objectEvent.roomId,
      objectEvent.objectId,
      objectEvent.category,
    );
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (roomObject != null) {
          this._widget?.show(roomObject, false);
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._widget?.hide(roomObject);
        break;
    }
  }
  update() {}
  dispose() {
    if (!this.disposed) {
      this._container = null;
      this._widget = null;
    }
  }
};
