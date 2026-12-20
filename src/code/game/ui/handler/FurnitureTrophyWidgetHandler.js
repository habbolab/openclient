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
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (this.disposed || roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_TROPHY_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = roomWidgetMessage;
        let model = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category)?.getModel();
        if (model == null) return null;
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_COLOR);
        let o = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
        let d = Number.parseInt(model.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS), 10);
        let c = o.substring(0, o.indexOf("	"));
        o = o.substring(c.length + 1);
        let f = o.substring(0, o.indexOf("	"));
        let l = o.substring(f.length + 1);
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetTrophyDataUpdateEvent(RoomWidgetTrophyDataUpdateEvent.UPDATE_TROPHY_DATA, number, c, f, l, d),
        );
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
