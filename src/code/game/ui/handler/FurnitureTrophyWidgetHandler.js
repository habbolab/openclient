var FurnitureTrophyWidgetHandler = class {
  static {
    __name(this, "FurnitureTrophyWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_TROPHY_WIDGET;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET];
  }
  processWidgetMessage(e) {
    if (this.disposed || e == null) return null;
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET: {
        if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = e;
        let a = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category)?.getModel();
        if (a == null) return null;
        let s = a.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let o = a.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        let d = Number.parseInt(a.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS), 10);
        let c = o.substring(0, o.indexOf("	"));
        o = o.substring(c.length + 1);
        let f = o.substring(0, o.indexOf("	"));
        let l = o.substring(f.length + 1);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetTrophyDataUpdateEvent(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, s, c, f, l, d),
        );
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
};
