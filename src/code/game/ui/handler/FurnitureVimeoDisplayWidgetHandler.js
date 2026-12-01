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
  set container(e) {
    this._container = e;
  }
  get container() {
    return this._container;
  }
  get disposed() {
    return this._container == null;
  }
  set widget(e) {
    this._widget = e;
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(e) {
    let t = e;
    if (t == null || this._container?.roomEngine == null) return;
    let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (r != null) {
          let a = r.getModel()?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
          let s = Number(a?.getValue(FurnitureVimeoDisplayWidgetHandler.VIDEO_ID_KEY) ?? 0);
          this._widget?.show(r, false, Number.isFinite(s) ? s : 0);
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._widget?.hide(r);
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
