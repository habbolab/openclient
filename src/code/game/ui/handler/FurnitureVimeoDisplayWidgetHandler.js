var FurnitureVimeoDisplayWidgetHandler = class FurnitureVimeoDisplayWidgetHandler {
  static {
    __name(this, "FurnitureVimeoDisplayWidgetHandler");
  }
  static VIDEO_ID_KEY = "videoId";
  _container = null;
  _widget = null;
  get type() {
    return RoomWidgetEnum.VIMEO;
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
    let t = event;
    if (t == null || this._container?.roomEngine == null) return;
    let roomObject = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    switch (event.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (roomObject != null) {
          let stringToStringMap =
            roomObject.getModel()?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
          let s = Number(stringToStringMap?.getValue(FurnitureVimeoDisplayWidgetHandler.VIDEO_ID_KEY) ?? 0);
          this._widget?.show(roomObject, false, Number.isFinite(s) ? s : 0);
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
