var ConversionPointWidgetHandler = class {
  static {
    __name(this, "ConversionPointWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.CONVERSION_TRACKING;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [RoomWidgetConversionPointMessage.CONVERSION_POINT];
  }
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetConversionPointMessage.CONVERSION_POINT: {
        let t = e instanceof RoomWidgetConversionPointMessage ? e : null;
        if (t == null) return null;
        this._container?.roomSession?.sendConversionPoint(t.category, t.pointType, t.action, t.extraString, t.extraInt);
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
